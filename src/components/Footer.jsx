import React from 'react';
import { Link } from 'react-router-dom';
import { Instagram, Mail, Phone, MapPin } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function Footer() {
  const { cmsContent } = useStore();
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="brand-wordmark" style={{ marginBottom: '1rem' }}>
              <span className="brand-wordmark__main" style={{ color: '#F1E8DC' }}>
                LUMA
              </span>
              <span className="brand-wordmark__sub" style={{ color: '#D6B98C' }}>
                Art Gallery &amp; Creative Studio
              </span>
            </div>
            <p style={{ fontSize: '0.9rem', color: 'rgba(241, 232, 220, 0.78)', maxWidth: '34ch', lineHeight: 1.7 }}>
              Art Beyond Boundaries. A contemporary online art gallery and bespoke creative studio
              curating original paintings, sacred calligraphy, and custom commissions across Pakistan.
            </p>
            <div style={{ display: 'flex', gap: '0.85rem', marginTop: '1.25rem' }}>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="LUMA on Instagram"
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  border: '1px solid rgba(214, 185, 140, 0.45)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#D6B98C',
                }}
              >
                <Instagram size={16} />
              </a>
              <a
                href="mailto:studio@luma-gallery.pk"
                aria-label="Email LUMA Studio"
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  border: '1px solid rgba(214, 185, 140, 0.45)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#D6B98C',
                }}
              >
                <Mail size={16} />
              </a>
            </div>
          </div>

          <div>
            <h3 className="footer-heading">Explore</h3>
            <ul className="footer-links">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/shop">Shop Art</Link></li>
              <li><Link to="/custom-order">Custom Commissions</Link></li>
              <li><Link to="/about">About LUMA</Link></li>
              <li><Link to="/contact">Contact Us</Link></li>
              <li><Link to="/admin">Admin Dashboard</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">Customer Support</h3>
            <ul className="footer-links">
              <li><Link to="/faqs">FAQs</Link></li>
              <li><Link to="/shipping-policy">Shipping &amp; Delivery Policy</Link></li>
              <li><Link to="/return-policy">Return &amp; Refund Policy</Link></li>
              <li><Link to="/privacy-policy">Privacy Policy</Link></li>
              <li><Link to="/terms">Terms &amp; Conditions</Link></li>
              <li><Link to="/account">My Account &amp; Orders</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">Studio Desk</h3>
            <ul className="footer-links">
              <li style={{ display: 'flex', gap: '0.55rem', alignItems: 'flex-start' }}>
                <MapPin size={15} style={{ color: '#D6B98C', marginTop: '3px', flexShrink: 0 }} />
                <span>{cmsContent.contactAddress}</span>
              </li>
              <li style={{ display: 'flex', gap: '0.55rem', alignItems: 'center' }}>
                <Phone size={15} style={{ color: '#D6B98C', flexShrink: 0 }} />
                <span>{cmsContent.contactPhone}</span>
              </li>
              <li style={{ display: 'flex', gap: '0.55rem', alignItems: 'center' }}>
                <Mail size={15} style={{ color: '#D6B98C', flexShrink: 0 }} />
                <span>{cmsContent.contactEmail}</span>
              </li>
              <li style={{ fontSize: '0.82rem', color: 'rgba(241, 232, 220, 0.65)', marginTop: '0.35rem' }}>
                {cmsContent.businessHours}
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>&copy; {new Date().getFullYear()} LUMA Art Gallery &amp; Creative Studio. All rights reserved.</span>
          <div style={{ display: 'flex', gap: '1.25rem' }}>
            <Link to="/privacy-policy">Privacy Policy</Link>
            <Link to="/terms">Terms &amp; Conditions</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
