import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import {
  INITIAL_ARTWORKS,
  INITIAL_COUPONS,
  DEFAULT_PAYMENT_CONFIG,
} from '../data/catalog';
import { generateOrderNumber } from '../utils/format';

const StoreContext = createContext(null);

const STORAGE_KEY = 'luma_gallery_store_v1';

const DEMO_ORDERS = [
  {
    id: 'LUMA-482910',
    orderNumber: 'LUMA-482910',
    createdAt: '2026-11-18T11:30:00.000Z',
    customer: {
      fullName: 'Ayesha Kamran',
      email: 'collector@luma.pk',
      phone: '+92 300 4128890',
    },
    shippingAddress: {
      house: 'House 14-B',
      street: 'Street 7, Gulberg III',
      city: 'Lahore',
      province: 'Punjab',
      postalCode: '54660',
      country: 'Pakistan',
      instructions: 'Call upon arrival at the main gate.',
    },
    deliveryMethod: { id: 'insured_crate', label: 'Insured Gallery Crate Delivery', fee: 1500, eta: '4–6 business days' },
    paymentMethod: 'bank_transfer',
    paymentLabel: 'Direct Bank Transfer (IBFT)',
    items: [
      {
        artworkId: 'art-01',
        title: 'Crimson Vespers',
        artistName: 'Zara Mansoor',
        price: 68000,
        quantity: 1,
        image: '/images/art-abstract.jpg',
        dimensions: '36 × 48 in',
      },
    ],
    subtotal: 68000,
    discount: 6800,
    couponCode: 'LUMA10',
    shippingFee: 1500,
    tax: 0,
    total: 62700,
    status: 'Delivered',
  },
];

const DEMO_CUSTOM_REQUESTS = [
  {
    id: 'REQ-9012',
    createdAt: '2026-11-26T09:15:00.000Z',
    fullName: 'Saad Mahmood',
    email: 'saad.mahmood@example.pk',
    phone: '+92 321 5509182',
    category: 'Islamic Calligraphy',
    style: 'Contemporary Thuluth with Gold Leaf',
    size: '48 × 36 in (Landscape)',
    colours: 'Deep Burgundy, Warm Ivory, Champagne Gold',
    medium: 'Oil & 24k Gold Leaf on Linen',
    quantity: 1,
    budgetRange: 'PKR 75,000 – PKR 110,000',
    preferredDate: '2026-12-28',
    ideaDescription: 'Surah Ash-Sharh in flowing gold leaf over deep burgundy wash for a formal living room wall.',
    specialInstructions: 'Please include a slim champagne brass floater frame.',
    references: [],
    status: 'Proposal Sent',
  },
];

const DEMO_INQUIRIES = [
  {
    id: 'INQ-3104',
    createdAt: '2026-11-29T14:20:00.000Z',
    fullName: 'Hira Zafar',
    email: 'hira.zafar@example.pk',
    phone: '+92 333 9821104',
    subject: 'Private Viewing & Framing Inquiry',
    message: 'Could you confirm whether Silence in Limestone can be framed in walnut instead of champagne gold?',
    status: 'New',
  },
];

const DEMO_USERS = [
  {
    id: 'user-collector-1',
    fullName: 'Ayesha Kamran',
    email: 'collector@luma.pk',
    password: 'luma2026',
    phone: '+92 300 4128890',
    addresses: [
      {
        id: 'addr-1',
        label: 'Home — Lahore',
        house: 'House 14-B',
        street: 'Street 7, Gulberg III',
        city: 'Lahore',
        province: 'Punjab',
        postalCode: '54660',
        country: 'Pakistan',
      },
    ],
  },
];

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch {
    // ignore corrupted local storage
  }
  return null;
}

export function StoreProvider({ children }) {
  const saved = useMemo(() => loadInitialState(), []);

  const [artworks, setArtworks] = useState(saved?.artworks || INITIAL_ARTWORKS);
  const [cart, setCart] = useState(saved?.cart || []);
  const [wishlist, setWishlist] = useState(saved?.wishlist || ['art-02']);
  const [appliedCoupon, setAppliedCoupon] = useState(saved?.appliedCoupon || null);
  const [coupons, setCoupons] = useState(saved?.coupons || INITIAL_COUPONS);
  const [paymentMethods, setPaymentMethods] = useState(saved?.paymentMethods || DEFAULT_PAYMENT_CONFIG);
  const [users, setUsers] = useState(saved?.users || DEMO_USERS);
  const [currentUser, setCurrentUser] = useState(saved?.currentUser || null);
  const [orders, setOrders] = useState(saved?.orders || DEMO_ORDERS);
  const [customRequests, setCustomRequests] = useState(saved?.customRequests || DEMO_CUSTOM_REQUESTS);
  const [inquiries, setInquiries] = useState(saved?.inquiries || DEMO_INQUIRIES);
  const [newsletterSubscribers, setNewsletterSubscribers] = useState(saved?.newsletterSubscribers || []);
  const [notifications, setNotifications] = useState(
    saved?.notifications || [
      {
        id: 'notif-welcome',
        type: 'order',
        title: 'Welcome to LUMA Gallery',
        message: 'Explore curated Pakistani fine art or commission a bespoke piece.',
        createdAt: '2026-12-01T08:00:00.000Z',
        read: false,
      },
    ]
  );

  const [quickViewArtwork, setQuickViewArtwork] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          artworks,
          cart,
          wishlist,
          appliedCoupon,
          coupons,
          paymentMethods,
          users,
          currentUser,
          orders,
          customRequests,
          inquiries,
          newsletterSubscribers,
          notifications,
        })
      );
    } catch {
      // ignore quota errors
    }
  }, [
    artworks,
    cart,
    wishlist,
    appliedCoupon,
    coupons,
    paymentMethods,
    users,
    currentUser,
    orders,
    customRequests,
    inquiries,
    newsletterSubscribers,
    notifications,
  ]);

  const notifyToast = (message, tone = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  };

  const pushNotification = ({ type, title, message }) => {
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        type,
        title,
        message,
        createdAt: new Date().toISOString(),
        read: false,
      },
      ...prev,
    ]);
  };

  const markNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  // Cart Actions
  const addToCart = (artwork, quantity = 1) => {
    if (!artwork || artwork.availability === 'Sold Out' || artwork.stock <= 0) {
      notifyToast('This artwork is currently sold out.', 'error');
      return false;
    }

    setCart((prev) => {
      const existing = prev.find((item) => item.artworkId === artwork.id);
      const maxStock = artwork.stock || 1;
      if (existing) {
        const nextQty = Math.min(maxStock, existing.quantity + quantity);
        return prev.map((item) =>
          item.artworkId === artwork.id ? { ...item, quantity: nextQty } : item
        );
      }
      return [
        ...prev,
        {
          artworkId: artwork.id,
          slug: artwork.slug,
          title: artwork.title,
          artistName: artwork.artistName,
          price: artwork.price,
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

  // Wishlist Actions
  const toggleWishlist = (artworkId) => {
    setWishlist((prev) => {
      const exists = prev.includes(artworkId);
      const next = exists ? prev.filter((id) => id !== artworkId) : [...prev, artworkId];
      notifyToast(exists ? 'Removed from wishlist.' : 'Saved to wishlist.');
      return next;
    });
  };

  // Coupon Actions
  const applyCoupon = (rawCode, subtotal) => {
    const code = rawCode.trim().toUpperCase();
    if (!code) return { ok: false, message: 'Please enter a coupon code.' };
    const found = coupons.find((c) => c.code.toUpperCase() === code && c.active);
    if (!found) {
      return { ok: false, message: 'Coupon code is invalid or expired.' };
    }
    if (subtotal < (found.minSubtotal || 0)) {
      return {
        ok: false,
        message: `This code requires a minimum subtotal of PKR ${found.minSubtotal.toLocaleString('en-PK')}.`,
      };
    }
    setAppliedCoupon(found);
    notifyToast(`Coupon ${found.code} applied.`, 'success');
    return { ok: true, message: `Coupon ${found.code} applied: ${found.description}` };
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
  };

  // Totals Calculation
  const cartSummary = useMemo(() => {
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const baseShipping = subtotal === 0 ? 0 : subtotal >= 80000 ? 0 : 1500;
    let discount = 0;
    let shippingDiscount = 0;

    if (appliedCoupon && subtotal >= (appliedCoupon.minSubtotal || 0)) {
      if (appliedCoupon.type === 'percent') {
        discount = Math.round((subtotal * appliedCoupon.value) / 100);
      } else if (appliedCoupon.type === 'fixed') {
        discount = Math.min(subtotal, appliedCoupon.value);
      } else if (appliedCoupon.type === 'shipping') {
        shippingDiscount = baseShipping;
      }
    }

    const shipping = Math.max(0, baseShipping - shippingDiscount);
    const taxable = Math.max(0, subtotal - discount);
    const tax = 0; // Gallery art price inclusive of studio taxes
    const grandTotal = taxable + shipping + tax;
    const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

    return {
      subtotal,
      discount,
      shipping,
      tax,
      grandTotal,
      itemCount,
    };
  }, [cart, appliedCoupon]);

  // Customer Account Actions
  const registerUser = ({ fullName, email, password, phone }) => {
    const normalizedEmail = email.trim().toLowerCase();
    if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      return { ok: false, message: 'An account with this email already exists.' };
    }
    const newUser = {
      id: `user-${Date.now()}`,
      fullName: fullName.trim(),
      email: normalizedEmail,
      password,
      phone: phone?.trim() || '',
      addresses: [],
    };
    setUsers((prev) => [...prev, newUser]);
    setCurrentUser(newUser);
    notifyToast(`Welcome to LUMA, ${newUser.fullName}.`, 'success');
    return { ok: true };
  };

  const loginUser = ({ email, password }) => {
    const normalizedEmail = email.trim().toLowerCase();
    const match = users.find(
      (u) => u.email.toLowerCase() === normalizedEmail && u.password === password
    );
    if (!match) {
      return { ok: false, message: 'Invalid email or password.' };
    }
    setCurrentUser(match);
    notifyToast(`Signed in as ${match.fullName}.`, 'success');
    return { ok: true };
  };

  const logoutUser = () => {
    setCurrentUser(null);
    notifyToast('You have signed out.');
  };

  const resetUserPassword = (email, newPassword) => {
    const normalizedEmail = email.trim().toLowerCase();
    const exists = users.some((u) => u.email.toLowerCase() === normalizedEmail);
    if (!exists) {
      return { ok: false, message: 'No registered account matches that email.' };
    }
    setUsers((prev) =>
      prev.map((u) =>
        u.email.toLowerCase() === normalizedEmail ? { ...u, password: newPassword } : u
      )
    );
    notifyToast('Password updated. You may now sign in.', 'success');
    return { ok: true };
  };

  const updateUserProfile = ({ fullName, phone }) => {
    if (!currentUser) return;
    const updated = { ...currentUser, fullName, phone };
    setCurrentUser(updated);
    setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
    notifyToast('Profile details saved.', 'success');
  };

  const saveAddress = (address) => {
    if (!currentUser) return;
    const newAddr = { ...address, id: `addr-${Date.now()}` };
    const updated = {
      ...currentUser,
      addresses: [...(currentUser.addresses || []), newAddr],
    };
    setCurrentUser(updated);
    setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
    notifyToast('Delivery address saved.', 'success');
  };

  const removeAddress = (addressId) => {
    if (!currentUser) return;
    const updated = {
      ...currentUser,
      addresses: (currentUser.addresses || []).filter((a) => a.id !== addressId),
    };
    setCurrentUser(updated);
    setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
    notifyToast('Saved address removed.');
  };

  // Checkout & Order Placement
  const placeOrder = ({ customer, shippingAddress, deliveryMethod, paymentMethodId }) => {
    const methodObj = paymentMethods.find((p) => p.id === paymentMethodId && p.enabled);
    if (!methodObj) {
      return { ok: false, message: 'Selected payment method is not currently enabled.' };
    }

    const orderNumber = generateOrderNumber();
    const shippingFee = deliveryMethod.fee;
    const subtotal = cartSummary.subtotal;
    const discount = cartSummary.discount;
    const total = Math.max(0, subtotal - discount) + shippingFee;

    const newOrder = {
      id: orderNumber,
      orderNumber,
      createdAt: new Date().toISOString(),
      customer,
      shippingAddress,
      deliveryMethod,
      paymentMethod: methodObj.id,
      paymentLabel: methodObj.name,
      items: cart.map((item) => ({ ...item })),
      subtotal,
      discount,
      couponCode: appliedCoupon?.code || null,
      shippingFee,
      tax: 0,
      total,
      status: methodObj.id === 'cod' ? 'Confirmed' : 'Pending Payment Verification',
    };

    // Decrement stock & update sold-out state
    setArtworks((prev) =>
      prev.map((art) => {
        const bought = cart.find((c) => c.artworkId === art.id);
        if (!bought) return art;
        const nextStock = Math.max(0, (art.stock || 1) - bought.quantity);
        return {
          ...art,
          stock: nextStock,
          salesCount: (art.salesCount || 0) + bought.quantity,
          availability: nextStock === 0 ? 'Sold Out' : art.availability,
          badge: nextStock === 0 ? 'Sold Out' : art.badge,
        };
      })
    );

    setOrders((prev) => [newOrder, ...prev]);
    clearCart();

    pushNotification({
      type: 'order',
      title: `Order ${orderNumber} Confirmed`,
      message: `Thank you, ${customer.fullName}. Your order (${methodObj.name}) has been received.`,
    });

    notifyToast(`Order ${orderNumber} placed successfully.`, 'success');
    return { ok: true, order: newOrder };
  };

  // Custom Order & Contact
  const submitCustomOrder = (payload) => {
    const req = {
      id: `REQ-${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: new Date().toISOString(),
      ...payload,
      status: 'New Request',
    };
    setCustomRequests((prev) => [req, ...prev]);
    pushNotification({
      type: 'custom',
      title: `Custom Request ${req.id} Received`,
      message: `Our curatorial team will review your ${req.category} brief and respond within 24 hours.`,
    });
    notifyToast(`Custom order request ${req.id} submitted.`, 'success');
    return req;
  };

  const submitInquiry = (payload) => {
    const inquiry = {
      id: `INQ-${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: new Date().toISOString(),
      ...payload,
      status: 'New',
    };
    setInquiries((prev) => [inquiry, ...prev]);
    notifyToast('Your message has been sent to LUMA Studio.', 'success');
    return inquiry;
  };

  const subscribeNewsletter = (email) => {
    const normalized = email.trim().toLowerCase();
    if (!normalized || !normalized.includes('@')) {
      return { ok: false, message: 'Please enter a valid email address.' };
    }
    if (newsletterSubscribers.includes(normalized)) {
      return { ok: true, message: 'You are already subscribed to LUMA studio dispatches.' };
    }
    setNewsletterSubscribers((prev) => [...prev, normalized]);
    notifyToast('Subscribed to LUMA Collector Dispatches.', 'success');
    return { ok: true, message: 'Thank you for joining LUMA Collector Dispatches.' };
  };

  // Admin Actions
  const adminAddArtwork = (artData) => {
    const slug = artData.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const newArtwork = {
      ...artData,
      id: `art-${Date.now()}`,
      slug: `${slug}-${Date.now().toString().slice(-4)}`,
      createdAt: new Date().toISOString().slice(0, 10),
      salesCount: 0,
      isBestseller: artData.badge === 'Best Seller',
      isNewArrival: artData.badge === 'New Arrival',
    };
    setArtworks((prev) => [newArtwork, ...prev]);
    notifyToast(`Artwork "${newArtwork.title}" published to Shop Art.`, 'success');
    return newArtwork;
  };

  const adminUpdateArtwork = (id, updates) => {
    setArtworks((prev) =>
      prev.map((a) =>
        a.id === id
          ? {
              ...a,
              ...updates,
              isBestseller: updates.badge === 'Best Seller' || a.isBestseller,
              isNewArrival: updates.badge === 'New Arrival' || a.isNewArrival,
            }
          : a
      )
    );
    notifyToast('Artwork updated.', 'success');
  };

  const adminDeleteArtwork = (id) => {
    setArtworks((prev) => prev.filter((a) => a.id !== id));
    notifyToast('Artwork removed from catalog.');
  };

  const adminUpdateOrderStatus = (orderId, status) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status } : o))
    );
    pushNotification({
      type: 'shipping',
      title: `Order ${orderId} Updated`,
      message: `Your order status is now: ${status}.`,
    });
    notifyToast(`Order ${orderId} marked as ${status}.`, 'success');
  };

  const adminUpdateCustomRequestStatus = (reqId, status) => {
    setCustomRequests((prev) =>
      prev.map((r) => (r.id === reqId ? { ...r, status } : r))
    );
    pushNotification({
      type: 'custom',
      title: `Commission ${reqId} Update`,
      message: `Your custom artwork request status changed to: ${status}.`,
    });
    notifyToast(`Custom request ${reqId} updated to ${status}.`, 'success');
  };

  const adminUpdateInquiryStatus = (inqId, status) => {
    setInquiries((prev) =>
      prev.map((i) => (i.id === inqId ? { ...i, status } : i))
    );
    notifyToast(`Inquiry ${inqId} marked ${status}.`);
  };

  const adminAddCoupon = (coupon) => {
    const code = coupon.code.trim().toUpperCase();
    if (!code) return;
    setCoupons((prev) => [
      { ...coupon, code, active: true },
      ...prev.filter((c) => c.code !== code),
    ]);
    notifyToast(`Discount code ${code} created.`, 'success');
  };

  const adminToggleCoupon = (code) => {
    setCoupons((prev) =>
      prev.map((c) => (c.code === code ? { ...c, active: !c.active } : c))
    );
  };

  const adminTogglePaymentMethod = (id) => {
    setPaymentMethods((prev) =>
      prev.map((pm) => (pm.id === id ? { ...pm, enabled: !pm.enabled } : pm))
    );
    notifyToast('Payment method configuration updated.');
  };

  const value = {
    artworks,
    cart,
    cartSummary,
    wishlist,
    appliedCoupon,
    coupons,
    paymentMethods,
    currentUser,
    orders,
    customRequests,
    inquiries,
    notifications,
    quickViewArtwork,
    setQuickViewArtwork,
    searchOpen,
    setSearchOpen,
    toasts,
    notifyToast,
    markNotificationsRead,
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
    submitCustomOrder,
    submitInquiry,
    subscribeNewsletter,
    adminAddArtwork,
    adminUpdateArtwork,
    adminDeleteArtwork,
    adminUpdateOrderStatus,
    adminUpdateCustomRequestStatus,
    adminUpdateInquiryStatus,
    adminAddCoupon,
    adminToggleCoupon,
    adminTogglePaymentMethod,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
