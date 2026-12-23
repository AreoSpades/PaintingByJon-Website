// ServiceArea.tsx
// Every town Jon works in, shown as little pill tags.

import { serviceArea } from "../siteData";

function ServiceArea() {
  return (
    <section id="service-area" className="section section-light">
      <div className="container text-center">
        <h2>Service Area</h2>
        <p className="area-intro">{serviceArea.intro}</p>

        <ul className="area-list">
          {serviceArea.towns.map((town) => (
            <li key={town}>{town}</li>
          ))}
        </ul>

        <p className="area-outro">{serviceArea.outro}</p>
      </div>
    </section>
  );
}

export default ServiceArea;
