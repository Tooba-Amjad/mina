export const ADMIN_ROLES = [
  'Super Admin',
  'Store Manager',
  'Content Editor',
  'Order Manager',
  'Support Agent',
];

export const ROLE_PERMISSIONS = {
  'Super Admin': [
    'overview',
    'products',
    'categories',
    'artists',
    'inventory',
    'orders',
    'requests',
    'customers',
    'coupons',
    'reviews',
    'cms',
    'media',
    'payments',
    'reports',
    'staff',
    'settings',
    'activity',
  ],
  'Store Manager': [
    'overview',
    'products',
    'categories',
    'artists',
    'inventory',
    'orders',
    'requests',
    'customers',
    'coupons',
    'reviews',
    'reports',
  ],
  'Content Editor': [
    'overview',
    'products',
    'categories',
    'artists',
    'cms',
    'media',
    'reviews',
  ],
  'Order Manager': [
    'overview',
    'orders',
    'inventory',
    'requests',
    'reports',
  ],
  'Support Agent': [
    'overview',
    'orders',
    'requests',
    'customers',
    'reviews',
  ],
};

export function canAccessModule(role, moduleKey) {
  if (!role) return false;
  const perms = ROLE_PERMISSIONS[role] || [];
  return perms.includes(moduleKey);
}

// Lightweight client-side hash so passwords are never stored as plain text
export function hashSecret(input) {
  const str = String(input || '');
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `sha_sim_${(h >>> 0).toString(16)}`;
}

export function downloadCsv(filename, headers, rows) {
  const escapeCell = (val) => {
    const s = String(val ?? '');
    if (s.includes(',') || s.includes('"') || s.includes('\n')) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };
  const csv = [
    headers.map(escapeCell).join(','),
    ...rows.map((r) => r.map(escapeCell).join(',')),
  ].join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function printOrderDocument(order, mode = 'invoice') {
  const isPacking = mode === 'packing';
  const title = isPacking
    ? `Packing Slip — ${order.orderNumber}`
    : `Invoice — ${order.orderNumber}`;

  const itemRows = (order.items || [])
    .map(
      (item) => `
      <tr>
        <td style="padding:10px;border-bottom:1px solid #e5d8c8;">
          <strong>${item.title}</strong><br/>
          <span style="color:#666;font-size:12px;">SKU: ${item.sku || item.artworkId} &bull; ${item.dimensions || ''}</span>
        </td>
        <td style="padding:10px;border-bottom:1px solid #e5d8c8;text-align:center;">${item.quantity}</td>
        ${
          isPacking
            ? ''
            : `<td style="padding:10px;border-bottom:1px solid #e5d8c8;text-align:right;">PKR ${Number(item.price).toLocaleString('en-PK')}</td>
               <td style="padding:10px;border-bottom:1px solid #e5d8c8;text-align:right;">PKR ${(Number(item.price) * item.quantity).toLocaleString('en-PK')}</td>`
        }
      </tr>`
    )
    .join('');

  const html = `<!doctype html>
  <html>
    <head>
      <title>${title}</title>
      <style>
        body { font-family: Georgia, serif; color: #221C1A; margin: 36px; }
        .brand { color: #681F35; letter-spacing: 0.3em; font-size: 24px; font-weight: bold; }
        .sub { color: #A45B68; font-family: Arial, sans-serif; font-size: 11px; letter-spacing: 0.18em; }
        table { width: 100%; border-collapse: collapse; margin-top: 24px; font-family: Arial, sans-serif; font-size: 13px; }
        th { text-align: left; background: #F1E8DC; color: #681F35; padding: 10px; border-bottom: 2px solid #D6B98C; }
      </style>
    </head>
    <body>
      <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #D6B98C;padding-bottom:16px;">
        <div>
          <div class="brand">LUMA</div>
          <div class="sub">ART GALLERY &amp; CREATIVE STUDIO</div>
          <p style="font-family:Arial,sans-serif;font-size:12px;color:#5A514E;margin-top:8px;">
            Studio 12, Gulberg III, Lahore, Pakistan &bull; studio@luma-gallery.pk
          </p>
        </div>
        <div style="text-align:right;font-family:Arial,sans-serif;font-size:13px;">
          <h2 style="margin:0;color:#681F35;">${isPacking ? 'PACKING SLIP' : 'GALLERY INVOICE'}</h2>
          <div>Order: <strong>${order.orderNumber}</strong></div>
          <div>Date: ${new Date(order.createdAt).toLocaleDateString('en-PK')}</div>
          <div>Status: ${order.status}</div>
        </div>
      </div>

      <div style="display:flex;justify-content:space-between;margin-top:20px;font-family:Arial,sans-serif;font-size:13px;">
        <div>
          <strong style="color:#681F35;">Collector / Ship To:</strong><br/>
          ${order.customer?.fullName || ''}<br/>
          ${order.shippingAddress?.house || ''}, ${order.shippingAddress?.street || ''}<br/>
          ${order.shippingAddress?.city || ''}, ${order.shippingAddress?.province || ''} ${order.shippingAddress?.postalCode || ''}<br/>
          ${order.customer?.phone || ''} &bull; ${order.customer?.email || ''}
        </div>
        <div style="text-align:right;">
          <strong style="color:#681F35;">Fulfilment &amp; Payment:</strong><br/>
          Delivery: ${order.deliveryMethod?.label || 'Insured Delivery'}<br/>
          ${order.courier ? `Courier: ${order.courier} (${order.trackingNumber || 'Pending'})<br/>` : ''}
          ${isPacking ? 'Handle With Care — Fragile Fine Art' : `Payment: ${order.paymentLabel} (${order.paymentStatus || 'Pending'})`}
        </div>
      </div>

      <table>
        <thead>
          <tr>
            <th>Artwork</th>
            <th style="text-align:center;">Qty</th>
            ${isPacking ? '' : '<th style="text-align:right;">Unit Price</th><th style="text-align:right;">Total</th>'}
          </tr>
        </thead>
        <tbody>${itemRows}</tbody>
      </table>

      ${
        isPacking
          ? `<p style="font-family:Arial,sans-serif;font-size:12px;margin-top:24px;padding:12px;background:#F1E8DC;border-left:3px solid #681F35;">
              <strong>Packaging Instructions:</strong> Wrap canvas in acid-free glassine, apply foam corner protectors, and seal in reinforced crating.
            </p>`
          : `<div style="margin-top:20px;margin-left:auto;width:280px;font-family:Arial,sans-serif;font-size:13px;">
              <div style="display:flex;justify-content:space-between;padding:4px 0;"><span>Subtotal:</span><span>PKR ${Number(order.subtotal).toLocaleString('en-PK')}</span></div>
              ${order.discount ? `<div style="display:flex;justify-content:space-between;padding:4px 0;color:#2C5E3B;"><span>Discount:</span><span>- PKR ${Number(order.discount).toLocaleString('en-PK')}</span></div>` : ''}
              <div style="display:flex;justify-content:space-between;padding:4px 0;"><span>Shipping:</span><span>PKR ${Number(order.shippingFee || 0).toLocaleString('en-PK')}</span></div>
              <div style="display:flex;justify-content:space-between;padding:4px 0;"><span>Tax:</span><span>PKR ${Number(order.tax || 0).toLocaleString('en-PK')}</span></div>
              <div style="display:flex;justify-content:space-between;padding:8px 0;border-top:2px solid #D6B98C;font-weight:bold;font-size:15px;color:#681F35;"><span>Grand Total:</span><span>PKR ${Number(order.total).toLocaleString('en-PK')}</span></div>
            </div>`
      }
    </body>
  </html>`;

  const w = window.open('', '_blank', 'width=880,height=720');
  if (w) {
    w.document.write(html);
    w.document.close();
    w.focus();
    setTimeout(() => w.print(), 250);
  }
}
