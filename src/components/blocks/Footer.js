import React from "react";
import Link from "../shared/link";
import navLinks from "./navLinks";
import footerLogo from "../../assets/logo-footer.png";
import "./Footer.css";

const contact = [
  { label: "123 Main Street, Anytown, USA", href: "https://maps.google.com/?q=123+Main+Street" },
  { label: "+1 (123) 456-7890", href: "tel:+11234567890" },
  { label: "info@littlelemon.com", href: "mailto:info@littlelemon.com" },
];

const social = [
  { label: "Facebook", href: "https://www.facebook.com/littlelemon" },
  { label: "Instagram", href: "https://www.instagram.com/littlelemon" },
  { label: "X", href: "https://x.com/littlelemon" },
];

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer__inner container--wide">
        <img
          className="footer__logo"
          src={footerLogo}
          alt="Little Lemon"
          width="162"
          height="279"
        />

        <div className="footer__columns">
          <nav className="footer__column" aria-label="Doormat">
            <h2 className="footer__heading visually-hidden">Navigation</h2>
            <ul className="footer__list">
              {navLinks.map(({ label, href }) => (
                <li key={href}>
                  <Link href={href} variant="footer">{label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="footer__column">
            <h2 className="footer__heading">Contact</h2>
            <ul className="footer__list">
              {contact.map(({ label, href }) => (
                <li key={label}>
                  <Link href={href} variant="footer">{label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer__column">
            <h2 className="footer__heading">Social Media</h2>
            <ul className="footer__list">
              {social.map(({ label, href }) => (
                <li key={label}>
                  {/* Link detects the external origin itself and adds
                      target/rel plus a screen-reader hint. */}
                  <Link href={href} variant="footer">{label}</Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}
