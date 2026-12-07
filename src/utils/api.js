const CUSTOMER_TOKEN_KEY = 'luma_customer_token';
const ADMIN_TOKEN_KEY = 'luma_admin_token';

export function getCustomerToken() {
  return localStorage.getItem(CUSTOMER_TOKEN_KEY) || '';
}

export function setCustomerToken(token) {
  if (token) localStorage.setItem(CUSTOMER_TOKEN_KEY, token);
  else localStorage.removeItem(CUSTOMER_TOKEN_KEY);
}

export function getAdminToken() {
  return localStorage.getItem(ADMIN_TOKEN_KEY) || '';
}

export function setAdminToken(token) {
  if (token) localStorage.setItem(ADMIN_TOKEN_KEY, token);
  else localStorage.removeItem(ADMIN_TOKEN_KEY);
}

export async function apiRequest(path, { method = 'GET', body, tokenType = 'none' } = {}) {
  const headers = {};
  if (!(body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }
  const token =
    tokenType === 'admin'
      ? getAdminToken()
      : tokenType === 'customer'
      ? getCustomerToken()
      : '';
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(path, {
    method,
    headers,
    body: body instanceof FormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export async function uploadImageFile(file, alt = '') {
  const formData = new FormData();
  formData.append('file', file);
  if (alt) formData.append('alt', alt);
  return apiRequest('/api/upload', { method: 'POST', body: formData });
}
