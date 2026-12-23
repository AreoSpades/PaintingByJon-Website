// ============================================================
// googleSample.ts
// ------------------------------------------------------------
// LOCAL DEVELOPMENT ONLY.
// When you run `npm run dev` there is no Cloudflare function, so the
// Google section would be empty and impossible to style. This gives it
// obviously-fake sample content so you can work on the layout.
//
// It is only loaded in dev mode (see GoogleSection.tsx) and is NOT
// part of the live website. The section also shows a "SAMPLE DATA"
// banner whenever it is using this file.
// ============================================================

import type { GooglePlaceData } from "../shared/googleTypes";

// a plain gray picture drawn with SVG, so no image files are needed
const samplePhoto = (label: string) =>
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"><rect width="800" height="600" fill="#dcdcdc"/><text x="400" y="310" font-family="sans-serif" font-size="40" text-anchor="middle" fill="#777">${label}</text></svg>`,
  );

export const sampleData: GooglePlaceData = {
  name: "Sample Business",
  rating: 5,
  ratingCount: 100,
  address: "123 Sample Street, Sampletown, IN 00000",
  phone: "(555) 010-0100",
  website: "https://example.com",
  openNow: true,
  weekdayHours: [
    "Monday: 8:00 AM – 5:00 PM",
    "Tuesday: 8:00 AM – 5:00 PM",
    "Wednesday: 8:00 AM – 5:00 PM",
    "Thursday: 8:00 AM – 5:00 PM",
    "Friday: 8:00 AM – 5:00 PM",
    "Saturday: Closed",
    "Sunday: Closed",
  ],
  reviews: [1, 2, 3].map((n) => ({
    authorName: `Sample Reviewer ${n}`,
    authorUri: "https://example.com",
    rating: 5,
    relativeTime: "a month ago",
    text: "This is sample text for layout work. Real Google reviews appear here once the Cloudflare function is running.",
    googleMapsUri: "https://example.com",
  })),
  photos: [1, 2, 3].map((n) => ({
    uri: samplePhoto(`Sample photo ${n}`),
    width: 800,
    height: 600,
    attributions: [{ name: `Sample Photographer ${n}`, uri: "https://example.com" }],
  })),
  links: {
    place: "https://example.com",
    reviews: "https://example.com",
    writeReview: "https://example.com",
    directions: "https://example.com",
    photos: "https://example.com",
  },
};
