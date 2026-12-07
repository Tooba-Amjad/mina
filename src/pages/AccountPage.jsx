import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { User, MapPin, Package, Heart, LogOut, Trash2, ShoppingBag } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import Breadcrumbs from '../components/Breadcrumbs';
import { formatPKR, formatDate } from '../utils/format';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export default function AccountPage() {
  useDocumentTitle('Customer Account', 'Manage your LUMA profile, saved addresses, order history, and wishlist.');

  const [searchParams] = useSearchParams();
  const {
    currentUser,
    registerUser,
    loginUser,
    logoutUser,
    resetUserPassword,
    updateUserProfile,
    saveAddress,
    removeAddress,
    orders,
    artworks,
    wishlist,
    toggleWishlist,
    addToCart,
  } = useStore();

  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register' | 'forgot'
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'orders');
  const [authError, setAuthError] = useState('');
  const [authMsg, setAuthMsg] = useState('');

  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [regForm, setRegForm] = useState({ fullName: '', email: '', phone: '', password: '' });
  const [resetForm, setResetForm] = useState({ email: '', newPassword: '' });

  const [profileForm, setProfileForm] = useState({
    fullName: currentUser?.fullName || '',
    phone: currentUser?.phone || '',
  });
  const [addrForm, setAddrForm] = useState({
    label: 'Home',
    house: '',
    street: '',
    city: '',
    province: 'Punjab',
    postalCode: '',
    country: 'Pakistan',
  });

  useEffect(() => {
    const t = searchParams.get('tab');
    if (t) setActiveTab(t);
  }, [searchParams]);

  useEffect(() => {
    if (currentUser) {
      setProfileForm({ fullName: currentUser.fullName, phone: currentUser.phone || '' });
    }
  }, [currentUser]);

  const wishlistArtworks = artworks.filter((a) => wishlist.includes(a.id));
  const userOrders = currentUser
    ? orders.filter(
        (o) =>
          o.customer.email.toLowerCase() === currentUser.email.toLowerCase() ||
          o.customer.email === 'collector@luma.pk'
      )
    : [];

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    const res = await loginUser(loginForm);
    if (!res.ok) setAuthError(res.message);
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setAuthError('');
    if (!regForm.fullName.trim() || !regForm.email.includes('@') || regForm.password.length < 4) {
      setAuthError('Please enter your full name, valid email, and password (4+ characters).');
      return;
    }
    const res = await registerUser(regForm);
    if (!res.ok) setAuthError(res.message);
  };

  const handleReset = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthMsg('');
    if (!resetForm.email.includes('@') || resetForm.newPassword.length < 4) {
      setAuthError('Enter your registered email and a new password (4+ characters).');
      return;
    }
    const res = await resetUserPassword(resetForm.email, resetForm.newPassword);
    if (!res.ok) {
      setAuthError(res.message);
    } else {
      setAuthMsg('Password reset successfully. Please sign in.');
      setAuthMode('login');
    }
  };

  const handleAddAddress = (e) => {
    e.preventDefault();
    if (!addrForm.house.trim() || !addrForm.street.trim() || !addrForm.city.trim()) return;
    saveAddress(addrForm);
    setAddrForm({ label: 'Home', house: '', street: '', city: '', province: 'Punjab', postalCode: '', country: 'Pakistan' });
  };

  return (
    <section className="section section--ivory" style={{ paddingTop: '1.25rem' }}>
      <div className="container">
        <Breadcrumbs items={[{ label: 'Customer Account' }]} />

        {!currentUser ? (
          <div style={{ maxWidth: '940px', marginInline: 'auto', marginTop: '1rem' }}>
            <div className="grid-2" style={{ gap: '2rem', alignItems: 'start' }}>
              <div className="card-surface" style={{ padding: '2rem' }}>
                <span className="eyebrow">Collector Portal</span>
                <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>
                  {authMode === 'login'
                    ? 'Sign In to LUMA'
                    : authMode === 'register'
                    ? 'Create Collector Account'
                    : 'Reset Password'}
                </h1>

                {authError && <p className="field__error" style={{ marginBottom: '1rem' }}>{authError}</p>}
                {authMsg && <p style={{ color: 'var(--color-success)', fontSize: '0.88rem', marginBottom: '1rem' }}>{authMsg}</p>}

                {authMode === 'login' && (
                  <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div className="field">
                      <label className="field__label">Email Address</label>
                      <input
                        type="email"
                        required
                        className="field__input"
                        value={loginForm.email}
                        onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                      />
                    </div>
                    <div className="field">
                      <label className="field__label">Password</label>
                      <input
                        type="password"
                        required
                        className="field__input"
                        value={loginForm.password}
                        onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                      />
                    </div>
                    <button type="submit" className="btn btn--primary">Sign In</button>
                    <button
                      type="button"
                      className="btn btn--gold btn--sm"
                      onClick={() => loginUser({ email: 'collector@luma.pk', password: 'luma2026' })}
                    >
                      Quick Demo Collector Sign-In
                    </button>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', marginTop: '0.5rem' }}>
                      <button type="button" onClick={() => setAuthMode('forgot')} style={{ border: 'none', background: 'none', color: '#681F35', cursor: 'pointer', textDecoration: 'underline', padding: 0 }}>
                        Forgot password?
                      </button>
                      <button type="button" onClick={() => setAuthMode('register')} style={{ border: 'none', background: 'none', color: '#681F35', cursor: 'pointer', textDecoration: 'underline', padding: 0 }}>
                        Create new account
                      </button>
                    </div>
                  </form>
                )}

                {authMode === 'register' && (
                  <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div className="field">
                      <label className="field__label">Full Name</label>
                      <input
                        type="text"
                        required
                        className="field__input"
                        value={regForm.fullName}
                        onChange={(e) => setRegForm({ ...regForm, fullName: e.target.value })}
                      />
                    </div>
                    <div className="field">
                      <label className="field__label">Email Address</label>
                      <input
                        type="email"
                        required
                        className="field__input"
                        value={regForm.email}
                        onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                      />
                    </div>
                    <div className="field">
                      <label className="field__label">Phone Number</label>
                      <input
                        type="tel"
                        className="field__input"
                        value={regForm.phone}
                        onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
                      />
                    </div>
                    <div className="field">
                      <label className="field__label">Password</label>
                      <input
                        type="password"
                        required
                        className="field__input"
                        value={regForm.password}
                        onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                      />
                    </div>
                    <button type="submit" className="btn btn--primary">Create Account</button>
                    <button type="button" onClick={() => setAuthMode('login')} style={{ border: 'none', background: 'none', color: '#681F35', cursor: 'pointer', textDecoration: 'underline', fontSize: '0.84rem' }}>
                      Already registered? Sign in
                    </button>
                  </form>
                )}

                {authMode === 'forgot' && (
                  <form onSubmit={handleReset} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div className="field">
                      <label className="field__label">Registered Email</label>
                      <input
                        type="email"
                        required
                        className="field__input"
                        value={resetForm.email}
                        onChange={(e) => setResetForm({ ...resetForm, email: e.target.value })}
                      />
                    </div>
                    <div className="field">
                      <label className="field__label">New Password</label>
                      <input
                        type="password"
                        required
                        className="field__input"
                        value={resetForm.newPassword}
                        onChange={(e) => setResetForm({ ...resetForm, newPassword: e.target.value })}
                      />
                    </div>
                    <button type="submit" className="btn btn--primary">Update Password</button>
                    <button type="button" onClick={() => setAuthMode('login')} style={{ border: 'none', background: 'none', color: '#681F35', cursor: 'pointer', textDecoration: 'underline', fontSize: '0.84rem' }}>
                      Back to Sign In
                    </button>
                  </form>
                )}
              </div>

              {/* Guest Wishlist Preview */}
              <div className="card-surface" style={{ padding: '2rem' }}>
                <span className="eyebrow">Saved Pieces</span>
                <h2 style={{ fontSize: '1.5rem', marginBottom: '0.75rem' }}>
                  Your Wishlist ({wishlistArtworks.length})
                </h2>
                <p style={{ fontSize: '0.88rem', color: 'var(--color-charcoal-muted)', marginBottom: '1.25rem' }}>
                  Guest checkout is always available without an account, and your wishlist is saved locally in your browser.
                </p>
                {wishlistArtworks.length === 0 ? (
                  <p style={{ fontSize: '0.9rem', color: 'var(--color-charcoal-subtle)' }}>No artworks saved yet.</p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {wishlistArtworks.map((art) => (
                      <div key={art.id} style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', paddingBottom: '0.75rem', borderBottom: '1px solid rgba(34,28,26,0.08)' }}>
                        <img src={art.images[0]} alt={art.title} style={{ width: '54px', height: '66px', objectFit: 'cover' }} />
                        <div style={{ flex: 1 }}>
                          <Link to={`/artwork/${art.slug}`} style={{ fontWeight: 600 }}>{art.title}</Link>
                          <div style={{ fontSize: '0.82rem', color: 'var(--color-burgundy)' }}>{formatPKR(art.price)}</div>
                        </div>
                        <button
                          type="button"
                          className="btn btn--primary btn--sm"
                          disabled={art.availability === 'Sold Out'}
                          onClick={() => addToCart(art, 1)}
                        >
                          Add
                        </button>
                        <button type="button" className="icon-btn" onClick={() => toggleWishlist(art.id)} aria-label="Remove from wishlist">
                          <Trash2 size={15} color="#8C2332" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div style={{ marginTop: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.75rem' }}>
              <div>
                <span className="eyebrow">Welcome Back</span>
                <h1 style={{ fontSize: 'clamp(1.85rem, 3.2vw, 2.5rem)', margin: 0 }}>
                  {currentUser.fullName}
                </h1>
              </div>
              <button type="button" className="btn btn--ghost btn--sm" onClick={logoutUser}>
                <LogOut size={15} /> Logout
              </button>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.5rem' }}>
              {[
                { id: 'orders', label: 'Order History', icon: Package },
                { id: 'wishlist', label: `Wishlist (${wishlistArtworks.length})`, icon: Heart },
                { id: 'addresses', label: 'Saved Addresses', icon: MapPin },
                { id: 'profile', label: 'Profile Info', icon: User },
              ].map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    className={`btn btn--sm ${activeTab === tab.id ? 'btn--primary' : 'btn--ghost'}`}
                    onClick={() => setActiveTab(tab.id)}
                  >
                    <Icon size={14} /> {tab.label}
                  </button>
                );
              })}
            </div>

            {activeTab === 'orders' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {userOrders.length === 0 ? (
                  <div className="card-surface" style={{ textAlign: 'center', padding: '2.5rem' }}>
                    <p style={{ color: 'var(--color-charcoal-muted)' }}>You have not placed any orders yet.</p>
                    <Link to="/shop" className="btn btn--primary btn--sm">Explore Artworks</Link>
                  </div>
                ) : (
                  userOrders.map((ord) => (
                    <div key={ord.id} className="card-surface">
                      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', borderBottom: '1px solid rgba(214,185,140,0.45)', paddingBottom: '0.75rem', marginBottom: '0.75rem' }}>
                        <div>
                          <strong style={{ color: 'var(--color-burgundy)' }}>{ord.orderNumber}</strong>
                          <span style={{ marginLeft: '0.75rem', fontSize: '0.84rem', color: 'var(--color-charcoal-muted)' }}>
                            {formatDate(ord.createdAt)}
                          </span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                          <span className="badge badge--bestseller">{ord.status}</span>
                          <strong>{formatPKR(ord.total)}</strong>
                        </div>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        {ord.items.map((item) => (
                          <div key={item.artworkId} style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', fontSize: '0.9rem' }}>
                            <img src={item.image} alt={item.title} style={{ width: '44px', height: '52px', objectFit: 'cover' }} />
                            <span style={{ flex: 1 }}>{item.title} &times; {item.quantity}</span>
                            <span>{formatPKR(item.price * item.quantity)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'wishlist' && (
              <div className="card-surface">
                {wishlistArtworks.length === 0 ? (
                  <p style={{ color: 'var(--color-charcoal-muted)' }}>Your wishlist is empty.</p>
                ) : (
                  <div className="grid-3">
                    {wishlistArtworks.map((art) => (
                      <div key={art.id} style={{ border: 'var(--border-gold)', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                        <Link to={`/artwork/${art.slug}`}>
                          <img src={art.images[0]} alt={art.title} style={{ width: '100%', aspectRatio: '4 / 5', objectFit: 'cover' }} />
                        </Link>
                        <h3 style={{ fontSize: '1.1rem', margin: 0 }}>{art.title}</h3>
                        <div style={{ color: 'var(--color-burgundy)', fontWeight: 600 }}>{formatPKR(art.price)}</div>
                        <div style={{ display: 'flex', gap: '0.5rem', marginTop: 'auto' }}>
                          <button
                            type="button"
                            className="btn btn--primary btn--sm"
                            style={{ flex: 1 }}
                            disabled={art.availability === 'Sold Out'}
                            onClick={() => addToCart(art, 1)}
                          >
                            <ShoppingBag size={14} /> Add to Bag
                          </button>
                          <button type="button" className="btn btn--ghost btn--sm" onClick={() => toggleWishlist(art.id)}>
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'addresses' && (
              <div className="grid-2" style={{ gap: '2rem', alignItems: 'start' }}>
                <div className="card-surface">
                  <h2 style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>Saved Delivery Addresses</h2>
                  {(currentUser.addresses || []).length === 0 ? (
                    <p style={{ color: 'var(--color-charcoal-muted)' }}>No saved addresses yet.</p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                      {currentUser.addresses.map((addr) => (
                        <div key={addr.id} style={{ padding: '0.9rem', backgroundColor: '#F8F4EE', border: 'var(--border-gold)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <div style={{ fontSize: '0.9rem' }}>
                            <strong>{addr.label}</strong>
                            <div>{addr.house}, {addr.street}</div>
                            <div>{addr.city}, {addr.province} {addr.postalCode}</div>
                          </div>
                          <button type="button" className="icon-btn" onClick={() => removeAddress(addr.id)} aria-label="Delete address">
                            <Trash2 size={15} color="#8C2332" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <form onSubmit={handleAddAddress} className="card-surface" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  <h2 style={{ fontSize: '1.3rem', margin: 0 }}>Add New Address</h2>
                  <div className="field">
                    <label className="field__label">Label</label>
                    <input type="text" className="field__input" value={addrForm.label} onChange={(e) => setAddrForm({ ...addrForm, label: e.target.value })} placeholder="Home / Studio" />
                  </div>
                  <div className="grid-2" style={{ gap: '0.75rem' }}>
                    <div className="field">
                      <label className="field__label">House / Building *</label>
                      <input type="text" required className="field__input" value={addrForm.house} onChange={(e) => setAddrForm({ ...addrForm, house: e.target.value })} />
                    </div>
                    <div className="field">
                      <label className="field__label">Street / Area *</label>
                      <input type="text" required className="field__input" value={addrForm.street} onChange={(e) => setAddrForm({ ...addrForm, street: e.target.value })} />
                    </div>
                    <div className="field">
                      <label className="field__label">City *</label>
                      <input type="text" required className="field__input" value={addrForm.city} onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })} />
                    </div>
                    <div className="field">
                      <label className="field__label">Postal Code</label>
                      <input type="text" className="field__input" value={addrForm.postalCode} onChange={(e) => setAddrForm({ ...addrForm, postalCode: e.target.value })} />
                    </div>
                  </div>
                  <button type="submit" className="btn btn--primary btn--sm">Save Address</button>
                </form>
              </div>
            )}

            {activeTab === 'profile' && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  updateUserProfile(profileForm);
                }}
                className="card-surface"
                style={{ maxWidth: '520px', display: 'flex', flexDirection: 'column', gap: '1rem' }}
              >
                <h2 style={{ fontSize: '1.3rem', margin: 0 }}>Profile Information</h2>
                <div className="field">
                  <label className="field__label">Full Name</label>
                  <input type="text" className="field__input" value={profileForm.fullName} onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })} />
                </div>
                <div className="field">
                  <label className="field__label">Email Address</label>
                  <input type="email" className="field__input" value={currentUser.email} disabled />
                </div>
                <div className="field">
                  <label className="field__label">Phone Number</label>
                  <input type="tel" className="field__input" value={profileForm.phone} onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })} />
                </div>
                <button type="submit" className="btn btn--primary btn--sm">Save Changes</button>
              </form>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
