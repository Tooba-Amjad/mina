import React, { useState } from 'react';
import { Mail, Phone, MapPin, Clock, MessageCircle, CheckCircle2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import Breadcrumbs from '../components/Breadcrumbs';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export default function ContactPage() {
  useDocumentTitle(
    'Contact Us',
    'Get in touch with LUMA Art Gallery & Creative Studio for artwork inquiries, custom commissions, and collaborations.'
  );

  const { submitInquiry, cmsContent } = useStore();
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);

  const faqs = [
    {
      q: 'How long does delivery take across Pakistan?',
      a: 'Ready-to-ship artworks arrive in 3–6 business days in Lahore, Islamabad, and Karachi, and 5–7 days nationwide.',
    },
    {
      q: 'Which payment methods are accepted?',
      a: 'We support Cash on Delivery, Direct Bank Transfer (IBFT), JazzCash, and Easypaisa.',
    },
    {
      q: 'Can I book a private studio viewing?',
      a: 'Yes, private viewings at our Gulberg III studio in Lahore can be scheduled Monday through Saturday.',
    },
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    const next = {};
    if (!form.fullName.trim()) next.fullName = 'Full name is required.';
    if (!form.email.trim() || !form.email.includes('@')) next.email = 'Valid email is required.';
    if (!form.subject.trim()) next.subject = 'Please provide a subject.';
    if (!form.message.trim()) next.message = 'Please write your message.';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    try {
      await submitInquiry(form);
      setSent(true);
      setForm({ fullName: '', email: '', phone: '', subject: '', message: '' });
    } catch {
      // handled via toast
    }
  };

  return (
    <>
      {/* 01. Hero */}
      <section className="section section--white" style={{ borderBottom: 'var(--border-gold)', paddingBlock: '3rem' }}>
        <div className="container">
          <Breadcrumbs items={[{ label: 'Contact Us' }]} />
          <span className="eyebrow" style={{ marginTop: '0.75rem' }}>Concierge &amp; Curatorial Desk</span>
          <h1 style={{ fontSize: 'clamp(2.1rem, 4vw, 3.2rem)', marginBottom: '0.75rem' }}>
            We’d Love To Hear From You.
          </h1>
          <p style={{ color: 'var(--color-charcoal-muted)', maxWidth: '58ch', margin: 0 }}>
            Have a question about an available painting, custom commission dimensions, trade
            collaborations, or shipping? Reach out directly to our studio team.
          </p>
        </div>
      </section>

      <section className="section section--ivory">
        <div className="container">
          <div className="grid-2" style={{ gap: '2.5rem', alignItems: 'start' }}>
            {/* 02. Contact Details & 04. WhatsApp Support & 05. Location */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div className="card-surface">
                <h2 style={{ fontSize: '1.45rem', marginBottom: '1.15rem' }}>Studio Contact Details</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem', fontSize: '0.94rem' }}>
                  <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                    <Mail size={18} color="#681F35" />
                    <span><strong>Email:</strong> {cmsContent.contactEmail}</span>
                  </div>
                  <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                    <Phone size={18} color="#681F35" />
                    <span><strong>Phone &amp; WhatsApp:</strong> {cmsContent.contactPhone}</span>
                  </div>
                  <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                    <MapPin size={18} color="#681F35" style={{ marginTop: '3px', flexShrink: 0 }} />
                    <span><strong>Gallery Studio:</strong> {cmsContent.contactAddress}</span>
                  </div>
                  <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                    <Clock size={18} color="#681F35" />
                    <span><strong>Hours:</strong> {cmsContent.businessHours}</span>
                  </div>
                </div>

                {/* 04. WhatsApp Support */}
                <div style={{ marginTop: '1.5rem', paddingTop: '1.25rem', borderTop: '1px solid rgba(214,185,140,0.45)' }}>
                  <a
                    href="https://wa.me/923008451920"
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn--gold btn--full"
                  >
                    <MessageCircle size={17} /> Chat With Us On WhatsApp
                  </a>
                </div>
              </div>

              {/* 05. Location Map */}
              <div className="card-surface" style={{ padding: 0, overflow: 'hidden' }}>
                <div style={{ padding: '1rem 1.25rem', borderBottom: 'var(--border-gold)' }}>
                  <h3 style={{ fontSize: '1.1rem', margin: 0 }}>Lahore Studio Location</h3>
                </div>
                <div style={{ backgroundColor: '#F8F4EE', padding: '1.5rem', fontSize: '0.88rem', color: 'var(--color-charcoal-muted)' }}>
                  <p style={{ margin: '0 0 0.75rem' }}>
                    <strong>Studio 12, Gulberg III, Lahore</strong> — Open for scheduled private
                    collector viewings and framing consultations.
                  </p>
                  <a
                    href="https://maps.google.com/?q=Gulberg+III+Lahore+Pakistan"
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn--secondary btn--sm"
                  >
                    Open in Google Maps
                  </a>
                </div>
              </div>
            </div>

            {/* 03. Contact Form */}
            <div className="card-surface" style={{ padding: '2rem' }}>
              <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Send a Message</h2>
              <p style={{ color: 'var(--color-charcoal-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                We respond to all studio inquiries within one business day.
              </p>

              {sent ? (
                <div style={{ padding: '1.75rem', backgroundColor: '#F8F4EE', border: 'var(--border-gold)', textAlign: 'center' }}>
                  <CheckCircle2 size={36} color="#2C5E3B" style={{ marginInline: 'auto', marginBottom: '0.65rem' }} />
                  <h3 style={{ fontSize: '1.3rem', marginBottom: '0.35rem' }}>Message Sent</h3>
                  <p style={{ color: 'var(--color-charcoal-muted)', fontSize: '0.9rem', marginBottom: '1.25rem' }}>
                    Thank you for contacting LUMA. A curator will follow up with you shortly.
                  </p>
                  <button type="button" className="btn btn--secondary btn--sm" onClick={() => setSent(false)}>
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div className="field">
                    <label className="field__label">Full Name *</label>
                    <input
                      type="text"
                      className="field__input"
                      value={form.fullName}
                      onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    />
                    {errors.fullName && <span className="field__error">{errors.fullName}</span>}
                  </div>
                  <div className="grid-2" style={{ gap: '1rem' }}>
                    <div className="field">
                      <label className="field__label">Email *</label>
                      <input
                        type="email"
                        className="field__input"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                      />
                      {errors.email && <span className="field__error">{errors.email}</span>}
                    </div>
                    <div className="field">
                      <label className="field__label">Phone</label>
                      <input
                        type="tel"
                        className="field__input"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="field">
                    <label className="field__label">Subject *</label>
                    <input
                      type="text"
                      className="field__input"
                      value={form.subject}
                      onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    />
                    {errors.subject && <span className="field__error">{errors.subject}</span>}
                  </div>
                  <div className="field">
                    <label className="field__label">Message *</label>
                    <textarea
                      rows={4}
                      className="field__textarea"
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                    />
                    {errors.message && <span className="field__error">{errors.message}</span>}
                  </div>
                  <button type="submit" className="btn btn--primary">
                    Send Inquiry
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* 06. FAQs */}
          <div style={{ marginTop: '3.5rem' }}>
            <h2 style={{ fontSize: '1.65rem', marginBottom: '1.25rem' }}>Common Questions</h2>
            <div className="grid-3">
              {faqs.map((f) => (
                <div key={f.q} className="card-surface">
                  <h3 style={{ fontSize: '1.05rem', marginBottom: '0.4rem' }}>{f.q}</h3>
                  <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--color-charcoal-muted)' }}>{f.a}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
