import React, { useState, useMemo } from 'react';
import {
  BarChart3,
  Palette,
  Package,
  Sparkles,
  Tag,
  Plus,
  Trash2,
  Edit3,
  Check,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { CATEGORIES, ARTISTS } from '../data/catalog';
import Breadcrumbs from '../components/Breadcrumbs';
import { formatPKR, formatDate } from '../utils/format';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export default function AdminDashboardPage() {
  useDocumentTitle('Admin Studio Dashboard', 'Manage LUMA artworks, inventory, orders, custom requests, discount codes, and sales.');

  const {
    artworks,
    orders,
    customRequests,
    inquiries,
    coupons,
    paymentMethods,
    adminAddArtwork,
    adminUpdateArtwork,
    adminDeleteArtwork,
    adminUpdateOrderStatus,
    adminUpdateCustomRequestStatus,
    adminUpdateInquiryStatus,
    adminAddCoupon,
    adminToggleCoupon,
    adminTogglePaymentMethod,
  } = useStore();

  const [tab, setTab] = useState('overview'); // 'overview' | 'artworks' | 'orders' | 'requests' | 'coupons'
  const [editingId, setEditingId] = useState(null);
  const [editValues, setEditValues] = useState({ price: 0, stock: 1, availability: 'In Stock' });

  const [newArt, setNewArt] = useState({
    title: '',
    artistName: ARTISTS[0].name,
    category: CATEGORIES[0].name,
    price: 48000,
    artworkType: 'Original',
    size: 'Medium',
    dimensions: '24 × 36 in',
    orientation: 'Portrait',
    colour: 'Burgundy & Gold',
    availability: 'In Stock',
    stock: 1,
    badge: 'New Arrival',
    medium: 'Oil & Gold Leaf on Linen',
    materials: 'Archival linen canvas, mineral pigments',
    framing: 'Champagne brass floater frame optional',
    yearCreated: 2026,
    editionInfo: 'Original 1 of 1',
    shortDescription: 'Studio original crafted with warm textured brushwork.',
    story: 'Created in the LUMA Lahore studio exploring architectural light and pigment depth.',
    shippingInfo: 'Dispatched insured nationwide within 4–6 business days.',
    image: '/images/art-abstract.jpg',
  });

  const [newCoupon, setNewCoupon] = useState({
    code: '',
    type: 'percent',
    value: 10,
    minSubtotal: 0,
    description: '',
  });

  const salesMetrics = useMemo(() => {
    const totalRevenue = orders
      .filter((o) => o.status !== 'Refunded')
      .reduce((sum, o) => sum + (o.total || 0), 0);
    const totalOrders = orders.length;
    const avgOrder = totalOrders ? Math.round(totalRevenue / totalOrders) : 0;
    const openCustom = customRequests.filter((r) => r.status !== 'Completed').length;
    return { totalRevenue, totalOrders, avgOrder, openCustom };
  }, [orders, customRequests]);

  const handleCreateArtwork = (e) => {
    e.preventDefault();
    if (!newArt.title.trim()) return;
    const artistObj = ARTISTS.find((a) => a.name === newArt.artistName) || ARTISTS[0];
    adminAddArtwork({
      ...newArt,
      artistId: artistObj.id,
      price: Number(newArt.price) || 40000,
      stock: Number(newArt.stock) || 1,
      images: [newArt.image],
    });
    setNewArt((prev) => ({ ...prev, title: '' }));
  };

  const handleArtworkImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setNewArt((prev) => ({ ...prev, image: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const startEdit = (art) => {
    setEditingId(art.id);
    setEditValues({
      price: art.price,
      stock: art.stock,
      availability: art.availability,
    });
  };

  const saveEdit = (artId) => {
    adminUpdateArtwork(artId, {
      price: Number(editValues.price),
      stock: Number(editValues.stock),
      availability: editValues.availability,
      badge: editValues.availability === 'Sold Out' ? 'Sold Out' : undefined,
    });
    setEditingId(null);
  };

  const handleAddCoupon = (e) => {
    e.preventDefault();
    if (!newCoupon.code.trim()) return;
    adminAddCoupon({
      ...newCoupon,
      value: Number(newCoupon.value) || 10,
      minSubtotal: Number(newCoupon.minSubtotal) || 0,
      description: newCoupon.description || `${newCoupon.value}% studio privilege`,
    });
    setNewCoupon({ code: '', type: 'percent', value: 10, minSubtotal: 0, description: '' });
  };

  return (
    <section className="section section--ivory" style={{ paddingTop: '1.25rem' }}>
      <div className="container">
        <Breadcrumbs items={[{ label: 'Admin Dashboard' }]} />

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem', marginBlock: '0.75rem 1.75rem' }}>
          <div>
            <span className="eyebrow">LUMA Operations</span>
            <h1 style={{ fontSize: 'clamp(1.85rem, 3.4vw, 2.6rem)', margin: 0 }}>
              Studio Admin Dashboard
            </h1>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
            {[
              { id: 'overview', label: 'Sales & Reports', icon: BarChart3 },
              { id: 'artworks', label: `Artworks (${artworks.length})`, icon: Palette },
              { id: 'orders', label: `Orders (${orders.length})`, icon: Package },
              { id: 'requests', label: `Custom & Inquiries (${customRequests.length + inquiries.length})`, icon: Sparkles },
              { id: 'coupons', label: 'Coupons & Payments', icon: Tag },
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  className={`btn btn--sm ${tab === t.id ? 'btn--primary' : 'btn--ghost'}`}
                  onClick={() => setTab(t.id)}
                >
                  <Icon size={14} /> {t.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* OVERVIEW & SALES REPORTS */}
        {tab === 'overview' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div className="grid-4">
              <div className="card-surface">
                <div style={{ fontSize: '0.76rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-charcoal-muted)' }}>
                  Total Revenue
                </div>
                <div style={{ fontSize: '1.65rem', fontWeight: 600, color: 'var(--color-burgundy)', marginTop: '0.35rem' }}>
                  {formatPKR(salesMetrics.totalRevenue)}
                </div>
              </div>
              <div className="card-surface">
                <div style={{ fontSize: '0.76rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-charcoal-muted)' }}>
                  Total Orders
                </div>
                <div style={{ fontSize: '1.65rem', fontWeight: 600, color: 'var(--color-burgundy)', marginTop: '0.35rem' }}>
                  {salesMetrics.totalOrders}
                </div>
              </div>
              <div className="card-surface">
                <div style={{ fontSize: '0.76rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-charcoal-muted)' }}>
                  Avg. Order Value
                </div>
                <div style={{ fontSize: '1.65rem', fontWeight: 600, color: 'var(--color-burgundy)', marginTop: '0.35rem' }}>
                  {formatPKR(salesMetrics.avgOrder)}
                </div>
              </div>
              <div className="card-surface">
                <div style={{ fontSize: '0.76rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-charcoal-muted)' }}>
                  Active Custom Briefs
                </div>
                <div style={{ fontSize: '1.65rem', fontWeight: 600, color: 'var(--color-burgundy)', marginTop: '0.35rem' }}>
                  {salesMetrics.openCustom}
                </div>
              </div>
            </div>

            <div className="grid-2">
              <div className="card-surface">
                <h2 style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>Top Performing Artworks</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
                  {[...artworks]
                    .sort((a, b) => (b.salesCount || 0) - (a.salesCount || 0))
                    .slice(0, 5)
                    .map((a) => (
                      <div key={a.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', borderBottom: '1px solid rgba(34,28,26,0.06)', paddingBottom: '0.45rem' }}>
                        <span>{a.title} ({a.artistName})</span>
                        <strong>{a.salesCount || 0} sold &bull; {formatPKR(a.price)}</strong>
                      </div>
                    ))}
                </div>
              </div>

              <div className="card-surface">
                <h2 style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>Catalog Breakdown by Category</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                  {CATEGORIES.map((cat) => {
                    const count = artworks.filter((a) => a.category === cat.name).length;
                    const pct = artworks.length ? Math.round((count / artworks.length) * 100) : 0;
                    return (
                      <div key={cat.slug} style={{ fontSize: '0.86rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.2rem' }}>
                          <span>{cat.name}</span>
                          <span>{count} pieces ({pct}%)</span>
                        </div>
                        <div style={{ height: '6px', backgroundColor: '#F1E8DC', borderRadius: '999px', overflow: 'hidden' }}>
                          <div style={{ width: `${pct}%`, height: '100%', backgroundColor: '#681F35' }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ARTWORKS MANAGEMENT */}
        {tab === 'artworks' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <form onSubmit={handleCreateArtwork} className="card-surface">
              <h2 style={{ fontSize: '1.35rem', marginBottom: '1rem' }}>Add New Artwork</h2>
              <div className="grid-3" style={{ gap: '1rem' }}>
                <div className="field">
                  <label className="field__label">Artwork Title *</label>
                  <input type="text" required className="field__input" value={newArt.title} onChange={(e) => setNewArt({ ...newArt, title: e.target.value })} placeholder="e.g. Autumn Minaret" />
                </div>
                <div className="field">
                  <label className="field__label">Artist</label>
                  <select className="field__select" value={newArt.artistName} onChange={(e) => setNewArt({ ...newArt, artistName: e.target.value })}>
                    {ARTISTS.map((a) => <option key={a.id} value={a.name}>{a.name}</option>)}
                  </select>
                </div>
                <div className="field">
                  <label className="field__label">Category</label>
                  <select className="field__select" value={newArt.category} onChange={(e) => setNewArt({ ...newArt, category: e.target.value })}>
                    {CATEGORIES.map((c) => <option key={c.slug} value={c.name}>{c.name}</option>)}
                  </select>
                </div>
                <div className="field">
                  <label className="field__label">Price (PKR)</label>
                  <input type="number" className="field__input" value={newArt.price} onChange={(e) => setNewArt({ ...newArt, price: e.target.value })} />
                </div>
                <div className="field">
                  <label className="field__label">Dimensions</label>
                  <input type="text" className="field__input" value={newArt.dimensions} onChange={(e) => setNewArt({ ...newArt, dimensions: e.target.value })} />
                </div>
                <div className="field">
                  <label className="field__label">Artwork Image (Preset or Upload)</label>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <select className="field__select" value={newArt.image.startsWith('data:') ? 'custom' : newArt.image} onChange={(e) => setNewArt({ ...newArt, image: e.target.value })}>
                      <option value="/images/art-abstract.jpg">Abstract Canvas</option>
                      <option value="/images/art-calligraphy.jpg">Gold Calligraphy</option>
                      <option value="/images/art-landscape.svg">Landscape Study</option>
                      <option value="/images/art-modern.svg">Modern Arch</option>
                      <option value="/images/art-minimalist.svg">Minimalist Relief</option>
                    </select>
                    <label className="btn btn--ghost btn--sm" style={{ whiteSpace: 'nowrap' }}>
                      Upload
                      <input type="file" accept="image/*" onChange={handleArtworkImageUpload} style={{ display: 'none' }} />
                    </label>
                  </div>
                </div>
              </div>
              <div style={{ marginTop: '1rem', display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                <button type="submit" className="btn btn--primary btn--sm">
                  <Plus size={15} /> Publish Artwork
                </button>
              </div>
            </form>

            <div className="card-surface" style={{ overflowX: 'auto' }}>
              <h2 style={{ fontSize: '1.35rem', marginBottom: '1rem' }}>Manage Catalog ({artworks.length})</h2>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1.5px solid var(--color-champagne-gold)', textAlign: 'left' }}>
                    <th style={{ padding: '0.65rem' }}>Artwork</th>
                    <th style={{ padding: '0.65rem' }}>Category</th>
                    <th style={{ padding: '0.65rem' }}>Price (PKR)</th>
                    <th style={{ padding: '0.65rem' }}>Stock</th>
                    <th style={{ padding: '0.65rem' }}>Availability</th>
                    <th style={{ padding: '0.65rem', textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {artworks.map((art) => {
                    const isEditing = editingId === art.id;
                    return (
                      <tr key={art.id} style={{ borderBottom: '1px solid rgba(34,28,26,0.08)' }}>
                        <td style={{ padding: '0.65rem' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                            <img src={art.images[0]} alt={art.title} style={{ width: '40px', height: '48px', objectFit: 'cover' }} />
                            <div>
                              <strong>{art.title}</strong>
                              <div style={{ fontSize: '0.78rem', color: 'var(--color-charcoal-muted)' }}>{art.artistName}</div>
                            </div>
                          </div>
                        </td>
                        <td style={{ padding: '0.65rem' }}>{art.category}</td>
                        <td style={{ padding: '0.65rem' }}>
                          {isEditing ? (
                            <input
                              type="number"
                              className="field__input"
                              style={{ width: '110px', padding: '0.35rem' }}
                              value={editValues.price}
                              onChange={(e) => setEditValues({ ...editValues, price: e.target.value })}
                            />
                          ) : (
                            formatPKR(art.price)
                          )}
                        </td>
                        <td style={{ padding: '0.65rem' }}>
                          {isEditing ? (
                            <input
                              type="number"
                              min={0}
                              className="field__input"
                              style={{ width: '70px', padding: '0.35rem' }}
                              value={editValues.stock}
                              onChange={(e) => setEditValues({ ...editValues, stock: e.target.value })}
                            />
                          ) : (
                            art.stock
                          )}
                        </td>
                        <td style={{ padding: '0.65rem' }}>
                          {isEditing ? (
                            <select
                              className="field__select"
                              style={{ width: '140px', padding: '0.35rem' }}
                              value={editValues.availability}
                              onChange={(e) => setEditValues({ ...editValues, availability: e.target.value })}
                            >
                              <option>In Stock</option>
                              <option>Limited Edition</option>
                              <option>Sold Out</option>
                            </select>
                          ) : (
                            art.availability
                          )}
                        </td>
                        <td style={{ padding: '0.65rem', textAlign: 'right' }}>
                          {isEditing ? (
                            <button type="button" className="btn btn--primary btn--sm" onClick={() => saveEdit(art.id)}>
                              <Check size={14} /> Save
                            </button>
                          ) : (
                            <div style={{ display: 'inline-flex', gap: '0.35rem' }}>
                              <button type="button" className="icon-btn" onClick={() => startEdit(art)} aria-label="Edit artwork">
                                <Edit3 size={15} />
                              </button>
                              <button type="button" className="icon-btn" onClick={() => adminDeleteArtwork(art.id)} aria-label="Delete artwork">
                                <Trash2 size={15} color="#8C2332" />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ORDERS MANAGEMENT */}
        {tab === 'orders' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {orders.map((ord) => (
              <div key={ord.id} className="card-surface">
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', alignItems: 'center' }}>
                  <div>
                    <strong style={{ fontSize: '1.05rem', color: 'var(--color-burgundy)' }}>{ord.orderNumber}</strong>
                    <span style={{ marginLeft: '0.75rem', fontSize: '0.84rem', color: 'var(--color-charcoal-muted)' }}>
                      {formatDate(ord.createdAt)} &bull; {ord.customer.fullName} ({ord.customer.phone})
                    </span>
                    <div style={{ fontSize: '0.84rem', color: 'var(--color-charcoal-muted)', marginTop: '0.25rem' }}>
                      {ord.shippingAddress.house}, {ord.shippingAddress.street}, {ord.shippingAddress.city} &bull; {ord.paymentLabel}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                    <strong>{formatPKR(ord.total)}</strong>
                    <select
                      className="field__select"
                      style={{ width: 'auto', paddingBlock: '0.4rem' }}
                      value={ord.status}
                      onChange={(e) => adminUpdateOrderStatus(ord.id, e.target.value)}
                    >
                      <option>Pending Payment Verification</option>
                      <option>Confirmed</option>
                      <option>Packed</option>
                      <option>Shipped</option>
                      <option>Delivered</option>
                      <option>Refunded</option>
                    </select>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* CUSTOM REQUESTS & INQUIRIES */}
        {tab === 'requests' && (
          <div className="grid-2" style={{ gap: '1.5rem', alignItems: 'start' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <h2 style={{ fontSize: '1.35rem', margin: 0 }}>Custom Order Requests ({customRequests.length})</h2>
              {customRequests.map((req) => (
                <div key={req.id} className="card-surface">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <strong style={{ color: 'var(--color-burgundy)' }}>{req.id} &bull; {req.category}</strong>
                    <select
                      className="field__select"
                      style={{ width: 'auto', paddingBlock: '0.3rem', fontSize: '0.82rem' }}
                      value={req.status}
                      onChange={(e) => adminUpdateCustomRequestStatus(req.id, e.target.value)}
                    >
                      <option>New Request</option>
                      <option>In Review</option>
                      <option>Proposal Sent</option>
                      <option>In Progress</option>
                      <option>Completed</option>
                    </select>
                  </div>
                  <div style={{ fontSize: '0.86rem', color: 'var(--color-charcoal-muted)', marginBottom: '0.5rem' }}>
                    <strong>{req.fullName}</strong> ({req.email} &bull; {req.phone})<br />
                    Size: {req.size} &bull; Budget: {req.budgetRange}
                  </div>
                  <p style={{ margin: 0, fontSize: '0.88rem' }}>{req.ideaDescription}</p>
                  {req.references?.length > 0 && (
                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.65rem' }}>
                      {req.references.map((r, i) => (
                        <img key={i} src={r.dataUrl} alt={r.name} style={{ width: '54px', height: '54px', objectFit: 'cover', border: 'var(--border-gold)' }} />
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <h2 style={{ fontSize: '1.35rem', margin: 0 }}>Customer Inquiries ({inquiries.length})</h2>
              {inquiries.map((inq) => (
                <div key={inq.id} className="card-surface">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.45rem' }}>
                    <strong style={{ color: 'var(--color-burgundy)' }}>{inq.subject}</strong>
                    <select
                      className="field__select"
                      style={{ width: 'auto', paddingBlock: '0.3rem', fontSize: '0.82rem' }}
                      value={inq.status}
                      onChange={(e) => adminUpdateInquiryStatus(inq.id, e.target.value)}
                    >
                      <option>New</option>
                      <option>Responded</option>
                      <option>Archived</option>
                    </select>
                  </div>
                  <div style={{ fontSize: '0.84rem', color: 'var(--color-charcoal-muted)', marginBottom: '0.4rem' }}>
                    {inq.fullName} ({inq.email})
                  </div>
                  <p style={{ margin: 0, fontSize: '0.88rem' }}>{inq.message}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* COUPONS & PAYMENT SETTINGS */}
        {tab === 'coupons' && (
          <div className="grid-2" style={{ gap: '1.5rem', alignItems: 'start' }}>
            <div className="card-surface">
              <h2 style={{ fontSize: '1.35rem', marginBottom: '1rem' }}>Discount Codes</h2>
              <form onSubmit={handleAddCoupon} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem', paddingBottom: '1.25rem', borderBottom: '1px solid rgba(214,185,140,0.45)' }}>
                <div className="grid-3" style={{ gap: '0.6rem' }}>
                  <input
                    type="text"
                    className="field__input"
                    placeholder="CODE (e.g. EID15)"
                    value={newCoupon.code}
                    onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value })}
                  />
                  <select className="field__select" value={newCoupon.type} onChange={(e) => setNewCoupon({ ...newCoupon, type: e.target.value })}>
                    <option value="percent">Percent (%)</option>
                    <option value="fixed">Fixed (PKR)</option>
                    <option value="shipping">Free Shipping</option>
                  </select>
                  <input
                    type="number"
                    className="field__input"
                    placeholder="Value"
                    value={newCoupon.value}
                    onChange={(e) => setNewCoupon({ ...newCoupon, value: e.target.value })}
                  />
                </div>
                <button type="submit" className="btn btn--primary btn--sm">Create Discount Code</button>
              </form>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                {coupons.map((c) => (
                  <div key={c.code} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', backgroundColor: '#F8F4EE', border: 'var(--border-gold)' }}>
                    <div>
                      <strong style={{ color: 'var(--color-burgundy)' }}>{c.code}</strong>
                      <div style={{ fontSize: '0.8rem', color: 'var(--color-charcoal-muted)' }}>{c.description}</div>
                    </div>
                    <button type="button" className={`btn btn--sm ${c.active ? 'btn--primary' : 'btn--ghost'}`} onClick={() => adminToggleCoupon(c.code)}>
                      {c.active ? 'Active' : 'Disabled'}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="card-surface">
              <h2 style={{ fontSize: '1.35rem', marginBottom: '0.45rem' }}>Configured Payment Methods</h2>
              <p style={{ fontSize: '0.84rem', color: 'var(--color-charcoal-muted)', marginBottom: '1rem' }}>
                Only enabled methods appear on the Checkout page (per LUMA Payment Note).
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
                {paymentMethods.map((pm) => (
                  <div key={pm.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', padding: '0.85rem', backgroundColor: '#F8F4EE', border: 'var(--border-gold)' }}>
                    <div>
                      <strong>{pm.name}</strong>
                      <div style={{ fontSize: '0.78rem', color: 'var(--color-charcoal-muted)' }}>{pm.description}</div>
                    </div>
                    <button
                      type="button"
                      className={`btn btn--sm ${pm.enabled ? 'btn--primary' : 'btn--ghost'}`}
                      onClick={() => adminTogglePaymentMethod(pm.id)}
                    >
                      {pm.enabled ? 'Enabled' : 'Disabled'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
