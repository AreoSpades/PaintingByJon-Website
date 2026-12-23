// ============================================================
// siteData.ts
// ------------------------------------------------------------
// EVERY piece of text on the site lives in this one file.
// To change wording, phone numbers, links, towns, etc., edit
// it here. You should not need to touch the components.
//
// Photos: every `photo` field below is left empty on purpose.
// When you have a real image, drop it in /public/images and put
// its path here, like:  photo: "/images/front-porch.jpg"
// While it is empty, the site shows a gray placeholder box.
// ============================================================

// ---------- Business basics ----------
export const business = {
  name: "Painting by Jon",
  owner: "Jon Gordon",
  tagline: "Quality Painting, Fair Price.",
  subtitle: "Over 30 years of interior & exterior painting experience!",
  phone: "+1 (260) 241-7826",
  // the tel: link can't have spaces or brackets, so it's stored separately
  phoneLink: "+12602417826",
  email: "Gordon69jg@gmail.com",
  freeNote: "Feel free to reach out! Questions are FREE!",
  logo: "", // e.g. "/images/logo.png"
};

// ---------- Navigation links (the id must match a section id) ----------
export const navLinks = [
  { label: "Home", id: "home" },
  { label: "Services", id: "services" },
  { label: "Projects", id: "projects" },
  { label: "Reviews", id: "reviews" },
  { label: "About", id: "about" },
  { label: "Service Area", id: "service-area" },
  { label: "Contact", id: "contact" },
];

// ---------- Row of photos under the hero ----------
export const heroPhotos = [
  { photo: "/images/PaintedSiding.jpg", alt: "Freshly painted house siding" },
  { photo: "/images/GarageDoors.jpg", alt: "Freshly painted Garage doors" },
  { photo: "/images/PaintedRailing.jpg", alt: "Painted deck and railing" },
  { photo: "/images/TwoTone.jpg", alt: "Blue accent wall mid-project" },
];

// ---------- Services (the expanding list) ----------
// SAMPLE TEXT: the details below are written from the project
// descriptions. Replace with Jon's own wording.
export const services = [
  {
    title: "Painting",
    details: [
      "Interior and exterior painting",
      "Siding, decks, porches, trim and ceilings",
      "Painted brick and paneling",
    ],
  },
  {
    title: "Drywall Repair",
    details: [
      "Patching holes and cracks",
      "Smoothing and prepping walls so the paint looks right",
    ],
  },
  {
    title: "Pressure Washing",
    details: [
      "Siding, decks and porches",
      "Surface prep before painting or staining",
    ],
  },
  {
    title: "Trim Work",
    details: [
      "Baseboards and trim installed and painted",
      "Siding replacement where needed",
    ],
  },
  {
    title: "Other Services",
    details: [
      "Stone and brick sealing",
      "New flooring installs",
      "Ask Jon about anything else. Questions are free!",
    ],
  },
];

// ---------- Project cards ----------
export const projects = [
  {
    title: "Front Porch Restoration",
    photo: "/images/FrontSteps.png",
    text: "Three days of effort! Pressure wash, scrape, prime, paint and admire! Turned out beautifully.",
  },
  {
    title: "Painted Bricks",
    photo: "/images/PaintedBricks.png",
    text: "Painted paneling. New flooring down, baseboards down, painting the brick looks great!",
  },
  {
    title: "Stone Sealing",
    photo: "/images/StoneSealing.png",
    text: "Sealing stone with a multi-surface invisible dry, Thompson water seal. Brings out some color in the stone too.",
  },
  {
    title: "Painted Siding",
    photo: "/images/PaintedSiding.png",
    text: "Outside pressure washing and painting. About 14 ft of siding replaced.",
  },
  {
    title: "Bright Color Coverup",
    photo: "/images/BrightColorCoverup.png",
    text: "Covering a bright pink color with something much less vibrant!",
  },
];

// ---------- "Insured" section ----------
export const insured = {
  heading: "Painting by Jon is Covered!",
  text: "Fully insured! Your home is safe with me!",
};

// ---------- Trust badges ----------
// `mark` is the short text shown in the placeholder logo circle.
// Swap the href values for the real links.
export const badges = [
  {
    mark: "A+",
    title: "A+ Rating with the Better Business Bureau",
    text: "I have an A+ rating with the Better Business Bureau!",
    linkText: "",
    href: "",
  },
  {
    mark: "N",
    title: "Check me out on Nextdoor!",
    text: "Painting by Jon, +1 (260) 241-7826",
    linkText: "Go to my Nextdoor page!",
    href: "https://nextdoor.com/pages/painting-by-jon-260-241-7826-fort-wayne-in/",
  },
  {
    mark: "f",
    title: "Check me out on Facebook!",
    text: "My Facebook page has a lot of my previous work!",
    linkText: "Painting by Jon on Facebook!",
    href: "https://www.facebook.com/people/Painting-by-Jon/61554562066846/",
  },
  {
    mark: "AC",
    title: "Free Estimates in Allen County!",
    text: "I do free estimates in Allen County!",
    linkText: "",
    href: "",
  },
];

// ---------- Service area ----------
export const serviceArea = {
  intro:
    "I provide professional interior and exterior painting services throughout Fort Wayne and the surrounding communities.",
  towns: [
    "Fort Wayne", "Auburn", "Garrett", "Waterloo", "Kendallville",
    "Huntertown", "Leo-Cedarville", "New Haven", "Woodburn", "Grabill",
    "Churubusco", "Columbia City", "Roanoke", "Ossian", "Bluffton",
    "Decatur", "Monroeville", "Harlan", "Avilla", "LaOtto", "Albion",
    "Hamilton", "Angola", "Hoagland", "Arcola", "Zanesville", "Yoder",
    "Markle",
  ],
  outro: "...and surrounding Northeast Indiana communities.",
};

// ---------- About ----------
export const about = {
  heading: "More about me!",
  intro: "My name is Jon Gordon!",
  text: "I am a second generation interior & exterior painter with 30+ years of experience. I offer many other services in addition to int/ext painting.",
  photo: "/images/JonSelfie.png", // e.g. "/images/jon.jpg"
  // little "stat" pills under the paragraph. Add or remove freely.
  highlights: ["30+ years of experience", "Second generation painter", "Fully insured"],
};

// ---------- Contact ----------
export const contact = {
  heading: "Contact Me!",
};
