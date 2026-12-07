import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X, RotateCcw } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import ArtworkCard from '../components/ArtworkCard';
import Breadcrumbs from '../components/Breadcrumbs';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const PAGE_SIZE = 6;

export default function ShopPage() {
  useDocumentTitle(
    'Shop Art',
    'Browse original paintings, contemporary Islamic calligraphy, limited editions, and minimalist artworks by LUMA.'
  );

  const { publishedArtworks: artworks, publishedCategories, publishedArtists } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [artist, setArtist] = useState(searchParams.get('artist') || 'All');
  const [artworkType, setArtworkType] = useState('All');
  const [size, setSize] = useState('All');
  const [orientation, setOrientation] = useState('All');
  const [colour, setColour] = useState('All');
  const [availability, setAvailability] = useState('All');
  const [maxPrice, setMaxPrice] = useState(100000);
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || 'featured');
  const [page, setPage] = useState(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Sync URL query params when navigated from Home categories or artists
  useEffect(() => {
    const paramCat = searchParams.get('category');
    const paramArtist = searchParams.get('artist');
    const paramSort = searchParams.get('sort');
    if (paramCat) setCategory(paramCat);
    if (paramArtist) setArtist(paramArtist);
    if (paramSort) setSortBy(paramSort);
    setPage(1);
  }, [searchParams]);

  const uniqueColours = useMemo(
    () => ['All', ...Array.from(new Set(artworks.map((a) => a.colour).filter(Boolean)))],
    [artworks]
  );

  const filtered = useMemo(() => {
    const list = artworks.filter((art) => {
      if (category !== 'All' && art.category !== category) return false;
      if (artist !== 'All' && art.artistName !== artist) return false;
      if (artworkType !== 'All' && art.artworkType !== artworkType) return false;
      if (size !== 'All' && art.size !== size) return false;
      if (orientation !== 'All' && art.orientation !== orientation) return false;
      if (colour !== 'All' && art.colour !== colour) return false;
      if (availability !== 'All' && art.availability !== availability) return false;
      if (art.price > maxPrice) return false;
      return true;
    });

    const sorted = [...list];
    if (sortBy === 'newest') {
      sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } else if (sortBy === 'price-asc') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'bestselling') {
      sorted.sort((a, b) => (b.salesCount || 0) - (a.salesCount || 0));
    } else {
      sorted.sort((a, b) => Number(b.isBestseller) - Number(a.isBestseller));
    }

    return sorted;
  }, [
    artworks,
    category,
    artist,
    artworkType,
    size,
    orientation,
    colour,
    availability,
    maxPrice,
    sortBy,
  ]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const resetFilters = () => {
    setCategory('All');
    setArtist('All');
    setArtworkType('All');
    setSize('All');
    setOrientation('All');
    setColour('All');
    setAvailability('All');
    setMaxPrice(100000);
    setSortBy('featured');
    setPage(1);
    setSearchParams({});
  };

  const updateFilter = (setter) => (val) => {
    setter(val);
    setPage(1);
  };

  const FilterControls = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 style={{ fontSize: '1.15rem', margin: 0 }}>Filter Collection</h3>
        <button
          type="button"
          onClick={resetFilters}
          style={{
            border: 'none',
            background: 'none',
            color: 'var(--color-wine-rose)',
            fontSize: '0.78rem',
            fontWeight: 600,
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.3rem',
            cursor: 'pointer',
          }}
        >
          <RotateCcw size={13} /> Reset
        </button>
      </div>

      <div className="field">
        <label className="field__label">Category</label>
        <select
          className="field__select"
          value={category}
          onChange={(e) => updateFilter(setCategory)(e.target.value)}
        >
          <option value="All">All Categories</option>
          {publishedCategories.map((c) => (
            <option key={c.slug} value={c.name}>{c.name}</option>
          ))}
        </select>
      </div>

      <div className="field">
        <label className="field__label">
          Max Price: PKR {maxPrice.toLocaleString('en-PK')}
        </label>
        <input
          type="range"
          min={25000}
          max={120000}
          step={2000}
          value={maxPrice}
          onChange={(e) => updateFilter(setMaxPrice)(Number(e.target.value))}
          style={{ accentColor: '#681F35' }}
        />
      </div>

      <div className="field">
        <label className="field__label">Artwork Type</label>
        <select
          className="field__select"
          value={artworkType}
          onChange={(e) => updateFilter(setArtworkType)(e.target.value)}
        >
          <option value="All">All Types</option>
          <option value="Original">Original</option>
          <option value="Limited Edition">Limited Edition</option>
          <option value="Framed Print">Framed Print</option>
        </select>
      </div>

      <div className="field">
        <label className="field__label">Size</label>
        <select
          className="field__select"
          value={size}
          onChange={(e) => updateFilter(setSize)(e.target.value)}
        >
          <option value="All">All Sizes</option>
          <option value="Small">Small</option>
          <option value="Medium">Medium</option>
          <option value="Large">Large</option>
          <option value="Oversized">Oversized</option>
        </select>
      </div>

      <div className="field">
        <label className="field__label">Orientation</label>
        <select
          className="field__select"
          value={orientation}
          onChange={(e) => updateFilter(setOrientation)(e.target.value)}
        >
          <option value="All">All Orientations</option>
          <option value="Portrait">Portrait</option>
          <option value="Landscape">Landscape</option>
          <option value="Square">Square</option>
        </select>
      </div>

      <div className="field">
        <label className="field__label">Colour Palette</label>
        <select
          className="field__select"
          value={colour}
          onChange={(e) => updateFilter(setColour)(e.target.value)}
        >
          {uniqueColours.map((col) => (
            <option key={col} value={col}>{col === 'All' ? 'All Colours' : col}</option>
          ))}
        </select>
      </div>

      <div className="field">
        <label className="field__label">Availability</label>
        <select
          className="field__select"
          value={availability}
          onChange={(e) => updateFilter(setAvailability)(e.target.value)}
        >
          <option value="All">All Availability</option>
          <option value="In Stock">In Stock</option>
          <option value="Limited Edition">Limited Edition</option>
          <option value="Sold Out">Sold Out</option>
        </select>
      </div>

      <div className="field">
        <label className="field__label">Artist</label>
        <select
          className="field__select"
          value={artist}
          onChange={(e) => updateFilter(setArtist)(e.target.value)}
        >
          <option value="All">All Artists</option>
          {publishedArtists.map((a) => (
            <option key={a.id} value={a.name}>{a.name}</option>
          ))}
        </select>
      </div>
    </div>
  );

  return (
    <>
      {/* 01. Shop Hero */}
      <section
        style={{
          backgroundColor: 'var(--color-white)',
          borderBottom: 'var(--border-gold)',
          paddingBlock: 'clamp(2.25rem, 4vw, 3.5rem)',
        }}
      >
        <div className="container">
          <div className="grid-2" style={{ alignItems: 'center', gap: '2rem' }}>
            <div>
              <span className="eyebrow">Curated Gallery Collection</span>
              <h1 style={{ fontSize: 'clamp(2rem, 3.8vw, 3rem)', marginBottom: '0.75rem' }}>
                Discover Art That Inspires.
              </h1>
              <p style={{ color: 'var(--color-charcoal-muted)', margin: 0, maxWidth: '52ch' }}>
                Browse original paintings, signed limited editions, and bespoke calligraphy works
                crafted for discerning spaces.
              </p>
            </div>
            <div style={{ overflow: 'hidden', borderRadius: '4px', border: 'var(--border-gold)' }}>
              <img
                src="/images/hero-gallery.jpg"
                alt="Shop LUMA Collection"
                style={{ width: '100%', height: '210px', objectFit: 'cover' }}
              />
            </div>
          </div>
        </div>
      </section>

      <div className="container">
        {/* 02. Breadcrumbs */}
        <Breadcrumbs
          items={[
            { label: 'Shop Art', to: '/shop' },
            ...(category !== 'All' ? [{ label: category }] : []),
          ]}
        />

        {/* Mobile Filter & Sort Bar */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '1rem',
            paddingBlock: '1rem 1.5rem',
            borderBottom: '1px solid rgba(34, 28, 26, 0.1)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <button
              type="button"
              className="btn btn--secondary btn--sm shop-mobile-filter-btn"
              onClick={() => setMobileFiltersOpen(true)}
            >
              <SlidersHorizontal size={15} /> Filters
            </button>
            <span style={{ fontSize: '0.88rem', color: 'var(--color-charcoal-muted)' }}>
              Showing <strong>{filtered.length}</strong> {filtered.length === 1 ? 'artwork' : 'artworks'}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <label htmlFor="shop-sort" style={{ fontSize: '0.82rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Sort:
            </label>
            <select
              id="shop-sort"
              className="field__select"
              style={{ width: 'auto', paddingBlock: '0.45rem' }}
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value);
                setPage(1);
              }}
            >
              <option value="featured">Featured</option>
              <option value="newest">Newest First</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="bestselling">Bestselling</option>
            </select>
          </div>
        </div>

        {/* 03. Shop Layout */}
        <div className="shop-layout">
          <aside className="shop-sidebar card-surface">
            <FilterControls />
          </aside>

          <div>
            {paginated.length === 0 ? (
              <div className="card-surface" style={{ textAlign: 'center', padding: '3.5rem 1.5rem' }}>
                <h3 style={{ fontSize: '1.45rem', marginBottom: '0.5rem' }}>
                  No artworks match those filters
                </h3>
                <p style={{ color: 'var(--color-charcoal-muted)', marginBottom: '1.5rem' }}>
                  Adjust your filter selections or reset to view the complete LUMA collection.
                </p>
                <button type="button" className="btn btn--primary" onClick={resetFilters}>
                  Reset All Filters
                </button>
              </div>
            ) : (
              <>
                <div className="shop-grid">
                  {paginated.map((artwork) => (
                    <ArtworkCard key={artwork.id} artwork={artwork} />
                  ))}
                </div>

                {/* 07. Pagination */}
                {totalPages > 1 && (
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'center',
                      alignItems: 'center',
                      gap: '0.5rem',
                      marginTop: '2.75rem',
                    }}
                  >
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => {
                          setPage(p);
                          window.scrollTo({ top: 220, behavior: 'smooth' });
                        }}
                        className={`btn btn--sm ${p === safePage ? 'btn--primary' : 'btn--ghost'}`}
                        aria-current={p === safePage ? 'page' : undefined}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div
          className="overlay-backdrop"
          style={{ justifyContent: 'flex-start', padding: 0 }}
          onClick={() => setMobileFiltersOpen(false)}
        >
          <div className="mobile-drawer" style={{ overflowY: 'auto' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
              >
                <X size={20} />
              </button>
            </div>
            <FilterControls />
            <button
              type="button"
              className="btn btn--primary btn--full"
              onClick={() => setMobileFiltersOpen(false)}
            >
              Show {filtered.length} Results
            </button>
          </div>
        </div>
      )}

      <style>{`
        .shop-layout {
          display: grid;
          grid-template-columns: 270px minmax(0, 1fr);
          gap: 2rem;
          padding-block: 2rem 4.5rem;
          align-items: start;
        }
        .shop-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 1.5rem;
        }
        .shop-mobile-filter-btn {
          display: none;
        }
        @media (max-width: 1024px) {
          .shop-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }
        @media (max-width: 860px) {
          .shop-layout {
            grid-template-columns: 1fr;
          }
          .shop-sidebar {
            display: none;
          }
          .shop-mobile-filter-btn {
            display: inline-flex;
          }
        }
        @media (max-width: 520px) {
          .shop-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </>
  );
}
