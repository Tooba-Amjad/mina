import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Edit3,
  Trash2,
  Eye,
  Upload,
  ArrowUp,
  ArrowDown,
  X,
  Star,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatPKR } from '../../utils/format';

const PAGE_SIZE = 6;

const EMPTY_PRODUCT = {
  id: null,
  title: '',
  slug: '',
  sku: '',
  artistName: 'Zara Mansoor',
  category: 'Abstract Art',
  subcategory: '',
  shortDescription: '',
  story: '',
  price: 45000,
  salePrice: '',
  artworkType: 'Original',
  medium: 'Oil & 24k Gold Leaf on Linen',
  materials: 'Archival linen canvas, mineral pigments',
  height: 36,
  width: 24,
  depth: 1.5,
  unit: 'in',
  dimensions: '24 × 36 in',
  orientation: 'Portrait',
  colour: 'Burgundy & Gold',
  yearCreated: 2026,
  framing: 'Optional champagne brass floater frame',
  editionInfo: 'Original 1 of 1',
  availability: 'In Stock',
  stock: 1,
  lowStockThreshold: 1,
  publicationStatus: 'Published',
  badge: 'New Arrival',
  tags: '',
  seoTitle: '',
  seoDescription: '',
  shippingInfo: 'Dispatched insured nationwide within 4–6 business days.',
  images: ['/images/art-abstract.jpg'],
  altTexts: ['LUMA Studio Artwork'],
};

export default function AdminProducts() {
  const {
    artworks,
    categories,
    artists,
    mediaLibrary,
    uploadMediaFile,
    adminAddArtwork,
    adminUpdateArtwork,
    adminBulkUpdateArtworks,
    adminDeleteArtwork,
  } = useStore();

  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [pubFilter, setPubFilter] = useState('All');
  const [availFilter, setAvailFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_PRODUCT);
  const [formErrors, setFormErrors] = useState({});
  const [uploadError, setUploadError] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return artworks.filter((a) => {
      if (catFilter !== 'All' && a.category !== catFilter) return false;
      if (pubFilter !== 'All' && (a.publicationStatus || 'Published') !== pubFilter) return false;
      if (availFilter !== 'All' && a.availability !== availFilter) return false;
      if (
        q &&
        ![a.title, a.sku, a.artistName, a.category, ...(a.tags || [])]
          .join(' ')
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [artworks, search, catFilter, pubFilter, availFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const rows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const openCreate = () => {
    setForm({
      ...EMPTY_PRODUCT,
      artistName: artists[0]?.name || 'Zara Mansoor',
      category: categories[0]?.name || 'Abstract Art',
    });
    setFormErrors({});
    setUploadError('');
    setShowForm(true);
  };

  const openEdit = (art) => {
    setForm({
      ...EMPTY_PRODUCT,
      ...art,
      salePrice: art.salePrice || '',
      tags: Array.isArray(art.tags) ? art.tags.join(', ') : art.tags || '',
      images: art.images?.length ? [...art.images] : ['/images/art-abstract.jpg'],
      altTexts: art.altTexts?.length ? [...art.altTexts] : [art.title],
    });
    setFormErrors({});
    setUploadError('');
    setShowForm(true);
  };

  const handleImageFiles = async (files) => {
    setUploadError('');
    for (const file of Array.from(files || [])) {
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
        setUploadError('Only JPG, PNG, or WEBP artwork images are supported.');
        continue;
      }
      if (file.size > 5 * 1024 * 1024) {
        setUploadError(`"${file.name}" exceeds the 5 MB limit.`);
        continue;
      }
      try {
        const uploaded = await uploadMediaFile(file, form.title || file.name);
        setForm((prev) => ({
          ...prev,
          images: [...prev.images, uploaded.url],
          altTexts: [...prev.altTexts, prev.title || uploaded.alt || file.name],
        }));
      } catch (err) {
        setUploadError(err.message || `Failed to upload ${file.name}`);
      }
    }
  };

  const moveImage = (idx, dir) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= form.images.length) return;
    const imgs = [...form.images];
    const alts = [...form.altTexts];
    [imgs[idx], imgs[nextIdx]] = [imgs[nextIdx], imgs[idx]];
    [alts[idx], alts[nextIdx]] = [alts[nextIdx], alts[idx]];
    setForm({ ...form, images: imgs, altTexts: alts });
  };

  const setPrimaryImage = (idx) => {
    if (idx === 0) return;
    const imgs = [...form.images];
    const alts = [...form.altTexts];
    const [img] = imgs.splice(idx, 1);
    const [alt] = alts.splice(idx, 1);
    imgs.unshift(img);
    alts.unshift(alt);
    setForm({ ...form, images: imgs, altTexts: alts });
  };

  const removeImage = (idx) => {
    if (form.images.length <= 1) return;
    setForm({
      ...form,
      images: form.images.filter((_, i) => i !== idx),
      altTexts: form.altTexts.filter((_, i) => i !== idx),
    });
  };

  const saveProduct = (targetPubStatus) => {
    const errs = {};
    if (!form.title.trim()) errs.title = 'Artwork title is required.';
    if (!form.price || Number(form.price) <= 0) errs.price = 'Valid PKR price is required.';
    setFormErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const artistObj = artists.find((a) => a.name === form.artistName) || artists[0];
    const computedDim =
      form.dimensions?.trim() || `${form.width} × ${form.height} ${form.unit}`;

    const payload = {
      ...form,
      artistId: artistObj?.id || 'artist-zara',
      price: Number(form.price),
      salePrice: form.salePrice ? Number(form.salePrice) : null,
      stock: Number(form.stock ?? 1),
      lowStockThreshold: Number(form.lowStockThreshold ?? 1),
      dimensions: computedDim,
      publicationStatus: targetPubStatus || form.publicationStatus,
      tags: String(form.tags || '')
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    };

    if (form.id) {
      adminUpdateArtwork(form.id, payload);
    } else {
      adminAddArtwork(payload);
    }
    setShowForm(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* Top Toolbar */}
      <div className="card-surface" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', flex: 1 }}>
          <input
            type="search"
            className="field__input"
            style={{ maxWidth: '240px' }}
            placeholder="Search title, SKU, artist..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
          <select className="field__select" style={{ width: 'auto' }} value={catFilter} onChange={(e) => setCatFilter(e.target.value)}>
            <option value="All">All Categories</option>
            {categories.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
          </select>
          <select className="field__select" style={{ width: 'auto' }} value={pubFilter} onChange={(e) => setPubFilter(e.target.value)}>
            <option value="All">All Statuses</option>
            <option value="Published">Published</option>
            <option value="Draft">Draft</option>
            <option value="Archived">Archived</option>
          </select>
          <select className="field__select" style={{ width: 'auto' }} value={availFilter} onChange={(e) => setAvailFilter(e.target.value)}>
            <option value="All">All Availability</option>
            <option value="In Stock">In Stock</option>
            <option value="Limited Edition">Limited Edition</option>
            <option value="Reserved">Reserved</option>
            <option value="Sold Out">Sold Out</option>
          </select>
        </div>

        <button type="button" className="btn btn--primary btn--sm" onClick={openCreate}>
          <Plus size={15} /> Add New Artwork
        </button>
      </div>

      {/* Bulk Actions */}
      {selectedIds.length > 0 && (
        <div className="card-surface" style={{ backgroundColor: '#F8F4EE', display: 'flex', flexWrap: 'wrap', gap: '0.6rem', alignItems: 'center', justifyContent: 'space-between', padding: '0.85rem 1.25rem' }}>
          <span style={{ fontSize: '0.88rem', fontWeight: 600 }}>
            {selectedIds.length} artwork(s) selected
          </span>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn--primary btn--sm" onClick={() => { adminBulkUpdateArtworks(selectedIds, 'publish'); setSelectedIds([]); }}>
              Publish
            </button>
            <button type="button" className="btn btn--secondary btn--sm" onClick={() => { adminBulkUpdateArtworks(selectedIds, 'unpublish'); setSelectedIds([]); }}>
              Unpublish (Draft)
            </button>
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => { adminBulkUpdateArtworks(selectedIds, 'archive'); setSelectedIds([]); }}>
              Archive
            </button>
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              style={{ color: '#8C2332' }}
              onClick={() => {
                if (window.confirm(`Delete ${selectedIds.length} selected artwork(s)?`)) {
                  adminBulkUpdateArtworks(selectedIds, 'delete');
                  setSelectedIds([]);
                }
              }}
            >
              Delete
            </button>
          </div>
        </div>
      )}

      {/* Product Table */}
      <div className="card-surface" style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.86rem' }}>
          <thead>
            <tr style={{ borderBottom: '1.5px solid var(--color-champagne-gold)', textAlign: 'left' }}>
              <th style={{ padding: '0.6rem' }}>
                <input
                  type="checkbox"
                  checked={rows.length > 0 && rows.every((r) => selectedIds.includes(r.id))}
                  onChange={(e) =>
                    setSelectedIds(e.target.checked ? rows.map((r) => r.id) : [])
                  }
                />
              </th>
              <th style={{ padding: '0.6rem' }}>Artwork</th>
              <th style={{ padding: '0.6rem' }}>SKU</th>
              <th style={{ padding: '0.6rem' }}>Category</th>
              <th style={{ padding: '0.6rem' }}>Price</th>
              <th style={{ padding: '0.6rem' }}>Availability</th>
              <th style={{ padding: '0.6rem' }}>Publication</th>
              <th style={{ padding: '0.6rem' }}>Updated</th>
              <th style={{ padding: '0.6rem', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((art) => (
              <tr key={art.id} style={{ borderBottom: '1px solid rgba(34,28,26,0.08)' }}>
                <td style={{ padding: '0.6rem' }}>
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(art.id)}
                    onChange={() => toggleSelect(art.id)}
                  />
                </td>
                <td style={{ padding: '0.6rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                    <img src={art.images?.[0]} alt={art.title} style={{ width: '42px', height: '50px', objectFit: 'cover', border: 'var(--border-gold)' }} />
                    <div>
                      <strong>{art.title}</strong>
                      <div style={{ fontSize: '0.76rem', color: 'var(--color-charcoal-muted)' }}>{art.artistName}</div>
                    </div>
                  </div>
                </td>
                <td style={{ padding: '0.6rem', fontFamily: 'monospace', fontSize: '0.78rem' }}>{art.sku || art.id}</td>
                <td style={{ padding: '0.6rem' }}>{art.category}</td>
                <td style={{ padding: '0.6rem' }}>
                  {art.salePrice ? (
                    <>
                      <span style={{ color: '#681F35', fontWeight: 600 }}>{formatPKR(art.salePrice)}</span>
                      <div style={{ fontSize: '0.74rem', textDecoration: 'line-through', color: '#827874' }}>
                        {formatPKR(art.price)}
                      </div>
                    </>
                  ) : (
                    formatPKR(art.price)
                  )}
                </td>
                <td style={{ padding: '0.6rem' }}>
                  {art.availability} ({art.stock})
                </td>
                <td style={{ padding: '0.6rem' }}>
                  <span className={`badge ${art.publicationStatus === 'Draft' ? 'badge--limited' : art.publicationStatus === 'Archived' ? 'badge--sold' : 'badge--new'}`}>
                    {art.publicationStatus || 'Published'}
                  </span>
                </td>
                <td style={{ padding: '0.6rem', fontSize: '0.78rem', color: 'var(--color-charcoal-muted)' }}>
                  {art.updatedAt || art.createdAt}
                </td>
                <td style={{ padding: '0.6rem', textAlign: 'right', whiteSpace: 'nowrap' }}>
                  <Link to={`/artwork/${art.slug}`} className="icon-btn" title="Preview product page" target="_blank">
                    <Eye size={15} />
                  </Link>
                  <button type="button" className="icon-btn" onClick={() => openEdit(art)} title="Edit product">
                    <Edit3 size={15} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn"
                    title="Delete product"
                    onClick={() => {
                      if (window.confirm(`Delete "${art.title}"?`)) adminDeleteArtwork(art.id);
                    }}
                  >
                    <Trash2 size={15} color="#8C2332" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {totalPages > 1 && (
          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.4rem', marginTop: '1rem' }}>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button key={p} type="button" className={`btn btn--sm ${p === safePage ? 'btn--primary' : 'btn--ghost'}`} onClick={() => setPage(p)}>
                {p}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Add / Edit Product Modal */}
      {showForm && (
        <div className="overlay-backdrop" onClick={() => setShowForm(false)}>
          <div className="modal-panel" style={{ maxWidth: '920px', padding: '2rem' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h2 style={{ margin: 0 }}>{form.id ? `Edit Artwork: ${form.title}` : 'Add New Artwork'}</h2>
              <button type="button" className="icon-btn" onClick={() => setShowForm(false)}>
                <X size={20} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
              <div className="grid-3" style={{ gap: '0.85rem' }}>
                <div className="field">
                  <label className="field__label">Artwork Title *</label>
                  <input type="text" className="field__input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
                  {formErrors.title && <span className="field__error">{formErrors.title}</span>}
                </div>
                <div className="field">
                  <label className="field__label">URL Slug</label>
                  <input type="text" className="field__input" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="auto-generated if blank" />
                </div>
                <div className="field">
                  <label className="field__label">Unique SKU</label>
                  <input type="text" className="field__input" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} placeholder="e.g. LUMA-ABS-012" />
                </div>
              </div>

              <div className="grid-3" style={{ gap: '0.85rem' }}>
                <div className="field">
                  <label className="field__label">Artist</label>
                  <select className="field__select" value={form.artistName} onChange={(e) => setForm({ ...form, artistName: e.target.value })}>
                    {artists.map((a) => <option key={a.id} value={a.name}>{a.name}</option>)}
                  </select>
                </div>
                <div className="field">
                  <label className="field__label">Category</label>
                  <select className="field__select" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                    {categories.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
                  </select>
                </div>
                <div className="field">
                  <label className="field__label">Subcategory</label>
                  <input type="text" className="field__input" value={form.subcategory} onChange={(e) => setForm({ ...form, subcategory: e.target.value })} />
                </div>
              </div>

              <div className="grid-4" style={{ gap: '0.85rem' }}>
                <div className="field">
                  <label className="field__label">Price (PKR) *</label>
                  <input type="number" className="field__input" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
                  {formErrors.price && <span className="field__error">{formErrors.price}</span>}
                </div>
                <div className="field">
                  <label className="field__label">Sale Price (Optional)</label>
                  <input type="number" className="field__input" value={form.salePrice} onChange={(e) => setForm({ ...form, salePrice: e.target.value })} />
                </div>
                <div className="field">
                  <label className="field__label">Stock Quantity</label>
                  <input type="number" min={0} className="field__input" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
                </div>
                <div className="field">
                  <label className="field__label">Availability</label>
                  <select className="field__select" value={form.availability} onChange={(e) => setForm({ ...form, availability: e.target.value })}>
                    <option>In Stock</option>
                    <option>Limited Edition</option>
                    <option>Reserved</option>
                    <option>Sold Out</option>
                    <option>Unavailable</option>
                  </select>
                </div>
              </div>

              <div className="grid-4" style={{ gap: '0.85rem' }}>
                <div className="field">
                  <label className="field__label">Product Type</label>
                  <select className="field__select" value={form.artworkType} onChange={(e) => setForm({ ...form, artworkType: e.target.value })}>
                    <option>Original</option>
                    <option>Limited Edition</option>
                    <option>Framed Print</option>
                  </select>
                </div>
                <div className="field">
                  <label className="field__label">Orientation</label>
                  <select className="field__select" value={form.orientation} onChange={(e) => setForm({ ...form, orientation: e.target.value })}>
                    <option>Portrait</option>
                    <option>Landscape</option>
                    <option>Square</option>
                  </select>
                </div>
                <div className="field">
                  <label className="field__label">Dimensions</label>
                  <input type="text" className="field__input" value={form.dimensions} onChange={(e) => setForm({ ...form, dimensions: e.target.value })} />
                </div>
                <div className="field">
                  <label className="field__label">Badge</label>
                  <select className="field__select" value={form.badge || ''} onChange={(e) => setForm({ ...form, badge: e.target.value || null })}>
                    <option value="">None</option>
                    <option value="New Arrival">New Arrival</option>
                    <option value="Best Seller">Best Seller</option>
                    <option value="Limited Edition">Limited Edition</option>
                    <option value="Sold Out">Sold Out</option>
                  </select>
                </div>
              </div>

              <div className="grid-2" style={{ gap: '0.85rem' }}>
                <div className="field">
                  <label className="field__label">Medium &amp; Materials</label>
                  <input type="text" className="field__input" value={form.medium} onChange={(e) => setForm({ ...form, medium: e.target.value })} />
                </div>
                <div className="field">
                  <label className="field__label">Framing &amp; Year</label>
                  <input type="text" className="field__input" value={form.framing} onChange={(e) => setForm({ ...form, framing: e.target.value })} />
                </div>
              </div>

              <div className="field">
                <label className="field__label">Short Description</label>
                <input type="text" className="field__input" value={form.shortDescription} onChange={(e) => setForm({ ...form, shortDescription: e.target.value })} />
              </div>

              <div className="field">
                <label className="field__label">Full Curatorial Story</label>
                <textarea rows={3} className="field__textarea" value={form.story} onChange={(e) => setForm({ ...form, story: e.target.value })} />
              </div>

              {/* Multi-image Upload & Reorder */}
              <div style={{ padding: '1rem', backgroundColor: '#F8F4EE', border: 'var(--border-gold)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <strong style={{ fontSize: '0.86rem' }}>Artwork Images (Primary + Gallery Views)</strong>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <select
                      className="field__select"
                      style={{ width: 'auto', paddingBlock: '0.35rem', fontSize: '0.8rem' }}
                      value=""
                      onChange={(e) => {
                        if (e.target.value) {
                          setForm((prev) => ({
                            ...prev,
                            images: [...prev.images, e.target.value],
                            altTexts: [...prev.altTexts, prev.title || 'LUMA Artwork'],
                          }));
                        }
                      }}
                    >
                      <option value="">+ Add from Media Library</option>
                      {mediaLibrary.map((m) => (
                        <option key={m.id} value={m.url}>{m.name}</option>
                      ))}
                    </select>
                    <label className="btn btn--secondary btn--sm">
                      <Upload size={14} /> Upload Files
                      <input type="file" accept=".jpg,.jpeg,.png,.webp" multiple onChange={(e) => handleImageFiles(e.target.files)} style={{ display: 'none' }} />
                    </label>
                  </div>
                </div>
                {uploadError && <p className="field__error">{uploadError}</p>}

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '0.75rem' }}>
                  {form.images.map((img, idx) => (
                    <div key={img + idx} style={{ background: '#FFF', border: idx === 0 ? '2px solid #681F35' : 'var(--border-gold)', padding: '0.5rem' }}>
                      <img src={img} alt={form.altTexts[idx] || ''} style={{ width: '100%', height: '100px', objectFit: 'cover', marginBottom: '0.4rem' }} />
                      <input
                        type="text"
                        className="field__input"
                        style={{ padding: '0.25rem 0.4rem', fontSize: '0.74rem', marginBottom: '0.35rem' }}
                        value={form.altTexts[idx] || ''}
                        onChange={(e) => {
                          const alts = [...form.altTexts];
                          alts[idx] = e.target.value;
                          setForm({ ...form, altTexts: alts });
                        }}
                        placeholder="Alt text"
                      />
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ display: 'flex', gap: '0.2rem' }}>
                          <button type="button" className="icon-btn" style={{ width: '26px', height: '26px' }} onClick={() => moveImage(idx, -1)} title="Move earlier">
                            <ArrowUp size={13} />
                          </button>
                          <button type="button" className="icon-btn" style={{ width: '26px', height: '26px' }} onClick={() => moveImage(idx, 1)} title="Move later">
                            <ArrowDown size={13} />
                          </button>
                          <button type="button" className="icon-btn" style={{ width: '26px', height: '26px' }} onClick={() => setPrimaryImage(idx)} title="Set Primary Thumbnail">
                            <Star size={13} fill={idx === 0 ? '#D6B98C' : 'none'} color="#681F35" />
                          </button>
                        </div>
                        <button type="button" className="icon-btn" style={{ width: '26px', height: '26px' }} onClick={() => removeImage(idx)} disabled={form.images.length <= 1}>
                          <Trash2 size={13} color="#8C2332" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid-2" style={{ gap: '0.85rem' }}>
                <div className="field">
                  <label className="field__label">Tags / Keywords (comma separated)</label>
                  <input type="text" className="field__input" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} />
                </div>
                <div className="field">
                  <label className="field__label">SEO Title</label>
                  <input type="text" className="field__input" value={form.seoTitle} onChange={(e) => setForm({ ...form, seoTitle: e.target.value })} />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem', flexWrap: 'wrap', paddingTop: '0.75rem', borderTop: '1px solid rgba(214,185,140,0.45)' }}>
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => setShowForm(false)}>
                  Cancel
                </button>
                <button type="button" className="btn btn--secondary btn--sm" onClick={() => saveProduct('Draft')}>
                  Save as Draft
                </button>
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => saveProduct('Archived')}>
                  Archive
                </button>
                <button type="button" className="btn btn--primary btn--sm" onClick={() => saveProduct('Published')}>
                  Publish to Shop
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
