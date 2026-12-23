// Contact.tsx
// Last section: phone, email and the footer line.

import { business, contact } from "../siteData";

// the year for the footer (worked out once, when the page loads)
const thisYear = new Date().getFullYear();

function Contact() {
  return (
    <>
      <section id="contact" className="section section-light">
        <div className="container text-center">
          <h2>{contact.heading}</h2>
          <p className="contact-note">{business.freeNote}</p>

          <div className="contact-cards">
            <a className="contact-card" href={`tel:${business.phoneLink}`}>
              <span className="contact-label">Phone</span>
              <span className="contact-value">{business.phone}</span>
            </a>
            <a className="contact-card" href={`mailto:${business.email}`}>
              <span className="contact-label">Email</span>
              <span className="contact-value">{business.email}</span>
            </a>
          </div>
        </div>
      </section>

      <footer className="site-footer">
        <div className="container text-center">
          &copy; {thisYear} {business.name}. All rights reserved.
        </div>
      </footer>
    </>
  );
}

export default Contact;
