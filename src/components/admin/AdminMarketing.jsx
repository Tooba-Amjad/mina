import React, { useState } from 'react';
import { Upload, Trash2, Copy, Check } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export function AdminPromotionsSection() {
  const { coupons, banners, categories, adminAddCoupon, adminToggleCoupon, adminSaveBanner } = useStore();

  const [couponForm, setCouponForm] = useState({
    code: '',
    campaignName: '',
    type: 'percent',
    value: 10,
    minSubtotal: 0,
    maxDiscount: 25000,
    usageLimit: 50,
    perCustomerLimit: 1,
    startDate: '2026-12-01',
    expiryDate: '2027-06-30',
    applicableCategory: 'All',
    description: '',
  });

  const [bannerForm, setBannerForm] = useState(
    banners[0] || {
      id: null,
      title: '',
      heading: '',
      description: '',
      image: '/images/hero-gallery.jpg',
      ctaLabel: 'Explore',
      destinationUrl: '/shop',
      startDate: '2026-12-01',
      endDate: '2027-03-31',
      active: true,
    }
  );

  const handleAddCoupon = (e) => {
    e.preventDefault();
    if (!couponForm.code.trim()) return;
    adminAddCoupon({
      ...couponForm,
      value: Number(couponForm.value) || 10,
      minSubtotal: Number(couponForm.minSubtotal) || 0,
      maxDiscount: Number(couponForm.maxDiscount) || 0,
      usageLimit: Number(couponForm.usageLimit) || 50,
      perCustomerLimit: Number(couponForm.perCustomerLimit) || 1,
      description: couponForm.description || `${couponForm.campaignName || couponForm.code}`,
    });
    setCouponForm({ ...couponForm, code: '', campaignName: '', description: '' });
  };

  const handleSaveBanner = (e) => {
    e.preventDefault();
    if (!bannerForm.heading.trim()) return;
    adminSaveBanner(bannerForm);
  };

  return (
    <div className="grid-2" style={{ gap: '1.5rem', alignItems: 'start' }}>
      {/* Coupons */}
      <div className="card-surface">
        <h2 style={{ fontSize: '1.35rem', marginBottom: '1rem' }}>Discounts &amp; Coupons</h2>
        <form onSubmit={handleAddCoupon} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.25rem', paddingBottom: '1rem', borderBottom: '1px solid rgba(214,185,140,0.45)' }}>
          <div className="grid-2" style={{ gap: '0.6rem' }}>
            <input type="text" className="field__input" placeholder="Code (e.g. WINTER15)" value={couponForm.code} onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value })} />
            <input type="text" className="field__input" placeholder="Campaign Name" value={couponForm.campaignName} onChange={(e) => setCouponForm({ ...couponForm, campaignName: e.target.value })} />
            <select className="field__select" value={couponForm.type} onChange={(e) => setCouponForm({ ...couponForm, type: e.target.value })}>
              <option value="percent">Percentage (%)</option>
              <option value="fixed">Fixed Amount (PKR)</option>
              <option value="shipping">Free Shipping</option>
            </select>
            <input type="number" className="field__input" placeholder="Value" value={couponForm.value} onChange={(e) => setCouponForm({ ...couponForm, value: e.target.value })} />
            <input type="number" className="field__input" placeholder="Min Order (PKR)" value={couponForm.minSubtotal} onChange={(e) => setCouponForm({ ...couponForm, minSubtotal: e.target.value })} />
            <input type="number" className="field__input" placeholder="Usage Limit" value={couponForm.usageLimit} onChange={(e) => setCouponForm({ ...couponForm, usageLimit: e.target.value })} />
            <input type="date" className="field__input" value={couponForm.startDate} onChange={(e) => setCouponForm({ ...couponForm, startDate: e.target.value })} />
            <input type="date" className="field__input" value={couponForm.expiryDate} onChange={(e) => setCouponForm({ ...couponForm, expiryDate: e.target.value })} />
          </div>
          <select className="field__select" value={couponForm.applicableCategory} onChange={(e) => setCouponForm({ ...couponForm, applicableCategory: e.target.value })}>
            <option value="All">All Categories</option>
            {categories.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
          </select>
          <button type="submit" className="btn btn--primary btn--sm">Save Coupon</button>
        </form>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
          {coupons.map((c) => (
            <div key={c.code} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', backgroundColor: '#F8F4EE', border: 'var(--border-gold)' }}>
              <div>
                <strong style={{ color: 'var(--color-burgundy)' }}>{c.code}</strong> &bull; <span style={{ fontSize: '0.82rem' }}>{c.campaignName || c.description}</span>
                <div style={{ fontSize: '0.76rem', color: 'var(--color-charcoal-muted)' }}>
                  Used: {c.usedCount || 0}/{c.usageLimit || '∞'} &bull; Scope: {c.applicableCategory || 'All'} &bull; Expires: {c.expiryDate || 'None'}
                </div>
              </div>
              <button type="button" className={`btn btn--sm ${c.active ? 'btn--primary' : 'btn--ghost'}`} onClick={() => adminToggleCoupon(c.code)}>
                {c.active ? 'Active' : 'Inactive'}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Promotional Banners */}
      <div className="card-surface">
        <h2 style={{ fontSize: '1.35rem', marginBottom: '1rem' }}>Promotional Banners</h2>
        <form onSubmit={handleSaveBanner} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <input type="text" className="field__input" placeholder="Banner Title" value={bannerForm.title} onChange={(e) => setBannerForm({ ...bannerForm, title: e.target.value })} />
          <input type="text" className="field__input" placeholder="Heading" value={bannerForm.heading} onChange={(e) => setBannerForm({ ...bannerForm, heading: e.target.value })} />
          <textarea rows={2} className="field__textarea" placeholder="Description" value={bannerForm.description} onChange={(e) => setBannerForm({ ...bannerForm, description: e.target.value })} />
          <div className="grid-2" style={{ gap: '0.6rem' }}>
            <input type="text" className="field__input" placeholder="CTA Label" value={bannerForm.ctaLabel} onChange={(e) => setBannerForm({ ...bannerForm, ctaLabel: e.target.value })} />
            <input type="text" className="field__input" placeholder="Destination URL" value={bannerForm.destinationUrl} onChange={(e) => setBannerForm({ ...bannerForm, destinationUrl: e.target.value })} />
            <input type="date" className="field__input" value={bannerForm.startDate} onChange={(e) => setBannerForm({ ...bannerForm, startDate: e.target.value })} />
            <input type="date" className="field__input" value={bannerForm.endDate} onChange={(e) => setBannerForm({ ...bannerForm, endDate: e.target.value })} />
          </div>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.84rem' }}>
            <input type="checkbox" checked={bannerForm.active} onChange={(e) => setBannerForm({ ...bannerForm, active: e.target.checked })} />
            Banner Active on Homepage
          </label>
          <button type="submit" className="btn btn--primary btn--sm">Publish Banner</button>
        </form>
      </div>
    </div>
  );
}

export function AdminCmsSection() {
  const { cmsContent, adminUpdateCms } = useStore();
  const [draft, setDraft] = useState(cmsContent);
  const [subTab, setSubTab] = useState('home'); // 'home' | 'pages' | 'faqs'

  const handlePublish = (e) => {
    e.preventDefault();
    adminUpdateCms(draft);
  };

  return (
    <form onSubmit={handlePublish} className="card-surface" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div>
          <h2 style={{ fontSize: '1.35rem', margin: 0 }}>Website Content Management (CMS)</h2>
          <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--color-charcoal-muted)' }}>
            Changes published here sync immediately with the live LUMA storefront.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.45rem' }}>
          <button type="button" className={`btn btn--sm ${subTab === 'home' ? 'btn--primary' : 'btn--ghost'}`} onClick={() => setSubTab('home')}>Homepage</button>
          <button type="button" className={`btn btn--sm ${subTab === 'pages' ? 'btn--primary' : 'btn--ghost'}`} onClick={() => setSubTab('pages')}>About, Contact &amp; Policies</button>
          <button type="button" className={`btn btn--sm ${subTab === 'faqs' ? 'btn--primary' : 'btn--ghost'}`} onClick={() => setSubTab('faqs')}>FAQs</button>
        </div>
      </div>

      {subTab === 'home' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          <div className="field">
            <label className="field__label">Announcement Bar Text</label>
            <input type="text" className="field__input" value={draft.announcementText} onChange={(e) => setDraft({ ...draft, announcementText: e.target.value })} />
          </div>
          <div className="grid-2" style={{ gap: '0.85rem' }}>
            <div className="field">
              <label className="field__label">Hero Headline</label>
              <input type="text" className="field__input" value={draft.heroHeadline} onChange={(e) => setDraft({ ...draft, heroHeadline: e.target.value })} />
            </div>
            <div className="field">
              <label className="field__label">Hero Image Path</label>
              <input type="text" className="field__input" value={draft.heroImage} onChange={(e) => setDraft({ ...draft, heroImage: e.target.value })} />
            </div>
          </div>
          <div className="field">
            <label className="field__label">Hero Supporting Copy</label>
            <textarea rows={2} className="field__textarea" value={draft.heroSupportingCopy} onChange={(e) => setDraft({ ...draft, heroSupportingCopy: e.target.value })} />
          </div>
          <div className="grid-2" style={{ gap: '0.85rem' }}>
            <div className="field">
              <label className="field__label">Brand Intro Heading</label>
              <input type="text" className="field__input" value={draft.brandIntroHeading} onChange={(e) => setDraft({ ...draft, brandIntroHeading: e.target.value })} />
            </div>
            <div className="field">
              <label className="field__label">Custom Promo Heading</label>
              <input type="text" className="field__input" value={draft.customPromoHeading} onChange={(e) => setDraft({ ...draft, customPromoHeading: e.target.value })} />
            </div>
          </div>
          <div className="field">
            <label className="field__label">Brand Intro Copy</label>
            <textarea rows={2} className="field__textarea" value={draft.brandIntroCopy} onChange={(e) => setDraft({ ...draft, brandIntroCopy: e.target.value })} />
          </div>
        </div>
      )}

      {subTab === 'pages' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          <div className="grid-2" style={{ gap: '0.85rem' }}>
            <div className="field">
              <label className="field__label">Contact Email</label>
              <input type="email" className="field__input" value={draft.contactEmail} onChange={(e) => setDraft({ ...draft, contactEmail: e.target.value })} />
            </div>
            <div className="field">
              <label className="field__label">Phone / WhatsApp</label>
              <input type="text" className="field__input" value={draft.contactPhone} onChange={(e) => setDraft({ ...draft, contactPhone: e.target.value })} />
            </div>
            <div className="field">
              <label className="field__label">Studio Address</label>
              <input type="text" className="field__input" value={draft.contactAddress} onChange={(e) => setDraft({ ...draft, contactAddress: e.target.value })} />
            </div>
            <div className="field">
              <label className="field__label">Business Hours</label>
              <input type="text" className="field__input" value={draft.businessHours} onChange={(e) => setDraft({ ...draft, businessHours: e.target.value })} />
            </div>
          </div>
          <div className="field">
            <label className="field__label">About Us — Our Story</label>
            <textarea rows={2} className="field__textarea" value={draft.aboutStory} onChange={(e) => setDraft({ ...draft, aboutStory: e.target.value })} />
          </div>
          <div className="field">
            <label className="field__label">Shipping Policy Summary</label>
            <textarea rows={2} className="field__textarea" value={draft.shippingPolicyBody} onChange={(e) => setDraft({ ...draft, shippingPolicyBody: e.target.value })} />
          </div>
          <div className="field">
            <label className="field__label">Return &amp; Refund Policy Summary</label>
            <textarea rows={2} className="field__textarea" value={draft.returnPolicyBody} onChange={(e) => setDraft({ ...draft, returnPolicyBody: e.target.value })} />
          </div>
        </div>
      )}

      {subTab === 'faqs' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          {(draft.faqs || []).map((faq, idx) => (
            <div key={faq.id} style={{ padding: '0.85rem', backgroundColor: '#F8F4EE', border: 'var(--border-gold)', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <input
                type="text"
                className="field__input"
                value={faq.question}
                onChange={(e) => {
                  const next = [...draft.faqs];
                  next[idx] = { ...next[idx], question: e.target.value };
                  setDraft({ ...draft, faqs: next });
                }}
              />
              <textarea
                rows={2}
                className="field__textarea"
                value={faq.answer}
                onChange={(e) => {
                  const next = [...draft.faqs];
                  next[idx] = { ...next[idx], answer: e.target.value };
                  setDraft({ ...draft, faqs: next });
                }}
              />
            </div>
          ))}
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button type="submit" className="btn btn--primary btn--sm">
          <Check size={14} /> Publish CMS Changes Live
        </button>
      </div>
    </form>
  );
}

export function AdminMediaSection() {
  const { mediaLibrary, uploadMediaFile, adminUpdateMediaAlt, adminDeleteMedia, notifyToast } = useStore();
  const [search, setSearch] = useState('');

  const filtered = mediaLibrary.filter((m) =>
    [m.name, m.alt].join(' ').toLowerCase().includes(search.toLowerCase())
  );

  const handleUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    for (const file of files) {
      if (!['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'].includes(file.type)) {
        notifyToast('Unsupported image type.', 'error');
        continue;
      }
      try {
        await uploadMediaFile(file, file.name.replace(/\.[^.]+$/, ''));
      } catch (err) {
        notifyToast(err.message || 'Upload failed.', 'error');
      }
    }
    e.target.value = '';
  };

  return (
    <div className="card-surface">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.25rem' }}>
        <div>
          <h2 style={{ fontSize: '1.35rem', margin: 0 }}>Media Library ({mediaLibrary.length})</h2>
          <span style={{ fontSize: '0.82rem', color: 'var(--color-charcoal-muted)' }}>
            Central gallery image &amp; alt-text repository
          </span>
        </div>
        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <input type="search" className="field__input" style={{ width: '210px' }} placeholder="Search media..." value={search} onChange={(e) => setSearch(e.target.value)} />
          <label className="btn btn--primary btn--sm">
            <Upload size={14} /> Upload Image
            <input type="file" accept="image/*" multiple onChange={handleUpload} style={{ display: 'none' }} />
          </label>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: '1rem' }}>
        {filtered.map((m) => (
          <div key={m.id} style={{ border: 'var(--border-gold)', padding: '0.65rem', backgroundColor: '#F8F4EE', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
            <img src={m.url} alt={m.alt} style={{ width: '100%', height: '140px', objectFit: 'cover', backgroundColor: '#FFF' }} />
            <div style={{ fontSize: '0.8rem', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{m.name}</div>
            <div style={{ fontSize: '0.72rem', color: 'var(--color-charcoal-muted)' }}>{m.type} &bull; {m.sizeKb} KB &bull; {m.uploadedAt}</div>
            <input
              type="text"
              className="field__input"
              style={{ padding: '0.3rem 0.45rem', fontSize: '0.76rem' }}
              value={m.alt}
              onChange={(e) => adminUpdateMediaAlt(m.id, e.target.value)}
              placeholder="Alt text"
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 'auto' }}>
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                style={{ padding: '0.25rem 0.5rem', fontSize: '0.72rem' }}
                onClick={() => {
                  navigator.clipboard?.writeText(m.url);
                  notifyToast('Copied media path.');
                }}
              >
                <Copy size={12} /> Copy URL
              </button>
              <button type="button" className="icon-btn" style={{ width: '28px', height: '28px' }} onClick={() => adminDeleteMedia(m.id)}>
                <Trash2 size={13} color="#8C2332" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
