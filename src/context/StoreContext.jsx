import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import {
  INITIAL_ARTWORKS,
  CATEGORIES as INITIAL_CATEGORIES,
  INITIAL_COLLECTIONS,
  ARTISTS as INITIAL_ARTISTS,
  INITIAL_COUPONS,
  INITIAL_BANNERS,
  INITIAL_REVIEWS,
  DEFAULT_PAYMENT_CONFIG,
  INITIAL_SHIPPING_TAX_CONFIG,
  INITIAL_CMS_CONTENT,
  INITIAL_MEDIA_LIBRARY,
  INITIAL_NOTIFICATION_TEMPLATES,
  INITIAL_STAFF,
} from '../data/catalog';
import {
  apiRequest,
  uploadImageFile,
  getCustomerToken,
  setCustomerToken,
  getAdminToken,
  setAdminToken,
} from '../utils/api';

const StoreContext = createContext(null);

const CART_KEY = 'luma_cart_v2';
const WISHLIST_KEY = 'luma_wishlist_v2';
const ADMIN_SESSION_KEY = 'luma_admin_session_v2';

export function StoreProvider({ children }) {
  const [artworks, setArtworks] = useState(INITIAL_ARTWORKS);
  const [categories, setCategories] = useState(INITIAL_CATEGORIES);
  const [collections, setCollections] = useState(INITIAL_COLLECTIONS);
  const [artists, setArtists] = useState(INITIAL_ARTISTS);
  const [inventoryLogs, setInventoryLogs] = useState([]);

  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(CART_KEY) || '[]');
    } catch {
      return [];
    }
  });
  const [wishlist, setWishlist] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(WISHLIST_KEY) || '["art-02"]');
    } catch {
      return ['art-02'];
    }
  });

  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [coupons, setCoupons] = useState(INITIAL_COUPONS);
  const [banners, setBanners] = useState(INITIAL_BANNERS);
  const [reviews, setReviews] = useState(INITIAL_REVIEWS);

  const [paymentMethods, setPaymentMethods] = useState(DEFAULT_PAYMENT_CONFIG);
  const [shippingTaxConfig, setShippingTaxConfig] = useState(INITIAL_SHIPPING_TAX_CONFIG);
  const [cmsContent, setCmsContent] = useState(INITIAL_CMS_CONTENT);
  const [mediaLibrary, setMediaLibrary] = useState(INITIAL_MEDIA_LIBRARY);
  const [notificationTemplates, setNotificationTemplates] = useState(INITIAL_NOTIFICATION_TEMPLATES);

  const [users, setUsers] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [customRequests, setCustomRequests] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [staff, setStaff] = useState(INITIAL_STAFF);
  const [adminSession, setAdminSession] = useState(() => {
    try {
      if (!getAdminToken()) return null;
      return JSON.parse(localStorage.getItem(ADMIN_SESSION_KEY) || 'null');
    } catch {
      return null;
    }
  });
  const [activityLog, setActivityLog] = useState([]);
  const [notifications, setNotifications] = useState([]);

  const [quickViewArtwork, setQuickViewArtwork] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [apiConnected, setApiConnected] = useState(false);

  const notifyToast = useCallback((message, tone = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  // Persist local cart & wishlist
  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    if (adminSession) localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(adminSession));
    else localStorage.removeItem(ADMIN_SESSION_KEY);
  }, [adminSession]);

  const loadPublicBootstrap = useCallback(async () => {
    try {
      const data = await apiRequest('/api/bootstrap');
      if (data.artworks) setArtworks(data.artworks);
      if (data.categories) setCategories(data.categories);
      if (data.collections) setCollections(data.collections);
      if (data.artists) setArtists(data.artists);
      if (data.reviews) setReviews(data.reviews);
      if (data.banners) setBanners(data.banners);
      if (data.notifications) setNotifications(data.notifications);
      if (data.paymentMethods) setPaymentMethods(data.paymentMethods);
      if (data.shippingTaxConfig) setShippingTaxConfig(data.shippingTaxConfig);
      if (data.cmsContent) setCmsContent(data.cmsContent);
      setApiConnected(true);
    } catch {
      setApiConnected(false);
    }
  }, []);

  const loadCustomerAccount = useCallback(async () => {
    if (!getCustomerToken()) return;
    try {
      const data = await apiRequest('/api/account/me', { tokenType: 'customer' });
      setCurrentUser(data.user);
      if (data.orders) setOrders(data.orders);
    } catch {
      setCustomerToken('');
      setCurrentUser(null);
    }
  }, []);

  const loadAdminBootstrap = useCallback(async () => {
    if (!getAdminToken()) return;
    try {
      const data = await apiRequest('/api/admin/bootstrap', { tokenType: 'admin' });
      setArtworks(data.artworks || []);
      setCategories(data.categories || []);
      setCollections(data.collections || []);
      setArtists(data.artists || []);
      setOrders(data.orders || []);
      setCustomRequests(data.customRequests || []);
      setInquiries(data.inquiries || []);
      setUsers(data.users || []);
      setCoupons(data.coupons || []);
      setBanners(data.banners || []);
      setReviews(data.reviews || []);
      setMediaLibrary(data.mediaLibrary || []);
      setInventoryLogs(data.inventoryLogs || []);
      setActivityLog(data.activityLog || []);
      setStaff(data.staff || []);
      setPaymentMethods(data.paymentMethods || []);
      setShippingTaxConfig(data.shippingTaxConfig || INITIAL_SHIPPING_TAX_CONFIG);
      setCmsContent(data.cmsContent || INITIAL_CMS_CONTENT);
      setNotificationTemplates(data.notificationTemplates || INITIAL_NOTIFICATION_TEMPLATES);
      setApiConnected(true);
    } catch (err) {
      if (err.status === 401) {
        setAdminToken('');
        setAdminSession(null);
      }
    }
  }, []);

  useEffect(() => {
    loadPublicBootstrap();
    loadCustomerAccount();
    if (getAdminToken()) {
      loadAdminBootstrap();
    }
  }, [loadPublicBootstrap, loadCustomerAccount, loadAdminBootstrap]);

  // Publicly visible published records
  const publishedArtworks = useMemo(
    () => artworks.filter((a) => (a.publicationStatus || 'Published') === 'Published'),
    [artworks]
  );
  const publishedCategories = useMemo(
    () =>
      [...categories]
        .filter((c) => c.published !== false)
        .sort((a, b) => (a.displayOrder || 99) - (b.displayOrder || 99)),
    [categories]
  );
  const publishedArtists = useMemo(
    () => artists.filter((a) => (a.status || 'Published') === 'Published'),
    [artists]
  );
  const approvedReviews = useMemo(
    () => reviews.filter((r) => r.status === 'Approved'),
    [reviews]
  );

  const getEffectivePrice = (artwork) => {
    if (artwork.salePrice && artwork.salePrice > 0 && artwork.salePrice < artwork.price) {
      return artwork.salePrice;
    }
    return artwork.price;
  };

  // Cart Actions
  const addToCart = (artwork, quantity = 1) => {
    if (
      !artwork ||
      ['Sold Out', 'Reserved', 'Unavailable'].includes(artwork.availability) ||
      artwork.stock <= 0
    ) {
      notifyToast('This artwork is currently unavailable for purchase.', 'error');
      return false;
    }

    const effectivePrice = getEffectivePrice(artwork);
    setCart((prev) => {
      const existing = prev.find((item) => item.artworkId === artwork.id);
      const maxStock = artwork.stock || 1;
      if (existing) {
        const nextQty = Math.min(maxStock, existing.quantity + quantity);
        if (existing.quantity >= maxStock) {
          notifyToast(`Only ${maxStock} unit(s) of "${artwork.title}" available.`, 'error');
          return prev;
        }
        return prev.map((item) =>
          item.artworkId === artwork.id ? { ...item, quantity: nextQty, price: effectivePrice } : item
        );
      }
      return [
        ...prev,
        {
          artworkId: artwork.id,
          sku: artwork.sku || artwork.id,
          slug: artwork.slug,
          title: artwork.title,
          artistName: artwork.artistName,
          category: artwork.category,
          price: effectivePrice,
          quantity: Math.min(maxStock, quantity),
          maxStock,
          image: artwork.images?.[0] || '/images/art-abstract.jpg',
          dimensions: artwork.dimensions,
        },
      ];
    });
    notifyToast(`Added "${artwork.title}" to your shopping bag.`, 'success');
    return true;
  };

  const updateCartQuantity = (artworkId, nextQty) => {
    if (nextQty <= 0) {
      removeFromCart(artworkId);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.artworkId === artworkId
          ? { ...item, quantity: Math.min(item.maxStock || 10, nextQty) }
          : item
      )
    );
  };

  const removeFromCart = (artworkId) => {
    setCart((prev) => prev.filter((item) => item.artworkId !== artworkId));
    notifyToast('Removed artwork from your shopping bag.');
  };

  const clearCart = () => {
    setCart([]);
    setAppliedCoupon(null);
  };

  const toggleWishlist = (artworkId) => {
    setWishlist((prev) => {
      const exists = prev.includes(artworkId);
      const next = exists ? prev.filter((id) => id !== artworkId) : [...prev, artworkId];
      notifyToast(exists ? 'Removed from wishlist.' : 'Saved to wishlist.');
      return next;
    });
  };

  const markNotificationsRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    try {
      await apiRequest('/api/notifications/read', { method: 'POST' });
    } catch {
      // ignore offline
    }
  };

  const applyCoupon = async (rawCode, subtotal) => {
    try {
      const data = await apiRequest('/api/coupons/validate', {
        method: 'POST',
        body: {
          code: rawCode,
          subtotal,
          categoriesInCart: cart.map((i) => i.category).filter(Boolean),
        },
      });
      setAppliedCoupon(data.coupon);
      notifyToast(`Coupon ${data.coupon.code} applied.`, 'success');
      return { ok: true, message: `Coupon ${data.coupon.code} applied: ${data.coupon.description}` };
    } catch (err) {
      return { ok: false, message: err.message };
    }
  };

  const removeCoupon = () => setAppliedCoupon(null);

  const cartSummary = useMemo(() => {
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const threshold = shippingTaxConfig.freeShippingThreshold ?? 80000;
    const stdFee = shippingTaxConfig.standardFee ?? 1500;
    const baseShipping = subtotal === 0 ? 0 : subtotal >= threshold ? 0 : stdFee;
    let discount = 0;
    let shippingDiscount = 0;

    if (appliedCoupon && subtotal >= (appliedCoupon.minSubtotal || 0)) {
      if (appliedCoupon.type === 'percent') {
        const raw = Math.round((subtotal * appliedCoupon.value) / 100);
        discount = appliedCoupon.maxDiscount ? Math.min(raw, appliedCoupon.maxDiscount) : raw;
      } else if (appliedCoupon.type === 'fixed') {
        discount = Math.min(subtotal, appliedCoupon.value);
      } else if (appliedCoupon.type === 'shipping') {
        shippingDiscount = baseShipping;
      }
    }

    const shipping = Math.max(0, baseShipping - shippingDiscount);
    const taxable = Math.max(0, subtotal - discount);
    const tax = Math.round((taxable * (shippingTaxConfig.taxRatePercent || 0)) / 100);
    const grandTotal = taxable + shipping + tax;
    const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

    return { subtotal, discount, shipping, tax, grandTotal, itemCount };
  }, [cart, appliedCoupon, shippingTaxConfig]);

  // Customer Account API Actions
  const registerUser = async (payload) => {
    try {
      const data = await apiRequest('/api/auth/register', { method: 'POST', body: payload });
      setCustomerToken(data.token);
      setCurrentUser(data.user);
      await loadCustomerAccount();
      notifyToast(`Welcome to LUMA, ${data.user.fullName}.`, 'success');
      return { ok: true };
    } catch (err) {
      return { ok: false, message: err.message };
    }
  };

  const loginUser = async (payload) => {
    try {
      const data = await apiRequest('/api/auth/login', { method: 'POST', body: payload });
      setCustomerToken(data.token);
      setCurrentUser(data.user);
      await loadCustomerAccount();
      notifyToast(`Signed in as ${data.user.fullName}.`, 'success');
      return { ok: true };
    } catch (err) {
      return { ok: false, message: err.message };
    }
  };

  const logoutUser = () => {
    setCustomerToken('');
    setCurrentUser(null);
    notifyToast('You have signed out.');
  };

  const resetUserPassword = async (email, newPassword) => {
    try {
      await apiRequest('/api/auth/reset-password', {
        method: 'POST',
        body: { email, newPassword },
      });
      notifyToast('Password updated. You may now sign in.', 'success');
      return { ok: true };
    } catch (err) {
      return { ok: false, message: err.message };
    }
  };

  const updateUserProfile = async (payload) => {
    try {
      const data = await apiRequest('/api/account/profile', {
        method: 'PUT',
        body: payload,
        tokenType: 'customer',
      });
      setCurrentUser(data.user);
      notifyToast('Profile details saved.', 'success');
    } catch (err) {
      notifyToast(err.message, 'error');
    }
  };

  const saveAddress = async (address) => {
    try {
      const data = await apiRequest('/api/account/addresses', {
        method: 'POST',
        body: address,
        tokenType: 'customer',
      });
      setCurrentUser(data.user);
      notifyToast('Delivery address saved.', 'success');
    } catch (err) {
      notifyToast(err.message, 'error');
    }
  };

  const removeAddress = async (addressId) => {
    try {
      const data = await apiRequest(`/api/account/addresses/${addressId}`, {
        method: 'DELETE',
        tokenType: 'customer',
      });
      setCurrentUser(data.user);
      notifyToast('Saved address removed.');
    } catch (err) {
      notifyToast(err.message, 'error');
    }
  };

  // Checkout Order Placement
  const placeOrder = async ({ customer, shippingAddress, deliveryMethod, paymentMethodId }) => {
    try {
      const data = await apiRequest('/api/orders', {
        method: 'POST',
        body: {
          customer,
          shippingAddress,
          deliveryMethod,
          paymentMethodId,
          items: cart.map((c) => ({ artworkId: c.artworkId, title: c.title, quantity: c.quantity })),
          couponCode: appliedCoupon?.code || null,
        },
      });
      setOrders((prev) => [data.order, ...prev]);
      clearCart();
      await loadPublicBootstrap();
      if (getAdminToken()) await loadAdminBootstrap();
      notifyToast(`Order ${data.order.orderNumber} placed successfully.`, 'success');
      return { ok: true, order: data.order };
    } catch (err) {
      notifyToast(err.message, 'error');
      return { ok: false, message: err.message };
    }
  };

  const fetchOrderByNumber = async (orderNumber) => {
    try {
      const data = await apiRequest(`/api/orders/${orderNumber}`);
      return data.order;
    } catch {
      return null;
    }
  };

  const submitCustomOrder = async (payload) => {
    try {
      const data = await apiRequest('/api/custom-requests', { method: 'POST', body: payload });
      setCustomRequests((prev) => [data.request, ...prev]);
      notifyToast(`Custom order request ${data.request.id} submitted.`, 'success');
      await loadPublicBootstrap();
      return data.request;
    } catch (err) {
      notifyToast(err.message, 'error');
      throw err;
    }
  };

  const submitInquiry = async (payload) => {
    try {
      const data = await apiRequest('/api/inquiries', { method: 'POST', body: payload });
      setInquiries((prev) => [data.inquiry, ...prev]);
      notifyToast('Your message has been sent to LUMA Studio.', 'success');
      return data.inquiry;
    } catch (err) {
      notifyToast(err.message, 'error');
      throw err;
    }
  };

  const subscribeNewsletter = async (email) => {
    try {
      const data = await apiRequest('/api/newsletter', { method: 'POST', body: { email } });
      notifyToast('Subscribed to LUMA Collector Dispatches.', 'success');
      return { ok: true, message: data.message };
    } catch (err) {
      return { ok: false, message: err.message };
    }
  };

  const uploadMediaFile = async (file, alt = '') => {
    const media = await uploadImageFile(file, alt);
    setMediaLibrary((prev) => [media, ...prev]);
    notifyToast(`Uploaded "${media.name}".`, 'success');
    return media;
  };

  // ================= ADMIN AUTH & CRUD API ACTIONS =================
  const adminLogin = async ({ email, password }) => {
    try {
      const data = await apiRequest('/api/admin/auth/login', {
        method: 'POST',
        body: { email, password },
      });
      setAdminToken(data.token);
      setAdminSession(data.session);
      await loadAdminBootstrap();
      notifyToast(`Signed in as ${data.session.name} (${data.session.role}).`, 'success');
      return { ok: true, session: data.session };
    } catch (err) {
      return { ok: false, message: err.message };
    }
  };

  const adminDemoLogin = async (roleName) => {
    try {
      const data = await apiRequest('/api/admin/auth/demo', {
        method: 'POST',
        body: { role: roleName },
      });
      setAdminToken(data.token);
      setAdminSession(data.session);
      await loadAdminBootstrap();
      notifyToast(`Admin active as ${data.session.name} (${data.session.role}).`, 'success');
    } catch (err) {
      notifyToast(err.message, 'error');
    }
  };

  const adminLogout = () => {
    setAdminToken('');
    setAdminSession(null);
    notifyToast('Signed out of Admin Panel.');
  };

  const adminResetPassword = async (email, newPassword) => {
    try {
      await apiRequest('/api/admin/auth/reset-password', {
        method: 'POST',
        body: { email, newPassword },
      });
      notifyToast('Admin password updated.', 'success');
      return { ok: true };
    } catch (err) {
      return { ok: false, message: err.message };
    }
  };

  const refreshAll = async () => {
    await Promise.all([loadPublicBootstrap(), loadAdminBootstrap()]);
  };

  const adminAddArtwork = async (artData) => {
    try {
      const data = await apiRequest('/api/admin/artworks', {
        method: 'POST',
        body: artData,
        tokenType: 'admin',
      });
      await refreshAll();
      notifyToast(`Artwork "${data.artwork.title}" saved.`, 'success');
      return data.artwork;
    } catch (err) {
      notifyToast(err.message, 'error');
      return null;
    }
  };

  const adminUpdateArtwork = async (id, updates) => {
    try {
      await apiRequest(`/api/admin/artworks/${id}`, {
        method: 'PUT',
        body: updates,
        tokenType: 'admin',
      });
      await refreshAll();
      notifyToast('Artwork updated and synced.', 'success');
    } catch (err) {
      notifyToast(err.message, 'error');
    }
  };

  const adminBulkUpdateArtworks = async (ids, action) => {
    try {
      const data = await apiRequest('/api/admin/artworks/bulk', {
        method: 'POST',
        body: { ids, action },
        tokenType: 'admin',
      });
      await refreshAll();
      if (action === 'delete' && data.blockedCount > 0) {
        notifyToast(
          `Deleted ${data.deletedCount}. ${data.blockedCount} referenced in historical orders were protected.`,
          'error'
        );
      } else {
        notifyToast('Bulk product update completed.', 'success');
      }
    } catch (err) {
      notifyToast(err.message, 'error');
    }
  };

  const adminDeleteArtwork = async (id) => {
    try {
      await apiRequest(`/api/admin/artworks/${id}`, { method: 'DELETE', tokenType: 'admin' });
      await refreshAll();
      notifyToast('Artwork removed from catalog.');
    } catch (err) {
      notifyToast(err.message, 'error');
    }
  };

  const adminSaveCategory = async (catData) => {
    try {
      await apiRequest('/api/admin/categories', { method: 'POST', body: catData, tokenType: 'admin' });
      await refreshAll();
      notifyToast(`Category "${catData.name}" saved.`, 'success');
    } catch (err) {
      notifyToast(err.message, 'error');
    }
  };

  const adminDeleteCategory = async (catId) => {
    try {
      await apiRequest(`/api/admin/categories/${catId}`, { method: 'DELETE', tokenType: 'admin' });
      await refreshAll();
      notifyToast('Category deleted.');
    } catch (err) {
      notifyToast(err.message, 'error');
    }
  };

  const adminSaveCollection = async (colData) => {
    try {
      await apiRequest('/api/admin/collections', { method: 'POST', body: colData, tokenType: 'admin' });
      await refreshAll();
      notifyToast(`Collection "${colData.title}" saved.`, 'success');
    } catch (err) {
      notifyToast(err.message, 'error');
    }
  };

  const adminSaveArtist = async (artistData) => {
    try {
      await apiRequest('/api/admin/artists', { method: 'POST', body: artistData, tokenType: 'admin' });
      await refreshAll();
      notifyToast(`Artist "${artistData.name}" saved.`, 'success');
    } catch (err) {
      notifyToast(err.message, 'error');
    }
  };

  const adminAdjustInventory = async (artworkId, newStock, newAvailability, reason) => {
    try {
      await apiRequest('/api/admin/inventory/adjust', {
        method: 'POST',
        body: { artworkId, newStock, newAvailability, reason },
        tokenType: 'admin',
      });
      await refreshAll();
      notifyToast('Inventory adjusted and logged.', 'success');
    } catch (err) {
      notifyToast(err.message, 'error');
    }
  };

  const adminUpdateOrder = async (orderId, updates, restoreStockOnCancel = false) => {
    try {
      await apiRequest(`/api/admin/orders/${orderId}`, {
        method: 'PUT',
        body: { updates, restoreStockOnCancel },
        tokenType: 'admin',
      });
      await refreshAll();
      notifyToast(`Order ${orderId} updated.`, 'success');
    } catch (err) {
      notifyToast(err.message, 'error');
    }
  };

  const adminUpdateOrderStatus = (orderId, status) => adminUpdateOrder(orderId, { status });

  const adminUpdateCustomRequest = async (reqId, updates) => {
    try {
      await apiRequest(`/api/admin/custom-requests/${reqId}`, {
        method: 'PUT',
        body: updates,
        tokenType: 'admin',
      });
      await refreshAll();
      notifyToast(`Custom request ${reqId} updated.`, 'success');
    } catch (err) {
      notifyToast(err.message, 'error');
    }
  };

  const adminUpdateCustomRequestStatus = (reqId, status) =>
    adminUpdateCustomRequest(reqId, { status });

  const adminConvertRequestToOrder = async (reqId) => {
    try {
      const data = await apiRequest(`/api/admin/custom-requests/${reqId}/convert`, {
        method: 'POST',
        tokenType: 'admin',
      });
      await refreshAll();
      notifyToast(`Converted ${reqId} into Order ${data.order.orderNumber}.`, 'success');
      return data.order;
    } catch (err) {
      notifyToast(err.message, 'error');
      return null;
    }
  };

  const adminUpdateInquiryStatus = async (inqId, status) => {
    try {
      await apiRequest(`/api/admin/inquiries/${inqId}`, {
        method: 'PUT',
        body: { status },
        tokenType: 'admin',
      });
      await loadAdminBootstrap();
      notifyToast(`Inquiry ${inqId} marked ${status}.`);
    } catch (err) {
      notifyToast(err.message, 'error');
    }
  };

  const adminUpdateCustomer = async (userId, updates) => {
    try {
      await apiRequest(`/api/admin/customers/${userId}`, {
        method: 'PUT',
        body: updates,
        tokenType: 'admin',
      });
      await loadAdminBootstrap();
      notifyToast('Customer updated.', 'success');
    } catch (err) {
      notifyToast(err.message, 'error');
    }
  };

  const adminResetCustomerPassword = async (userId) => {
    try {
      await apiRequest(`/api/admin/customers/${userId}/reset-password`, {
        method: 'POST',
        body: {},
        tokenType: 'admin',
      });
      await loadAdminBootstrap();
      notifyToast('Customer password reset triggered.', 'success');
    } catch (err) {
      notifyToast(err.message, 'error');
    }
  };

  const adminAddCoupon = async (coupon) => {
    try {
      await apiRequest('/api/admin/coupons', { method: 'POST', body: coupon, tokenType: 'admin' });
      await loadAdminBootstrap();
      notifyToast(`Coupon ${coupon.code.toUpperCase()} saved.`, 'success');
    } catch (err) {
      notifyToast(err.message, 'error');
    }
  };

  const adminToggleCoupon = async (code) => {
    try {
      await apiRequest(`/api/admin/coupons/${code}/toggle`, { method: 'PATCH', tokenType: 'admin' });
      await loadAdminBootstrap();
    } catch (err) {
      notifyToast(err.message, 'error');
    }
  };

  const adminSaveBanner = async (bannerData) => {
    try {
      await apiRequest('/api/admin/banners', { method: 'POST', body: bannerData, tokenType: 'admin' });
      await refreshAll();
      notifyToast('Promotional banner published.', 'success');
    } catch (err) {
      notifyToast(err.message, 'error');
    }
  };

  const adminUpdateReviewStatus = async (reviewId, status) => {
    try {
      await apiRequest(`/api/admin/reviews/${reviewId}`, {
        method: 'PUT',
        body: { status },
        tokenType: 'admin',
      });
      await refreshAll();
      notifyToast(`Review marked ${status}.`, 'success');
    } catch (err) {
      notifyToast(err.message, 'error');
    }
  };

  const adminAddReview = async (reviewData) => {
    try {
      await apiRequest('/api/admin/reviews', { method: 'POST', body: reviewData, tokenType: 'admin' });
      await refreshAll();
      notifyToast('Collector review added.', 'success');
    } catch (err) {
      notifyToast(err.message, 'error');
    }
  };

  const adminUpdateCms = async (updates) => {
    try {
      await apiRequest('/api/admin/cms', { method: 'PUT', body: updates, tokenType: 'admin' });
      await refreshAll();
      notifyToast('Website content published live.', 'success');
    } catch (err) {
      notifyToast(err.message, 'error');
    }
  };

  const adminUpdateMediaAlt = async (id, alt) => {
    try {
      await apiRequest(`/api/admin/media/${id}`, { method: 'PATCH', body: { alt }, tokenType: 'admin' });
      await loadAdminBootstrap();
      notifyToast('Alt text saved.');
    } catch (err) {
      notifyToast(err.message, 'error');
    }
  };

  const adminDeleteMedia = async (id) => {
    try {
      await apiRequest(`/api/admin/media/${id}`, { method: 'DELETE', tokenType: 'admin' });
      await loadAdminBootstrap();
      notifyToast('Media item deleted.');
    } catch (err) {
      notifyToast(err.message, 'error');
    }
  };

  const adminTogglePaymentMethod = async (id) => {
    try {
      await apiRequest(`/api/admin/payments/${id}/toggle`, { method: 'PATCH', tokenType: 'admin' });
      await refreshAll();
      notifyToast('Payment method updated.');
    } catch (err) {
      notifyToast(err.message, 'error');
    }
  };

  const adminUpdatePaymentMethod = async (id, updates) => {
    try {
      await apiRequest(`/api/admin/payments/${id}`, { method: 'PUT', body: updates, tokenType: 'admin' });
      await refreshAll();
      notifyToast('Payment gateway instructions updated.', 'success');
    } catch (err) {
      notifyToast(err.message, 'error');
    }
  };

  const adminUpdateShippingTax = async (updates) => {
    try {
      await apiRequest('/api/admin/shipping-tax', { method: 'PUT', body: updates, tokenType: 'admin' });
      await refreshAll();
      notifyToast('Shipping & tax configuration saved.', 'success');
    } catch (err) {
      notifyToast(err.message, 'error');
    }
  };

  const adminSaveNotificationTemplate = async (tplId, updates) => {
    try {
      await apiRequest(`/api/admin/notification-templates/${tplId}`, {
        method: 'PUT',
        body: updates,
        tokenType: 'admin',
      });
      await loadAdminBootstrap();
      notifyToast('Notification template updated.', 'success');
    } catch (err) {
      notifyToast(err.message, 'error');
    }
  };

  const adminSaveStaff = async (staffData) => {
    try {
      await apiRequest('/api/admin/staff', { method: 'POST', body: staffData, tokenType: 'admin' });
      await loadAdminBootstrap();
      notifyToast(`Staff member "${staffData.name}" saved.`, 'success');
    } catch (err) {
      notifyToast(err.message, 'error');
    }
  };

  const exportBackupJson = async () => {
    try {
      return await apiRequest('/api/admin/backup', { tokenType: 'admin' });
    } catch (err) {
      notifyToast(err.message, 'error');
      return null;
    }
  };

  const restoreBackupJson = async (snapshot) => {
    try {
      await apiRequest('/api/admin/restore', { method: 'POST', body: snapshot, tokenType: 'admin' });
      await refreshAll();
      notifyToast('Backup restored successfully.', 'success');
      return true;
    } catch (err) {
      notifyToast(err.message, 'error');
      return false;
    }
  };

  const value = {
    apiConnected,
    artworks,
    publishedArtworks,
    categories,
    publishedCategories,
    collections,
    artists,
    publishedArtists,
    inventoryLogs,
    cart,
    cartSummary,
    wishlist,
    appliedCoupon,
    coupons,
    banners,
    reviews,
    approvedReviews,
    paymentMethods,
    shippingTaxConfig,
    cmsContent,
    mediaLibrary,
    notificationTemplates,
    users,
    currentUser,
    orders,
    customRequests,
    inquiries,
    staff,
    adminSession,
    activityLog,
    notifications,
    quickViewArtwork,
    setQuickViewArtwork,
    searchOpen,
    setSearchOpen,
    toasts,
    notifyToast,
    markNotificationsRead,
    getEffectivePrice,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    toggleWishlist,
    applyCoupon,
    removeCoupon,
    registerUser,
    loginUser,
    logoutUser,
    resetUserPassword,
    updateUserProfile,
    saveAddress,
    removeAddress,
    placeOrder,
    fetchOrderByNumber,
    submitCustomOrder,
    submitInquiry,
    subscribeNewsletter,
    uploadMediaFile,
    adminLogin,
    adminDemoLogin,
    adminLogout,
    adminResetPassword,
    adminAddArtwork,
    adminUpdateArtwork,
    adminBulkUpdateArtworks,
    adminDeleteArtwork,
    adminSaveCategory,
    adminDeleteCategory,
    adminSaveCollection,
    adminSaveArtist,
    adminAdjustInventory,
    adminUpdateOrder,
    adminUpdateOrderStatus,
    adminUpdateCustomRequest,
    adminUpdateCustomRequestStatus,
    adminConvertRequestToOrder,
    adminUpdateInquiryStatus,
    adminUpdateCustomer,
    adminResetCustomerPassword,
    adminAddCoupon,
    adminToggleCoupon,
    adminSaveBanner,
    adminUpdateReviewStatus,
    adminAddReview,
    adminUpdateCms,
    adminUpdateMediaAlt,
    adminDeleteMedia,
    adminTogglePaymentMethod,
    adminUpdatePaymentMethod,
    adminUpdateShippingTax,
    adminSaveNotificationTemplate,
    adminSaveStaff,
    exportBackupJson,
    restoreBackupJson,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
