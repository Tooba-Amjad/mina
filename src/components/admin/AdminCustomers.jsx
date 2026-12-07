import React, { useState, useMemo } from 'react';
import { KeyRound, ShieldCheck, Check, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatPKR, formatDate } from '../../utils/format';

export function AdminCustomersSection() {
  const { users, orders, customRequests, adminUpdateCustomer, adminResetCustomerPassword } = useStore();
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState(users[0]?.id || null);
  const [notesDraft, setNotesDraft] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) =>
      !q ? true : [u.fullName, u.email, u.phone].join(' ').toLowerCase().includes(q)
    );
  }, [users, search]);

  const activeUser = users.find((u) => u.id === selectedId) || filtered[0];

  const getCustomerStats = (email) => {
    const custOrders = orders.filter((o) => o.customer?.email?.toLowerCase() === email.toLowerCase());
    const spend = custOrders
      .filter((o) => !['Cancelled', 'Refunded', 'Failed'].includes(o.status))
      .reduce((s, o) => s + (o.total || 0), 0);
    const reqs = customRequests.filter((r) => r.email?.toLowerCase() === email.toLowerCase());
    return { custOrders, spend, reqs };
  };

  return (
    <div className="grid-2" style={{ gap: '1.5rem', alignItems: 'start' }}>
      <div className="card-surface">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', gap: '0.5rem', flexWrap: 'wrap' }}>
          <h2 style={{ fontSize: '1.3rem', margin: 0 }}>Customers ({filtered.length})</h2>
          <input
            type="search"
            className="field__input"
            style={{ maxWidth: '220px' }}
            placeholder="Search name, email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          {filtered.map((u) => {
            const { custOrders, spend } = getCustomerStats(u.email);
            return (
              <button
                key={u.id}
                type="button"
                onClick={() => {
                  setSelectedId(u.id);
                  setNotesDraft(u.notes || '');
                }}
                style={{
                  textAlign: 'left',
                  padding: '0.85rem',
                  backgroundColor: activeUser?.id === u.id ? '#F8F4EE' : '#FFFFFF',
                  border: activeUser?.id === u.id ? '1.5px solid #681F35' : 'var(--border-gold)',
                  cursor: 'pointer',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <strong style={{ color: 'var(--color-burgundy)' }}>{u.fullName}</strong>
                  <span style={{ fontSize: '0.78rem', fontWeight: 600 }}>
                    {custOrders.length} order(s) &bull; {formatPKR(spend)}
                  </span>
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--color-charcoal-muted)' }}>
                  {u.email} &bull; {u.active === false ? 'Deactivated' : 'Active'}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {activeUser && (
        <div className="card-surface">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <div>
              <h2 style={{ fontSize: '1.35rem', margin: 0 }}>{activeUser.fullName}</h2>
              <div style={{ fontSize: '0.84rem', color: 'var(--color-charcoal-muted)' }}>
                {activeUser.email} &bull; {activeUser.phone || 'No phone'} &bull; Registered {formatDate(activeUser.createdAt)}
              </div>
            </div>
            <button
              type="button"
              className={`btn btn--sm ${activeUser.active === false ? 'btn--primary' : 'btn--ghost'}`}
              onClick={() => adminUpdateCustomer(activeUser.id, { active: activeUser.active === false })}
            >
              {activeUser.active === false ? 'Reactivate Account' : 'Deactivate Account'}
            </button>
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <button
              type="button"
              className="btn btn--secondary btn--sm"
              onClick={() => adminResetCustomerPassword(activeUser.id)}
            >
              <KeyRound size={14} /> Trigger Password Reset
            </button>
            <span style={{ fontSize: '0.76rem', color: 'var(--color-charcoal-subtle)', marginLeft: '0.65rem' }}>
              Staff cannot view customer passwords (hashed).
            </span>
          </div>

          <div className="field" style={{ marginBottom: '1rem' }}>
            <label className="field__label">Internal Support Notes</label>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input
                type="text"
                className="field__input"
                value={notesDraft}
                onChange={(e) => setNotesDraft(e.target.value)}
                placeholder="Collector preferences or concierge notes"
              />
              <button
                type="button"
                className="btn btn--primary btn--sm"
                onClick={() => adminUpdateCustomer(activeUser.id, { notes: notesDraft })}
              >
                Save
              </button>
            </div>
          </div>

          {(() => {
            const { custOrders, reqs } = getCustomerStats(activeUser.email);
            return (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', fontSize: '0.86rem' }}>
                <div style={{ backgroundColor: '#F8F4EE', padding: '0.85rem', border: 'var(--border-gold)' }}>
                  <strong>Order History ({custOrders.length})</strong>
                  {custOrders.map((o) => (
                    <div key={o.id} style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.35rem' }}>
                      <span>{o.orderNumber} ({o.status})</span>
                      <strong>{formatPKR(o.total)}</strong>
                    </div>
                  ))}
                </div>
                <div style={{ backgroundColor: '#F8F4EE', padding: '0.85rem', border: 'var(--border-gold)' }}>
                  <strong>Custom Commission Requests ({reqs.length})</strong>
                  {reqs.length === 0 ? (
                    <div style={{ color: 'var(--color-charcoal-muted)', marginTop: '0.25rem' }}>None submitted.</div>
                  ) : (
                    reqs.map((r) => (
                      <div key={r.id} style={{ marginTop: '0.35rem' }}>{r.id} — {r.category} ({r.status})</div>
                    ))
                  )}
                </div>
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
}

export function AdminReviewsSection() {
  const { reviews, artworks, adminUpdateReviewStatus, adminAddReview } = useStore();
  const [form, setForm] = useState({
    artworkId: artworks[0]?.id || 'art-01',
    authorName: '',
    city: 'Lahore',
    rating: 5,
    quote: '',
    verifiedPurchase: true,
    status: 'Approved',
  });

  const handleCreate = (e) => {
    e.preventDefault();
    if (!form.authorName.trim() || !form.quote.trim()) return;
    const art = artworks.find((a) => a.id === form.artworkId);
    adminAddReview({ ...form, artworkTitle: art?.title || 'Gallery Piece' });
    setForm({ ...form, authorName: '', quote: '' });
  };

  return (
    <div className="grid-2" style={{ gap: '1.5rem', alignItems: 'start' }}>
      <div className="card-surface">
        <h2 style={{ fontSize: '1.35rem', marginBottom: '1rem' }}>Reviews &amp; Testimonials Moderation ({reviews.length})</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
          {reviews.map((rev) => (
            <div key={rev.id} style={{ padding: '0.9rem', backgroundColor: '#F8F4EE', border: 'var(--border-gold)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                <div>
                  <strong>{rev.authorName}</strong> ({rev.city}) &bull; {rev.artworkTitle}
                  {rev.verifiedPurchase && (
                    <span style={{ marginLeft: '0.5rem', fontSize: '0.74rem', color: '#2C5E3B', fontWeight: 600 }}>
                      <ShieldCheck size={12} style={{ verticalAlign: 'middle' }} /> Verified Purchase
                    </span>
                  )}
                </div>
                <span className={`badge ${rev.status === 'Approved' ? 'badge--new' : rev.status === 'Hidden' ? 'badge--sold' : 'badge--limited'}`}>
                  {rev.status}
                </span>
              </div>
              <p style={{ margin: '0 0 0.65rem', fontSize: '0.88rem' }}>“{rev.quote}”</p>
              <div style={{ display: 'flex', gap: '0.45rem' }}>
                <button type="button" className="btn btn--primary btn--sm" onClick={() => adminUpdateReviewStatus(rev.id, 'Approved')}>
                  <Check size={13} /> Approve
                </button>
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => adminUpdateReviewStatus(rev.id, 'Hidden')}>
                  Hide
                </button>
                <button type="button" className="btn btn--ghost btn--sm" style={{ color: '#8C2332' }} onClick={() => adminUpdateReviewStatus(rev.id, 'Rejected')}>
                  <X size={13} /> Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <form onSubmit={handleCreate} className="card-surface" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
        <h2 style={{ fontSize: '1.3rem', margin: 0 }}>Record Genuine Collector Review</h2>
        <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--color-charcoal-muted)' }}>
          Only record authentic collector feedback; mark Verified Purchase only when backed by an order.
        </p>
        <div className="field">
          <label className="field__label">Artwork</label>
          <select className="field__select" value={form.artworkId} onChange={(e) => setForm({ ...form, artworkId: e.target.value })}>
            {artworks.map((a) => <option key={a.id} value={a.id}>{a.title}</option>)}
          </select>
        </div>
        <div className="grid-2" style={{ gap: '0.75rem' }}>
          <input type="text" className="field__input" placeholder="Collector Name *" value={form.authorName} onChange={(e) => setForm({ ...form, authorName: e.target.value })} />
          <input type="text" className="field__input" placeholder="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
        </div>
        <textarea rows={3} className="field__textarea" placeholder="Collector quote *" value={form.quote} onChange={(e) => setForm({ ...form, quote: e.target.value })} />
        <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.84rem' }}>
          <input type="checkbox" checked={form.verifiedPurchase} onChange={(e) => setForm({ ...form, verifiedPurchase: e.target.checked })} />
          Backed by verified order data
        </label>
        <button type="submit" className="btn btn--primary btn--sm">Save Review</button>
      </form>
    </div>
  );
}
