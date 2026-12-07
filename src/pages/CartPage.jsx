import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Minus, Plus, ShoppingBag, ArrowRight, Tag } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import Breadcrumbs from '../components/Breadcrumbs';
import { formatPKR } from '../utils/format';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export default function CartPage() {
  useDocumentTitle('Your Shopping Bag', 'Review selected artworks, apply promo codes, and proceed to checkout at LUMA.');

  const navigate = useNavigate();
  const {
    cart,
    cartSummary,
    updateCartQuantity,
    removeFromCart,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
  } = useStore();

  const [couponInput, setCouponInput] = useState('');
  const [couponFeedback, setCouponFeedback] = useState(null);

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    const res = await applyCoupon(couponInput, cartSummary.subtotal);
    setCouponFeedback(res);
    if (res.ok) setCouponInput('');
  };

  return (
    <section className="section section--ivory" style={{ paddingTop: '1.25rem' }}>
      <div className="container">
        <Breadcrumbs items={[{ label: 'Shopping Bag' }]} />

        {/* 01. Page Heading */}
        <div style={{ marginBlock: '1rem 2rem' }}>
          <span className="eyebrow">Collector Bag</span>
          <h1 style={{ fontSize: 'clamp(2rem, 3.6vw, 2.8rem)', margin: 0 }}>
            Your Shopping Bag.
          </h1>
        </div>

        {cart.length === 0 ? (
          /* 05. Empty State */
          <div className="card-surface" style={{ textAlign: 'center', padding: '4rem 1.5rem', maxWidth: '640px', marginInline: 'auto' }}>
            <ShoppingBag size={42} color="#681F35" style={{ marginInline: 'auto', marginBottom: '1rem' }} />
            <h2 style={{ fontSize: '1.65rem', marginBottom: '0.5rem' }}>Your shopping bag is empty</h2>
            <p style={{ color: 'var(--color-charcoal-muted)', marginBottom: '1.75rem' }}>
              Explore our curated collection of original paintings and calligraphy, or commission a bespoke work.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
              <Link to="/shop" className="btn btn--primary">
                Explore Shop Art
              </Link>
              <Link to="/custom-order" className="btn btn--secondary">
                Create Custom Art
              </Link>
            </div>
          </div>
        ) : (
          <div className="cart-layout">
            {/* 02. Cart Items */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {cart.map((item) => (
                <div
                  key={item.artworkId}
                  className="card-surface"
                  style={{
                    display: 'flex',
                    gap: '1.25rem',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    padding: '1.15rem',
                  }}
                >
                  <Link to={`/artwork/${item.slug}`}>
                    <img
                      src={item.image}
                      alt={item.title}
                      style={{ width: '92px', height: '112px', objectFit: 'cover', borderRadius: '2px', border: 'var(--border-gold)' }}
                    />
                  </Link>

                  <div style={{ flex: '1 1 200px' }}>
                    <Link to={`/artwork/${item.slug}`}>
                      <h3 style={{ fontSize: '1.2rem', margin: '0 0 0.25rem' }}>{item.title}</h3>
                    </Link>
                    <div style={{ fontSize: '0.86rem', color: 'var(--color-charcoal-muted)' }}>
                      by {item.artistName} &bull; {item.dimensions}
                    </div>
                    <div style={{ fontWeight: 600, color: 'var(--color-burgundy)', marginTop: '0.45rem' }}>
                      {formatPKR(item.price)}
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        border: '1px solid rgba(34, 28, 26, 0.22)',
                        borderRadius: '2px',
                      }}
                    >
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() => updateCartQuantity(item.artworkId, item.quantity - 1)}
                        style={{ border: 'none', background: 'none', padding: '0.45rem 0.65rem', cursor: 'pointer' }}
                      >
                        <Minus size={14} />
                      </button>
                      <span style={{ paddingInline: '0.7rem', fontWeight: 600, fontSize: '0.9rem' }}>
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        disabled={item.quantity >= (item.maxStock || 1)}
                        onClick={() => updateCartQuantity(item.artworkId, item.quantity + 1)}
                        style={{ border: 'none', background: 'none', padding: '0.45rem 0.65rem', cursor: 'pointer' }}
                      >
                        <Plus size={14} />
                      </button>
                    </div>

                    <div style={{ minWidth: '105px', textAlign: 'right', fontWeight: 600 }}>
                      {formatPKR(item.price * item.quantity)}
                    </div>

                    <button
                      type="button"
                      className="icon-btn"
                      aria-label={`Remove ${item.title}`}
                      onClick={() => removeFromCart(item.artworkId)}
                    >
                      <Trash2 size={17} color="#8C2332" />
                    </button>
                  </div>
                </div>
              ))}

              <div style={{ marginTop: '0.5rem' }}>
                <Link to="/shop" className="btn btn--ghost btn--sm">
                  &larr; Continue Shopping
                </Link>
              </div>
            </div>

            {/* 03. Order Summary & 04. Coupon Code */}
            <aside className="card-surface" style={{ padding: '1.75rem' }}>
              <h2 style={{ fontSize: '1.4rem', marginBottom: '1.25rem' }}>Order Summary</h2>

              <form onSubmit={handleApplyCoupon} style={{ marginBottom: '1.25rem' }}>
                <label className="field__label" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', marginBottom: '0.45rem' }}>
                  <Tag size={13} /> Promo / Coupon Code
                </label>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <input
                    type="text"
                    className="field__input"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Try LUMA10"
                  />
                  <button type="submit" className="btn btn--secondary btn--sm">
                    Apply
                  </button>
                </div>
                {couponFeedback && (
                  <div
                    style={{
                      marginTop: '0.45rem',
                      fontSize: '0.8rem',
                      color: couponFeedback.ok ? 'var(--color-success)' : 'var(--color-error)',
                    }}
                  >
                    {couponFeedback.message}
                  </div>
                )}
                {appliedCoupon && (
                  <div
                    style={{
                      marginTop: '0.55rem',
                      padding: '0.5rem 0.75rem',
                      backgroundColor: '#F8F4EE',
                      border: 'var(--border-gold)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      fontSize: '0.82rem',
                    }}
                  >
                    <span>
                      Active: <strong>{appliedCoupon.code}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={removeCoupon}
                      style={{ border: 'none', background: 'none', color: '#8C2332', cursor: 'pointer', fontSize: '0.78rem', fontWeight: 600 }}
                    >
                      Remove
                    </button>
                  </div>
                )}
              </form>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', fontSize: '0.92rem', borderTop: '1px solid rgba(214,185,140,0.45)', paddingTop: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--color-charcoal-muted)' }}>Subtotal</span>
                  <span>{formatPKR(cartSummary.subtotal)}</span>
                </div>
                {cartSummary.discount > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-success)' }}>
                    <span>Discount ({appliedCoupon?.code})</span>
                    <span>- {formatPKR(cartSummary.discount)}</span>
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--color-charcoal-muted)' }}>Insured Shipping</span>
                  <span>{cartSummary.shipping === 0 ? 'Complimentary' : formatPKR(cartSummary.shipping)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--color-charcoal-muted)' }}>Applicable Taxes</span>
                  <span>Included</span>
                </div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    borderTop: '1px solid rgba(34,28,26,0.14)',
                    paddingTop: '0.85rem',
                    marginTop: '0.35rem',
                    fontSize: '1.12rem',
                    fontWeight: 600,
                    color: 'var(--color-burgundy)',
                  }}
                >
                  <span>Grand Total</span>
                  <span>{formatPKR(cartSummary.grandTotal)}</span>
                </div>
              </div>

              <button
                type="button"
                className="btn btn--primary btn--full"
                style={{ marginTop: '1.5rem' }}
                onClick={() => navigate('/checkout')}
              >
                Proceed To Checkout <ArrowRight size={16} />
              </button>
            </aside>
          </div>
        )}
      </div>

      <style>{`
        .cart-layout {
          display: grid;
          grid-template-columns: minmax(0, 1fr) 360px;
          gap: 2rem;
          align-items: start;
        }
        @media (max-width: 920px) {
          .cart-layout {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </section>
  );
}
