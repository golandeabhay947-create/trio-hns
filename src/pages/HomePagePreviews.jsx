import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Contact from '../components/Contact';
import KeyFeatures from '../components/KeyFeatures';
import TrustedBy from '../components/TrustedBy';
import ProductDemoHub from '../components/demos/ProductDemoHub';
import { submitDemoRequest } from '../lib/submitDemoRequest';
import { modulesData } from '../data/modulesData';
import { testimonialsData } from '../data/testimonialsData';
import TestimonialInteractiveCard from '../components/TestimonialInteractiveCard';
import HomeFaqAccordion from '../components/HomeFaqAccordion';
import './home-page-previews.css';

const WHY_TRIO_ITEMS = [
  {
    title: 'Hospital-Centric Design',
    image: '/assets/images/why-choose/hospital-centric-design.jpg',
    imageAlt: 'Clinical team using a hospital operations dashboard at a nursing station',
    description: 'TRIO HIMS is tailor-engineered for rapid clinical desks, ICU nursing stations, and high-volume emergency wards.'
  },
  {
    title: '10+ Yrs TRIO Trust',
    image: '/assets/images/why-choose/trio-trust.jpg',
    imageAlt: 'Hospital leaders and clinical staff collaborating in a modern hospital',
    description: 'Over a decade of TRIO healthcare technology engineering deployed in 200+ hospitals with 24/7 dedicated implementation support.'
  },
  {
    title: 'Unified Hospital Cloud',
    image: '/assets/images/why-choose/unified-hospital-cloud.jpg',
    imageAlt: 'Connected hospital command centre visualizing clinical data and hospital systems',
    description: 'TRIO unifies 19+ hospital departments into a zero-latency platform with automated bi-directional lab interfacing and 2-way Tally sync.'
  },
  {
    title: 'ABHA & ABDM Compliant',
    image: '/assets/images/why-choose/abha-abdm-compliant.jpg',
    imageAlt: 'Hospital front desk completing a digital patient registration scan',
    description: 'TRIO provides native Ayushman Bharat Digital Mission (ABDM M1–M3) integration, instant ABHA creation, and NABH-ready audit trails.'
  },
];

function PreviewHeading({ id, title, accent, description }) {
  return (
    <div className="home-preview-heading text-center">
      <h2 id={id} className="section-title-google">
        {title} <span className="text-gradient-gemini">{accent}</span>
      </h2>
      {description ? <p className="home-preview-intro">{description}</p> : null}
    </div>
  );
}

function SectionLink({ to, children, className = '' }) {
  return (
    <Link className={`home-preview-cta ${className}`.trim()} to={to}>
      {children}
      <i className="bi bi-arrow-right" aria-hidden="true"></i>
    </Link>
  );
}

export default function HomePagePreviews({ onOpenModal }) {
  const [revealedWhyCard, setRevealedWhyCard] = useState(null);
  const previewTestimonials = testimonialsData.slice(0, 3);
  const abhaModule = modulesData.find((m) => m.id === 19);
  const previewModules = [
    modulesData[0],
    modulesData[1],
    modulesData[2],
    modulesData[5],
    modulesData[6],
    abhaModule || modulesData[3]
  ];

  return (
    <div className="home-previews">
      <section className="home-preview-section home-preview-why" aria-labelledby="home-preview-why-title">
        <div className="container">
          {/* Executive Healthcare Trust Highlights for Hospital Decision Makers */}
          <div className="home-exec-trust-strip mb-4" aria-label="TRIO HIMS Key Healthcare Highlights">
            <div className="home-exec-trust-grid">
              <div className="home-exec-trust-item">
                <div className="home-exec-trust-icon">
                  <i className="bi bi-hospital"></i>
                </div>
                <div>
                  <h4 className="home-exec-trust-title">27+ Unified Modules</h4>
                  <p className="home-exec-trust-desc">Complete OPD, IPD, OT, LIS &amp; Pharmacy integration</p>
                </div>
              </div>
              <div className="home-exec-trust-item">
                <div className="home-exec-trust-icon">
                  <i className="bi bi-cash-stack"></i>
                </div>
                <div>
                  <h4 className="home-exec-trust-title">Zero Revenue Leakage</h4>
                  <p className="home-exec-trust-desc">Cashless TPA claims &amp; 2-way Tally ERP finance sync</p>
                </div>
              </div>
              <div className="home-exec-trust-item">
                <div className="home-exec-trust-icon">
                  <i className="bi bi-shield-check"></i>
                </div>
                <div>
                  <h4 className="home-exec-trust-title">ABDM M1-M3 &amp; NABH Ready</h4>
                  <p className="home-exec-trust-desc">Instant ABHA card creation &amp; clinical audit trails</p>
                </div>
              </div>
              <div className="home-exec-trust-item">
                <div className="home-exec-trust-icon">
                  <i className="bi bi-headset"></i>
                </div>
                <div>
                  <h4 className="home-exec-trust-title">24/7 Dedicated Support</h4>
                  <p className="home-exec-trust-desc">Rapid 5-7 day hospital rollout &amp; 99.98% uptime SLA</p>
                </div>
              </div>
            </div>
          </div>

          <div className="home-why-outer-card">
            <div className="home-preview-heading home-why-heading">
              <div className="home-why-eyebrow" aria-label="Why Choose TRIO">
                <span className="home-why-eyebrow-line" aria-hidden="true"></span>
                <span>WHY CHOOSE</span>
                <span className="home-why-eyebrow-accent">TRIO</span>
                <span className="home-why-eyebrow-line" aria-hidden="true"></span>
              </div>
              <h2 id="home-preview-why-title" className="section-title-google">
                Why Choose <span className="text-gradient-gemini">TRIO</span>
              </h2>
              <p className="home-preview-intro">
                Proven healthcare technology connecting clinical excellence, operational efficiency, and financial security.
              </p>
            </div>

            <div className="home-why-subcards-grid">
              {WHY_TRIO_ITEMS.map((item, idx) => {
                const isRevealed = revealedWhyCard === idx;

                return (
                  <Link
                    to="/why-choose-trio"
                    className={`home-why-subcard${isRevealed ? ' is-revealed' : ''}`}
                    key={item.title}
                    aria-expanded={isRevealed}
                    onFocus={() => setRevealedWhyCard(idx)}
                    onBlur={() => setRevealedWhyCard(null)}
                    onClick={(event) => {
                      const isTouchDevice = window.matchMedia('(hover: none), (pointer: coarse)').matches;

                      if (isTouchDevice && !isRevealed) {
                        event.preventDefault();
                        setRevealedWhyCard(idx);
                      }
                    }}
                  >
                    <img
                      className="home-why-subcard-image"
                      src={item.image}
                      alt={item.imageAlt}
                      loading="lazy"
                      decoding="async"
                    />
                    <div className="home-why-subcard-content">
                      <h3 className="home-why-subcard-title">
                        {item.title}
                      </h3>
                      <p className="home-why-subcard-desc">{item.description}</p>
                    </div>
                  </Link>
                );
              })}
            </div>

            <div className="home-why-cta-wrap home-dual-cta-row text-center">
              <SectionLink to="/why-choose-trio" className="btn-google-pill home-why-cta">
                See Why Choose Us
              </SectionLink>
              {onOpenModal && (
                <button
                  type="button"
                  className="btn-book-demo-pill"
                  onClick={onOpenModal}
                >
                  <i className="bi bi-lightning-charge-fill"></i>
                  <span>Book Free Hospital Demo</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="home-preview-section home-preview-modules" aria-labelledby="home-preview-modules-title">
        <div className="container">
          <div className="home-modules-showcase-container">
            <PreviewHeading
              id="home-preview-modules-title"
              title="Hospital"
              accent="Modules"
              description="Explore TRIO HIMS’s core suite of integrated modules spanning clinical, diagnostic, pharmacy, and administrative departments."
            />
            <div className="home-module-grid-wrap">
              <ul className="home-module-subcards-grid">
                {previewModules.map((module) => (
                  <li className="home-module-subcard" key={module.id}>
                    <Link to={`/modules/${module.id}`} className="home-module-subcard-link">
                      <div className="home-module-subcard-top">
                        <span className="home-module-icon-squircle" aria-hidden="true">
                          <i className={`bx ${module.icon}`}></i>
                        </span>
                        <div className="d-flex align-items-center gap-1">
                          <span className="home-module-category-badge">{module.category}</span>
                          {module.badge && <span className="badge-abha-new">{module.badge}</span>}
                        </div>
                      </div>
                      <h3 className="home-module-subcard-title">
                        {module.shortTitle || module.title}
                      </h3>
                      <p className="home-module-subcard-desc">{module.description}</p>
                      <div className="home-module-subcard-footer">
                        <span className="home-module-explore-label">Explore module</span>
                        <i className="bi bi-arrow-right" aria-hidden="true"></i>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div className="home-preview-actions home-dual-cta-row home-modules-cta-row">
              <SectionLink to="/hospital-modules" className="btn-google-pill">
                See All 19 Modules
              </SectionLink>
              {onOpenModal && (
                <button
                  type="button"
                  className="btn-book-demo-pill"
                  onClick={onOpenModal}
                >
                  <i className="bi bi-calendar2-check"></i>
                  <span>Schedule Module Walkthrough</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      <ProductDemoHub />

      <section className="home-preview-section home-preview-trusted" aria-label="Trusted by healthcare partners">
        <div className="container">
          <div className="home-trusted-animation">
            <TrustedBy showReviews={false} />
          </div>
          <p className="home-preview-intro home-trusted-intro">
            A selection of healthcare organizations featured in the TRIO HIMS partner showcase.
          </p>
          <div className="home-preview-actions">
            <SectionLink to="/trusted-by">Meet Our Healthcare Partners</SectionLink>
          </div>
        </div>
      </section>

      <section className="home-preview-section home-preview-features" aria-label="Key features preview">
        <div className="container">
          <div className="home-features-animation">
            <KeyFeatures preview />
          </div>
          <div className="home-preview-actions">
            <SectionLink to="/key-features">See All Features</SectionLink>
          </div>
        </div>
      </section>

      <section className="home-preview-section home-preview-workflows" aria-labelledby="home-preview-workflows-title">
        <div className="container">
          <PreviewHeading
            id="home-preview-workflows-title"
            title="HIMS Work"
            accent="Flows"
            description="See how TRIO HIMS orchestrates connected outpatient and inpatient clinical pathways across hospital departments without data silos."
          />
          <div className="home-opd-ipd-container">
            <div className="home-opd-ipd-grid">
              {/* OPD Card */}
              <div className="home-opd-ipd-card">
                <div className="home-opd-ipd-card-header">
                  <div className="home-opd-ipd-badge-strip">
                    <span className="home-opd-ipd-tag opd-tag">OPD Clinical Flow</span>
                    <span className="home-opd-ipd-stat"><i className="bi bi-stopwatch"></i> &lt; 4.5 Mins Turnaround</span>
                  </div>
                </div>
                <h3 className="home-opd-ipd-card-title">
                  <i className="bx bx-user-check"></i>
                  Outpatient (OPD) Lifecycle
                </h3>
                <p className="home-opd-ipd-card-desc">
                  Streamlined walk-in and booked patient journey from token generation to e-prescription and billing.
                </p>
                <ul className="home-opd-ipd-steps-list">
                  <li className="home-opd-ipd-step-item">
                    <span className="home-opd-ipd-step-num">01</span>
                    <span>UHID Token Generation &amp; Counter Registration</span>
                  </li>
                  <li className="home-opd-ipd-step-item">
                    <span className="home-opd-ipd-step-num">02</span>
                    <span>Physician Consultation Desk &amp; Vitals Charting</span>
                  </li>
                  <li className="home-opd-ipd-step-item">
                    <span className="home-opd-ipd-step-num">03</span>
                    <span>Investigation Orders Auto-routed to Lab &amp; PACS</span>
                  </li>
                  <li className="home-opd-ipd-step-item">
                    <span className="home-opd-ipd-step-num">04</span>
                    <span>Pharmacy POS Dispensing &amp; Instant Clearance</span>
                  </li>
                </ul>
                <div className="home-opd-ipd-card-footer">
                  <span className="home-opd-ipd-metric-chip">
                    <i className="bi bi-file-earmark-medical me-1"></i> 100% Digital Prescriptions
                  </span>
                  <Link to="/workflows" className="home-opd-ipd-link">
                    <span>View Architecture</span>
                    <i className="bi bi-arrow-right"></i>
                  </Link>
                </div>
              </div>

              {/* IPD Card */}
              <div className="home-opd-ipd-card">
                <div className="home-opd-ipd-card-header">
                  <div className="home-opd-ipd-badge-strip">
                    <span className="home-opd-ipd-tag ipd-tag">IPD Ward Operations</span>
                    <span className="home-opd-ipd-stat"><i className="bi bi-speedometer2"></i> &lt; 90 Sec Admission</span>
                  </div>
                </div>
                <h3 className="home-opd-ipd-card-title">
                  <i className="bx bx-bed"></i>
                  Inpatient (IPD) Protocol
                </h3>
                <p className="home-opd-ipd-card-desc">
                  Complete admission-to-discharge orchestration across nursing stations, OT suites, and insurance claims.
                </p>
                <ul className="home-opd-ipd-steps-list">
                  <li className="home-opd-ipd-step-item">
                    <span className="home-opd-ipd-step-num">01</span>
                    <span>Bed Census Allocation &amp; Admission Tariff Setup</span>
                  </li>
                  <li className="home-opd-ipd-step-item">
                    <span className="home-opd-ipd-step-num">02</span>
                    <span>Ward Nursing Station Intake &amp; Drug Charting</span>
                  </li>
                  <li className="home-opd-ipd-step-item">
                    <span className="home-opd-ipd-step-num">03</span>
                    <span>Clinical Rounds, OT Booking &amp; Surgery Clearance</span>
                  </li>
                  <li className="home-opd-ipd-step-item">
                    <span className="home-opd-ipd-step-num">04</span>
                    <span>Cashless TPA Pre-Auth &amp; Gate Pass Release</span>
                  </li>
                </ul>
                <div className="home-opd-ipd-card-footer">
                  <span className="home-opd-ipd-metric-chip">
                    <i className="bi bi-shield-check me-1"></i> Real-time TPA Insurance Sync
                  </span>
                  <Link to="/workflows" className="home-opd-ipd-link">
                    <span>View Architecture</span>
                    <i className="bi bi-arrow-right"></i>
                  </Link>
                </div>
              </div>
            </div>

            <div className="home-preview-actions home-dual-cta-row mt-3">
              <SectionLink to="/workflows" className="btn-google-pill">
                Explore Full Workflows & Architecture
              </SectionLink>
              {onOpenModal && (
                <button
                  type="button"
                  className="btn-book-demo-pill"
                  onClick={onOpenModal}
                >
                  <i className="bi bi-play-circle-fill"></i>
                  <span>Request Live Workflow Demo</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="home-preview-section home-preview-testimonials" aria-labelledby="home-preview-testimonials-title">
        <div className="container">
          <PreviewHeading
            id="home-preview-testimonials-title"
            title="Clinician"
            accent="Testimonials"
            description="Verified perspectives from leading surgeons, hospital directors, and clinical administrators running TRIO HIMS."
          />
          <div className="home-testimonial-grid">
            {previewTestimonials.map((testimonial) => (
              <TestimonialInteractiveCard
                key={testimonial.id}
                testimonial={testimonial}
              />
            ))}
          </div>
          <div className="home-preview-actions mt-4">
            <SectionLink to="/testimonials" className="btn-google-pill">
              Explore All Hospital Reviews &amp; Stories
            </SectionLink>
          </div>
        </div>
      </section>

      <section className="home-preview-section home-preview-faq" aria-labelledby="home-preview-faq-title">
        <div className="container">
          <PreviewHeading
            id="home-preview-faq-title"
            title="Frequently Asked"
            accent="Questions"
            description="Essential answers regarding hospital deployment speed, clinical staff training, ABDM compliance, and 24/7 technical support."
          />
          <HomeFaqAccordion />
          <div className="home-preview-actions mt-4">
            <SectionLink to="/faq" className="btn-google-pill">
              View All Questions &amp; Implementation Details
            </SectionLink>
          </div>
        </div>
      </section>

      <section className="home-preview-section home-preview-contact" aria-labelledby="home-preview-contact-title">
        <div className="container">
          <PreviewHeading
            id="home-preview-contact-title"
            title="Contact"
            accent="TRIO HIMS"
            description="Ready to modernize your hospital operations? Connect directly with the TRIO healthcare engineering team or schedule a live system walkthrough."
          />
          <div className="home-contact-form-preview">
            <Contact onSubmitRequest={submitDemoRequest} />
          </div>
        </div>
      </section>
    </div>
  );
}
