import React, { useState, useMemo } from 'react';
import { Printer, FileText, Eye, X, RotateCcw } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatPKR, formatDate } from '../../utils/format';
import { printOrderDocument } from '../../utils/adminHelpers';

const ORDER_STATUSES = [
  'New',
  'Pending',
  'Confirmed',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
  'Failed',
  'Refunded',
];

const PAYMENT_STATUSES = ['Pending', 'Paid', 'Partially Paid', 'Failed', 'Partially Refunded', 'Refunded'];

export default function AdminOrders() {
  const { orders, adminUpdateOrder } = useStore();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [payFilter, setPayFilter] = useState('All');
  const [activeOrderId, setActiveOrderId] = useState(null);

  const [detailForm, setDetailForm] = useState({
    status: '',
    paymentStatus: '',
    transactionRef: '',
    courier: '',
    trackingNumber: '',
    internalNotes: '',
    statusReason: '',
    refundedAmount: 0,
    restoreStock: false,
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== 'All' && o.status !== statusFilter) return false;
      if (payFilter !== 'All' && (o.paymentStatus || 'Pending') !== payFilter) return false;
      if (
        q &&
        ![o.orderNumber, o.customer?.fullName, o.customer?.email, o.customer?.phone]
          .join(' ')
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [orders, search, statusFilter, payFilter]);

  const activeOrder = orders.find((o) => o.id === activeOrderId);

  const openOrderDetail = (ord) => {
    setActiveOrderId(ord.id);
    setDetailForm({
      status: ord.status,
      paymentStatus: ord.paymentStatus || 'Pending',
      transactionRef: ord.transactionRef || '',
      courier: ord.courier || '',
      trackingNumber: ord.trackingNumber || '',
      internalNotes: ord.internalNotes || '',
      statusReason: '',
      refundedAmount: ord.refundedAmount || 0,
      restoreStock: false,
    });
  };

  const handleSaveOrder = (e) => {
    e.preventDefault();
    if (!activeOrder) return;
    adminUpdateOrder(
      activeOrder.id,
      {
        status: detailForm.status,
        paymentStatus: detailForm.paymentStatus,
        transactionRef: detailForm.transactionRef,
        courier: detailForm.courier,
        trackingNumber: detailForm.trackingNumber,
        internalNotes: detailForm.internalNotes,
        statusReason: detailForm.statusReason,
        refundedAmount: Number(detailForm.refundedAmount) || 0,
      },
      detailForm.restoreStock
    );
    setActiveOrderId(null);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* Filters */}
      <div className="card-surface" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
        <input
          type="search"
          className="field__input"
          style={{ maxWidth: '280px' }}
          placeholder="Search order #, customer, phone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select className="field__select" style={{ width: 'auto' }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="All">All Order Statuses</option>
          {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select className="field__select" style={{ width: 'auto' }} value={payFilter} onChange={(e) => setPayFilter(e.target.value)}>
          <option value="All">All Payment Statuses</option>
          {PAYMENT_STATUSES.map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
      </div>

      {/* Orders Table */}
      <div className="card-surface" style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.86rem' }}>
          <thead>
            <tr style={{ borderBottom: '1.5px solid var(--color-champagne-gold)', textAlign: 'left' }}>
              <th style={{ padding: '0.65rem' }}>Order #</th>
              <th style={{ padding: '0.65rem' }}>Date</th>
              <th style={{ padding: '0.65rem' }}>Customer</th>
              <th style={{ padding: '0.65rem' }}>Items</th>
              <th style={{ padding: '0.65rem' }}>Total</th>
              <th style={{ padding: '0.65rem' }}>Payment</th>
              <th style={{ padding: '0.65rem' }}>Fulfilment</th>
              <th style={{ padding: '0.65rem', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((ord) => (
              <tr key={ord.id} style={{ borderBottom: '1px solid rgba(34,28,26,0.08)' }}>
                <td style={{ padding: '0.65rem', fontWeight: 600, color: 'var(--color-burgundy)' }}>{ord.orderNumber}</td>
                <td style={{ padding: '0.65rem' }}>{formatDate(ord.createdAt)}</td>
                <td style={{ padding: '0.65rem' }}>
                  <strong>{ord.customer?.fullName}</strong>
                  <div style={{ fontSize: '0.76rem', color: 'var(--color-charcoal-muted)' }}>{ord.shippingAddress?.city}</div>
                </td>
                <td style={{ padding: '0.65rem' }}>{(ord.items || []).reduce((s, i) => s + i.quantity, 0)}</td>
                <td style={{ padding: '0.65rem', fontWeight: 600 }}>{formatPKR(ord.total)}</td>
                <td style={{ padding: '0.65rem' }}>
                  <div>{ord.paymentLabel}</div>
                  <span style={{ fontSize: '0.75rem', color: ord.paymentStatus === 'Paid' ? '#2C5E3B' : '#8D5B1C', fontWeight: 600 }}>
                    {ord.paymentStatus || 'Pending'}
                  </span>
                </td>
                <td style={{ padding: '0.65rem' }}>
                  <span className="badge badge--bestseller">{ord.status}</span>
                </td>
                <td style={{ padding: '0.65rem', textAlign: 'right', whiteSpace: 'nowrap' }}>
                  <button type="button" className="icon-btn" title="Manage Order" onClick={() => openOrderDetail(ord)}>
                    <Eye size={15} />
                  </button>
                  <button type="button" className="icon-btn" title="Print Invoice" onClick={() => printOrderDocument(ord, 'invoice')}>
                    <FileText size={15} />
                  </button>
                  <button type="button" className="icon-btn" title="Print Packing Slip" onClick={() => printOrderDocument(ord, 'packing')}>
                    <Printer size={15} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Order Details & Fulfilment Modal */}
      {activeOrder && (
        <div className="overlay-backdrop" onClick={() => setActiveOrderId(null)}>
          <div className="modal-panel" style={{ maxWidth: '880px', padding: '2rem' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <div>
                <span className="eyebrow" style={{ marginBottom: '0.2rem' }}>Order Management</span>
                <h2 style={{ margin: 0 }}>{activeOrder.orderNumber}</h2>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => printOrderDocument(activeOrder, 'invoice')}>
                  <FileText size={14} /> Invoice
                </button>
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => printOrderDocument(activeOrder, 'packing')}>
                  <Printer size={14} /> Packing Slip
                </button>
                <button type="button" className="icon-btn" onClick={() => setActiveOrderId(null)}>
                  <X size={20} />
                </button>
              </div>
            </div>

            <div className="grid-2" style={{ gap: '1.25rem', marginBottom: '1.25rem', fontSize: '0.88rem' }}>
              <div style={{ backgroundColor: '#F8F4EE', padding: '1rem', border: 'var(--border-gold)' }}>
                <strong>Collector &amp; Shipping</strong>
                <div>{activeOrder.customer?.fullName} ({activeOrder.customer?.phone})</div>
                <div>{activeOrder.customer?.email}</div>
                <div style={{ marginTop: '0.4rem', color: 'var(--color-charcoal-muted)' }}>
                  {activeOrder.shippingAddress?.house}, {activeOrder.shippingAddress?.street}<br />
                  {activeOrder.shippingAddress?.city}, {activeOrder.shippingAddress?.province}
                </div>
              </div>
              <div style={{ backgroundColor: '#F8F4EE', padding: '1rem', border: 'var(--border-gold)' }}>
                <strong>Totals Snapshot</strong>
                <div>Subtotal: {formatPKR(activeOrder.subtotal)}</div>
                <div>Discount: - {formatPKR(activeOrder.discount || 0)}</div>
                <div>Shipping: {formatPKR(activeOrder.shippingFee || 0)}</div>
                <div style={{ fontWeight: 600, color: '#681F35', marginTop: '0.35rem' }}>
                  Grand Total: {formatPKR(activeOrder.total)}
                </div>
              </div>
            </div>

            <div style={{ marginBottom: '1.25rem' }}>
              <strong style={{ fontSize: '0.88rem' }}>Purchased Items</strong>
              {activeOrder.items.map((item) => (
                <div key={item.artworkId} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid rgba(34,28,26,0.08)', fontSize: '0.88rem' }}>
                  <span>{item.title} (SKU: {item.sku || item.artworkId}) &times; {item.quantity}</span>
                  <strong>{formatPKR(item.price * item.quantity)}</strong>
                </div>
              ))}
            </div>

            <form onSubmit={handleSaveOrder} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="grid-3" style={{ gap: '0.85rem' }}>
                <div className="field">
                  <label className="field__label">Order Status</label>
                  <select className="field__select" value={detailForm.status} onChange={(e) => setDetailForm({ ...detailForm, status: e.target.value })}>
                    {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div className="field">
                  <label className="field__label">Payment Status</label>
                  <select className="field__select" value={detailForm.paymentStatus} onChange={(e) => setDetailForm({ ...detailForm, paymentStatus: e.target.value })}>
                    {PAYMENT_STATUSES.map((p) => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
                <div className="field">
                  <label className="field__label">Transaction Ref</label>
                  <input type="text" className="field__input" value={detailForm.transactionRef} onChange={(e) => setDetailForm({ ...detailForm, transactionRef: e.target.value })} />
                </div>
                <div className="field">
                  <label className="field__label">Courier Name</label>
                  <input type="text" className="field__input" value={detailForm.courier} onChange={(e) => setDetailForm({ ...detailForm, courier: e.target.value })} placeholder="TCS / Leopard / Studio Van" />
                </div>
                <div className="field">
                  <label className="field__label">Tracking Number</label>
                  <input type="text" className="field__input" value={detailForm.trackingNumber} onChange={(e) => setDetailForm({ ...detailForm, trackingNumber: e.target.value })} />
                </div>
                <div className="field">
                  <label className="field__label">Refunded Amount (PKR)</label>
                  <input type="number" min={0} className="field__input" value={detailForm.refundedAmount} onChange={(e) => setDetailForm({ ...detailForm, refundedAmount: e.target.value })} />
                </div>
              </div>

              <div className="grid-2" style={{ gap: '0.85rem' }}>
                <div className="field">
                  <label className="field__label">Status Reason (Optional)</label>
                  <input type="text" className="field__input" value={detailForm.statusReason} onChange={(e) => setDetailForm({ ...detailForm, statusReason: e.target.value })} placeholder="Reason for cancellation/refund/update" />
                </div>
                <div className="field">
                  <label className="field__label">Internal Staff Notes</label>
                  <input type="text" className="field__input" value={detailForm.internalNotes} onChange={(e) => setDetailForm({ ...detailForm, internalNotes: e.target.value })} />
                </div>
              </div>

              {['Cancelled', 'Refunded'].includes(detailForm.status) && (
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.86rem', color: '#681F35' }}>
                  <input type="checkbox" checked={detailForm.restoreStock} onChange={(e) => setDetailForm({ ...detailForm, restoreStock: e.target.checked })} />
                  <RotateCcw size={14} /> Restore item stock quantities back to catalog inventory
                </label>
              )}

              {activeOrder.history?.length > 0 && (
                <div style={{ fontSize: '0.8rem', backgroundColor: '#F8F4EE', padding: '0.75rem', border: 'var(--border-gold)' }}>
                  <strong>Status History:</strong>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginTop: '0.35rem' }}>
                    {activeOrder.history.map((h, i) => (
                      <span key={i}>{h.status} ({h.by}, {formatDate(h.at)})</span>
                    ))}
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem' }}>
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => setActiveOrderId(null)}>Cancel</button>
                <button type="submit" className="btn btn--primary btn--sm">Save Order &amp; Notify Customer</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
