import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Sparkles,
  Award,
  Palette,
  ShieldCheck,
  Instagram,
  CheckCircle2,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { CATEGORIES, ARTISTS, TESTIMONIALS } from '../data/catalog';
import ArtworkCard from '../components/ArtworkCard';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export default function HomePage() {
  useDocumentTitle(
    'Art Beyond Boundaries',
    'LUMA is a premium contemporary online art gallery and custom art studio offering original paintings, Islamic calligraphy, and bespoke commissions.'
  );

  const { artworks, subscribeNewsletter } = useStore();
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(true);
  const [newsletterMsg, setNewsletterMsg] = useState(null);

  const bestsellers = artworks.filter((a) => a.isBestseller).slice(0, 4);
  const newArrivals = artworks.filter((a) => a.isNewArrival).slice(0, 4);

  const benefits = [
    {
      icon: Sparkles,
      title: 'Original Artwork',
      desc: 'Each original painting is 1-of-1 and arrives with a signed certificate of authenticity from the artist.',
    },
    {
      icon: Award,
      title: 'Quality Craftsmanship',
      desc: 'Archival Belgian linen, hand-ground pigments, and museum-grade framing built to endure for decades.',
    },
    {
      icon: Palette,
      title: 'Custom Creations',
      desc: 'Tailor dimensions, colour palette, and calligraphic script with direct curatorial collaboration.',
    },
    {
      icon: ShieldCheck,
      title: 'Secure Shopping',
      desc: 'Insured crate delivery across Pakistan with transparent payment options and order tracking.',
    },
  ];

  const igGallery = [
    '/images/hero-gallery.jpg',
    '/images/art-abstract.jpg',
    '/images/art-calligraphy.jpg',
    '/images/art-modern.svg',
    '/images/art-landscape.svg',
    '/images/art-minimalist.svg',
  ];

  const handleNewsletter = (e) => {
    e.preventDefault();
    if (!consent) {
      setNewsletterMsg({ ok: false, text: 'Please confirm your consent to receive studio emails.' });
      return;
    }
    const res = subscribeNewsletter(email);
    setNewsletterMsg({ ok: res.ok, text: res.message });
    if (res.ok) setEmail('');
  };

  return (
    <>
      {/* 03. Hero Banner */}
      <section
        style={{
          position: 'relative',
          backgroundColor: '#F1E8DC',
          borderBottom: 'var(--border-gold)',
          overflow: 'hidden',
        }}
      >
        <div
          className="container"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 420px), 1fr))',
            gap: 'clamp(2rem, 4vw, 4rem)',
            alignItems: 'center',
            paddingBlock: 'clamp(2.5rem, 5vw, 4.5rem)',
          }}
        >
          <div>
            <span className="eyebrow">LUMA &bull; Art Gallery &amp; Creative Studio</span>
            <h1
              style={{
                fontSize: 'clamp(2.4rem, 4.8vw, 4rem)',
                lineHeight: 1.08,
                marginBottom: '1.25rem',
                color: 'var(--color-burgundy)',
              }}
            >
              Art That Speaks Beyond Words.
            </h1>
            <p
              style={{
                fontSize: '1.05rem',
                color: 'var(--color-charcoal-muted)',
                maxWidth: '50ch',
                marginBottom: '2rem',
                lineHeight: 1.75,
              }}
            >
              Explore a curated collection of artistic expressions, timeless creations and unique
              pieces designed to transform your space.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.9rem' }}>
              <Link to="/shop" className="btn btn--primary">
                Explore Collection <ArrowRight size={16} />
              </Link>
              <Link to="/custom-order" className="btn btn--secondary">
                Create Custom Art
              </Link>
            </div>
          </div>

          <div
            style={{
              position: 'relative',
              borderRadius: '4px',
              overflow: 'hidden',
              border: '1px solid rgba(214, 185, 140, 0.7)',
              boxShadow: '0 22px 50px rgba(34, 28, 26, 0.14)',
            }}
          >
            <img
              src="/images/hero-gallery.jpg"
              alt="LUMA Contemporary Art Gallery Exhibition Wall"
              style={{ width: '100%', aspectRatio: '4 / 3', objectFit: 'cover' }}
            />
            <div
              style={{
                position: 'absolute',
                bottom: '1rem',
                left: '1rem',
                right: '1rem',
                background: 'rgba(241, 232, 220, 0.92)',
                backdropFilter: 'blur(6px)',
                padding: '0.75rem 1rem',
                border: '1px solid rgba(214, 185, 140, 0.7)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '0.75rem',
              }}
            >
              <div>
                <div style={{ fontSize: '0.7rem', letterSpacing: '0.16em', textTransform: 'uppercase', color: '#A45B68', fontWeight: 600 }}>
                  Curated Spotlight
                </div>
                <div style={{ fontFamily: 'var(--font-serif)', color: '#681F35', fontSize: '1rem' }}>
                  Winter 2026 Gallery Collection
                </div>
              </div>
              <Link to="/shop" style={{ fontSize: '0.8rem', fontWeight: 600, color: '#681F35', textDecoration: 'underline' }}>
                View Pieces
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 04. Featured Categories */}
      <section className="section section--white">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow">Curated Disciplines</span>
              <h2 className="section-title">Explore Our World of Art.</h2>
              <p className="section-subtitle">
                Discover distinct artistic vocabularies across contemporary abstraction, sacred
                calligraphy, figurative studies, and serene minimalism.
              </p>
            </div>
            <Link to="/shop" className="btn btn--ghost btn--sm">
              Browse All Categories <ArrowRight size={14} />
            </Link>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
              gap: '1.25rem',
            }}
          >
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.slug}
                to={`/shop?category=${encodeURIComponent(cat.name)}`}
                className="product-card"
                style={{ borderColor: 'rgba(214, 185, 140, 0.45)' }}
              >
                <div style={{ aspectRatio: '4 / 3', overflow: 'hidden', backgroundColor: '#F8F4EE' }}>
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="product-card__img"
                    loading="lazy"
                  />
                </div>
                <div style={{ padding: '1rem' }}>
                  <h3 style={{ fontSize: '1.1rem', marginBottom: '0.3rem', color: 'var(--color-burgundy)' }}>
                    {cat.name}
                  </h3>
                  <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--color-charcoal-muted)' }}>
                    {cat.description}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 05. Bestselling Artworks */}
      <section className="section section--ivory">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow">Collector Favourites</span>
              <h2 className="section-title">Bestselling Artworks</h2>
              <p className="section-subtitle">
                Signature original canvases and numbered editions celebrated by collectors across Pakistan.
              </p>
            </div>
            <Link to="/shop?sort=bestselling" className="btn btn--secondary btn--sm">
              View Full Shop <ArrowRight size={14} />
            </Link>
          </div>

          <div className="artwork-grid">
            {bestsellers.map((artwork) => (
              <ArtworkCard key={artwork.id} artwork={artwork} />
            ))}
          </div>
        </div>
      </section>

      {/* 06. Brand Introduction */}
      <section className="section section--white">
        <div className="container">
          <div
            className="grid-2"
            style={{
              alignItems: 'center',
              gap: 'clamp(2rem, 5vw, 4rem)',
              backgroundColor: 'var(--color-warm-ivory-light)',
              border: 'var(--border-gold)',
              padding: 'clamp(1.75rem, 4vw, 3.5rem)',
            }}
          >
            <div>
              <img
                src="/images/art-abstract.jpg"
                alt="LUMA Studio Artwork Craftsmanship"
                style={{ width: '100%', aspectRatio: '1 / 1', objectFit: 'cover', borderRadius: '2px' }}
              />
            </div>
            <div>
              <span className="eyebrow">Our Philosophy</span>
              <h2 className="section-title">Where Art Becomes An Experience.</h2>
              <p style={{ color: 'var(--color-charcoal-muted)', lineHeight: 1.8, marginBottom: '1.25rem' }}>
                LUMA was founded to bridge museum-calibre craftsmanship with intimate everyday
                living. Every canvas is thoughtfully curated or created inside our studio—balancing
                expressive material depth with tranquil contemporary restraint.
              </p>
              <p style={{ color: 'var(--color-charcoal-muted)', lineHeight: 1.8, marginBottom: '1.75rem' }}>
                Whether acquiring an original 1-of-1 painting or collaborating on a custom
                commission, we treat every artwork as a lasting heirloom.
              </p>
              <Link to="/about" className="btn btn--secondary">
                Read Our Story <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 07. New Arrivals */}
      <section className="section section--ivory">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow">Fresh From The Studio</span>
              <h2 className="section-title">New Arrivals</h2>
              <p className="section-subtitle">
                Recently completed works released directly from our artists’ easels.
              </p>
            </div>
            <Link to="/shop?sort=newest" className="btn btn--ghost btn--sm">
              See All New Works <ArrowRight size={14} />
            </Link>
          </div>

          <div className="artwork-grid">
            {newArrivals.map((artwork) => (
              <ArtworkCard key={artwork.id} artwork={artwork} />
            ))}
          </div>
        </div>
      </section>

      {/* 08. Custom Artwork Promotion */}
      <section className="section section--dark">
        <div className="container">
          <div className="grid-2" style={{ alignItems: 'center', gap: '3rem' }}>
            <div>
              <span className="eyebrow" style={{ color: 'var(--color-champagne-gold)' }}>
                Bespoke Commissions
              </span>
              <h2 className="section-title" style={{ color: 'var(--color-warm-ivory)' }}>
                Your Vision. Our Creativity.
              </h2>
              <p style={{ color: 'rgba(241, 232, 220, 0.82)', lineHeight: 1.8, marginBottom: '1.75rem' }}>
                Have a specific wall dimension, interior colour palette, or meaningful calligraphic
                verse in mind? Our studio artists collaborate with you from initial concept sketch
                to final framed installation.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.9rem' }}>
                <Link to="/custom-order" className="btn btn--gold">
                  Start Custom Commission <ArrowRight size={16} />
                </Link>
                <Link
                  to="/contact"
                  className="btn btn--ghost"
                  style={{ color: '#F1E8DC', borderColor: 'rgba(214, 185, 140, 0.45)' }}
                >
                  Consult With A Curator
                </Link>
              </div>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '1rem',
              }}
            >
              <img
                src="/images/art-calligraphy.jpg"
                alt="Custom Gold Leaf Calligraphy Commission"
                style={{ width: '100%', aspectRatio: '4 / 5', objectFit: 'cover', border: '1px solid rgba(214, 185, 140, 0.4)' }}
              />
              <img
                src="/images/art-minimalist.svg"
                alt="Custom Plaster Relief Commission"
                style={{ width: '100%', aspectRatio: '4 / 5', objectFit: 'cover', marginTop: '1.75rem', border: '1px solid rgba(214, 185, 140, 0.4)' }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 09. Why Choose LUMA */}
      <section className="section section--white">
        <div className="container">
          <div className="section-header section-header--center">
            <span className="eyebrow">The LUMA Standard</span>
            <h2 className="section-title">Why Choose LUMA</h2>
            <p className="section-subtitle">
              Built on curatorial integrity, lasting materials, and dedicated collector support.
            </p>
          </div>

          <div className="grid-4">
            {benefits.map((b) => {
              const Icon = b.icon;
              return (
                <div key={b.title} className="card-surface" style={{ textAlign: 'center' }}>
                  <div
                    style={{
                      width: '48px',
                      height: '48px',
                      margin: '0 auto 1rem',
                      borderRadius: '50%',
                      backgroundColor: '#F1E8DC',
                      color: '#681F35',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Icon size={22} />
                  </div>
                  <h3 style={{ fontSize: '1.15rem', marginBottom: '0.5rem' }}>{b.title}</h3>
                  <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--color-charcoal-muted)' }}>
                    {b.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 10. Featured Artists */}
      <section className="section section--ivory">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow">The Makers</span>
              <h2 className="section-title">Featured Artists</h2>
              <p className="section-subtitle">
                Meet the painters and calligraphers shaping LUMA’s contemporary studio voice.
              </p>
            </div>
            <Link to="/about" className="btn btn--ghost btn--sm">
              About Our Studio <ArrowRight size={14} />
            </Link>
          </div>

          <div className="grid-4">
            {ARTISTS.map((artist) => (
              <article key={artist.id} className="product-card">
                <div style={{ aspectRatio: '4 / 3', overflow: 'hidden', backgroundColor: '#F8F4EE' }}>
                  <img
                    src={artist.image}
                    alt={`${artist.name} artwork preview`}
                    className="product-card__img"
                    loading="lazy"
                  />
                </div>
                <div className="product-card__body">
                  <span className="product-card__category">{artist.city} &bull; {artist.specialty}</span>
                  <h3 className="product-card__title" style={{ fontSize: '1.2rem' }}>{artist.name}</h3>
                  <p style={{ fontSize: '0.84rem', color: 'var(--color-charcoal-muted)', margin: '0.25rem 0 0.75rem' }}>
                    {artist.bio}
                  </p>
                  <Link
                    to={`/shop?artist=${encodeURIComponent(artist.name)}`}
                    style={{
                      marginTop: 'auto',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      color: 'var(--color-burgundy)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                    }}
                  >
                    Explore Collection <ArrowRight size={14} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 11. Customer Testimonials */}
      <section className="section section--white">
        <div className="container">
          <div className="section-header section-header--center">
            <span className="eyebrow">Collector Stories</span>
            <h2 className="section-title">Words From Our Collectors</h2>
          </div>

          <div className="grid-3">
            {TESTIMONIALS.map((t) => (
              <blockquote
                key={t.id}
                className="card-surface"
                style={{ margin: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', backgroundColor: '#F8F4EE' }}
              >
                <p style={{ fontFamily: 'var(--font-serif)', fontSize: '1.06rem', lineHeight: 1.7, color: 'var(--color-charcoal)', marginTop: 0 }}>
                  “{t.quote}”
                </p>
                <footer style={{ paddingTop: '0.75rem', borderTop: '1px solid rgba(214, 185, 140, 0.45)', fontSize: '0.84rem' }}>
                  <strong style={{ color: 'var(--color-burgundy)' }}>{t.name}</strong> &bull; {t.city}
                  <div style={{ color: 'var(--color-charcoal-muted)', fontSize: '0.78rem', marginTop: '0.15rem' }}>
                    Collected: {t.artwork}
                  </div>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* 12. Instagram Gallery */}
      <section className="section section--ivory">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow">@luma.artstudio</span>
              <h2 className="section-title">Inside The Studio</h2>
            </div>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              className="btn btn--secondary btn--sm"
            >
              <Instagram size={15} /> Follow @luma.artstudio
            </a>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
              gap: '0.9rem',
            }}
          >
            {igGallery.map((src, i) => (
              <a
                key={src + i}
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                style={{
                  display: 'block',
                  aspectRatio: '1 / 1',
                  overflow: 'hidden',
                  border: 'var(--border-gold)',
                }}
              >
                <img
                  src={src}
                  alt={`LUMA studio gallery moment ${i + 1}`}
                  className="product-card__img"
                  loading="lazy"
                />
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* 13. Newsletter */}
      <section className="section section--white" style={{ borderTop: 'var(--border-gold)' }}>
        <div className="container container--narrow" style={{ textAlign: 'center' }}>
          <span className="eyebrow">Private Studio Dispatches</span>
          <h2 className="section-title">Receive New Exhibition Releases</h2>
          <p className="section-subtitle" style={{ marginInline: 'auto', marginBottom: '2rem' }}>
            Be the first to preview original artworks, limited editions, and seasonal commission openings.
          </p>

          <form
            onSubmit={handleNewsletter}
            style={{ maxWidth: '520px', marginInline: 'auto', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}
          >
            <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                className="field__input"
                style={{ flex: '1 1 240px' }}
                aria-label="Email address for newsletter"
              />
              <button type="submit" className="btn btn--primary">
                Subscribe
              </button>
            </div>
            <label
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                fontSize: '0.8rem',
                color: 'var(--color-charcoal-muted)',
                cursor: 'pointer',
              }}
            >
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
              />
              I agree to receive curated exhibition updates from LUMA (unsubscribe anytime).
            </label>
          </form>

          {newsletterMsg && (
            <div
              style={{
                marginTop: '1rem',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.45rem',
                fontSize: '0.88rem',
                color: newsletterMsg.ok ? 'var(--color-success)' : 'var(--color-error)',
              }}
            >
              {newsletterMsg.ok && <CheckCircle2 size={16} />}
              <span>{newsletterMsg.text}</span>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
