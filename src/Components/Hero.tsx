// Hero.tsx
// Opening section: name and contact buttons beside a photo collage,
// with a strip of selling points underneath.

import { about, business, heroPhotos } from "../siteData";
import Photo from "./Photo";

function Hero() {
  return (
    <section id="home" className="hero">
      <div className="container hero-main">
        <div className="row align-items-center g-5">
          <div className="col-12 col-lg-6 hero-copy">
            <h1 className="hero-title">{business.name}</h1>
            <p className="hero-slogan">&ldquo;{business.tagline}&rdquo;</p>
            <p className="hero-subtitle">{business.subtitle}</p>

            <div className="hero-buttons">
              <a className="btn-brand" href={`tel:${business.phoneLink}`}>
                Call {business.phone}
              </a>
              <a className="btn-brand btn-brand-outline" href={`mailto:${business.email}`}>
                Email Jon
              </a>
            </div>

            <p className="hero-note">{business.freeNote}</p>
          </div>

          <div className="col-12 col-lg-6">
            <div className="hero-photos">
              {heroPhotos.map((p) => (
                <Photo key={p.alt} src={p.photo} alt={p.alt} ratio="1 / 1" />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* wording comes from about.highlights in siteData.ts */}
      <ul className="hero-trust">
        {about.highlights.map((h) => (
          <li key={h}>{h}</li>
        ))}
      </ul>
    </section>
  );
}

export default Hero;