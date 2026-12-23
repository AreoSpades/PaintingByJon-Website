// ============================================================
// googleConfig.ts
// ------------------------------------------------------------
// Settings for the "Google reviews + info" section.
// Used by BOTH the website and the Cloudflare function.
//
// The Place ID is public information, so it is fine to keep
// it here. The API KEY is NOT here: it lives in Cloudflare as a
// secret (and in a git-ignored .dev.vars file on your computer).
// ============================================================

export const googleConfig = {
  // Jon's Google Place ID (starts with "ChIJ...").
  // Find it with Google's Place ID Finder, then paste it here.
  placeId: "ChIJO6_BmoDjFYgRDfIhmCKrlww",

  // language for review text / labels that Google returns
  languageCode: "en",

  // ------------------------------------------------------------
  // SPENDING GUARD
  // Every time the function calls Google it counts the call in
  // Cloudflare KV. When a limit is reached it STOPS calling Google
  // and the website shows a plain "See our reviews on Google" link.
  //
  // Google gives 1,000 free calls per month for each kind of call
  // below. Keep the monthly limits at or under 1,000 to stay at $0.
  // To allow some spending, raise them. Each extra call costs:
  //   details: $0.025 (the reviews tier)    photos: $0.007
  // ------------------------------------------------------------

  // "Place Details" call: rating, reviews, hours, phone, links
  details: {
    dailyLimit: 32, // 32 x 31 days = 992, under the free 1,000
    monthlyLimit: 990,
  },

  // photo calls: each photo shown is its own billed call
  photos: {
    count: 3, // how many photos to show (set to 0 to turn photos off)
    maxWidthPx: 800, // size requested from Google
    dailyLimit: 96, // 3 photos x 32 visitors
    monthlyLimit: 990,
  },
};
