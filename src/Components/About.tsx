// About.tsx
// "More about me!" with a photo of Jon on the right.

import { about } from "../siteData";
import Photo from "./Photo";

function About() {
  return (
    <section id="about" className="section section-orange">
      <div className="container">
        <div className="row align-items-center g-5">
          {/* text */}
          <div className="col-12 col-md-7">
            <h2>{about.heading}</h2>
            <p className="about-name">{about.intro}</p>
            <p>{about.text}</p>

            <ul className="about-highlights">
              {about.highlights.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
          </div>

          {/* photo */}
          <div className="col-12 col-md-5">
            <Photo src={about.photo} alt="Photo of Jon Gordon" ratio="4 / 5" />
          </div>
        </div>
      </div>
    </section>
  );
}

export default About;
