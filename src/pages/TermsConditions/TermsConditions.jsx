import React from "react";
import { Link } from "react-router-dom";
import "./TermsConditions.css";

const sections = [
  {
    id: "refund",
    title: "No Refund Policy",
    important: true,
    content: [
      "Once the booking payment is completed, no refund will be provided for customer cancellations, subject to applicable law.",
      "Please confirm your travel dates and booking details before making payment.",
    ],
  },
  {
    id: "rules",
    title: "Cottage Rules and Guest Behaviour",
    important: true,
    content: [
      "Guests must maintain peace and must not disturb other guests or neighbours.",
      "Fighting, abusive behaviour, illegal activities, and creating disturbances are strictly prohibited.",
      "Guests who violate these rules may be asked to leave the cottage immediately without a refund, subject to applicable law.",
    ],
  },
  {
    id: "timing",
    title: "Check-in and Check-out Time",
    important: true,
    content: [
      "Guests can check in at any time during the booked check-in date, including morning, afternoon, or evening.",
      "Standard check-out time is strictly 10:00 AM on the following day.",
      "All guests must vacate the cottage by 10:00 AM. ",
      "Bookings are based on a fixed check-out time and are not valid for 24 hours from the time of arrival.",
    ],
  },
  {
    id: "age",
    title: "Age Restriction and ID Proof",
    important: true,
    content: [
      "Guests below 18 years of age are not permitted to stay at the cottage.",
    ],
  },
  {
    id: "damage",
    title: "Property Damage",
    important: true,
    content: [
      "Guests must take proper care of cottage furniture, equipment, appliances, and other property.",
      "Any damage caused by guests must be paid for by the responsible guest.",
      "Repair or replacement charges may be collected depending on the damage.",
    ],
  },
  {
    id: "acceptance",
    title: "Acceptance of Terms",
    content: [
      "By confirming your booking and proceeding with payment, you acknowledge that you have read and agreed to all the above Terms and Conditions.",
    ],
  },
];

export default function TermsConditions() {
  return (
    <main className="tc-page">
      <div className="tc-hero">
        <div className="tc-hero-inner">
          <Link to="/experience" className="tc-back">
            <span aria-hidden="true">←</span> Back to Experience
          </Link>

          <p className="tc-eyebrow">GUEST RULES & POLICIES</p>

          <h1>Terms &amp; Conditions</h1>

          <p className="tc-subtitle">
            Please read and follow our important booking policies and cottage
            rules before confirming your stay.
          </p>

          <div className="tc-updated">
            <span className="tc-updated-dot" />
            Effective Date: 7 November 2026
          </div>
        </div>
      </div>

      <div className="tc-layout">
        <aside className="tc-sidebar">
          <p className="tc-sidebar-heading">IMPORTANT RULES</p>

          <nav aria-label="Terms and conditions sections">
            {sections.map((section, index) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                className={section.important ? "tc-nav-important" : ""}
              >
                <span>{String(index + 1).padStart(2, "0")}</span>
                {section.title}
              </a>
            ))}
          </nav>
        </aside>

        <article className="tc-main-content">
          <div className="tc-intro-card">
            <div className="tc-intro-icon" aria-hidden="true">
              ✓
            </div>

            <div>
              <h2>Important Guest Information</h2>
              <p>
                Welcome to [Your Website Name]. All guests are required to
                follow our booking policies and cottage rules. Please read these
                conditions carefully before making a reservation.
              </p>
            </div>
          </div>

          <div className="tc-refund-highlight">
            <span className="tc-policy-label">IMPORTANT NOTICE</span>

            <h2>No Refund Policy</h2>

            <p>
              Once payment is completed, customer cancellations are
              non-refundable, subject to applicable law. Please check your
              booking details before payment.
            </p>

            <a href="#refund" className="tc-read-policy">
              Read booking policy
              <span aria-hidden="true"> ↗</span>
            </a>
          </div>

          {sections.map((section, index) => (
            <section
              className={`tc-section ${
                section.important ? "tc-section-important" : ""
              }`}
              id={section.id}
              key={section.id}
            >
              <div className="tc-section-title">
                <span className="tc-section-number">
                  {String(index + 1).padStart(2, "0")}
                </span>

                <h2>{section.title}</h2>
              </div>

              <ul className="tc-list">
                {section.content.map((item, itemIndex) => (
                  <li key={itemIndex}>{item}</li>
                ))}
              </ul>
            </section>
          ))}

          <div className="tc-footer-note">
            <h3>Please Follow Our Rules</h3>
            <p>
              By booking with us, you agree to follow all cottage rules and
              booking conditions. Thank you for your cooperation.
            </p>
          </div>
        </article>
      </div>

      <footer className="tc-bottom">
        <p>
          © {new Date().getFullYear()} [Your Website Name]. All rights reserved.
        </p>
        <Link to="/experience">Return to Experience</Link>
      </footer>
    </main>
  );
}
