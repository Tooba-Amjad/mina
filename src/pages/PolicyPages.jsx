import React from 'react';
import Breadcrumbs from '../components/Breadcrumbs';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

function PolicyShell({ title, eyebrow, intro, sections }) {
  useDocumentTitle(title, intro);

  return (
    <section className="section section--ivory" style={{ paddingTop: '1.5rem' }}>
      <div className="container container--narrow">
        <Breadcrumbs items={[{ label: title }]} />
        <div className="card-surface" style={{ padding: 'clamp(1.75rem, 4vw, 3rem)', marginTop: '1rem' }}>
          <span className="eyebrow">{eyebrow}</span>
          <h1 style={{ fontSize: 'clamp(1.9rem, 3.5vw, 2.75rem)', marginBottom: '0.75rem' }}>
            {title}
          </h1>
          <p style={{ color: 'var(--color-charcoal-muted)', marginBottom: '2rem', lineHeight: 1.75 }}>
            {intro}
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {sections.map((s) => (
              <div key={s.heading} style={{ borderTop: '1px solid rgba(214, 185, 140, 0.45)', paddingTop: '1.25rem' }}>
                <h2 style={{ fontSize: '1.25rem', marginBottom: '0.45rem' }}>{s.heading}</h2>
                <p style={{ margin: 0, color: 'var(--color-charcoal-muted)', lineHeight: 1.75 }}>
                  {s.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function FaqsPage() {
  return (
    <PolicyShell
      title="Frequently Asked Questions"
      eyebrow="Collector Support"
      intro="Clear answers regarding original artworks, framing, custom commissions, payments, and insured shipping."
      sections={[
        {
          heading: 'Are LUMA paintings original 1-of-1 artworks?',
          body: 'Yes. Artworks labelled "Original" are single-edition hand-painted creations signed by the artist and accompanied by a signed Certificate of Authenticity. Limited Editions are numbered and capped at their stated run.',
        },
        {
          heading: 'How are artworks packaged for delivery across Pakistan?',
          body: 'Every canvas is wrapped in acid-free glassine paper, reinforced with dense foam corner guards, and enclosed in custom double-walled or timber crating.',
        },
        {
          heading: 'Do artworks come ready to hang?',
          body: 'All stretched canvases and framed editions arrive with gallery D-rings or hanging wire installed.',
        },
        {
          heading: 'Can I request bespoke sizes or framing?',
          body: 'Yes. Visit our Custom Order page to specify exact wall measurements, preferred colours, and framing style.',
        },
      ]}
    />
  );
}

export function ShippingPolicyPage() {
  return (
    <PolicyShell
      title="Shipping & Delivery Policy"
      eyebrow="Logistics & Handling"
      intro="We deliver original artworks safely across Pakistan using insured art couriers."
      sections={[
        {
          heading: 'Processing & Dispatch Times',
          body: 'In-stock artworks ship within 2 to 5 business days. Custom framing requests add 2–3 studio days. Commissioned works follow the timeline agreed in your custom proposal.',
        },
        {
          heading: 'Delivery Coverage & Rates',
          body: 'Flat insured gallery delivery is PKR 1,500 nationwide (Lahore, Karachi, Islamabad, Rawalpindi, Faisalabad, Multan, and surrounding cities). Orders above PKR 80,000 qualify for complimentary shipping.',
        },
        {
          heading: 'Transit Inspection',
          body: 'Please inspect the outer crate upon arrival. If any transit damage is visible, photograph the packaging immediately and notify studio@luma-gallery.pk within 24 hours.',
        },
      ]}
    />
  );
}

export function ReturnPolicyPage() {
  return (
    <PolicyShell
      title="Return & Refund Policy"
      eyebrow="Collector Assurance"
      intro="We want you to collect with confidence. Please review our transparent return guidelines below."
      sections={[
        {
          heading: '7-Day Inspection Window',
          body: 'Ready-to-ship standard artworks may be returned within 7 days of delivery provided the piece is unused, unhung, and repacked in its original protective crating.',
        },
        {
          heading: 'Damaged or Incorrect Items',
          body: 'In the rare event an artwork arrives damaged or differs from your order, LUMA covers return shipping and provides a full replacement, repair, or 100% refund.',
        },
        {
          heading: 'Custom Commissions',
          body: 'Because bespoke custom orders are crafted to your exact dimensions and palette with approval checkpoints along the way, they are non-refundable once final approval is given.',
        },
      ]}
    />
  );
}

export function PrivacyPolicyPage() {
  return (
    <PolicyShell
      title="Privacy Policy"
      eyebrow="Data Stewardship"
      intro="LUMA collects only the information necessary to process orders, coordinate delivery, and deliver requested updates."
      sections={[
        {
          heading: 'Information We Collect',
          body: 'We collect your name, email address, phone number, and shipping address exclusively to fulfil artwork orders, respond to inquiries, and manage commission requests.',
        },
        {
          heading: 'Payment Security',
          body: 'LUMA never stores raw debit or credit card details. Online card transactions, when enabled, are processed through certified payment gateway partners.',
        },
        {
          heading: 'Your Rights',
          body: 'You may request access, correction, or deletion of your account and newsletter preferences at any time by writing to studio@luma-gallery.pk.',
        },
      ]}
    />
  );
}

export function TermsPage() {
  return (
    <PolicyShell
      title="Terms & Conditions"
      eyebrow="Gallery Terms"
      intro="By browsing or purchasing from LUMA Art Gallery & Creative Studio, you agree to the terms outlined below."
      sections={[
        {
          heading: 'Artwork Representation & Copyright',
          body: 'All artworks remain the intellectual property of LUMA and the respective artist. Purchasing an original or print transfers physical ownership of the piece, not commercial reproduction rights.',
        },
        {
          heading: 'Pricing & Availability',
          body: 'All listed prices are in Pakistani Rupees (PKR). Original 1-of-1 paintings are subject to prior sale.',
        },
        {
          heading: 'Custom Commission Approvals',
          body: 'Custom commissions commence upon deposit receipt and follow the revision milestones agreed upon in your studio brief.',
        },
      ]}
    />
  );
}
