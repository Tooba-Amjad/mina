import React, { useState } from 'react';
import { Trash2, Plus, Check } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatDate } from '../../utils/format';

export function AdminCategoriesSection() {
  const {
    categories,
    collections,
    artworks,
    adminSaveCategory,
    adminDeleteCategory,
    adminSaveCollection,
  } = useStore();

  const [catForm, setCatForm] = useState({
    id: null,
    name: '',
    description: '',
    image: '/images/art-abstract.jpg',
    displayOrder: categories.length + 1,
    published: true,
  });

  const [colForm, setColForm] = useState({
    id: null,
    title: '',
    description: '',
    coverImage: '/images/hero-gallery.jpg',
    showOnHome: true,
    artworkIds: [],
  });

  const handleSaveCat = (e) => {
    e.preventDefault();
    if (!catForm.name.trim()) return;
    adminSaveCategory(catForm);
    setCatForm({ id: null, name: '', description: '', image: '/images/art-abstract.jpg', displayOrder: categories.length + 2, published: true });
  };

  const handleSaveCol = (e) => {
    e.preventDefault();
    if (!colForm.title.trim()) return;
    adminSaveCollection(colForm);
    setColForm({ id: null, title: '', description: '', coverImage: '/images/hero-gallery.jpg', showOnHome: true, artworkIds: [] });
  };

  return (
    <div className="grid-2" style={{ gap: '1.5rem', alignItems: 'start' }}>
      {/* Categories */}
      <div className="card-surface">
        <h2 style={{ fontSize: '1.35rem', marginBottom: '1rem' }}>Categories</h2>
        <form onSubmit={handleSaveCat} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.25rem', paddingBottom: '1rem', borderBottom: '1px solid rgba(214,185,140,0.45)' }}>
          <div className="grid-2" style={{ gap: '0.6rem' }}>
            <input type="text" className="field__input" placeholder="Category name" value={catForm.name} onChange={(e) => setCatForm({ ...catForm, name: e.target.value })} />
            <input type="number" className="field__input" placeholder="Order" value={catForm.displayOrder} onChange={(e) => setCatForm({ ...catForm, displayOrder: Number(e.target.value) })} />
          </div>
          <input type="text" className="field__input" placeholder="Short description" value={catForm.description} onChange={(e) => setCatForm({ ...catForm, description: e.target.value })} />
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <button type="submit" className="btn btn--primary btn--sm">
              <Plus size={14} /> {catForm.id ? 'Update Category' : 'Add Category'}
            </button>
            {catForm.id && (
              <button type="button" className="btn btn--ghost btn--sm" onClick={() => setCatForm({ id: null, name: '', description: '', image: '/images/art-abstract.jpg', displayOrder: 1, published: true })}>
                Cancel
              </button>
            )}
          </div>
        </form>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          {[...categories]
            .sort((a, b) => (a.displayOrder || 99) - (b.displayOrder || 99))
            .map((cat) => {
              const count = artworks.filter((a) => a.category === cat.name).length;
              return (
                <div key={cat.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.7rem', backgroundColor: '#F8F4EE', border: 'var(--border-gold)' }}>
                  <div>
                    <strong>{cat.name}</strong> <span style={{ fontSize: '0.78rem', color: 'var(--color-charcoal-muted)' }}>({count} artworks &bull; #{cat.displayOrder})</span>
                    <div style={{ fontSize: '0.78rem', color: 'var(--color-charcoal-muted)' }}>{cat.description}</div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                    <button
                      type="button"
                      className={`btn btn--sm ${cat.published !== false ? 'btn--primary' : 'btn--ghost'}`}
                      onClick={() => adminSaveCategory({ ...cat, published: !(cat.published !== false) })}
                    >
                      {cat.published !== false ? 'Visible' : 'Hidden'}
                    </button>
                    <button type="button" className="btn btn--ghost btn--sm" onClick={() => setCatForm(cat)}>Edit</button>
                    <button type="button" className="icon-btn" onClick={() => adminDeleteCategory(cat.id)} title="Delete category">
                      <Trash2 size={14} color="#8C2332" />
                    </button>
                  </div>
                </div>
              );
            })}
        </div>
      </div>

      {/* Curated Collections */}
      <div className="card-surface">
        <h2 style={{ fontSize: '1.35rem', marginBottom: '1rem' }}>Curated Collections</h2>
        <form onSubmit={handleSaveCol} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.25rem', paddingBottom: '1rem', borderBottom: '1px solid rgba(214,185,140,0.45)' }}>
          <input type="text" className="field__input" placeholder="Collection title" value={colForm.title} onChange={(e) => setColForm({ ...colForm, title: e.target.value })} />
          <input type="text" className="field__input" placeholder="Description" value={colForm.description} onChange={(e) => setColForm({ ...colForm, description: e.target.value })} />
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.84rem' }}>
            <input type="checkbox" checked={colForm.showOnHome} onChange={(e) => setColForm({ ...colForm, showOnHome: e.target.checked })} />
            Feature on Homepage
          </label>
          <button type="submit" className="btn btn--primary btn--sm">
            {colForm.id ? 'Update Collection' : 'Create Collection'}
          </button>
        </form>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
          {collections.map((col) => (
            <div key={col.id} style={{ padding: '0.75rem', backgroundColor: '#F8F4EE', border: 'var(--border-gold)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
              <div>
                <strong>{col.title}</strong>
                <div style={{ fontSize: '0.78rem', color: 'var(--color-charcoal-muted)' }}>{col.description}</div>
              </div>
              <div style={{ display: 'flex', gap: '0.4rem' }}>
                <button
                  type="button"
                  className={`btn btn--sm ${col.showOnHome ? 'btn--gold' : 'btn--ghost'}`}
                  onClick={() => adminSaveCollection({ ...col, showOnHome: !col.showOnHome })}
                >
                  {col.showOnHome ? 'On Home' : 'Hidden'}
                </button>
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => setColForm(col)}>Edit</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AdminArtistsSection() {
  const { artists, artworks, adminSaveArtist } = useStore();
  const [form, setForm] = useState({
    id: null,
    name: '',
    role: 'Studio Artist',
    city: 'Lahore',
    specialty: '',
    bio: '',
    instagram: '',
    featured: true,
    status: 'Published',
    image: '/images/art-abstract.jpg',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    adminSaveArtist(form);
    setForm({ id: null, name: '', role: 'Studio Artist', city: 'Lahore', specialty: '', bio: '', instagram: '', featured: true, status: 'Published', image: '/images/art-abstract.jpg' });
  };

  return (
    <div className="grid-2" style={{ gap: '1.5rem', alignItems: 'start' }}>
      <form onSubmit={handleSubmit} className="card-surface" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
        <h2 style={{ fontSize: '1.35rem', margin: 0 }}>{form.id ? `Edit ${form.name}` : 'Add Artist Profile'}</h2>
        <div className="grid-2" style={{ gap: '0.75rem' }}>
          <input type="text" className="field__input" placeholder="Artist Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input type="text" className="field__input" placeholder="Role / Title" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} />
          <input type="text" className="field__input" placeholder="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
          <input type="text" className="field__input" placeholder="Specialty" value={form.specialty} onChange={(e) => setForm({ ...form, specialty: e.target.value })} />
        </div>
        <textarea rows={3} className="field__textarea" placeholder="Short biography" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.86rem' }}>
            <input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} />
            Featured on Homepage
          </label>
          <select className="field__select" style={{ width: 'auto' }} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
            <option value="Published">Published</option>
            <option value="Draft">Draft</option>
          </select>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button type="submit" className="btn btn--primary btn--sm">{form.id ? 'Save Artist' : 'Add Artist'}</button>
          {form.id && <button type="button" className="btn btn--ghost btn--sm" onClick={() => setForm({ id: null, name: '', role: 'Studio Artist', city: 'Lahore', specialty: '', bio: '', instagram: '', featured: true, status: 'Published', image: '/images/art-abstract.jpg' })}>Cancel</button>}
        </div>
      </form>

      <div className="card-surface" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <h2 style={{ fontSize: '1.35rem', margin: 0 }}>Studio Artists ({artists.length})</h2>
        {artists.map((a) => {
          const count = artworks.filter((w) => w.artistName === a.name).length;
          return (
            <div key={a.id} style={{ padding: '0.85rem', backgroundColor: '#F8F4EE', border: 'var(--border-gold)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
              <div>
                <strong>{a.name}</strong> <span style={{ fontSize: '0.78rem', color: 'var(--color-charcoal-muted)' }}>({count} artworks &bull; {a.city})</span>
                <div style={{ fontSize: '0.8rem', color: 'var(--color-charcoal-muted)' }}>{a.specialty}</div>
              </div>
              <div style={{ display: 'flex', gap: '0.4rem' }}>
                <button
                  type="button"
                  className={`btn btn--sm ${a.status === 'Published' ? 'btn--primary' : 'btn--ghost'}`}
                  onClick={() => adminSaveArtist({ ...a, status: a.status === 'Published' ? 'Draft' : 'Published' })}
                >
                  {a.status || 'Published'}
                </button>
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => setForm(a)}>Edit</button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function AdminInventorySection() {
  const { artworks, inventoryLogs, adminAdjustInventory } = useStore();
  const [edits, setEdits] = useState({});

  const getEdit = (art) =>
    edits[art.id] || {
      stock: art.stock,
      availability: art.availability,
      reason: '',
    };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div className="card-surface" style={{ overflowX: 'auto' }}>
        <h2 style={{ fontSize: '1.35rem', marginBottom: '0.5rem' }}>Inventory &amp; Availability Control</h2>
        <p style={{ fontSize: '0.86rem', color: 'var(--color-charcoal-muted)', marginTop: 0, marginBottom: '1rem' }}>
          One-of-a-kind original works use a single-unit stock guard to prevent overselling during checkout.
        </p>

        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.86rem' }}>
          <thead>
            <tr style={{ borderBottom: '1.5px solid var(--color-champagne-gold)', textAlign: 'left' }}>
              <th style={{ padding: '0.6rem' }}>Artwork</th>
              <th style={{ padding: '0.6rem' }}>Type</th>
              <th style={{ padding: '0.6rem' }}>Stock</th>
              <th style={{ padding: '0.6rem' }}>Status</th>
              <th style={{ padding: '0.6rem' }}>Adjustment Reason</th>
              <th style={{ padding: '0.6rem', textAlign: 'right' }}>Save</th>
            </tr>
          </thead>
          <tbody>
            {artworks.map((art) => {
              const cur = getEdit(art);
              return (
                <tr key={art.id} style={{ borderBottom: '1px solid rgba(34,28,26,0.08)' }}>
                  <td style={{ padding: '0.6rem' }}>
                    <strong>{art.title}</strong>
                    <div style={{ fontSize: '0.76rem', color: 'var(--color-charcoal-muted)' }}>{art.sku}</div>
                  </td>
                  <td style={{ padding: '0.6rem' }}>{art.artworkType}</td>
                  <td style={{ padding: '0.6rem' }}>
                    <input
                      type="number"
                      min={0}
                      className="field__input"
                      style={{ width: '75px', padding: '0.35rem' }}
                      value={cur.stock}
                      onChange={(e) => setEdits({ ...edits, [art.id]: { ...cur, stock: e.target.value } })}
                    />
                  </td>
                  <td style={{ padding: '0.6rem' }}>
                    <select
                      className="field__select"
                      style={{ width: '150px', padding: '0.35rem' }}
                      value={cur.availability}
                      onChange={(e) => setEdits({ ...edits, [art.id]: { ...cur, availability: e.target.value } })}
                    >
                      <option>In Stock</option>
                      <option>Limited Edition</option>
                      <option>Reserved</option>
                      <option>Sold Out</option>
                      <option>Unavailable</option>
                    </select>
                  </td>
                  <td style={{ padding: '0.6rem' }}>
                    <input
                      type="text"
                      className="field__input"
                      style={{ padding: '0.35rem' }}
                      placeholder="Restock / studio reserve"
                      value={cur.reason}
                      onChange={(e) => setEdits({ ...edits, [art.id]: { ...cur, reason: e.target.value } })}
                    />
                  </td>
                  <td style={{ padding: '0.6rem', textAlign: 'right' }}>
                    <button
                      type="button"
                      className="btn btn--primary btn--sm"
                      onClick={() => adminAdjustInventory(art.id, cur.stock, cur.availability, cur.reason)}
                    >
                      <Check size={14} /> Update
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="card-surface">
        <h2 style={{ fontSize: '1.25rem', marginBottom: '0.85rem' }}>Inventory Adjustment History</h2>
        {inventoryLogs.length === 0 ? (
          <p style={{ fontSize: '0.88rem', color: 'var(--color-charcoal-muted)' }}>No stock adjustments recorded yet in this session.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.84rem' }}>
            {inventoryLogs.slice(0, 15).map((log) => (
              <div key={log.id} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(34,28,26,0.06)', paddingBottom: '0.4rem' }}>
                <span>
                  <strong>{log.artworkTitle}</strong> ({log.delta >= 0 ? `+${log.delta}` : log.delta}) — {log.reason}
                </span>
                <span style={{ color: 'var(--color-charcoal-muted)' }}>{log.actor} &bull; {formatDate(log.at)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
