import React from 'react';
import Breadcrumbs from '../components/Breadcrumbs';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useStore } from '../context/StoreContext';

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
  const { cmsContent } = useStore();
  return (
    <PolicyShell
      title="Frequently Asked Questions"
      eyebrow="Collector Support"
      intro="Clear answers regarding original artworks, framing, custom commissions, payments, and insured shipping."
      sections={(cmsContent.faqs || []).map((f) => ({ heading: f.question, body: f.answer }))}
    />
  );
}

export function ShippingPolicyPage() {
  const { cmsContent } = useStore();
  return (
    <PolicyShell
      title="Shipping & Delivery Policy"
      eyebrow="Logistics & Handling"
      intro="We deliver original artworks safely across Pakistan using insured art couriers."
      sections={[
        {
          heading: 'Studio Shipping Policy',
          body: cmsContent.shippingPolicyBody,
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
  const { cmsContent } = useStore();
  return (
    <PolicyShell
      title="Return & Refund Policy"
      eyebrow="Collector Assurance"
      intro="We want you to collect with confidence. Please review our transparent return guidelines below."
      sections={[
        {
          heading: 'Return & Refund Terms',
          body: cmsContent.returnPolicyBody,
        },
        {
          heading: 'Damaged or Incorrect Items',
          body: 'In the rare event an artwork arrives damaged or differs from your order, LUMA covers return shipping and provides a full replacement, repair, or 100% refund.',
        },
      ]}
    />
  );
}

export function PrivacyPolicyPage() {
  const { cmsContent } = useStore();
  return (
    <PolicyShell
      title="Privacy Policy"
      eyebrow="Data Stewardship"
      intro="LUMA collects only the information necessary to process orders, coordinate delivery, and deliver requested updates."
      sections={[
        {
          heading: 'Information & Security',
          body: cmsContent.privacyPolicyBody,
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
  const { cmsContent } = useStore();
  return (
    <PolicyShell
      title="Terms & Conditions"
      eyebrow="Gallery Terms"
      intro="By browsing or purchasing from LUMA Art Gallery & Creative Studio, you agree to the terms outlined below."
      sections={[
        {
          heading: 'Representation, Pricing & Commissions',
          body: cmsContent.termsPolicyBody,
        },
      ]}
    />
  );
}
