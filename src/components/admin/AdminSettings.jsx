import React, { useState, useMemo } from 'react';
import { Download, Upload, Shield, Check } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatPKR, formatDate } from '../../utils/format';
import { ADMIN_ROLES, downloadCsv } from '../../utils/adminHelpers';

export function AdminPaymentsShippingSection() {
  const {
    paymentMethods,
    shippingTaxConfig,
    adminTogglePaymentMethod,
    adminUpdatePaymentMethod,
    adminUpdateShippingTax,
  } = useStore();

  const [shipForm, setShipForm] = useState(shippingTaxConfig);

  const handleSaveShipping = (e) => {
    e.preventDefault();
    adminUpdateShippingTax({
      ...shipForm,
      standardFee: Number(shipForm.standardFee) || 0,
      expressFee: Number(shipForm.expressFee) || 0,
      freeShippingThreshold: Number(shipForm.freeShippingThreshold) || 0,
      taxRatePercent: Number(shipForm.taxRatePercent) || 0,
    });
  };

  return (
    <div className="grid-2" style={{ gap: '1.5rem', alignItems: 'start' }}>
      <div className="card-surface">
        <h2 style={{ fontSize: '1.35rem', marginBottom: '0.4rem' }}>Payment Gateways &amp; Methods</h2>
        <p style={{ fontSize: '0.84rem', color: 'var(--color-charcoal-muted)', marginTop: 0, marginBottom: '1rem' }}>
          Only enabled and operational payment methods appear on public Checkout.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {paymentMethods.map((pm) => (
            <div key={pm.id} style={{ padding: '0.85rem', backgroundColor: '#F8F4EE', border: 'var(--border-gold)', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
                <div>
                  <strong>{pm.name}</strong>
                  <div style={{ fontSize: '0.76rem', color: 'var(--color-wine-rose)' }}>Status: {pm.gatewayStatus || 'Active'}</div>
                </div>
                <button
                  type="button"
                  className={`btn btn--sm ${pm.enabled ? 'btn--primary' : 'btn--ghost'}`}
                  onClick={() => adminTogglePaymentMethod(pm.id)}
                >
                  {pm.enabled ? 'Enabled' : 'Disabled'}
                </button>
              </div>
              <input
                type="text"
                className="field__input"
                style={{ fontSize: '0.8rem', padding: '0.4rem 0.6rem' }}
                value={pm.instructions}
                onChange={(e) => adminUpdatePaymentMethod(pm.id, { instructions: e.target.value })}
              />
            </div>
          ))}
        </div>
      </div>

      <form onSubmit={handleSaveShipping} className="card-surface" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
        <h2 style={{ fontSize: '1.35rem', margin: 0 }}>Shipping, Packaging &amp; Tax Settings</h2>
        <div className="grid-2" style={{ gap: '0.75rem' }}>
          <div className="field">
            <label className="field__label">Standard Delivery Fee (PKR)</label>
            <input type="number" className="field__input" value={shipForm.standardFee} onChange={(e) => setShipForm({ ...shipForm, standardFee: e.target.value })} />
          </div>
          <div className="field">
            <label className="field__label">Express Crate Fee (PKR)</label>
            <input type="number" className="field__input" value={shipForm.expressFee} onChange={(e) => setShipForm({ ...shipForm, expressFee: e.target.value })} />
          </div>
          <div className="field">
            <label className="field__label">Free Shipping Threshold (PKR)</label>
            <input type="number" className="field__input" value={shipForm.freeShippingThreshold} onChange={(e) => setShipForm({ ...shipForm, freeShippingThreshold: e.target.value })} />
          </div>
          <div className="field">
            <label className="field__label">Tax Rate (%)</label>
            <input type="number" className="field__input" value={shipForm.taxRatePercent} onChange={(e) => setShipForm({ ...shipForm, taxRatePercent: e.target.value })} />
          </div>
        </div>
        <div className="field">
          <label className="field__label">Standard Delivery Timeline</label>
          <input type="text" className="field__input" value={shipForm.standardEta} onChange={(e) => setShipForm({ ...shipForm, standardEta: e.target.value })} />
        </div>
        <div className="field">
          <label className="field__label">Fragile Artwork Packaging Instructions</label>
          <textarea rows={2} className="field__textarea" value={shipForm.packagingInstructions} onChange={(e) => setShipForm({ ...shipForm, packagingInstructions: e.target.value })} />
        </div>
        <button type="submit" className="btn btn--primary btn--sm">
          <Check size={14} /> Save Shipping &amp; Tax Rules
        </button>
      </form>
    </div>
  );
}

export function AdminReportsSection() {
  const { orders, artworks, customRequests, users } = useStore();

  const report = useMemo(() => {
    const valid = orders.filter((o) => !['Cancelled', 'Failed', 'Refunded'].includes(o.status));
    const grossSales = valid.reduce((s, o) => s + (o.total || 0), 0);
    const refunds = orders.reduce((s, o) => s + (o.refundedAmount || 0), 0);
    const netSales = Math.max(0, grossSales - refunds);
    const aov = valid.length ? Math.round(grossSales / valid.length) : 0;

    const byPayment = {};
    valid.forEach((o) => {
      byPayment[o.paymentLabel] = (byPayment[o.paymentLabel] || 0) + o.total;
    });

    const zeroSales = artworks.filter((a) => (a.salesCount || 0) === 0);
    return { grossSales, refunds, netSales, aov, byPayment, zeroSales };
  }, [orders, artworks]);

  const exportSalesCsv = () => {
    downloadCsv(
      `luma-orders-report-${new Date().toISOString().slice(0, 10)}.csv`,
      ['Order Number', 'Date', 'Customer', 'City', 'Payment Method', 'Payment Status', 'Order Status', 'Total (PKR)'],
      orders.map((o) => [
        o.orderNumber,
        o.createdAt,
        o.customer?.fullName,
        o.shippingAddress?.city,
        o.paymentLabel,
        o.paymentStatus,
        o.status,
        o.total,
      ])
    );
  };

  const exportProductsCsv = () => {
    downloadCsv(
      `luma-products-report-${new Date().toISOString().slice(0, 10)}.csv`,
      ['SKU', 'Title', 'Artist', 'Category', 'Price (PKR)', 'Stock', 'Sales Count', 'Status'],
      artworks.map((a) => [a.sku, a.title, a.artistName, a.category, a.price, a.stock, a.salesCount || 0, a.publicationStatus])
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
        <h2 style={{ fontSize: '1.35rem', margin: 0 }}>Business Reports &amp; CSV Exports</h2>
        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <button type="button" className="btn btn--primary btn--sm" onClick={exportSalesCsv}>
            <Download size={14} /> Export Orders CSV
          </button>
          <button type="button" className="btn btn--secondary btn--sm" onClick={exportProductsCsv}>
            <Download size={14} /> Export Products CSV
          </button>
        </div>
      </div>

      <div className="grid-4">
        <div className="card-surface">
          <div style={{ fontSize: '0.76rem', textTransform: 'uppercase', color: 'var(--color-charcoal-muted)' }}>Gross Sales</div>
          <strong style={{ fontSize: '1.45rem', color: '#681F35' }}>{formatPKR(report.grossSales)}</strong>
        </div>
        <div className="card-surface">
          <div style={{ fontSize: '0.76rem', textTransform: 'uppercase', color: 'var(--color-charcoal-muted)' }}>Refunds</div>
          <strong style={{ fontSize: '1.45rem', color: '#8C2332' }}>{formatPKR(report.refunds)}</strong>
        </div>
        <div className="card-surface">
          <div style={{ fontSize: '0.76rem', textTransform: 'uppercase', color: 'var(--color-charcoal-muted)' }}>Net Sales</div>
          <strong style={{ fontSize: '1.45rem', color: '#2C5E3B' }}>{formatPKR(report.netSales)}</strong>
        </div>
        <div className="card-surface">
          <div style={{ fontSize: '0.76rem', textTransform: 'uppercase', color: 'var(--color-charcoal-muted)' }}>Average Order Value</div>
          <strong style={{ fontSize: '1.45rem', color: '#681F35' }}>{formatPKR(report.aov)}</strong>
        </div>
      </div>

      <div className="grid-3">
        <div className="card-surface">
          <h3 style={{ fontSize: '1.15rem', marginBottom: '0.75rem' }}>Revenue by Payment Method</h3>
          {Object.entries(report.byPayment).map(([k, v]) => (
            <div key={k} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', marginBottom: '0.4rem' }}>
              <span>{k}</span>
              <strong>{formatPKR(v)}</strong>
            </div>
          ))}
        </div>

        <div className="card-surface">
          <h3 style={{ fontSize: '1.15rem', marginBottom: '0.75rem' }}>Custom Request Breakdown</h3>
          <div style={{ fontSize: '0.88rem' }}>
            <div>Total Requests: <strong>{customRequests.length}</strong></div>
            <div>Registered Collectors: <strong>{users.length}</strong></div>
            <div>Artworks With Zero Sales: <strong>{report.zeroSales.length}</strong></div>
          </div>
        </div>

        <div className="card-surface">
          <h3 style={{ fontSize: '1.15rem', marginBottom: '0.75rem' }}>Low / Zero Sale Artworks</h3>
          {report.zeroSales.length === 0 ? (
            <p style={{ fontSize: '0.86rem', color: 'var(--color-charcoal-muted)' }}>All current artworks have recorded sales.</p>
          ) : (
            report.zeroSales.slice(0, 5).map((a) => (
              <div key={a.id} style={{ fontSize: '0.84rem', marginBottom: '0.3rem' }}>{a.title} ({formatPKR(a.price)})</div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export function AdminStaffSection() {
  const { staff, adminSaveStaff } = useStore();
  const [form, setForm] = useState({ id: null, name: '', email: '', role: 'Store Manager', password: '', active: true });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.includes('@')) return;
    adminSaveStaff(form);
    setForm({ id: null, name: '', email: '', role: 'Store Manager', password: '', active: true });
  };

  return (
    <div className="grid-2" style={{ gap: '1.5rem', alignItems: 'start' }}>
      <form onSubmit={handleSubmit} className="card-surface" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
        <h2 style={{ fontSize: '1.35rem', margin: 0 }}>{form.id ? `Edit Staff: ${form.name}` : 'Add Staff Account'}</h2>
        <input type="text" className="field__input" placeholder="Full Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input type="email" className="field__input" placeholder="Email Address *" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <select className="field__select" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
          {ADMIN_ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
        </select>
        <input type="password" className="field__input" placeholder={form.id ? 'New password (leave blank to keep)' : 'Initial password'} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <button type="submit" className="btn btn--primary btn--sm">
          <Shield size={14} /> {form.id ? 'Update Staff Member' : 'Create Staff Account'}
        </button>
      </form>

      <div className="card-surface" style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
        <h2 style={{ fontSize: '1.35rem', margin: 0 }}>Staff &amp; Role Access ({staff.length})</h2>
        {staff.map((s) => (
          <div key={s.id} style={{ padding: '0.8rem', backgroundColor: '#F8F4EE', border: 'var(--border-gold)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
            <div>
              <strong>{s.name}</strong> &bull; <span style={{ color: '#681F35', fontWeight: 600, fontSize: '0.82rem' }}>{s.role}</span>
              <div style={{ fontSize: '0.78rem', color: 'var(--color-charcoal-muted)' }}>{s.email}</div>
            </div>
            <div style={{ display: 'flex', gap: '0.4rem' }}>
              <button
                type="button"
                className={`btn btn--sm ${s.active ? 'btn--primary' : 'btn--ghost'}`}
                onClick={() => adminSaveStaff({ ...s, active: !s.active })}
              >
                {s.active ? 'Active' : 'Revoked'}
              </button>
              <button type="button" className="btn btn--ghost btn--sm" onClick={() => setForm({ ...s, password: '' })}>Edit</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminSettingsAndLogsSection({ mode = 'settings' }) {
  const {
    notificationTemplates,
    activityLog,
    adminSaveNotificationTemplate,
    exportBackupJson,
    restoreBackupJson,
    notifyToast,
  } = useStore();

  const handleDownloadBackup = async () => {
    const snap = await exportBackupJson();
    if (!snap) return;
    const blob = new Blob([JSON.stringify(snap, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `luma-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleRestoreUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        restoreBackupJson(parsed);
      } catch {
        notifyToast('Could not parse JSON backup file.', 'error');
      }
    };
    reader.readAsText(file);
  };

  if (mode === 'activity') {
    return (
      <div className="card-surface">
        <h2 style={{ fontSize: '1.35rem', marginBottom: '1rem' }}>Admin Audit &amp; Activity Log ({activityLog.length})</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', fontSize: '0.84rem' }}>
          {activityLog.map((entry) => (
            <div key={entry.id} style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', borderBottom: '1px solid rgba(34,28,26,0.08)', paddingBottom: '0.45rem' }}>
              <div>
                <strong style={{ color: '#681F35' }}>[{entry.module}]</strong> {entry.detail}
              </div>
              <div style={{ color: 'var(--color-charcoal-muted)' }}>
                {entry.actor} ({entry.role}) &bull; {formatDate(entry.at)}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div className="card-surface">
        <h2 style={{ fontSize: '1.35rem', marginBottom: '0.5rem' }}>Database Backup &amp; Restore</h2>
        <p style={{ fontSize: '0.86rem', color: 'var(--color-charcoal-muted)', marginTop: 0, marginBottom: '1rem' }}>
          Export your full LUMA catalog, orders, CMS content, and settings as JSON or restore from a saved backup.
        </p>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button type="button" className="btn btn--primary btn--sm" onClick={handleDownloadBackup}>
            <Download size={14} /> Download Full Backup (JSON)
          </button>
          <label className="btn btn--secondary btn--sm">
            <Upload size={14} /> Restore Backup File
            <input type="file" accept=".json" onChange={handleRestoreUpload} style={{ display: 'none' }} />
          </label>
        </div>
      </div>

      <div className="card-surface">
        <h2 style={{ fontSize: '1.35rem', marginBottom: '1rem' }}>Notification &amp; Email Templates</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          {notificationTemplates.map((tpl) => (
            <div key={tpl.id} style={{ padding: '0.9rem', backgroundColor: '#F8F4EE', border: 'var(--border-gold)', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong>{tpl.name}</strong>
                <button
                  type="button"
                  className={`btn btn--sm ${tpl.enabled ? 'btn--primary' : 'btn--ghost'}`}
                  onClick={() => adminSaveNotificationTemplate(tpl.id, { enabled: !tpl.enabled })}
                >
                  {tpl.enabled ? 'Enabled' : 'Disabled'}
                </button>
              </div>
              <input
                type="text"
                className="field__input"
                value={tpl.subject}
                onChange={(e) => adminSaveNotificationTemplate(tpl.id, { subject: e.target.value })}
              />
              <textarea
                rows={2}
                className="field__textarea"
                value={tpl.body}
                onChange={(e) => adminSaveNotificationTemplate(tpl.id, { body: e.target.value })}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
