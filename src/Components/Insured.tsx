// Insured.tsx
// "Fully insured" banner plus the row of trust badges
// (BBB, Nextdoor, Facebook, Free Estimates).

import { useState } from "react";
import { badges, insured } from "../siteData";

// logo file for each badge, matched by its `mark` in siteData.ts.
// Put the files in public/images/ (or change the paths here).
const logos: Record<string, string> = {
  "A+": "/images/BBB.png",
  N: "/images/Nextdoor.png",
  f: "/images/Facebook.png",
  AC: "/images/Estimate.png",
};

// shows the logo, or the old circle if the file is missing
function BadgeMark({ mark }: { mark: string }) {
  const [failed, setFailed] = useState(false);
  const src = logos[mark];

  if (src && !failed) {
    return <img className="badge-logo" src={src} alt="" width={64} height={64} onError={() => setFailed(true)} />;
  }
  return (
    <div className="badge-mark" aria-hidden="true">
      {mark}
    </div>
  );
}

function Insured() {
  return (
    <section id="trust" className="section section-orange">
      <div className="container">
        {/* ---------- insured banner ---------- */}
        <div className="row align-items-center g-4 insured-row">
          <div className="col-12 col-md-5 text-center">
            {/* simple shield drawn in SVG; swap for a real image anytime */}
            <svg
              className="insured-shield"
              viewBox="0 0 200 230"
              role="img"
              aria-label="Insured"
            >
              <path
                d="M100 8 L186 36 V108 C186 164 148 204 100 222 C52 204 14 164 14 108 V36 Z"
                fill="#7ddb5a"
                stroke="#1b1b1b"
                strokeWidth="8"
                strokeLinejoin="round"
              />
              <text
                x="100"
                y="124"
                textAnchor="middle"
                fontFamily="Bangers, Impact, sans-serif"
                fontSize="32"
                textLength="140"
                lengthAdjust="spacingAndGlyphs"
                fill="#1b1b1b"
                transform="rotate(-8 100 112)"
              >
                INSURED!
              </text>
            </svg>
          </div>
          <div className="col-12 col-md-7">
            <h2>{insured.heading}</h2>
            <p className="insured-text">{insured.text}</p>
          </div>
        </div>

        {/* ---------- trust badges ---------- */}
        <div className="row g-4 badge-row">
          {badges.map((b) => (
            <div key={b.title} className="col-12 col-sm-6 col-lg-3">
              <div className="badge-card">
                <BadgeMark mark={b.mark} />
                <h3>{b.title}</h3>
                <p>{b.text}</p>
                {/* only show a link if one was provided in siteData.ts */}
                {b.href && (
                  <a href={b.href} className="badge-link" target="_blank" rel="noreferrer">
                    {b.linkText} &rarr;
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Insured;