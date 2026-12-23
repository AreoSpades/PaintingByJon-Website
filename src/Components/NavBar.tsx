// NavBar.tsx
// Sticky top bar. Links scroll to the section with the matching id.
// On phones the links hide behind a hamburger button.

import { useState } from "react";
import { business, navLinks } from "../siteData";

function NavBar() {
  // is the mobile menu open?
  const [open, setOpen] = useState(false);

  return (
    <header className="site-nav">
      <div className="container d-flex align-items-center justify-content-between">
        {/* logo / name */}
        <a href="#home" className="nav-brand" onClick={() => setOpen(false)}>
          {business.logo ? (
            <img src={business.logo} alt={business.name} height={44} />
          ) : (
            <span className="nav-logo-placeholder" aria-hidden="true">
              PJ
            </span>
          )}
          <span className="nav-brand-name">{business.name}</span>
        </a>

        {/* links (desktop) / dropdown (mobile) */}
        <nav className={`nav-links ${open ? "is-open" : ""}`}>
          {navLinks.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              onClick={() => setOpen(false)}
            >
              {link.label}
            </a>
          ))}
          <a className="nav-call" href={`tel:${business.phoneLink}`}>
            Call Jon
          </a>
        </nav>

        {/* hamburger button (only visible on phones) */}
        <button
          type="button"
          className="nav-toggle"
          aria-label="Toggle menu"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          <span />
          <span />
          <span />
        </button>
      </div>
    </header>
  );
}

export default NavBar;
