import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { ARTISTS } from '../data/catalog';
import Breadcrumbs from '../components/Breadcrumbs';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export default function AboutPage() {
  useDocumentTitle(
    'About Us',
    'Discover LUMA Art Gallery & Creative Studio — our story, mission, vision, values, and resident artists.'
  );

  const values = [
    { name: 'Creativity', desc: 'Honouring experimentation, tactile craftsmanship, and fresh visual dialogue.' },
    { name: 'Originality', desc: 'Championing authentic 1-of-1 creations and thoughtful numbered editions.' },
    { name: 'Quality', desc: 'Working exclusively with archival Belgian linen, natural pigments, and solid timber frames.' },
    { name: 'Authenticity', desc: 'Providing transparent provenance and direct connection to the artist’s studio.' },
    { name: 'Artistic Expression', desc: 'Creating pieces that invite stillness, emotion, and enduring conversation.' },
  ];

  return (
    <>
      {/* 01. Hero */}
      <section className="section section--white" style={{ borderBottom: 'var(--border-gold)' }}>
        <div className="container">
          <Breadcrumbs items={[{ label: 'About Us' }]} />
          <div className="grid-2" style={{ alignItems: 'center', gap: '3rem', marginTop: '1rem' }}>
            <div>
              <span className="eyebrow">LUMA Studio</span>
              <h1 style={{ fontSize: 'clamp(2.1rem, 4vw, 3.3rem)', marginBottom: '1rem' }}>
                Art Is More Than What We See.
              </h1>
              <p style={{ color: 'var(--color-charcoal-muted)', lineHeight: 1.8, fontSize: '1.02rem' }}>
                LUMA is a contemporary art gallery and bespoke creative studio dedicated to bringing
                museum-quality original art, calligraphic heritage, and personal commissions into
                modern living spaces.
              </p>
            </div>
            <div style={{ border: 'var(--border-gold)', overflow: 'hidden' }}>
              <img
                src="/images/hero-gallery.jpg"
                alt="LUMA Art Gallery Interior"
                style={{ width: '100%', aspectRatio: '4 / 3', objectFit: 'cover' }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 02. Our Story, 03. Mission & 04. Vision */}
      <section className="section section--ivory">
        <div className="container">
          <div className="grid-3">
            <div className="card-surface">
              <span className="eyebrow">01. Our Story</span>
              <h2 style={{ fontSize: '1.5rem', marginBottom: '0.75rem' }}>Rooted in Studio Craft</h2>
              <p style={{ margin: 0, color: 'var(--color-charcoal-muted)', lineHeight: 1.75 }}>
                Born from a desire to make authentic contemporary art deeply welcoming, LUMA began
                as a collaborative studio in Lahore uniting painters, calligraphers, and interior
                curators under one roof.
              </p>
            </div>

            <div className="card-surface">
              <span className="eyebrow">02. Our Mission</span>
              <h2 style={{ fontSize: '1.5rem', marginBottom: '0.75rem' }}>Accessible Meaning</h2>
              <p style={{ margin: 0, color: 'var(--color-charcoal-muted)', lineHeight: 1.75 }}>
                Make meaningful artistic expression accessible and create a space where creativity,
                imagination, and individuality come together seamlessly.
              </p>
            </div>

            <div className="card-surface">
              <span className="eyebrow">03. Our Vision</span>
              <h2 style={{ fontSize: '1.5rem', marginBottom: '0.75rem' }}>A Creative Destination</h2>
              <p style={{ margin: 0, color: 'var(--color-charcoal-muted)', lineHeight: 1.75 }}>
                Build a creative destination that celebrates artistic talent and connects emerging
                and established artists with people who appreciate meaningful art.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 05. Our Values */}
      <section className="section section--white">
        <div className="container">
          <div className="section-header section-header--center">
            <span className="eyebrow">Guiding Principles</span>
            <h2 className="section-title">Our Values</h2>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
              gap: '1.25rem',
            }}
          >
            {values.map((v) => (
              <div key={v.name} className="card-surface" style={{ backgroundColor: '#F8F4EE' }}>
                <h3 style={{ fontSize: '1.15rem', marginBottom: '0.45rem' }}>{v.name}</h3>
                <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--color-charcoal-muted)' }}>{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 06. Team & Artists */}
      <section className="section section--ivory">
        <div className="container">
          <div className="section-header section-header--center">
            <span className="eyebrow">Founders &amp; Creative Team</span>
            <h2 className="section-title">Team &amp; Resident Artists</h2>
          </div>

          <div className="grid-2">
            {ARTISTS.map((artist) => (
              <div key={artist.id} className="card-surface" style={{ display: 'flex', gap: '1.25rem', alignItems: 'center', flexWrap: 'wrap' }}>
                <img
                  src={artist.image}
                  alt={artist.name}
                  style={{ width: '130px', height: '150px', objectFit: 'cover', borderRadius: '2px', border: 'var(--border-gold)' }}
                />
                <div style={{ flex: '1 1 220px' }}>
                  <span className="product-card__category">{artist.role} &bull; {artist.city}</span>
                  <h3 style={{ fontSize: '1.35rem', margin: '0.2rem 0 0.5rem' }}>{artist.name}</h3>
                  <p style={{ margin: '0 0 0.75rem', fontSize: '0.88rem', color: 'var(--color-charcoal-muted)' }}>
                    {artist.bio}
                  </p>
                  <Link
                    to={`/shop?artist=${encodeURIComponent(artist.name)}`}
                    style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--color-burgundy)' }}
                  >
                    View {artist.name}’s Works &rarr;
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 07. CTA */}
      <section className="section section--dark" style={{ textAlign: 'center' }}>
        <div className="container container--narrow">
          <span className="eyebrow" style={{ color: 'var(--color-champagne-gold)' }}>Curated Works</span>
          <h2 className="section-title" style={{ color: '#F1E8DC', marginBottom: '1.25rem' }}>
            Discover The Art Of LUMA.
          </h2>
          <Link to="/shop" className="btn btn--gold">
            Explore Shop Art <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </>
  );
}
