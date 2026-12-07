export function formatPKR(amount) {
  const num = Number(amount) || 0;
  return `PKR ${num.toLocaleString('en-PK')}`;
}

export function formatDate(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  return date.toLocaleDateString('en-PK', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function generateOrderNumber() {
  const random = Math.floor(100000 + Math.random() * 900000);
  return `LUMA-${random}`;
}
