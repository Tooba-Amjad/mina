import React from 'react';
import { Link } from 'react-router-dom';
import { X, Heart, ShoppingBag, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPKR } from '../utils/format';

export default function QuickViewModal() {
  const {
    quickViewArtwork,
    setQuickViewArtwork,
    addToCart,
    wishlist,
    toggleWishlist,
  } = useStore();

  if (!quickViewArtwork) return null;

  const isWishlisted = wishlist.includes(quickViewArtwork.id);
  const isSoldOut =
    quickViewArtwork.availability === 'Sold Out' || quickViewArtwork.stock <= 0;

  return (
    <div className="overlay-backdrop" onClick={() => setQuickViewArtwork(null)}>
      <div
        className="modal-panel"
        style={{ maxWidth: '860px' }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={quickViewArtwork.title}
      >
        <button
          type="button"
          className="icon-btn"
          aria-label="Close quick view"
          onClick={() => setQuickViewArtwork(null)}
          style={{ position: 'absolute', top: '0.85rem', right: '0.85rem', zIndex: 5 }}
        >
          <X size={20} />
        </button>

        <div className="grid-2" style={{ gap: 0 }}>
          <div style={{ backgroundColor: '#F8F4EE', minHeight: '340px' }}>
            <img
              src={quickViewArtwork.images?.[0] || '/images/art-abstract.jpg'}
              alt={quickViewArtwork.title}
              style={{ width: '100%', height: '100%', objectFit: 'cover', maxHeight: '520px' }}
            />
          </div>

          <div style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <span className="eyebrow" style={{ marginBottom: 0 }}>
              {quickViewArtwork.category} &bull; {quickViewArtwork.artworkType}
            </span>
            <h2 style={{ fontSize: '1.85rem', marginBottom: '0.15rem' }}>
              {quickViewArtwork.title}
            </h2>
            <p style={{ margin: 0, color: 'var(--color-charcoal-muted)', fontSize: '0.92rem' }}>
              By <strong>{quickViewArtwork.artistName}</strong> &bull; {quickViewArtwork.dimensions}
            </p>
            <div style={{ fontSize: '1.35rem', fontWeight: 600, color: 'var(--color-burgundy)' }}>
              {formatPKR(quickViewArtwork.price)}
            </div>
            <p style={{ margin: '0.25rem 0', fontSize: '0.92rem', color: 'var(--color-charcoal)' }}>
              {quickViewArtwork.shortDescription}
            </p>

            <div
              style={{
                padding: '0.85rem',
                backgroundColor: '#F8F4EE',
                border: '1px solid rgba(214, 185, 140, 0.45)',
                fontSize: '0.84rem',
                display: 'grid',
                gap: '0.35rem',
              }}
            >
              <div><strong>Medium:</strong> {quickViewArtwork.medium}</div>
              <div><strong>Orientation:</strong> {quickViewArtwork.orientation}</div>
              <div><strong>Availability:</strong> {quickViewArtwork.availability}</div>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', marginTop: 'auto', paddingTop: '0.75rem' }}>
              <button
                type="button"
                className="btn btn--primary"
                style={{ flex: 1 }}
                disabled={isSoldOut}
                onClick={() => {
                  addToCart(quickViewArtwork, 1);
                  setQuickViewArtwork(null);
                }}
              >
                <ShoppingBag size={16} />
                {isSoldOut ? 'Sold Out' : 'Add to Bag'}
              </button>
              <button
                type="button"
                className="btn btn--ghost"
                aria-label="Toggle wishlist"
                onClick={() => toggleWishlist(quickViewArtwork.id)}
              >
                <Heart size={16} fill={isWishlisted ? '#681F35' : 'none'} color="#681F35" />
              </button>
            </div>

            <Link
              to={`/artwork/${quickViewArtwork.slug}`}
              onClick={() => setQuickViewArtwork(null)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                fontSize: '0.84rem',
                fontWeight: 600,
                color: 'var(--color-burgundy)',
                marginTop: '0.25rem',
              }}
            >
              View Full Artwork Specifications <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
