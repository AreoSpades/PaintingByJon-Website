// GoogleSection.tsx
// "Reviews & info from Google": rating, reviews, hours, contact info,
// photos, and the "See all reviews" / "Leave a review" links.
//
// HOW IT WORKS
//  1. Nothing is requested until the section scrolls into view
//     (this saves Google calls, which cost money past the free tier).
//  2. It asks our own function at /api/google-place for the data.
//  3. If the function says "no" (limit reached, error, not set up),
//     we show a simple "See our reviews on Google" card instead.
//
// GOOGLE'S RULES (why some things look the way they do)
//  - Reviewer names and photos are shown and link to their profiles.
//  - Each review links back to Google Maps.
//  - The section says it comes from "Google Maps".
//  - Review text is shown exactly as Google sends it. We only hide
//    long reviews behind a "Read more" button, we never edit them.
//  - Nothing from Google is saved on this site.

import { useEffect, useRef, useState } from "react";
import { business } from "../siteData";
import SwipeRow from "./SwipeRow";
import { googleConfig } from "../../shared/googleConfig";
import type {
  GooglePlaceData,
  GooglePlaceResponse,
  GoogleReview,
} from "../../shared/googleTypes";

// what the section is doing right now
type LoadState =
  | { kind: "idle" } // waiting to scroll into view
  | { kind: "loading" }
  | { kind: "ok"; data: GooglePlaceData; sample: boolean }
  | { kind: "fallback" }; // couldn't get data: show the simple link card

// Only allow https links/images from the data (small safety net).
const safe = (url?: string) =>
  url && (url.startsWith("https://") || url.startsWith("data:image/")) ? url : undefined;

// ---------- small pieces ----------

// Star rating drawn with text stars. The gold layer is cut to the right width.
function Stars({ value }: { value: number }) {
  const pct = Math.max(0, Math.min(100, (value / 5) * 100));
  return (
    <span className="gs-stars" role="img" aria-label={`${value} out of 5 stars`}>
      <span className="gs-stars-empty" aria-hidden="true">★★★★★</span>
      <span className="gs-stars-fill" aria-hidden="true" style={{ width: `${pct}%` }}>
        ★★★★★
      </span>
    </span>
  );
}

// One review card
function ReviewCard({ review }: { review: GoogleReview }) {
  const [expanded, setExpanded] = useState(false);
  const isLong = review.text.length > 220;
  const avatar = safe(review.authorPhotoUri);
  const profile = safe(review.authorUri);

  return (
    <article className="gs-review">
      <header className="gs-review-head">
        {avatar ? (
          <img src={avatar} alt="" width={44} height={44} loading="lazy" referrerPolicy="no-referrer" />
        ) : (
          <span className="gs-avatar-placeholder" aria-hidden="true">
            {review.authorName.charAt(0)}
          </span>
        )}
        <div>
          {profile ? (
            <a className="gs-author" href={profile} target="_blank" rel="noreferrer">
              {review.authorName}
            </a>
          ) : (
            <span className="gs-author">{review.authorName}</span>
          )}
          <div className="gs-review-meta">
            <Stars value={review.rating} /> <span>{review.relativeTime}</span>
          </div>
        </div>
      </header>

      <p className={`gs-review-text ${isLong && !expanded ? "is-clamped" : ""}`}>{review.text}</p>

      <footer className="gs-review-foot">
        {isLong && (
          <button type="button" className="gs-linkbutton" onClick={() => setExpanded(!expanded)}>
            {expanded ? "Show less" : "Read more"}
          </button>
        )}
        {safe(review.googleMapsUri) && (
          <a href={safe(review.googleMapsUri)} target="_blank" rel="noreferrer">
            View on Google Maps
          </a>
        )}
      </footer>
    </article>
  );
}

// ---------- the section ----------

function GoogleSection() {
  const [state, setState] = useState<LoadState>({ kind: "idle" });
  const sectionRef = useRef<HTMLElement | null>(null);

  // Wait until the section is on screen, then load once.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const controller = new AbortController();
    let started = false;

    const start = async () => {
      if (started) return;
      started = true;
      setState({ kind: "loading" });

      try {
        const res = await fetch("/api/google-place", { signal: controller.signal });
        const body = (await res.json()) as GooglePlaceResponse;
        if (res.ok && body.status === "ok") {
          setState({ kind: "ok", data: body.data, sample: false });
          return;
        }
        throw new Error(`function said: ${body.status}`);
      } catch (err) {
        if (controller.signal.aborted) return;

        // Local dev only: show fake sample content so the layout can be styled.
        // `import.meta.env.DEV` is false in the real build, so this branch
        // (and the sample file) is removed from the live site entirely.
        if (import.meta.env.DEV) {
          const { sampleData } = await import("../googleSample");
          setState({ kind: "ok", data: sampleData, sample: true });
          return;
        }
        console.warn("Google info unavailable:", err);
        setState({ kind: "fallback" });
      }
    };

    // older browsers without IntersectionObserver just load right away
    if (!("IntersectionObserver" in window)) {
      start();
      return () => controller.abort();
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          observer.disconnect();
          start();
        }
      },
      { rootMargin: "200px" }, // begin a little before it is visible
    );
    observer.observe(el);

    return () => {
      observer.disconnect();
      controller.abort();
    };
  }, []);

  // a plain Google Maps link that needs no API call (used by the fallback)
  const idLooksReal = googleConfig.placeId.length > 10 && !googleConfig.placeId.startsWith("PASTE_");
  const mapsUrl = idLooksReal
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(business.name)}&query_place_id=${googleConfig.placeId}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(business.name + " Fort Wayne IN")}`;

  return (
    <section id="reviews" className="section section-light gs" ref={sectionRef}>
      <div className="container">
        <h2 className="text-center">What customers say</h2>
        <p className="text-center gs-source">
          Reviews and business info from <strong>Google Maps</strong>
        </p>

        {/* ---- waiting / loading ---- */}
        {(state.kind === "idle" || state.kind === "loading") && (
          <div className="gs-skeleton" aria-busy="true" aria-label="Loading Google reviews">
            <span /><span /><span />
          </div>
        )}

        {/* ---- fallback: simple link card ---- */}
        {state.kind === "fallback" && (
          <div className="gs-fallback">
            <p>See what customers say about {business.name} on Google Maps.</p>
            <div className="hero-buttons">
              <a className="btn-brand" href={mapsUrl} target="_blank" rel="noreferrer">
                See our reviews on Google
              </a>
              <a className="btn-brand btn-brand-outline" href={`tel:${business.phoneLink}`}>
                Call {business.phone}
              </a>
            </div>
          </div>
        )}

        {/* ---- the real thing ---- */}
        {state.kind === "ok" && <GoogleContent data={state.data} sample={state.sample} />}
      </div>
    </section>
  );
}

// Everything shown once data has loaded.
// Every piece is optional: if Google didn't send it, it is simply left out.
function GoogleContent({ data, sample }: { data: GooglePlaceData; sample: boolean }) {
  // Google lists days Monday-first as "Monday: 8:00 AM – 5:00 PM".
  // Find today's line by name so it can be highlighted.
  const [today] = useState(() => new Date().toLocaleDateString("en-US", { weekday: "long" }));
  const links = data.links;

  return (
    <>
      {sample && (
        <p className="gs-sample-banner">
          SAMPLE DATA: local development only. The live site shows real Google info.
        </p>
      )}

      {/* ---- summary: big rating + buttons ---- */}
      <div className="gs-summary">
        {data.rating !== undefined && (
          <div className="gs-rating">
            <span className="gs-rating-number">{data.rating.toFixed(1)}</span>
            <div>
              <Stars value={data.rating} />
              {data.ratingCount !== undefined && (
                <div className="gs-rating-count">from {data.ratingCount} Google reviews</div>
              )}
            </div>
          </div>
        )}
        <div className="gs-summary-buttons">
          {safe(links.reviews) && (
            <a className="btn-brand" href={safe(links.reviews)} target="_blank" rel="noreferrer">
              See all reviews on Google
            </a>
          )}
          {safe(links.writeReview) && (
            <a className="btn-brand btn-brand-outline" href={safe(links.writeReview)} target="_blank" rel="noreferrer">
              Leave a review
            </a>
          )}
        </div>
      </div>

      {/* ---- reviews (Google sends at most 5) ---- */}
      {data.reviews.length > 0 && (
        <div className="gs-reviews">
          <SwipeRow label="review">
          {data.reviews.map((r) => (
            <div key={`${r.authorName}-${r.relativeTime}`} className="col-12 col-md-6 col-lg-4">
              <ReviewCard review={r} />
            </div>
          ))}
          </SwipeRow>
        </div>
      )}

      {/* ---- info card + photos ---- */}
      <div className="row g-4 gs-info-row">
        <div className="col-12 col-lg-6">
          <div className="gs-info">
            <h3>
              Business info
              {data.openNow !== undefined && (
                <span className={`gs-open ${data.openNow ? "is-open" : "is-closed"}`}>
                  {data.openNow ? "Open now" : "Closed now"}
                </span>
              )}
            </h3>

            <ul className="gs-contact">
              {data.phone && (
                <li>
                  <span>Phone</span>
                  <a href={`tel:${data.phone.replace(/[^\d+]/g, "")}`}>{data.phone}</a>
                </li>
              )}
              {safe(data.website) && (
                <li>
                  <span>Website</span>
                  <a href={safe(data.website)} target="_blank" rel="noreferrer">
                    {data.website?.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}
                  </a>
                </li>
              )}
              {data.address && (
                <li>
                  <span>Address</span>
                  {safe(links.directions) ? (
                    <a href={safe(links.directions)} target="_blank" rel="noreferrer">
                      {data.address}
                    </a>
                  ) : (
                    data.address
                  )}
                </li>
              )}
            </ul>

            {data.weekdayHours && data.weekdayHours.length > 0 && (
              <>
                <h4>Hours</h4>
                <ul className="gs-hours">
                  {data.weekdayHours.map((line) => (
                    <li key={line} className={line.startsWith(today) ? "is-today" : ""}>
                      {line}
                    </li>
                  ))}
                </ul>
              </>
            )}

            {safe(links.place) && (
              <a className="gs-maps-link" href={safe(links.place)} target="_blank" rel="noreferrer">
                Open in Google Maps &rarr;
              </a>
            )}
          </div>
        </div>

        {data.photos.length > 0 && (
          <div className="col-12 col-lg-6">
            <div className="gs-photos">
              {data.photos.map((p) => (
                <figure key={p.uri} className="gs-photo">
                  <img src={safe(p.uri)} alt={`${business.name}: photo from Google`} loading="lazy" referrerPolicy="no-referrer" />
                  {p.attributions.length > 0 && (
                    <figcaption>
                      Photo:{" "}
                      {p.attributions.map((a, i) => (
                        <span key={a.name + i}>
                          {i > 0 && ", "}
                          {safe(a.uri) ? (
                            <a href={safe(a.uri)} target="_blank" rel="noreferrer">
                              {a.name}
                            </a>
                          ) : (
                            a.name
                          )}
                        </span>
                      ))}
                    </figcaption>
                  )}
                </figure>
              ))}
              {safe(links.photos) && (
                <a className="gs-maps-link" href={safe(links.photos)} target="_blank" rel="noreferrer">
                  See more photos on Google &rarr;
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
}

export default GoogleSection;