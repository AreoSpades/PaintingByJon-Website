// ============================================================
// googleTypes.ts
// ------------------------------------------------------------
// The shape of the data the function sends to the website.
// Both sides import this, so TypeScript catches any mismatch.
// ============================================================

export type GoogleReview = {
  authorName: string;
  authorUri?: string; // link to the reviewer's Google profile
  authorPhotoUri?: string; // reviewer's avatar
  rating: number;
  relativeTime: string; // e.g. "a month ago"
  text: string;
  googleMapsUri?: string; // link to this review on Google Maps
};

export type GooglePhoto = {
  uri: string;
  width?: number;
  height?: number;
  attributions: { name: string; uri?: string }[]; // must be shown if present
  googleMapsUri?: string;
};

export type GooglePlaceData = {
  name?: string;
  rating?: number;
  ratingCount?: number;
  address?: string;
  phone?: string;
  website?: string;
  openNow?: boolean;
  weekdayHours?: string[]; // 7 lines, Monday first
  reviews: GoogleReview[];
  photos: GooglePhoto[];
  links: {
    place?: string; // open the place on Google Maps
    reviews?: string; // "see all reviews"
    writeReview?: string; // "leave a review"
    directions?: string;
    photos?: string; // "see more photos"
  };
};

// "ok" carries data. Every other status means "show the fallback".
export type GooglePlaceResponse =
  | { status: "ok"; data: GooglePlaceData }
  | {
      status:
        | "limit_reached" // our own spending guard stopped the call
        | "unavailable" // the counter (KV) failed, so we refused to call Google
        | "not_configured" // key or Place ID missing
        | "error"; // Google returned an error
    };
