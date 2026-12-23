// ============================================================
// functions/api/google-place.ts
// ------------------------------------------------------------
// A Cloudflare Pages Function. The website calls it at
//     /api/google-place
// and it asks Google (Places API New) for Jon's rating, reviews,
// hours, phone, links and photos.
//
// WHY A FUNCTION? It keeps the Google API key secret. The key
// is never sent to the visitor's browser.
//
// GOOGLE'S RULES (the reason this file is built this way):
//  - Google's policy says not to store/cache Places content, so
//    this function saves NOTHING from Google and tells browsers
//    and Cloudflare not to cache the answer (no-store).
//  - The only thing saved is a call COUNTER (just numbers) in KV.
//    The counter is the spending guard: when a limit is hit, the
//    function stops calling Google.
//
// Needs (set in the Cloudflare dashboard, see README):
//   secret   GOOGLE_PLACES_API_KEY
//   KV bind  CALL_COUNTER
// ============================================================

import { googleConfig } from "../../shared/googleConfig";
import type {
  GooglePhoto,
  GooglePlaceData,
  GooglePlaceResponse,
  GoogleReview,
} from "../../shared/googleTypes";

interface Env {
  GOOGLE_PLACES_API_KEY?: string;
  GOOGLE_PLACE_ID?: string; // optional: overrides the Place ID in googleConfig.ts
  GOOGLE_API_BASE?: string; // for local testing only, see baseUrl() below
  CALL_COUNTER?: KVNamespace;
}

// The field list decides what Google sends back AND what it bills.
// A request is billed at the most expensive field in the list;
// "reviews" is the most expensive, so asking for everything else
// in the same request costs nothing extra.
const FIELD_MASK = [
  "id",
  "displayName",
  "rating",
  "userRatingCount",
  "reviews",
  "currentOpeningHours",
  "regularOpeningHours",
  "nationalPhoneNumber",
  "websiteUri",
  "formattedAddress",
  "googleMapsUri",
  "googleMapsLinks",
  "photos",
].join(",");

// ---------- tiny helpers ----------

// send JSON back. no-store = nobody (browser or Cloudflare) may keep a copy.
function reply(body: GooglePlaceResponse, httpStatus = 200): Response {
  return new Response(JSON.stringify(body), {
    status: httpStatus,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

// Where to send requests to Google. Always Google, unless we are
// testing on this computer (a fake local server is allowed).
function baseUrl(env: Env): string {
  const override = env.GOOGLE_API_BASE ?? "";
  if (override.startsWith("http://127.0.0.1") || override.startsWith("http://localhost")) {
    return override;
  }
  return "https://places.googleapis.com";
}

// ---------- the spending guard ----------

// Asks to use `wanted` calls. Returns how many we are allowed to make
// (0 = stop). The count is saved BEFORE calling Google, so a crash or
// timeout can never cause an uncounted call.
// If KV fails this THROWS, and the caller refuses to call Google.
async function reserve(
  kv: KVNamespace,
  bucket: string, // "details" or "photos"
  wanted: number,
  dailyLimit: number,
  monthlyLimit: number,
): Promise<number> {
  const today = new Date().toISOString().slice(0, 10); // "2026-12-23" (UTC)
  const month = today.slice(0, 7); // "2026-12"
  const dayKey = `${bucket}:day:${today}`;
  const monthKey = `${bucket}:month:${month}`;

  const [dayRaw, monthRaw] = await Promise.all([kv.get(dayKey), kv.get(monthKey)]);
  const dayUsed = Number(dayRaw ?? 0);
  const monthUsed = Number(monthRaw ?? 0);
  if (Number.isNaN(dayUsed) || Number.isNaN(monthUsed)) {
    throw new Error("counter value is not a number");
  }

  // how many are left today / this month, and never more than asked
  const allowed = Math.max(0, Math.min(wanted, dailyLimit - dayUsed, monthlyLimit - monthUsed));
  if (allowed === 0) return 0;

  // save the new totals (old days/months clean themselves up)
  await Promise.all([
    kv.put(dayKey, String(dayUsed + allowed), { expirationTtl: 3 * 24 * 3600 }),
    kv.put(monthKey, String(monthUsed + allowed), { expirationTtl: 40 * 24 * 3600 }),
  ]);
  return allowed;
}

// ---------- shape Google's answer for the website ----------

// Google's reply is big. We only pass along what the page shows.
// (Types are loose on purpose: Google may leave any field out.)
/* eslint-disable @typescript-eslint/no-explicit-any */
function shapeData(place: any): GooglePlaceData {
  const reviews: GoogleReview[] = (place.reviews ?? []).slice(0, 5).map((r: any) => ({
    authorName: r.authorAttribution?.displayName ?? "Google user",
    authorUri: r.authorAttribution?.uri,
    authorPhotoUri: r.authorAttribution?.photoUri,
    rating: r.rating ?? 0,
    relativeTime: r.relativePublishTimeDescription ?? "",
    text: r.text?.text ?? r.originalText?.text ?? "",
    googleMapsUri: r.googleMapsUri,
  }));

  // prefer the "this week" hours, fall back to the regular hours
  const hours = place.currentOpeningHours ?? place.regularOpeningHours;

  return {
    name: place.displayName?.text,
    rating: place.rating,
    ratingCount: place.userRatingCount,
    address: place.formattedAddress,
    phone: place.nationalPhoneNumber,
    website: place.websiteUri,
    openNow: place.currentOpeningHours?.openNow,
    weekdayHours: hours?.weekdayDescriptions,
    reviews,
    photos: [], // filled in later (photos are separate, separately counted calls)
    links: {
      place: place.googleMapsLinks?.placeUri ?? place.googleMapsUri,
      reviews: place.googleMapsLinks?.reviewsUri,
      writeReview: place.googleMapsLinks?.writeAReviewUri,
      directions: place.googleMapsLinks?.directionsUri,
      photos: place.googleMapsLinks?.photosUri,
    },
  };
}

// Turns Google's photo names into picture links the browser can load.
// Each photo is its own billed call, so we only ask for as many as
// the photo counter allows.
async function loadPhotos(
  env: Env,
  kv: KVNamespace,
  apiKey: string,
  rawPhotos: any[],
): Promise<GooglePhoto[]> {
  const { count, maxWidthPx, dailyLimit, monthlyLimit } = googleConfig.photos;
  if (count <= 0 || rawPhotos.length === 0) return [];

  let allowed = 0;
  try {
    allowed = await reserve(kv, "photos", Math.min(count, rawPhotos.length), dailyLimit, monthlyLimit);
  } catch {
    return []; // counter broke: skip photos, the rest of the page still works
  }
  if (allowed === 0) return [];

  const results = await Promise.all(
    rawPhotos.slice(0, allowed).map(async (p): Promise<GooglePhoto | null> => {
      try {
        // skipHttpRedirect=true makes Google answer with a JSON "photoUri"
        // instead of the image itself, so the browser can load it directly
        // and our API key never reaches the browser.
        const url = `${baseUrl(env)}/v1/${p.name}/media?maxWidthPx=${maxWidthPx}&skipHttpRedirect=true`;
        const res = await fetch(url, {
          headers: { "X-Goog-Api-Key": apiKey },
          signal: AbortSignal.timeout(8000),
        });
        if (!res.ok) return null;
        const json: any = await res.json();
        if (!json.photoUri) return null;
        return {
          uri: json.photoUri,
          width: p.widthPx,
          height: p.heightPx,
          attributions: (p.authorAttributions ?? []).map((a: any) => ({
            name: a.displayName ?? "",
            uri: a.uri,
          })),
          googleMapsUri: p.googleMapsUri,
        };
      } catch {
        return null; // one bad photo should not break the others
      }
    }),
  );
  return results.filter((p): p is GooglePhoto => p !== null);
}

// ---------- the function itself ----------

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  // 1. Only let our own website use this. Browsers label requests
  //    from other websites "cross-site". (This is a light check; the
  //    counter below is the real protection.)
  if (request.headers.get("Sec-Fetch-Site") === "cross-site") {
    return new Response("Forbidden", { status: 403 });
  }

  // 2. Is everything set up?
  const apiKey = env.GOOGLE_PLACES_API_KEY;
  const placeId = env.GOOGLE_PLACE_ID || googleConfig.placeId;
  const kv = env.CALL_COUNTER;
  const placeIdLooksReal = placeId.length > 10 && !placeId.startsWith("PASTE_");
  if (!apiKey || !kv || !placeIdLooksReal) {
    return reply({ status: "not_configured" });
  }

  // 3. Ask the spending guard for permission. If it says no, or if
  //    it breaks, we do NOT call Google.
  let allowed = 0;
  try {
    const { dailyLimit, monthlyLimit } = googleConfig.details;
    allowed = await reserve(kv, "details", 1, dailyLimit, monthlyLimit);
  } catch (err) {
    console.error("counter failed, refusing to call Google:", err);
    return reply({ status: "unavailable" }, 503);
  }
  if (allowed === 0) {
    return reply({ status: "limit_reached" });
  }

  // 4. Ask Google.
  let place: any;
  try {
    const url = `${baseUrl(env)}/v1/places/${encodeURIComponent(placeId)}?languageCode=${googleConfig.languageCode}`;
    const res = await fetch(url, {
      headers: {
        "X-Goog-Api-Key": apiKey,
        "X-Goog-FieldMask": FIELD_MASK,
      },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      // log the status only (never the key) so you can see it in Cloudflare logs
      console.error("Google returned", res.status);
      return reply({ status: "error" }, 502);
    }
    place = await res.json();
  } catch (err) {
    console.error("Google request failed:", err);
    return reply({ status: "error" }, 502);
  }

  // 5. Shape the answer, add photos, send it.
  const data = shapeData(place);
  data.photos = await loadPhotos(env, kv, apiKey, place.photos ?? []);
  return reply({ status: "ok", data });
};
