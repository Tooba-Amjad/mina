import React from 'react';
import Header from './Header';
import Footer from './Footer';
import QuickViewModal from './QuickViewModal';
import SearchModal from './SearchModal';
import { useStore } from '../context/StoreContext';

export default function Layout({ children }) {
  const { toasts } = useStore();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Header />
      <main style={{ flex: 1 }}>{children}</main>
      <Footer />
      <QuickViewModal />
      <SearchModal />

      {toasts.length > 0 && (
        <div className="toast-stack" role="status" aria-live="polite">
          {toasts.map((t) => (
            <div key={t.id} className="toast">
              <span>{t.message}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
