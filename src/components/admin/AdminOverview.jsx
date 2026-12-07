import React, { useState, useMemo } from 'react';
import { Plus, ShoppingBag, FolderPlus, Sparkles, AlertTriangle } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatPKR, formatDate } from '../../utils/format';

export default function AdminOverview({ onNavigate }) {
  const { artworks, orders, customRequests, inquiries, users } = useStore();
  const [range, setRange] = useState('30d'); // 'today' | '7d' | '30d' | 'all'

  const filteredOrders = useMemo(() => {
    const now = Date.now();
    const cutoff =
      range === 'today'
        ? now - 24 * 3600 * 1000
        : range === '7d'
        ? now - 7 * 24 * 3600 * 1000
        : range === '30d'
        ? now - 30 * 24 * 3600 * 1000
        : 0;

    return orders.filter((o) => {
      if (!cutoff) return true;
      return new Date(o.createdAt).getTime() >= cutoff;
    });
  }, [orders, range]);

  const metrics = useMemo(() => {
    // Do not count cancelled, failed, or refunded orders as completed sales
    const validOrders = filteredOrders.filter(
      (o) => !['Cancelled', 'Failed', 'Refunded'].includes(o.status)
    );
    const totalSales = validOrders.reduce(
      (sum, o) => sum + Math.max(0, (o.total || 0) - (o.refundedAmount || 0)),
      0
    );
    const pendingOrders = filteredOrders.filter((o) =>
      ['New', 'Pending', 'Confirmed', 'Processing'].includes(o.status)
    ).length;
    const completedOrders = filteredOrders.filter((o) => o.status === 'Delivered').length;
    const lowStock = artworks.filter(
      (a) => a.stock <= (a.lowStockThreshold || 1) || a.availability === 'Sold Out'
    );
    const pendingRequests = customRequests.filter(
      (r) => !['Completed', 'Declined / Cancelled'].includes(r.status)
    ).length;

    return {
      totalSales,
      totalOrders: filteredOrders.length,
      pendingOrders,
      completedOrders,
      totalProducts: artworks.length,
      lowStockCount: lowStock.length,
      lowStockItems: lowStock,
      newCustomers: users.length,
      pendingRequests,
    };
  }, [filteredOrders, artworks, users, customRequests]);

  const categorySales = useMemo(() => {
    const map = {};
    filteredOrders
      .filter((o) => !['Cancelled', 'Failed', 'Refunded'].includes(o.status))
      .forEach((o) => {
        (o.items || []).forEach((item) => {
          const art = artworks.find((a) => a.id === item.artworkId);
          const cat = art?.category || item.category || 'Commission';
          map[cat] = (map[cat] || 0) + item.price * item.quantity;
        });
      });
    const entries = Object.entries(map).sort((a, b) => b[1] - a[1]);
    const maxVal = entries[0]?.[1] || 1;
    return entries.map(([name, value]) => ({ name, value, pct: Math.round((value / maxVal) * 100) }));
  }, [filteredOrders, artworks]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Date Filter & Quick Actions */}
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
          {[
            { id: 'today', label: 'Today' },
            { id: '7d', label: 'Last 7 Days' },
            { id: '30d', label: 'Last 30 Days' },
            { id: 'all', label: 'All Time' },
          ].map((r) => (
            <button
              key={r.id}
              type="button"
              className={`btn btn--sm ${range === r.id ? 'btn--primary' : 'btn--ghost'}`}
              onClick={() => setRange(r.id)}
            >
              {r.label}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button type="button" className="btn btn--gold btn--sm" onClick={() => onNavigate('products')}>
            <Plus size={14} /> Add Product
          </button>
          <button type="button" className="btn btn--secondary btn--sm" onClick={() => onNavigate('orders')}>
            <ShoppingBag size={14} /> View Orders
          </button>
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => onNavigate('categories')}>
            <FolderPlus size={14} /> Add Category
          </button>
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => onNavigate('requests')}>
            <Sparkles size={14} /> Review Requests
          </button>
        </div>
      </div>

      {/* 8 Summary Cards */}
      <div className="grid-4">
        {[
          { label: 'Total Sales (Net)', value: formatPKR(metrics.totalSales) },
          { label: 'Total Orders', value: metrics.totalOrders },
          { label: 'Pending / Active Orders', value: metrics.pendingOrders },
          { label: 'Completed Orders', value: metrics.completedOrders },
          { label: 'Total Products', value: metrics.totalProducts },
          { label: 'Low Stock / Sold Out', value: metrics.lowStockCount },
          { label: 'Registered Customers', value: metrics.newCustomers },
          { label: 'Pending Custom Requests', value: metrics.pendingRequests },
        ].map((card) => (
          <div key={card.label} className="card-surface" style={{ padding: '1.25rem' }}>
            <div style={{ fontSize: '0.73rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-charcoal-muted)' }}>
              {card.label}
            </div>
            <div style={{ fontSize: '1.55rem', fontWeight: 600, color: 'var(--color-burgundy)', marginTop: '0.35rem' }}>
              {card.value}
            </div>
          </div>
        ))}
      </div>

      {/* Sales Chart & Recent Orders */}
      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div className="card-surface">
          <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Sales by Category</h2>
          {categorySales.length === 0 ? (
            <p style={{ color: 'var(--color-charcoal-muted)', fontSize: '0.9rem' }}>No valid order revenue in this date window.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {categorySales.map((c) => (
                <div key={c.name} style={{ fontSize: '0.88rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                    <span>{c.name}</span>
                    <strong>{formatPKR(c.value)}</strong>
                  </div>
                  <div style={{ height: '8px', backgroundColor: '#F1E8DC', borderRadius: '999px', overflow: 'hidden' }}>
                    <div style={{ width: `${c.pct}%`, height: '100%', backgroundColor: '#681F35' }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card-surface">
          <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Recent Orders</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            {filteredOrders.slice(0, 5).map((ord) => (
              <div
                key={ord.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: '0.88rem',
                  borderBottom: '1px solid rgba(34,28,26,0.06)',
                  paddingBottom: '0.5rem',
                }}
              >
                <div>
                  <strong style={{ color: 'var(--color-burgundy)' }}>{ord.orderNumber}</strong>
                  <div style={{ fontSize: '0.78rem', color: 'var(--color-charcoal-muted)' }}>
                    {ord.customer.fullName} &bull; {formatDate(ord.createdAt)}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <strong>{formatPKR(ord.total)}</strong>
                  <div style={{ fontSize: '0.76rem', color: 'var(--color-wine-rose)' }}>{ord.status}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Artworks, Requests/Inquiries, Low Stock */}
      <div className="grid-3">
        <div className="card-surface">
          <h2 style={{ fontSize: '1.2rem', marginBottom: '0.9rem' }}>Top-Selling Artworks</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.86rem' }}>
            {[...artworks]
              .sort((a, b) => (b.salesCount || 0) - (a.salesCount || 0))
              .slice(0, 5)
              .map((a) => (
                <div key={a.id} style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>{a.title}</span>
                  <strong>{a.salesCount || 0} sold</strong>
                </div>
              ))}
          </div>
        </div>

        <div className="card-surface">
          <h2 style={{ fontSize: '1.2rem', marginBottom: '0.9rem' }}>Latest Requests &amp; Inquiries</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', fontSize: '0.84rem' }}>
            {customRequests.slice(0, 3).map((r) => (
              <div key={r.id} style={{ paddingBottom: '0.45rem', borderBottom: '1px solid rgba(34,28,26,0.06)' }}>
                <strong>{r.id}</strong> ({r.category}) — {r.fullName}
                <div style={{ color: 'var(--color-wine-rose)', fontSize: '0.76rem' }}>{r.status}</div>
              </div>
            ))}
            {inquiries.slice(0, 2).map((inq) => (
              <div key={inq.id}>
                <strong>{inq.id}</strong>: {inq.subject}
              </div>
            ))}
          </div>
        </div>

        <div className="card-surface">
          <h2 style={{ fontSize: '1.2rem', marginBottom: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <AlertTriangle size={16} color="#8D5B1C" /> Low-Stock Alerts
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', fontSize: '0.86rem' }}>
            {metrics.lowStockItems.slice(0, 5).map((a) => (
              <div key={a.id} style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>{a.title}</span>
                <span style={{ color: a.stock === 0 ? '#8C2332' : '#8D5B1C', fontWeight: 600 }}>
                  {a.stock === 0 ? 'Sold Out' : `${a.stock} left`}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
