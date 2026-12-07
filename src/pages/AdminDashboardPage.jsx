import React, { useState, useMemo } from 'react';
import {
  LayoutDashboard,
  Palette,
  FolderTree,
  Users,
  Boxes,
  ShoppingBag,
  Sparkles,
  UserCheck,
  Tag,
  MessageSquareQuote,
  FileEdit,
  Image,
  CreditCard,
  BarChart3,
  Shield,
  Settings,
  History,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { canAccessModule } from '../utils/adminHelpers';
import Breadcrumbs from '../components/Breadcrumbs';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import AdminLogin from '../components/admin/AdminLogin';
import AdminOverview from '../components/admin/AdminOverview';
import AdminProducts from '../components/admin/AdminProducts';
import {
  AdminCategoriesSection,
  AdminArtistsSection,
  AdminInventorySection,
} from '../components/admin/AdminCatalogAux';
import AdminOrders from '../components/admin/AdminOrders';
import AdminRequests from '../components/admin/AdminRequests';
import { AdminCustomersSection, AdminReviewsSection } from '../components/admin/AdminCustomers';
import {
  AdminPromotionsSection,
  AdminCmsSection,
  AdminMediaSection,
} from '../components/admin/AdminMarketing';
import {
  AdminPaymentsShippingSection,
  AdminReportsSection,
  AdminStaffSection,
  AdminSettingsAndLogsSection,
} from '../components/admin/AdminSettings';

const SIDEBAR_ITEMS = [
  { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'products', label: 'Products / Artworks', icon: Palette },
  { id: 'categories', label: 'Categories & Collections', icon: FolderTree },
  { id: 'artists', label: 'Artists', icon: Users },
  { id: 'inventory', label: 'Inventory', icon: Boxes },
  { id: 'orders', label: 'Orders', icon: ShoppingBag },
  { id: 'requests', label: 'Custom Requests', icon: Sparkles },
  { id: 'customers', label: 'Customers', icon: UserCheck },
  { id: 'coupons', label: 'Discounts & Promotions', icon: Tag },
  { id: 'reviews', label: 'Reviews', icon: MessageSquareQuote },
  { id: 'cms', label: 'Website Content / CMS', icon: FileEdit },
  { id: 'media', label: 'Media Library', icon: Image },
  { id: 'payments', label: 'Payments & Shipping', icon: CreditCard },
  { id: 'reports', label: 'Reports & Analytics', icon: BarChart3 },
  { id: 'staff', label: 'Staff & Roles', icon: Shield },
  { id: 'settings', label: 'Settings & Backups', icon: Settings },
  { id: 'activity', label: 'Activity Log', icon: History },
];

export default function AdminDashboardPage() {
  useDocumentTitle('Admin Panel', 'LUMA Back-Office Admin Panel — manage products, orders, customers, CMS, and reports.');

  const { adminSession, adminLogout } = useStore();
  const [activeModule, setActiveModule] = useState('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const allowedItems = useMemo(() => {
    if (!adminSession) return [];
    return SIDEBAR_ITEMS.filter((item) => canAccessModule(adminSession.role, item.id));
  }, [adminSession]);

  if (!adminSession) {
    return <AdminLogin />;
  }

  const currentItem = allowedItems.find((i) => i.id === activeModule) || allowedItems[0] || SIDEBAR_ITEMS[0];

  const renderSidebarList = () => (
    <nav aria-label="Admin Navigation" style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
      {allowedItems.map((item) => {
        const Icon = item.icon;
        const active = currentItem.id === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setActiveModule(item.id);
              setMobileNavOpen(false);
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.65rem',
              padding: '0.62rem 0.85rem',
              border: 'none',
              borderRadius: '3px',
              backgroundColor: active ? '#681F35' : 'transparent',
              color: active ? '#FFFFFF' : '#221C1A',
              fontSize: '0.84rem',
              fontWeight: active ? 600 : 500,
              cursor: 'pointer',
              textAlign: 'left',
              transition: 'background-color 180ms ease',
            }}
          >
            <Icon size={16} />
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );

  return (
    <section className="section section--ivory" style={{ paddingTop: '1rem' }}>
      <div className="container">
        <Breadcrumbs items={[{ label: 'Admin Panel' }, { label: currentItem.label }]} />

        {/* Admin Header Bar */}
        <div
          className="card-surface"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1rem',
            padding: '1rem 1.4rem',
            marginBlock: '0.5rem 1.5rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <button
              type="button"
              className="icon-btn admin-mobile-nav-btn"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open admin menu"
            >
              <Menu size={20} />
            </button>
            <div>
              <span className="eyebrow" style={{ marginBottom: '0.15rem' }}>
                {adminSession.role} &bull; {adminSession.name}
              </span>
              <h1 style={{ fontSize: 'clamp(1.4rem, 2.5vw, 1.95rem)', margin: 0 }}>
                {currentItem.label}
              </h1>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--color-charcoal-muted)' }}>
              {adminSession.email}
            </span>
            <button type="button" className="btn btn--ghost btn--sm" onClick={adminLogout}>
              <LogOut size={14} /> Logout
            </button>
          </div>
        </div>

        {/* Workspace Layout */}
        <div className="admin-shell">
          <aside className="admin-sidebar card-surface" style={{ padding: '1rem' }}>
            {renderSidebarList()}
          </aside>

          <div style={{ minWidth: 0 }}>
            {currentItem.id === 'overview' && <AdminOverview onNavigate={setActiveModule} />}
            {currentItem.id === 'products' && <AdminProducts />}
            {currentItem.id === 'categories' && <AdminCategoriesSection />}
            {currentItem.id === 'artists' && <AdminArtistsSection />}
            {currentItem.id === 'inventory' && <AdminInventorySection />}
            {currentItem.id === 'orders' && <AdminOrders />}
            {currentItem.id === 'requests' && <AdminRequests />}
            {currentItem.id === 'customers' && <AdminCustomersSection />}
            {currentItem.id === 'coupons' && <AdminPromotionsSection />}
            {currentItem.id === 'reviews' && <AdminReviewsSection />}
            {currentItem.id === 'cms' && <AdminCmsSection />}
            {currentItem.id === 'media' && <AdminMediaSection />}
            {currentItem.id === 'payments' && <AdminPaymentsShippingSection />}
            {currentItem.id === 'reports' && <AdminReportsSection />}
            {currentItem.id === 'staff' && <AdminStaffSection />}
            {currentItem.id === 'settings' && <AdminSettingsAndLogsSection mode="settings" />}
            {currentItem.id === 'activity' && <AdminSettingsAndLogsSection mode="activity" />}
          </div>
        </div>
      </div>

      {mobileNavOpen && (
        <div
          className="overlay-backdrop"
          style={{ justifyContent: 'flex-start', padding: 0 }}
          onClick={() => setMobileNavOpen(false)}
        >
          <div className="mobile-drawer" style={{ overflowY: 'auto' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong style={{ color: '#681F35' }}>Admin Modules</strong>
              <button type="button" className="icon-btn" onClick={() => setMobileNavOpen(false)}>
                <X size={20} />
              </button>
            </div>
            {renderSidebarList()}
          </div>
        </div>
      )}

      <style>{`
        .admin-shell {
          display: grid;
          grid-template-columns: 245px minmax(0, 1fr);
          gap: 1.5rem;
          align-items: start;
        }
        .admin-mobile-nav-btn {
          display: none;
        }
        @media (max-width: 960px) {
          .admin-shell {
            grid-template-columns: 1fr;
          }
          .admin-sidebar {
            display: none;
          }
          .admin-mobile-nav-btn {
            display: inline-flex;
          }
        }
      `}</style>
    </section>
  );
}
