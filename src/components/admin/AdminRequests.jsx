import React, { useState } from 'react';
import { ArrowRightCircle, Check } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatPKR, formatDate } from '../../utils/format';

const REQUEST_STATUSES = [
  'New Request',
  'Under Review',
  'Need More Information',
  'Quote Sent',
  'Awaiting Approval',
  'Approved / Deposit Pending',
  'In Progress',
  'Ready for Dispatch',
  'Completed',
  'Declined / Cancelled',
];

export default function AdminRequests() {
  const {
    customRequests,
    inquiries,
    adminUpdateCustomRequest,
    adminConvertRequestToOrder,
    adminUpdateInquiryStatus,
  } = useStore();

  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedReqId, setSelectedReqId] = useState(customRequests[0]?.id || null);

  const filteredRequests = customRequests.filter((r) =>
    statusFilter === 'All' ? true : r.status === statusFilter
  );

  const activeReq = customRequests.find((r) => r.id === selectedReqId) || filteredRequests[0];

  const [quoteDraft, setQuoteDraft] = useState({
    price: activeReq?.quote?.price || 65000,
    timeline: activeReq?.quote?.timeline || '3 weeks',
    revisionTerms: activeReq?.quote?.revisionTerms || '2 composition sketch revisions',
    scope: activeReq?.quote?.scope || '',
    depositPaid: activeReq?.quote?.depositPaid || 0,
    internalNotes: activeReq?.internalNotes || '',
  });

  const selectReq = (req) => {
    setSelectedReqId(req.id);
    setQuoteDraft({
      price: req.quote?.price || 65000,
      timeline: req.quote?.timeline || '3 weeks',
      revisionTerms: req.quote?.revisionTerms || '2 sketch checkpoints',
      scope: req.quote?.scope || `${req.size} ${req.category} in ${req.medium}`,
      depositPaid: req.quote?.depositPaid || 0,
      internalNotes: req.internalNotes || '',
    });
  };

  const handleSaveQuote = (e) => {
    e.preventDefault();
    if (!activeReq) return;
    adminUpdateCustomRequest(activeReq.id, {
      status: 'Quote Sent',
      internalNotes: quoteDraft.internalNotes,
      quote: {
        price: Number(quoteDraft.price) || 65000,
        timeline: quoteDraft.timeline,
        revisionTerms: quoteDraft.revisionTerms,
        scope: quoteDraft.scope,
        depositPaid: Number(quoteDraft.depositPaid) || 0,
      },
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
      {/* Custom Artwork Requests */}
      <div className="grid-2" style={{ gap: '1.5rem', alignItems: 'start' }}>
        <div className="card-surface">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <h2 style={{ fontSize: '1.3rem', margin: 0 }}>Custom Requests ({filteredRequests.length})</h2>
            <select className="field__select" style={{ width: 'auto', paddingBlock: '0.35rem', fontSize: '0.82rem' }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="All">All Statuses</option>
              {REQUEST_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            {filteredRequests.map((req) => (
              <button
                key={req.id}
                type="button"
                onClick={() => selectReq(req)}
                style={{
                  textAlign: 'left',
                  padding: '0.85rem',
                  backgroundColor: activeReq?.id === req.id ? '#F8F4EE' : '#FFFFFF',
                  border: activeReq?.id === req.id ? '1.5px solid #681F35' : 'var(--border-gold)',
                  cursor: 'pointer',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong style={{ color: 'var(--color-burgundy)' }}>{req.id} &bull; {req.category}</strong>
                  <span className="badge badge--limited">{req.status}</span>
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--color-charcoal-muted)', marginTop: '0.25rem' }}>
                  {req.fullName} &bull; {formatDate(req.createdAt)} &bull; {req.size}
                </div>
              </button>
            ))}
          </div>
        </div>

        {activeReq && (
          <div className="card-surface">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.85rem' }}>
              <h2 style={{ fontSize: '1.3rem', margin: 0 }}>{activeReq.id} — Details &amp; Quote</h2>
              <select
                className="field__select"
                style={{ width: 'auto', paddingBlock: '0.35rem', fontSize: '0.82rem' }}
                value={activeReq.status}
                onChange={(e) => adminUpdateCustomRequest(activeReq.id, { status: e.target.value })}
              >
                {REQUEST_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>

            <div style={{ fontSize: '0.86rem', backgroundColor: '#F8F4EE', padding: '0.9rem', border: 'var(--border-gold)', marginBottom: '1rem' }}>
              <div><strong>Client:</strong> {activeReq.fullName} ({activeReq.email} &bull; {activeReq.phone})</div>
              <div><strong>Specs:</strong> {activeReq.style || activeReq.category} &bull; {activeReq.size} &bull; {activeReq.medium}</div>
              <div><strong>Colours:</strong> {activeReq.colours || 'Curator discretion'} &bull; <strong>Budget:</strong> {activeReq.budgetRange}</div>
              <div style={{ marginTop: '0.4rem' }}><strong>Brief:</strong> {activeReq.ideaDescription}</div>
              {activeReq.specialInstructions && <div><strong>Instructions:</strong> {activeReq.specialInstructions}</div>}
              {activeReq.references?.length > 0 && (
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.6rem' }}>
                  {activeReq.references.map((r, i) => (
                    <img key={i} src={r.dataUrl} alt={r.name} style={{ width: '58px', height: '58px', objectFit: 'cover', border: 'var(--border-gold)' }} />
                  ))}
                </div>
              )}
            </div>

            <form onSubmit={handleSaveQuote} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <h3 style={{ fontSize: '1.05rem', margin: 0 }}>Prepare Quote &amp; Terms</h3>
              <div className="grid-2" style={{ gap: '0.75rem' }}>
                <div className="field">
                  <label className="field__label">Quoted Price (PKR)</label>
                  <input type="number" className="field__input" value={quoteDraft.price} onChange={(e) => setQuoteDraft({ ...quoteDraft, price: e.target.value })} />
                </div>
                <div className="field">
                  <label className="field__label">Deposit Recorded (PKR)</label>
                  <input type="number" className="field__input" value={quoteDraft.depositPaid} onChange={(e) => setQuoteDraft({ ...quoteDraft, depositPaid: e.target.value })} />
                </div>
                <div className="field">
                  <label className="field__label">Estimated Timeline</label>
                  <input type="text" className="field__input" value={quoteDraft.timeline} onChange={(e) => setQuoteDraft({ ...quoteDraft, timeline: e.target.value })} />
                </div>
                <div className="field">
                  <label className="field__label">Revision Terms</label>
                  <input type="text" className="field__input" value={quoteDraft.revisionTerms} onChange={(e) => setQuoteDraft({ ...quoteDraft, revisionTerms: e.target.value })} />
                </div>
              </div>
              <div className="field">
                <label className="field__label">Scope Summary</label>
                <input type="text" className="field__input" value={quoteDraft.scope} onChange={(e) => setQuoteDraft({ ...quoteDraft, scope: e.target.value })} />
              </div>
              <div className="field">
                <label className="field__label">Internal Studio Notes</label>
                <input type="text" className="field__input" value={quoteDraft.internalNotes} onChange={(e) => setQuoteDraft({ ...quoteDraft, internalNotes: e.target.value })} />
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem', marginTop: '0.35rem' }}>
                <button type="submit" className="btn btn--primary btn--sm">
                  <Check size={14} /> Send Quote to Customer
                </button>
                {activeReq.convertedOrderId ? (
                  <span style={{ fontSize: '0.84rem', color: '#2C5E3B', alignSelf: 'center', fontWeight: 600 }}>
                    Converted to Order {activeReq.convertedOrderId}
                  </span>
                ) : (
                  <button type="button" className="btn btn--gold btn--sm" onClick={() => adminConvertRequestToOrder(activeReq.id)}>
                    <ArrowRightCircle size={14} /> Convert Approved Request to Order
                  </button>
                )}
              </div>
              {activeReq.quote && (
                <div style={{ fontSize: '0.8rem', color: 'var(--color-charcoal-muted)' }}>
                  Current Quote: {formatPKR(activeReq.quote.price)} &bull; Deposit Paid: {formatPKR(activeReq.quote.depositPaid || 0)} &bull; Balance Due: {formatPKR(Math.max(0, activeReq.quote.price - (activeReq.quote.depositPaid || 0)))}
                </div>
              )}
            </form>
          </div>
        )}
      </div>

      {/* Customer Inquiries */}
      <div className="card-surface">
        <h2 style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>Contact Inquiries ({inquiries.length})</h2>
        <div className="grid-2">
          {inquiries.map((inq) => (
            <div key={inq.id} style={{ padding: '0.95rem', backgroundColor: '#F8F4EE', border: 'var(--border-gold)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                <strong style={{ color: 'var(--color-burgundy)' }}>{inq.subject}</strong>
                <select
                  className="field__select"
                  style={{ width: 'auto', paddingBlock: '0.25rem', fontSize: '0.8rem' }}
                  value={inq.status}
                  onChange={(e) => adminUpdateInquiryStatus(inq.id, e.target.value)}
                >
                  <option>New</option>
                  <option>Responded</option>
                  <option>Archived</option>
                </select>
              </div>
              <div style={{ fontSize: '0.82rem', color: 'var(--color-charcoal-muted)', marginBottom: '0.35rem' }}>
                {inq.fullName} ({inq.email}) &bull; {formatDate(inq.createdAt)}
              </div>
              <p style={{ margin: 0, fontSize: '0.88rem' }}>{inq.message}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
