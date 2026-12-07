import React, { useState, useEffect } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  Search,
  User,
  Heart,
  ShoppingBag,
  Menu,
  X,
  Bell,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function Header() {
  const {
    cartSummary,
    wishlist,
    currentUser,
    notifications,
    markNotificationsRead,
    setSearchOpen,
    cmsContent,
  } = useStore();

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navItems = [
    { to: '/', label: 'Home' },
    { to: '/shop', label: 'Shop Art' },
    { to: '/custom-order', label: 'Custom Order' },
    { to: '/about', label: 'About Us' },
    { to: '/contact', label: 'Contact' },
  ];

  const handleNotifToggle = () => {
    const next = !notifOpen;
    setNotifOpen(next);
    if (next && unreadCount > 0) {
      markNotificationsRead();
    }
  };

  return (
    <>
      <div className="announcement-bar">
        <span>{cmsContent.announcementText}</span>
        <Link to={cmsContent.announcementCtaUrl || '/custom-order'}>
          {cmsContent.announcementCtaLabel || 'Request Custom Art'}
        </Link>
      </div>

      <header className={`site-header ${scrolled ? 'site-header--scrolled' : ''}`}>
        <div className="container header-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <button
              type="button"
              className="icon-btn mobile-menu-btn"
              aria-label="Open menu"
              onClick={() => setMobileOpen(true)}
            >
              <Menu size={22} />
            </button>

            <Link to="/" className="brand-wordmark" aria-label="LUMA Home">
              <span className="brand-wordmark__main">LUMA</span>
              <span className="brand-wordmark__sub">Art Gallery &amp; Creative Studio</span>
            </Link>
          </div>

          <nav className="nav-links" aria-label="Primary Navigation">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `nav-link ${isActive ? 'nav-link--active' : ''}`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="header-actions">
            <button
              type="button"
              className="icon-btn"
              aria-label="Search artworks"
              onClick={() => setSearchOpen(true)}
            >
              <Search size={19} />
            </button>

            <div style={{ position: 'relative' }}>
              <button
                type="button"
                className="icon-btn"
                aria-label="Notifications"
                onClick={handleNotifToggle}
              >
                <Bell size={19} />
                {unreadCount > 0 && <span className="icon-btn__badge">{unreadCount}</span>}
              </button>

              {notifOpen && (
                <div
                  style={{
                    position: 'absolute',
                    right: 0,
                    top: '48px',
                    width: 'min(320px, 86vw)',
                    background: '#FFFFFF',
                    border: '1px solid rgba(214, 185, 140, 0.7)',
                    borderRadius: '4px',
                    boxShadow: '0 18px 44px rgba(34, 28, 26, 0.14)',
                    padding: '1rem',
                    zIndex: 60,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '0.75rem',
                      paddingBottom: '0.5rem',
                      borderBottom: '1px solid rgba(34,28,26,0.08)',
                    }}
                  >
                    <strong style={{ fontSize: '0.82rem', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                      Studio Notifications
                    </strong>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#5A514E' }}
                      aria-label="Close notifications"
                    >
                      <X size={16} />
                    </button>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', maxHeight: '260px', overflowY: 'auto' }}>
                    {notifications.slice(0, 6).map((n) => (
                      <div
                        key={n.id}
                        style={{
                          padding: '0.6rem',
                          backgroundColor: '#F8F4EE',
                          borderLeft: '2px solid #681F35',
                          fontSize: '0.82rem',
                        }}
                      >
                        <div style={{ fontWeight: 600, color: '#681F35' }}>{n.title}</div>
                        <div style={{ color: '#4A4240', marginTop: '0.2rem' }}>{n.message}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <Link
              to="/account"
              className="icon-btn"
              aria-label={currentUser ? 'Customer Account' : 'Sign In'}
              title={currentUser ? currentUser.fullName : 'Account'}
            >
              <User size={19} />
            </Link>

            <Link
              to="/account?tab=wishlist"
              className="icon-btn"
              aria-label="Wishlist"
            >
              <Heart size={19} />
              {wishlist.length > 0 && (
                <span className="icon-btn__badge">{wishlist.length}</span>
              )}
            </Link>

            <Link to="/cart" className="icon-btn" aria-label="Shopping Bag">
              <ShoppingBag size={19} />
              {cartSummary.itemCount > 0 && (
                <span className="icon-btn__badge">{cartSummary.itemCount}</span>
              )}
            </Link>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <div
          className="overlay-backdrop"
          style={{ justifyContent: 'flex-start', padding: 0 }}
          onClick={() => setMobileOpen(false)}
        >
          <div className="mobile-drawer" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="brand-wordmark__main" style={{ fontSize: '1.35rem' }}>
                LUMA
              </span>
              <button
                type="button"
                className="icon-btn"
                aria-label="Close menu"
                onClick={() => setMobileOpen(false)}
              >
                <X size={20} />
              </button>
            </div>

            <nav style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '0.5rem' }}>
              {navItems.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  style={{
                    fontSize: '1.05rem',
                    fontFamily: 'var(--font-serif)',
                    color: 'var(--color-burgundy)',
                    paddingBlock: '0.35rem',
                    borderBottom: '1px solid rgba(214, 185, 140, 0.4)',
                  }}
                >
                  {item.label}
                </Link>
              ))}
              <Link
                to="/account"
                onClick={() => setMobileOpen(false)}
                style={{ fontSize: '0.92rem', color: 'var(--color-charcoal)', paddingTop: '0.4rem' }}
              >
                {currentUser ? `Account (${currentUser.fullName})` : 'Account & Orders'}
              </Link>
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                style={{ fontSize: '0.92rem', color: 'var(--color-wine-rose)' }}
              >
                Studio Admin Dashboard
              </Link>
            </nav>

            <div style={{ marginTop: 'auto', fontSize: '0.82rem', color: 'var(--color-charcoal-muted)' }}>
              <p style={{ margin: '0 0 0.5rem' }}>Art Beyond Boundaries.</p>
              <Link
                to="/custom-order"
                className="btn btn--primary btn--full btn--sm"
                onClick={() => setMobileOpen(false)}
              >
                Commission Custom Art
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
