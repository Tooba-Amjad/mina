import React, { useState } from 'react';
import { Upload, X, CheckCircle2, ArrowDown } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { PREVIOUS_COMMISSIONS } from '../data/catalog';
import Breadcrumbs from '../components/Breadcrumbs';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

export default function CustomOrderPage() {
  useDocumentTitle(
    'Custom Order Commissions',
    'Commission bespoke paintings, abstract works, and custom Islamic calligraphy with LUMA Creative Studio.'
  );

  const { submitCustomOrder, publishedCategories, uploadMediaFile } = useStore();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    category: 'Abstract Art',
    style: '',
    size: '36 × 48 in (Large)',
    colours: '',
    medium: 'Oil & Gold Leaf on Linen',
    quantity: 1,
    budgetRange: 'PKR 45,000 – PKR 80,000',
    ideaDescription: '',
    specialInstructions: '',
    preferredDate: '',
  });

  const [references, setReferences] = useState([]);
  const [uploadError, setUploadError] = useState('');
  const [errors, setErrors] = useState({});
  const [submittedReq, setSubmittedReq] = useState(null);

  const steps = [
    { num: '01', title: 'Share Your Idea', desc: 'Tell us about your space, preferred dimensions, colours, and artistic inspiration.' },
    { num: '02', title: 'Discuss Your Vision', desc: 'Our curator confirms feasibility, pricing, timeline, and revision milestones with you.' },
    { num: '03', title: 'Approve the Proposal', desc: 'Review preliminary composition sketches and palette swatches before studio execution.' },
    { num: '04', title: 'Receive Your Artwork', desc: 'Once approved, your finished piece is signed, framed if requested, and crated to your door.' },
  ];

  const faqs = [
    {
      q: 'Can I request an original design?',
      a: 'Yes. Every commission is created from scratch for your interior or personal brief, never reproduced as a mass print.',
    },
    {
      q: 'Can I choose the canvas size?',
      a: 'You may choose standard gallery dimensions or request exact custom wall measurements in inches or centimetres.',
    },
    {
      q: 'How is price calculated?',
      a: 'Pricing is confirmed with you upfront based on canvas dimensions, medium complexity (such as 24k gold leaf), and framing choice.',
    },
    {
      q: 'What is the expected timeline?',
      a: 'Most commissions require 2 to 4 weeks depending on drying times for oil pigments and plaster reliefs.',
    },
    {
      q: 'Are revisions available?',
      a: 'Yes—we share composition studies and studio progress photos at two checkpoints so subtle adjustments are approved before sealing.',
    },
    {
      q: 'How do I pay?',
      a: 'Once your proposal is approved, a 50% studio deposit initiates work via bank transfer, JazzCash, or Easypaisa, with the balance on completion.',
    },
  ];

  const handleFileUpload = async (e) => {
    setUploadError('');
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    for (const file of files) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        setUploadError('Only JPG, PNG, or WEBP reference images are accepted.');
        continue;
      }
      if (file.size > MAX_FILE_BYTES) {
        setUploadError(`"${file.name}" exceeds the 5 MB per-image limit.`);
        continue;
      }
      try {
        const uploaded = await uploadMediaFile(file, file.name);
        setReferences((prev) => [
          ...prev.slice(0, 3),
          { name: file.name, size: file.size, dataUrl: uploaded.url },
        ]);
      } catch {
        setUploadError(`Could not upload "${file.name}".`);
      }
    }
    e.target.value = '';
  };

  const validate = () => {
    const next = {};
    if (!form.fullName.trim()) next.fullName = 'Full name is required.';
    if (!form.email.trim() || !form.email.includes('@')) next.email = 'Valid email is required.';
    if (!form.phone.trim()) next.phone = 'Phone or WhatsApp number is required.';
    if (!form.ideaDescription.trim() || form.ideaDescription.trim().length < 15) {
      next.ideaDescription = 'Please describe your vision (at least 15 characters).';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      const req = await submitCustomOrder({ ...form, references });
      setSubmittedReq(req);
    } catch {
      return;
    }
    setForm({
      fullName: '',
      email: '',
      phone: '',
      category: 'Abstract Art',
      style: '',
      size: '36 × 48 in (Large)',
      colours: '',
      medium: 'Oil & Gold Leaf on Linen',
      quantity: 1,
      budgetRange: 'PKR 45,000 – PKR 80,000',
      ideaDescription: '',
      specialInstructions: '',
      preferredDate: '',
    });
    setReferences([]);
  };

  return (
    <>
      {/* 01. Hero */}
      <section
        style={{
          backgroundColor: 'var(--color-charcoal)',
          color: 'var(--color-warm-ivory)',
          paddingBlock: 'clamp(3rem, 6vw, 5rem)',
          borderBottom: '2px solid var(--color-champagne-gold)',
        }}
      >
        <div className="container">
          <div className="grid-2" style={{ alignItems: 'center', gap: '2.5rem' }}>
            <div>
              <span className="eyebrow" style={{ color: 'var(--color-champagne-gold)' }}>
                LUMA Bespoke Studio
              </span>
              <h1 style={{ fontSize: 'clamp(2.1rem, 4vw, 3.4rem)', color: '#F1E8DC', marginBottom: '1rem' }}>
                Let’s Create Something Unique.
              </h1>
              <p style={{ color: 'rgba(241, 232, 220, 0.84)', lineHeight: 1.8, marginBottom: '1.75rem', maxWidth: '52ch' }}>
                Work directly with LUMA’s painters and calligraphers to commission an artwork
                tailored to your architecture, palette, and story.
              </p>
              <a href="#custom-order-form" className="btn btn--gold">
                Start Your Custom Order <ArrowDown size={16} />
              </a>
            </div>
            <div style={{ border: '1px solid rgba(214, 185, 140, 0.5)', overflow: 'hidden' }}>
              <img
                src="/images/art-calligraphy.jpg"
                alt="LUMA Custom Commission Studio"
                style={{ width: '100%', maxHeight: '320px', objectFit: 'cover' }}
              />
            </div>
          </div>
        </div>
      </section>

      <div className="container">
        <Breadcrumbs items={[{ label: 'Custom Order' }]} />
      </div>

      {/* 02. How It Works */}
      <section className="section section--white" style={{ paddingTop: '2rem' }}>
        <div className="container">
          <div className="section-header section-header--center">
            <span className="eyebrow">Commission Process</span>
            <h2 className="section-title">How It Works</h2>
            <p className="section-subtitle">
              Pricing, completion timing, and revision checkpoints are always confirmed directly with
              you before studio work begins.
            </p>
          </div>

          <div className="grid-4">
            {steps.map((s) => (
              <div key={s.num} className="card-surface" style={{ backgroundColor: '#F8F4EE' }}>
                <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.65rem', color: '#D6B98C', fontWeight: 600, marginBottom: '0.5rem' }}>
                  {s.num}
                </div>
                <h3 style={{ fontSize: '1.15rem', marginBottom: '0.45rem' }}>{s.title}</h3>
                <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--color-charcoal-muted)' }}>
                  {s.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 03. Custom Order Form */}
      <section id="custom-order-form" className="section section--ivory">
        <div className="container container--narrow">
          <div className="card-surface" style={{ padding: 'clamp(1.75rem, 4vw, 3rem)' }}>
            <span className="eyebrow">Commission Brief</span>
            <h2 className="section-title" style={{ marginBottom: '0.4rem' }}>
              Custom Artwork Request Form
            </h2>
            <p style={{ color: 'var(--color-charcoal-muted)', marginBottom: '2rem', fontSize: '0.94rem' }}>
              Complete the details below. Our curatorial team receives your brief directly in the
              LUMA studio dashboard and responds within 24 business hours.
            </p>

            {submittedReq ? (
              <div
                style={{
                  padding: '2rem',
                  backgroundColor: '#F8F4EE',
                  border: '1px solid var(--color-champagne-gold)',
                  textAlign: 'center',
                }}
              >
                <CheckCircle2 size={40} color="#2C5E3B" style={{ marginInline: 'auto', marginBottom: '0.75rem' }} />
                <h3 style={{ fontSize: '1.5rem', marginBottom: '0.4rem' }}>
                  Commission Request Received ({submittedReq.id})
                </h3>
                <p style={{ color: 'var(--color-charcoal-muted)', maxWidth: '50ch', marginInline: 'auto', marginBottom: '1.5rem' }}>
                  Thank you, <strong>{submittedReq.fullName}</strong>. We have logged your brief for{' '}
                  <strong>{submittedReq.category}</strong> and will contact you at{' '}
                  <strong>{submittedReq.email}</strong> with a formal quote and timeline.
                </p>
                <button
                  type="button"
                  className="btn btn--secondary"
                  onClick={() => setSubmittedReq(null)}
                >
                  Submit Another Request
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div>
                  <h3 style={{ fontSize: '1.15rem', marginBottom: '0.85rem', borderBottom: '1px solid rgba(214,185,140,0.45)', paddingBottom: '0.4rem' }}>
                    1. Customer Details
                  </h3>
                  <div className="grid-3" style={{ gap: '1rem' }}>
                    <div className="field">
                      <label className="field__label">Full Name *</label>
                      <input
                        type="text"
                        className="field__input"
                        value={form.fullName}
                        onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                        placeholder="e.g. Ayesha Kamran"
                      />
                      {errors.fullName && <span className="field__error">{errors.fullName}</span>}
                    </div>
                    <div className="field">
                      <label className="field__label">Email Address *</label>
                      <input
                        type="email"
                        className="field__input"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        placeholder="you@example.com"
                      />
                      {errors.email && <span className="field__error">{errors.email}</span>}
                    </div>
                    <div className="field">
                      <label className="field__label">Phone / WhatsApp *</label>
                      <input
                        type="tel"
                        className="field__input"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        placeholder="+92 300 0000000"
                      />
                      {errors.phone && <span className="field__error">{errors.phone}</span>}
                    </div>
                  </div>
                </div>

                <div>
                  <h3 style={{ fontSize: '1.15rem', marginBottom: '0.85rem', borderBottom: '1px solid rgba(214,185,140,0.45)', paddingBottom: '0.4rem' }}>
                    2. Artwork Specifications
                  </h3>
                  <div className="grid-2" style={{ gap: '1rem' }}>
                    <div className="field">
                      <label className="field__label">Category</label>
                      <select
                        className="field__select"
                        value={form.category}
                        onChange={(e) => setForm({ ...form, category: e.target.value })}
                      >
                        {publishedCategories.map((c) => (
                          <option key={c.slug} value={c.name}>{c.name}</option>
                        ))}
                      </select>
                    </div>
                    <div className="field">
                      <label className="field__label">Preferred Style</label>
                      <input
                        type="text"
                        className="field__input"
                        value={form.style}
                        onChange={(e) => setForm({ ...form, style: e.target.value })}
                        placeholder="e.g. Textured Impasto, Modern Thuluth"
                      />
                    </div>
                    <div className="field">
                      <label className="field__label">Dimensions / Size</label>
                      <input
                        type="text"
                        className="field__input"
                        value={form.size}
                        onChange={(e) => setForm({ ...form, size: e.target.value })}
                        placeholder="e.g. 40 × 60 inches"
                      />
                    </div>
                    <div className="field">
                      <label className="field__label">Colour Palette</label>
                      <input
                        type="text"
                        className="field__input"
                        value={form.colours}
                        onChange={(e) => setForm({ ...form, colours: e.target.value })}
                        placeholder="e.g. Deep Burgundy, Warm Ivory, Champagne Gold"
                      />
                    </div>
                    <div className="field">
                      <label className="field__label">Medium / Material</label>
                      <select
                        className="field__select"
                        value={form.medium}
                        onChange={(e) => setForm({ ...form, medium: e.target.value })}
                      >
                        <option>Oil &amp; Gold Leaf on Linen</option>
                        <option>Acrylic &amp; Mineral Ink on Canvas</option>
                        <option>Textured Lime Plaster Relief</option>
                        <option>Mixed Media on Birch Panel</option>
                      </select>
                    </div>
                    <div className="grid-2" style={{ gap: '0.75rem' }}>
                      <div className="field">
                        <label className="field__label">Quantity</label>
                        <input
                          type="number"
                          min={1}
                          max={20}
                          className="field__input"
                          value={form.quantity}
                          onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) || 1 })}
                        />
                      </div>
                      <div className="field">
                        <label className="field__label">Budget Range</label>
                        <select
                          className="field__select"
                          value={form.budgetRange}
                          onChange={(e) => setForm({ ...form, budgetRange: e.target.value })}
                        >
                          <option>PKR 25,000 – PKR 45,000</option>
                          <option>PKR 45,000 – PKR 80,000</option>
                          <option>PKR 80,000 – PKR 140,000</option>
                          <option>PKR 140,000+</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 style={{ fontSize: '1.15rem', marginBottom: '0.85rem', borderBottom: '1px solid rgba(214,185,140,0.45)', paddingBottom: '0.4rem' }}>
                    3. Reference Images &amp; Project Details
                  </h3>

                  <div className="field" style={{ marginBottom: '1rem' }}>
                    <label className="field__label">
                      Upload Inspiration Images (JPG, PNG, WEBP — max 5 MB each)
                    </label>
                    <label
                      style={{
                        border: '1.5px dashed rgba(104, 31, 53, 0.4)',
                        backgroundColor: '#F8F4EE',
                        padding: '1.25rem',
                        textAlign: 'center',
                        cursor: 'pointer',
                        display: 'block',
                        borderRadius: '4px',
                      }}
                    >
                      <Upload size={20} color="#681F35" style={{ marginInline: 'auto', marginBottom: '0.35rem' }} />
                      <div style={{ fontSize: '0.88rem', color: 'var(--color-charcoal)' }}>
                        Click to select up to 4 inspiration or wall photos
                      </div>
                      <input
                        type="file"
                        accept=".jpg,.jpeg,.png,.webp"
                        multiple
                        onChange={handleFileUpload}
                        style={{ display: 'none' }}
                      />
                    </label>
                    {uploadError && <span className="field__error">{uploadError}</span>}
                    {references.length > 0 && (
                      <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.75rem', flexWrap: 'wrap' }}>
                        {references.map((ref, idx) => (
                          <div key={ref.name + idx} style={{ position: 'relative', width: '80px', height: '80px', border: 'var(--border-gold)' }}>
                            <img src={ref.dataUrl} alt={ref.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            <button
                              type="button"
                              aria-label="Remove uploaded image"
                              onClick={() => setReferences((prev) => prev.filter((_, i) => i !== idx))}
                              style={{
                                position: 'absolute',
                                top: '-6px',
                                right: '-6px',
                                width: '20px',
                                height: '20px',
                                borderRadius: '50%',
                                border: 'none',
                                backgroundColor: '#681F35',
                                color: '#FFF',
                                cursor: 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                              }}
                            >
                              <X size={12} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="field" style={{ marginBottom: '1rem' }}>
                    <label className="field__label">Idea Description *</label>
                    <textarea
                      rows={4}
                      className="field__textarea"
                      value={form.ideaDescription}
                      onChange={(e) => setForm({ ...form, ideaDescription: e.target.value })}
                      placeholder="Describe the mood, subject, room lighting, or specific verse/text you envision..."
                    />
                    {errors.ideaDescription && <span className="field__error">{errors.ideaDescription}</span>}
                  </div>

                  <div className="grid-2" style={{ gap: '1rem' }}>
                    <div className="field">
                      <label className="field__label">Special Instructions (Framing, Hanging, etc.)</label>
                      <input
                        type="text"
                        className="field__input"
                        value={form.specialInstructions}
                        onChange={(e) => setForm({ ...form, specialInstructions: e.target.value })}
                        placeholder="e.g. Champagne brass floater frame"
                      />
                    </div>
                    <div className="field">
                      <label className="field__label">Preferred Completion Date</label>
                      <input
                        type="date"
                        className="field__input"
                        value={form.preferredDate}
                        onChange={(e) => setForm({ ...form, preferredDate: e.target.value })}
                      />
                    </div>
                  </div>
                </div>

                <button type="submit" className="btn btn--primary btn--full">
                  Submit Custom Order Request
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* 04. Previous Custom Work */}
      <section className="section section--white">
        <div className="container">
          <div className="section-header section-header--center">
            <span className="eyebrow">Commission Archive</span>
            <h2 className="section-title">Previous Custom Work</h2>
            <p className="section-subtitle">
              Selected commissioned works displayed with collector permission.
            </p>
          </div>

          <div className="grid-3">
            {PREVIOUS_COMMISSIONS.map((item) => (
              <article key={item.id} className="product-card">
                <div style={{ aspectRatio: '4 / 3', overflow: 'hidden' }}>
                  <img src={item.image} alt={item.title} className="product-card__img" />
                </div>
                <div className="product-card__body">
                  <span className="product-card__category">{item.medium}</span>
                  <h3 className="product-card__title">{item.title}</h3>
                  <span className="product-card__artist">{item.clientNote}</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 05. Custom Order FAQs */}
      <section className="section section--ivory">
        <div className="container container--narrow">
          <div className="section-header section-header--center">
            <span className="eyebrow">Commission Guide</span>
            <h2 className="section-title">Custom Order FAQs</h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {faqs.map((f) => (
              <div key={f.q} className="card-surface" style={{ padding: '1.25rem 1.5rem' }}>
                <h3 style={{ fontSize: '1.08rem', marginBottom: '0.4rem' }}>{f.q}</h3>
                <p style={{ margin: 0, color: 'var(--color-charcoal-muted)', fontSize: '0.92rem' }}>{f.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
