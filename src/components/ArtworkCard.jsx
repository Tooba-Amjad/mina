import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Eye, ShoppingBag } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPKR } from '../utils/format';

export default function ArtworkCard({ artwork }) {
  const { wishlist, toggleWishlist, addToCart, setQuickViewArtwork, getEffectivePrice } = useStore();
  const isWishlisted = wishlist.includes(artwork.id);
  const isSoldOut =
    ['Sold Out', 'Reserved', 'Unavailable'].includes(artwork.availability) || artwork.stock <= 0;
  const effectivePrice = getEffectivePrice(artwork);

  const badgeClass =
    artwork.badge === 'Best Seller'
      ? 'badge--bestseller'
      : artwork.badge === 'Limited Edition'
      ? 'badge--limited'
      : artwork.badge === 'Sold Out'
      ? 'badge--sold'
      : 'badge--new';

  return (
    <article className="product-card">
      <div className="product-card__media">
        <Link to={`/artwork/${artwork.slug}`} aria-label={artwork.title}>
          <img
            src={artwork.images?.[0] || '/images/art-abstract.jpg'}
            alt={`${artwork.title} by ${artwork.artistName}`}
            className="product-card__img"
            loading="lazy"
          />
        </Link>

        {artwork.badge && (
          <div className="product-card__badges">
            <span className={`badge ${badgeClass}`}>{artwork.badge}</span>
          </div>
        )}

        <button
          type="button"
          className="product-card__wishlist"
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          onClick={() => toggleWishlist(artwork.id)}
          style={
            isWishlisted
              ? { backgroundColor: '#681F35', color: '#FFFFFF', borderColor: '#681F35' }
              : undefined
          }
        >
          <Heart size={15} fill={isWishlisted ? 'currentColor' : 'none'} />
        </button>

        <div className="product-card__quick-actions">
          <button
            type="button"
            className="btn btn--gold btn--sm"
            style={{ flex: 1, paddingInline: '0.6rem' }}
            onClick={() => setQuickViewArtwork(artwork)}
          >
            <Eye size={14} /> Quick View
          </button>
          <button
            type="button"
            className="btn btn--primary btn--sm"
            style={{ flex: 1, paddingInline: '0.6rem' }}
            disabled={isSoldOut}
            onClick={() => addToCart(artwork, 1)}
          >
            <ShoppingBag size={14} /> {isSoldOut ? 'Sold Out' : 'Add'}
          </button>
        </div>
      </div>

      <div className="product-card__body">
        <span className="product-card__category">{artwork.category}</span>
        <Link to={`/artwork/${artwork.slug}`}>
          <h3 className="product-card__title">{artwork.title}</h3>
        </Link>
        <span className="product-card__artist">
          by {artwork.artistName} &bull; {artwork.dimensions}
        </span>

        <div className="product-card__footer">
          <div>
            <span className="product-card__price">{formatPKR(effectivePrice)}</span>
            {artwork.salePrice && artwork.salePrice < artwork.price && (
              <span style={{ fontSize: '0.76rem', textDecoration: 'line-through', color: 'var(--color-charcoal-subtle)', marginLeft: '0.4rem' }}>
                {formatPKR(artwork.price)}
              </span>
            )}
          </div>
          <span style={{ fontSize: '0.75rem', color: 'var(--color-charcoal-subtle)' }}>
            {artwork.artworkType}
          </span>
        </div>
      </div>
    </article>
  );
}
