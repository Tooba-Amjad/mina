import React, { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, X, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPKR } from '../utils/format';

export default function SearchModal() {
  const { searchOpen, setSearchOpen, publishedArtworks: artworks, publishedCategories } = useStore();
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return artworks.filter((art) =>
      [art.title, art.artistName, art.category, art.medium, art.colour, art.shortDescription]
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }, [artworks, query]);

  if (!searchOpen) return null;

  const suggestions = ['Calligraphy', 'Gold Leaf', 'Zara Mansoor', 'Abstract', 'Minimalist'];

  const handleClose = () => {
    setSearchOpen(false);
    setQuery('');
  };

  return (
    <div className="overlay-backdrop" onClick={handleClose} style={{ alignItems: 'flex-start', paddingTop: '6vh' }}>
      <div
        className="modal-panel"
        style={{ maxWidth: '720px', padding: '1.75rem' }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Search LUMA artworks"
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', borderBottom: '1px solid rgba(104,31,53,0.2)', paddingBottom: '0.75rem' }}>
          <Search size={20} color="#681F35" />
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by artwork title, artist, category, or medium..."
            style={{
              border: 'none',
              outline: 'none',
              width: '100%',
              fontSize: '1.05rem',
              color: 'var(--color-charcoal)',
              background: 'transparent',
            }}
          />
          <button type="button" className="icon-btn" onClick={handleClose} aria-label="Close search">
            <X size={20} />
          </button>
        </div>

        {!query.trim() ? (
          <div style={{ marginTop: '1.25rem' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--color-charcoal-muted)', marginBottom: '0.65rem' }}>
              Suggested Searches
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.5rem' }}>
              {suggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  className="btn btn--ghost btn--sm"
                  onClick={() => setQuery(s)}
                >
                  {s}
                </button>
              ))}
            </div>

            <div style={{ fontSize: '0.75rem', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--color-charcoal-muted)', marginBottom: '0.65rem' }}>
              Browse by Category
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              {publishedCategories.map((cat) => (
                <button
                  key={cat.slug}
                  type="button"
                  className="btn btn--secondary btn--sm"
                  onClick={() => {
                    handleClose();
                    navigate(`/shop?category=${encodeURIComponent(cat.name)}`);
                  }}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>
        ) : results.length === 0 ? (
          <div style={{ padding: '2.5rem 1rem', textAlign: 'center' }}>
            <h3 style={{ fontSize: '1.3rem', marginBottom: '0.5rem' }}>No matching artworks found</h3>
            <p style={{ color: 'var(--color-charcoal-muted)', marginBottom: '1.25rem', fontSize: '0.92rem' }}>
              Try searching another keyword, or let our studio create something tailored to your vision.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
              <Link to="/shop" className="btn btn--secondary btn--sm" onClick={handleClose}>
                Explore Full Collection
              </Link>
              <Link to="/custom-order" className="btn btn--primary btn--sm" onClick={handleClose}>
                Commission Custom Art
              </Link>
            </div>
          </div>
        ) : (
          <div style={{ marginTop: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '55vh', overflowY: 'auto' }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--color-charcoal-muted)' }}>
              Found {results.length} {results.length === 1 ? 'artwork' : 'artworks'}
            </div>
            {results.map((art) => (
              <Link
                key={art.id}
                to={`/artwork/${art.slug}`}
                onClick={handleClose}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1rem',
                  padding: '0.65rem',
                  border: '1px solid rgba(214, 185, 140, 0.45)',
                  borderRadius: '4px',
                }}
              >
                <img
                  src={art.images?.[0] || '/images/art-abstract.jpg'}
                  alt={art.title}
                  style={{ width: '58px', height: '68px', objectFit: 'cover', borderRadius: '2px' }}
                />
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.05rem', color: 'var(--color-burgundy)' }}>
                    {art.title}
                  </div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--color-charcoal-muted)' }}>
                    {art.artistName} &bull; {art.category}
                  </div>
                </div>
                <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--color-charcoal)' }}>
                  {formatPKR(art.price)}
                </div>
                <ArrowRight size={16} color="#681F35" />
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
