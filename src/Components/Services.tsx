// Services.tsx
// "Services I provide!" expanding list (accordion).
// Click a service to open it. Only one is open at a time.

import { useState } from "react";
import { services } from "../siteData";

function Services() {
  // which service is open? (null = none)
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  // clicking the open one closes it, clicking another opens that one
  const toggle = (i: number) => {
    setOpenIndex(openIndex === i ? null : i);
  };

  return (
    <section id="services" className="section section-orange">
      <div className="container">
        <h2 className="text-center">Services I provide!</h2>

        <div className="accordion-list">
          {services.map((service, i) => {
            const isOpen = openIndex === i;
            return (
              <div key={service.title} className={`acc-item ${isOpen ? "is-open" : ""}`}>
                <button
                  type="button"
                  className="acc-header"
                  aria-expanded={isOpen}
                  onClick={() => toggle(i)}
                >
                  <span>{service.title}</span>
                  <span className="acc-chevron" aria-hidden="true">
                    &#8964;
                  </span>
                </button>

                {/* the panel animates open/closed with CSS */}
                <div className="acc-panel">
                  <div className="acc-panel-inner">
                    <ul>
                      {service.details.map((d) => (
                        <li key={d}>{d}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default Services;
