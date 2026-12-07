import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle2, ArrowRight, Package } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPKR, formatDate } from '../utils/format';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export default function OrderConfirmationPage() {
  const { orderNumber } = useParams();
  const { orders, fetchOrderByNumber } = useStore();
  const localMatch = orders.find((o) => o.orderNumber === orderNumber);
  const [fetchedOrder, setFetchedOrder] = useState(null);
  const order = localMatch || fetchedOrder;

  useEffect(() => {
    if (!localMatch && orderNumber) {
      fetchOrderByNumber(orderNumber).then((o) => {
        if (o) setFetchedOrder(o);
      });
    }
  }, [localMatch, orderNumber, fetchOrderByNumber]);

  useDocumentTitle(
    order ? `Order ${order.orderNumber} Confirmed` : 'Order Confirmation',
    'Thank you for collecting with LUMA Art Gallery & Creative Studio.'
  );

  if (!order) {
    return (
      <section className="section section--ivory" style={{ textAlign: 'center' }}>
        <div className="container container--narrow card-surface" style={{ padding: '3rem' }}>
          <h1>Order Not Found</h1>
          <p style={{ color: 'var(--color-charcoal-muted)', marginBottom: '1.5rem' }}>
            We could not find details for order reference {orderNumber}.
          </p>
          <Link to="/shop" className="btn btn--primary">Continue Shopping</Link>
        </div>
      </section>
    );
  }

  return (
    <section className="section section--ivory">
      <div className="container container--narrow">
        <div className="card-surface" style={{ padding: 'clamp(1.75rem, 4vw, 3rem)' }}>
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <CheckCircle2 size={48} color="#2C5E3B" style={{ marginInline: 'auto', marginBottom: '0.75rem' }} />
            <span className="eyebrow">Thank You For Collecting With LUMA</span>
            <h1 style={{ fontSize: 'clamp(1.9rem, 3.5vw, 2.7rem)', marginBottom: '0.5rem' }}>
              Order Confirmed
            </h1>
            <p style={{ color: 'var(--color-charcoal-muted)', margin: 0 }}>
              A confirmation notification has been sent to <strong>{order.customer.email}</strong>.
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
              gap: '1rem',
              padding: '1.25rem',
              backgroundColor: '#F8F4EE',
              border: 'var(--border-gold)',
              marginBottom: '2rem',
              fontSize: '0.88rem',
            }}
          >
            <div>
              <div style={{ color: 'var(--color-charcoal-muted)', fontSize: '0.76rem', textTransform: 'uppercase' }}>Order Number</div>
              <strong style={{ color: 'var(--color-burgundy)' }}>{order.orderNumber}</strong>
            </div>
            <div>
              <div style={{ color: 'var(--color-charcoal-muted)', fontSize: '0.76rem', textTransform: 'uppercase' }}>Order Date</div>
              <strong>{formatDate(order.createdAt)}</strong>
            </div>
            <div>
              <div style={{ color: 'var(--color-charcoal-muted)', fontSize: '0.76rem', textTransform: 'uppercase' }}>Payment Method</div>
              <strong>{order.paymentLabel}</strong>
            </div>
            <div>
              <div style={{ color: 'var(--color-charcoal-muted)', fontSize: '0.76rem', textTransform: 'uppercase' }}>Current Status</div>
              <strong style={{ color: '#2C5E3B' }}>{order.status}</strong>
            </div>
          </div>

          <h2 style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>Purchased Artworks</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.75rem' }}>
            {order.items.map((item) => (
              <div
                key={item.artworkId}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '1rem',
                  paddingBottom: '0.75rem',
                  borderBottom: '1px solid rgba(34,28,26,0.08)',
                }}
              >
                <div style={{ display: 'flex', gap: '0.85rem', alignItems: 'center' }}>
                  <img
                    src={item.image}
                    alt={item.title}
                    style={{ width: '56px', height: '66px', objectFit: 'cover', border: 'var(--border-gold)' }}
                  />
                  <div>
                    <div style={{ fontWeight: 600 }}>{item.title}</div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--color-charcoal-muted)' }}>
                      {item.artistName} &bull; Qty: {item.quantity}
                    </div>
                  </div>
                </div>
                <strong>{formatPKR(item.price * item.quantity)}</strong>
              </div>
            ))}
          </div>

          <div className="grid-2" style={{ gap: '1.5rem', marginBottom: '2rem', fontSize: '0.9rem' }}>
            <div style={{ backgroundColor: '#F8F4EE', padding: '1rem', border: 'var(--border-gold)' }}>
              <div style={{ fontWeight: 600, marginBottom: '0.35rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Package size={16} color="#681F35" /> Delivery Address
              </div>
              <div style={{ color: 'var(--color-charcoal-muted)' }}>
                {order.customer.fullName}<br />
                {order.shippingAddress.house}, {order.shippingAddress.street}<br />
                {order.shippingAddress.city}, {order.shippingAddress.province} {order.shippingAddress.postalCode}<br />
                {order.shippingAddress.country} &bull; {order.customer.phone}
              </div>
            </div>

            <div style={{ backgroundColor: '#F8F4EE', padding: '1rem', border: 'var(--border-gold)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
                <span>Subtotal</span>
                <span>{formatPKR(order.subtotal)}</span>
              </div>
              {order.discount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem', color: '#2C5E3B' }}>
                  <span>Discount</span>
                  <span>- {formatPKR(order.discount)}</span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
                <span>Delivery</span>
                <span>{order.shippingFee === 0 ? 'Complimentary' : formatPKR(order.shippingFee)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600, fontSize: '1.08rem', color: '#681F35', borderTop: '1px solid rgba(214,185,140,0.6)', paddingTop: '0.5rem', marginTop: '0.5rem' }}>
                <span>Total Paid / Due</span>
                <span>{formatPKR(order.total)}</span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.9rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/shop" className="btn btn--primary">
              Continue Shopping <ArrowRight size={15} />
            </Link>
            <Link to="/account?tab=orders" className="btn btn--secondary">
              View My Orders
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
