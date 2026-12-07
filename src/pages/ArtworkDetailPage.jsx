import React, { useState, useMemo, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Heart,
  ShoppingBag,
  Maximize2,
  X,
  Truck,
  ShieldCheck,
  Minus,
  Plus,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import Breadcrumbs from '../components/Breadcrumbs';
import ArtworkCard from '../components/ArtworkCard';
import { formatPKR } from '../utils/format';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export default function ArtworkDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const {
    artworks,
    publishedArtworks,
    addToCart,
    wishlist,
    toggleWishlist,
    getEffectivePrice,
    shippingTaxConfig,
    approvedReviews,
  } = useStore();

  const artwork = useMemo(
    () => artworks.find((a) => a.slug === slug),
    [artworks, slug]
  );

  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [fullscreen, setFullscreen] = useState(false);
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    setActiveImage(0);
    setQuantity(1);
    setZoomed(false);
  }, [slug]);

  useDocumentTitle(
    artwork ? artwork.title : 'Artwork Not Found',
    artwork ? artwork.shortDescription : 'Explore LUMA curated artworks.'
  );

  if (!artwork) {
    return (
      <div className="container section" style={{ textAlign: 'center' }}>
        <h1>Artwork Not Found</h1>
        <p style={{ color: 'var(--color-charcoal-muted)', marginBottom: '1.5rem' }}>
          The piece you are looking for may have moved or been archived.
        </p>
        <Link to="/shop" className="btn btn--primary">
          Return to Shop Art
        </Link>
      </div>
    );
  }

  const images = artwork.images?.length ? artwork.images : ['/images/art-abstract.jpg'];
  const isWishlisted = wishlist.includes(artwork.id);
  const isSoldOut =
    ['Sold Out', 'Reserved', 'Unavailable'].includes(artwork.availability) || artwork.stock <= 0;
  const maxQty = Math.max(1, artwork.stock || 1);
  const effectivePrice = getEffectivePrice(artwork);
  const pieceReviews = approvedReviews.filter((r) => r.artworkId === artwork.id);

  const related = publishedArtworks
    .filter((a) => a.id !== artwork.id && (a.category === artwork.category || a.artistName === artwork.artistName))
    .slice(0, 4);

  const handleBuyNow = () => {
    if (addToCart(artwork, quantity)) {
      navigate('/checkout');
    }
  };

  return (
    <>
      <div className="container">
        <Breadcrumbs
          items={[
            { label: 'Shop Art', to: '/shop' },
            { label: artwork.category, to: `/shop?category=${encodeURIComponent(artwork.category)}` },
            { label: artwork.title },
          ]}
        />

        {/* 01. Artwork Image Gallery & 02. Purchase Panel */}
        <section style={{ paddingBlock: '1.5rem 4rem' }}>
          <div className="grid-2" style={{ gap: 'clamp(2rem, 4vw, 3.5rem)', alignItems: 'start' }}>
            {/* Gallery */}
            <div>
              <div
                style={{
                  position: 'relative',
                  backgroundColor: 'var(--color-white)',
                  border: 'var(--border-gold)',
                  overflow: 'hidden',
                  cursor: zoomed ? 'zoom-out' : 'zoom-in',
                }}
                onClick={() => setZoomed((z) => !z)}
              >
                <img
                  src={images[activeImage]}
                  alt={`${artwork.title} view ${activeImage + 1}`}
                  style={{
                    width: '100%',
                    aspectRatio: '4 / 5',
                    objectFit: 'cover',
                    transform: zoomed ? 'scale(1.38)' : 'scale(1)',
                    transition: 'transform 320ms ease',
                  }}
                />
                <button
                  type="button"
                  className="icon-btn"
                  aria-label="Open full-screen view"
                  onClick={(e) => {
                    e.stopPropagation();
                    setFullscreen(true);
                  }}
                  style={{
                    position: 'absolute',
                    bottom: '0.85rem',
                    right: '0.85rem',
                    backgroundColor: 'rgba(255,255,255,0.92)',
                    border: 'var(--border-gold)',
                  }}
                >
                  <Maximize2 size={17} />
                </button>
              </div>

              {images.length > 1 && (
                <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.9rem', flexWrap: 'wrap' }}>
                  {images.map((img, idx) => (
                    <button
                      key={img + idx}
                      type="button"
                      onClick={() => setActiveImage(idx)}
                      style={{
                        padding: 0,
                        width: '78px',
                        height: '92px',
                        border: idx === activeImage ? '2px solid #681F35' : '1px solid rgba(214,185,140,0.55)',
                        background: '#FFF',
                        cursor: 'pointer',
                        overflow: 'hidden',
                      }}
                    >
                      <img
                        src={img}
                        alt={`${artwork.title} thumbnail ${idx + 1}`}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    </button>
                  ))}
                </div>
              )}
              <p style={{ fontSize: '0.78rem', color: 'var(--color-charcoal-subtle)', marginTop: '0.6rem' }}>
                Click image to toggle detail zoom, or select the expand icon for full-screen viewing.
              </p>
            </div>

            {/* Purchase Panel */}
            <div className="card-surface" style={{ padding: 'clamp(1.5rem, 3vw, 2.5rem)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
                <span className="eyebrow" style={{ margin: 0 }}>{artwork.category}</span>
                <span
                  className={`badge ${
                    isSoldOut
                      ? 'badge--sold'
                      : artwork.availability === 'Limited Edition'
                      ? 'badge--limited'
                      : 'badge--new'
                  }`}
                >
                  {artwork.availability}
                </span>
              </div>

              <h1 style={{ fontSize: 'clamp(1.85rem, 3vw, 2.4rem)', marginBottom: '0.35rem' }}>
                {artwork.title}
              </h1>
              <p style={{ margin: '0 0 1.25rem', color: 'var(--color-charcoal-muted)' }}>
                By{' '}
                <Link
                  to={`/shop?artist=${encodeURIComponent(artwork.artistName)}`}
                  style={{ color: 'var(--color-burgundy)', fontWeight: 600, textDecoration: 'underline' }}
                >
                  {artwork.artistName}
                </Link>
              </p>

              <div style={{ fontSize: '1.65rem', fontWeight: 600, color: 'var(--color-burgundy)', marginBottom: '1.15rem' }}>
                {formatPKR(effectivePrice)}
                {artwork.salePrice && artwork.salePrice < artwork.price && (
                  <span style={{ fontSize: '1rem', textDecoration: 'line-through', color: 'var(--color-charcoal-subtle)', marginLeft: '0.6rem', fontWeight: 400 }}>
                    {formatPKR(artwork.price)}
                  </span>
                )}
              </div>

              <p style={{ color: 'var(--color-charcoal)', lineHeight: 1.75, marginBottom: '1.5rem' }}>
                {artwork.shortDescription}
              </p>

              {/* Quantity & Purchase Buttons */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem', alignItems: 'center', marginBottom: '1rem' }}>
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    border: '1px solid rgba(34, 28, 26, 0.25)',
                    borderRadius: '2px',
                    backgroundColor: '#FFFFFF',
                  }}
                >
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    disabled={isSoldOut || quantity <= 1}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    style={{ border: 'none', background: 'none', padding: '0.7rem 0.8rem', cursor: 'pointer' }}
                  >
                    <Minus size={15} />
                  </button>
                  <span style={{ paddingInline: '0.9rem', fontWeight: 600 }}>{quantity}</span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    disabled={isSoldOut || quantity >= maxQty}
                    onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                    style={{ border: 'none', background: 'none', padding: '0.7rem 0.8rem', cursor: 'pointer' }}
                  >
                    <Plus size={15} />
                  </button>
                </div>

                <button
                  type="button"
                  className="btn btn--primary"
                  style={{ flex: '1 1 180px' }}
                  disabled={isSoldOut}
                  onClick={() => addToCart(artwork, quantity)}
                >
                  <ShoppingBag size={16} />
                  {isSoldOut ? 'Sold Out' : 'Add to Cart'}
                </button>

                <button
                  type="button"
                  className="btn btn--ghost"
                  aria-label="Add to Wishlist"
                  onClick={() => toggleWishlist(artwork.id)}
                >
                  <Heart size={17} fill={isWishlisted ? '#681F35' : 'none'} color="#681F35" />
                </button>
              </div>

              {!isSoldOut ? (
                <button
                  type="button"
                  className="btn btn--gold btn--full"
                  onClick={handleBuyNow}
                  style={{ marginBottom: '1.75rem' }}
                >
                  Buy Now
                </button>
              ) : (
                <Link
                  to="/custom-order"
                  className="btn btn--secondary btn--full"
                  style={{ marginBottom: '1.75rem' }}
                >
                  Commission a Similar Piece
                </Link>
              )}

              {/* 03. Artwork Specifications */}
              <div style={{ borderTop: '1px solid rgba(214, 185, 140, 0.5)', paddingTop: '1.25rem' }}>
                <h2 style={{ fontSize: '1.15rem', marginBottom: '0.85rem' }}>Artwork Specifications</h2>
                <dl
                  style={{
                    margin: 0,
                    display: 'grid',
                    gridTemplateColumns: '140px 1fr',
                    rowGap: '0.55rem',
                    fontSize: '0.88rem',
                  }}
                >
                  <dt style={{ color: 'var(--color-charcoal-muted)', fontWeight: 600 }}>Artist</dt>
                  <dd style={{ margin: 0 }}>{artwork.artistName}</dd>

                  <dt style={{ color: 'var(--color-charcoal-muted)', fontWeight: 600 }}>Medium</dt>
                  <dd style={{ margin: 0 }}>{artwork.medium}</dd>

                  <dt style={{ color: 'var(--color-charcoal-muted)', fontWeight: 600 }}>Materials</dt>
                  <dd style={{ margin: 0 }}>{artwork.materials}</dd>

                  <dt style={{ color: 'var(--color-charcoal-muted)', fontWeight: 600 }}>Dimensions</dt>
                  <dd style={{ margin: 0 }}>{artwork.dimensions} ({artwork.size})</dd>

                  <dt style={{ color: 'var(--color-charcoal-muted)', fontWeight: 600 }}>Orientation</dt>
                  <dd style={{ margin: 0 }}>{artwork.orientation}</dd>

                  <dt style={{ color: 'var(--color-charcoal-muted)', fontWeight: 600 }}>Framing</dt>
                  <dd style={{ margin: 0 }}>{artwork.framing}</dd>

                  <dt style={{ color: 'var(--color-charcoal-muted)', fontWeight: 600 }}>Year Created</dt>
                  <dd style={{ margin: 0 }}>{artwork.yearCreated}</dd>

                  <dt style={{ color: 'var(--color-charcoal-muted)', fontWeight: 600 }}>Edition Status</dt>
                  <dd style={{ margin: 0 }}>{artwork.editionInfo}</dd>
                </dl>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* 04. Artwork Story & 05. Shipping Information */}
      <section className="section section--white" style={{ borderTop: 'var(--border-gold)', borderBottom: 'var(--border-gold)' }}>
        <div className="container">
          <div className="grid-2" style={{ gap: '2.5rem' }}>
            <div>
              <span className="eyebrow">Curatorial Notes</span>
              <h2 style={{ fontSize: '1.85rem', marginBottom: '0.85rem' }}>About This Artwork.</h2>
              <p style={{ color: 'var(--color-charcoal-muted)', lineHeight: 1.85 }}>
                {artwork.story}
              </p>
            </div>

            <div className="card-surface" style={{ backgroundColor: '#F8F4EE' }}>
              <span className="eyebrow">Logistics &amp; Care</span>
              <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Shipping Information</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem', fontSize: '0.92rem' }}>
                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                  <Truck size={18} color="#681F35" style={{ flexShrink: 0, marginTop: '3px' }} />
                  <div>
                    <strong>Coverage &amp; Timing:</strong> {artwork.shippingInfo}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                  <ShieldCheck size={18} color="#681F35" style={{ flexShrink: 0, marginTop: '3px' }} />
                  <div>
                    <strong>Packaging &amp; Charges:</strong> {shippingTaxConfig.packagingInstructions}{' '}
                    Standard insured delivery is {formatPKR(shippingTaxConfig.standardFee)} nationwide, or complimentary on orders over {formatPKR(shippingTaxConfig.freeShippingThreshold)}.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 06. Related Artworks */}
      {related.length > 0 && (
        <section className="section section--ivory">
          <div className="container">
            <div className="section-header">
              <div>
                <span className="eyebrow">Complementary Pieces</span>
                <h2 className="section-title">Related Artworks</h2>
              </div>
              <Link to="/shop" className="btn btn--ghost btn--sm">
                View Full Collection
              </Link>
            </div>
            <div className="artwork-grid">
              {related.map((item) => (
                <ArtworkCard key={item.id} artwork={item} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Fullscreen Lightbox */}
      {fullscreen && (
        <div
          className="overlay-backdrop"
          style={{ backgroundColor: 'rgba(22, 18, 17, 0.92)', zIndex: 110 }}
          onClick={() => setFullscreen(false)}
        >
          <button
            type="button"
            className="icon-btn"
            aria-label="Close full-screen view"
            onClick={() => setFullscreen(false)}
            style={{ position: 'fixed', top: '1.25rem', right: '1.25rem', backgroundColor: '#FFFFFF' }}
          >
            <X size={20} />
          </button>
          <img
            src={images[activeImage]}
            alt={artwork.title}
            style={{ maxWidth: '92vw', maxHeight: '88vh', objectFit: 'contain' }}
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </>
  );
}
