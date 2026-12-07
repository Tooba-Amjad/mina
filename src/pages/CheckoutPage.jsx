import React, { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, ShieldCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import Breadcrumbs from '../components/Breadcrumbs';
import { formatPKR } from '../utils/format';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export default function CheckoutPage() {
  useDocumentTitle('Checkout', 'Complete your LUMA artwork order with insured delivery across Pakistan.');

  const navigate = useNavigate();
  const {
    cart,
    cartSummary,
    currentUser,
    paymentMethods,
    shippingTaxConfig,
    placeOrder,
  } = useStore();

  const enabledPayments = useMemo(
    () => paymentMethods.filter((pm) => pm.enabled),
    [paymentMethods]
  );

  const deliveryOptions = useMemo(() => {
    const threshold = shippingTaxConfig.freeShippingThreshold ?? 80000;
    const stdFee = shippingTaxConfig.standardFee ?? 1500;
    const expFee = shippingTaxConfig.expressFee ?? 3000;
    const standardFee = cartSummary.subtotal >= threshold ? 0 : stdFee;
    return [
      {
        id: 'insured_standard',
        label: 'Insured Gallery Delivery',
        fee: standardFee,
        eta: shippingTaxConfig.standardEta || '4–6 business days nationwide',
      },
      {
        id: 'white_glove',
        label: 'Express Timber Crate & White-Glove Courier',
        fee: expFee,
        eta: shippingTaxConfig.expressEta || '2–3 business days (Lahore, Islamabad, Karachi)',
      },
    ];
  }, [cartSummary.subtotal, shippingTaxConfig]);

  const savedAddr = currentUser?.addresses?.[0];

  const [customer, setCustomer] = useState({
    fullName: currentUser?.fullName || '',
    email: currentUser?.email || '',
    phone: currentUser?.phone || '',
  });

  const [address, setAddress] = useState({
    house: savedAddr?.house || '',
    street: savedAddr?.street || '',
    city: savedAddr?.city || '',
    province: savedAddr?.province || 'Punjab',
    postalCode: savedAddr?.postalCode || '',
    country: savedAddr?.country || 'Pakistan',
    instructions: '',
  });

  const [deliveryId, setDeliveryId] = useState(deliveryOptions[0].id);
  const [paymentId, setPaymentId] = useState(enabledPayments[0]?.id || '');
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [errors, setErrors] = useState({});

  const selectedDelivery = deliveryOptions.find((d) => d.id === deliveryId) || deliveryOptions[0];
  const selectedPayment = enabledPayments.find((p) => p.id === paymentId);
  const finalTotal = Math.max(0, cartSummary.subtotal - cartSummary.discount) + selectedDelivery.fee + (cartSummary.tax || 0);

  if (cart.length === 0) {
    return (
      <section className="section section--ivory" style={{ textAlign: 'center' }}>
        <div className="container container--narrow card-surface" style={{ padding: '3rem' }}>
          <h1>Your bag is empty</h1>
          <p style={{ color: 'var(--color-charcoal-muted)', marginBottom: '1.5rem' }}>
            Add an artwork to your shopping bag before proceeding to checkout.
          </p>
          <Link to="/shop" className="btn btn--primary">Browse Collection</Link>
        </div>
      </section>
    );
  }

  const applySavedAddress = (addr) => {
    setAddress((prev) => ({
      ...prev,
      house: addr.house,
      street: addr.street,
      city: addr.city,
      province: addr.province,
      postalCode: addr.postalCode,
      country: addr.country || 'Pakistan',
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const next = {};
    if (!customer.fullName.trim()) next.fullName = 'Full name is required.';
    if (!customer.email.trim() || !customer.email.includes('@')) next.email = 'Valid email is required.';
    if (!customer.phone.trim()) next.phone = 'Phone number is required.';
    if (!address.house.trim()) next.house = 'House/building number is required.';
    if (!address.street.trim()) next.street = 'Street or area is required.';
    if (!address.city.trim()) next.city = 'City is required.';
    if (!paymentId || !selectedPayment) next.payment = 'Please select an enabled payment method.';
    if (!acceptTerms) next.terms = 'Please accept the Terms & Conditions and Privacy Policy.';

    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const res = await placeOrder({
      customer,
      shippingAddress: address,
      deliveryMethod: selectedDelivery,
      paymentMethodId: paymentId,
    });

    if (res.ok) {
      navigate(`/order-confirmation/${res.order.orderNumber}`);
    } else {
      setErrors({ payment: res.message });
    }
  };

  return (
    <section className="section section--ivory" style={{ paddingTop: '1.25rem' }}>
      <div className="container">
        <Breadcrumbs items={[{ label: 'Shopping Bag', to: '/cart' }, { label: 'Checkout' }]} />

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBlock: '0.75rem 2rem' }}>
          <div>
            <span className="eyebrow">Secure Acquisition</span>
            <h1 style={{ fontSize: 'clamp(1.9rem, 3.4vw, 2.6rem)', margin: 0 }}>Checkout</h1>
          </div>
          {!currentUser && (
            <div style={{ fontSize: '0.88rem', color: 'var(--color-charcoal-muted)' }}>
              Checking out as Guest &bull;{' '}
              <Link to="/account" style={{ color: 'var(--color-burgundy)', fontWeight: 600, textDecoration: 'underline' }}>
                Sign in to use saved addresses
              </Link>
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} noValidate className="checkout-layout">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* 01. Customer Information */}
            <div className="card-surface">
              <h2 style={{ fontSize: '1.35rem', marginBottom: '1rem' }}>01. Customer Information</h2>
              <div className="grid-3" style={{ gap: '1rem' }}>
                <div className="field">
                  <label className="field__label">Full Name *</label>
                  <input
                    type="text"
                    className="field__input"
                    value={customer.fullName}
                    onChange={(e) => setCustomer({ ...customer, fullName: e.target.value })}
                  />
                  {errors.fullName && <span className="field__error">{errors.fullName}</span>}
                </div>
                <div className="field">
                  <label className="field__label">Email Address *</label>
                  <input
                    type="email"
                    className="field__input"
                    value={customer.email}
                    onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
                  />
                  {errors.email && <span className="field__error">{errors.email}</span>}
                </div>
                <div className="field">
                  <label className="field__label">Phone Number *</label>
                  <input
                    type="tel"
                    className="field__input"
                    value={customer.phone}
                    onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                  />
                  {errors.phone && <span className="field__error">{errors.phone}</span>}
                </div>
              </div>
            </div>

            {/* 02. Shipping Address */}
            <div className="card-surface">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
                <h2 style={{ fontSize: '1.35rem', margin: 0 }}>02. Shipping Address</h2>
                {currentUser?.addresses?.length > 0 && (
                  <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                    {currentUser.addresses.map((addr) => (
                      <button
                        key={addr.id}
                        type="button"
                        className="btn btn--ghost btn--sm"
                        onClick={() => applySavedAddress(addr)}
                      >
                        Use {addr.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid-2" style={{ gap: '1rem' }}>
                <div className="field">
                  <label className="field__label">House / Building Number *</label>
                  <input
                    type="text"
                    className="field__input"
                    value={address.house}
                    onChange={(e) => setAddress({ ...address, house: e.target.value })}
                  />
                  {errors.house && <span className="field__error">{errors.house}</span>}
                </div>
                <div className="field">
                  <label className="field__label">Street / Area *</label>
                  <input
                    type="text"
                    className="field__input"
                    value={address.street}
                    onChange={(e) => setAddress({ ...address, street: e.target.value })}
                  />
                  {errors.street && <span className="field__error">{errors.street}</span>}
                </div>
                <div className="field">
                  <label className="field__label">City *</label>
                  <input
                    type="text"
                    className="field__input"
                    value={address.city}
                    onChange={(e) => setAddress({ ...address, city: e.target.value })}
                  />
                  {errors.city && <span className="field__error">{errors.city}</span>}
                </div>
                <div className="field">
                  <label className="field__label">Province</label>
                  <select
                    className="field__select"
                    value={address.province}
                    onChange={(e) => setAddress({ ...address, province: e.target.value })}
                  >
                    <option>Punjab</option>
                    <option>Sindh</option>
                    <option>Islamabad Capital Territory</option>
                    <option>Khyber Pakhtunkhwa</option>
                    <option>Balochistan</option>
                    <option>Gilgit-Baltistan</option>
                    <option>Azad Kashmir</option>
                  </select>
                </div>
                <div className="field">
                  <label className="field__label">Postal Code</label>
                  <input
                    type="text"
                    className="field__input"
                    value={address.postalCode}
                    onChange={(e) => setAddress({ ...address, postalCode: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label className="field__label">Country</label>
                  <input
                    type="text"
                    className="field__input"
                    value={address.country}
                    onChange={(e) => setAddress({ ...address, country: e.target.value })}
                  />
                </div>
              </div>
              <div className="field" style={{ marginTop: '1rem' }}>
                <label className="field__label">Optional Delivery Instructions</label>
                <input
                  type="text"
                  className="field__input"
                  value={address.instructions}
                  onChange={(e) => setAddress({ ...address, instructions: e.target.value })}
                  placeholder="Gate instructions, preferred delivery hours, etc."
                />
              </div>
            </div>

            {/* 03. Delivery Method */}
            <div className="card-surface">
              <h2 style={{ fontSize: '1.35rem', marginBottom: '1rem' }}>03. Delivery Method</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {deliveryOptions.map((opt) => (
                  <label
                    key={opt.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '1rem',
                      padding: '1rem',
                      border: deliveryId === opt.id ? '1.5px solid #681F35' : 'var(--border-gold)',
                      backgroundColor: deliveryId === opt.id ? '#F8F4EE' : '#FFFFFF',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <input
                        type="radio"
                        name="delivery"
                        checked={deliveryId === opt.id}
                        onChange={() => setDeliveryId(opt.id)}
                      />
                      <div>
                        <div style={{ fontWeight: 600 }}>{opt.label}</div>
                        <div style={{ fontSize: '0.82rem', color: 'var(--color-charcoal-muted)' }}>
                          Estimated delivery: {opt.eta}
                        </div>
                      </div>
                    </div>
                    <strong style={{ color: 'var(--color-burgundy)' }}>
                      {opt.fee === 0 ? 'Complimentary' : formatPKR(opt.fee)}
                    </strong>
                  </label>
                ))}
              </div>
            </div>

            {/* 04. Payment Methods (Only enabled methods displayed!) */}
            <div className="card-surface">
              <h2 style={{ fontSize: '1.35rem', marginBottom: '0.4rem' }}>04. Payment Method</h2>
              <p style={{ fontSize: '0.84rem', color: 'var(--color-charcoal-muted)', marginTop: 0, marginBottom: '1rem' }}>
                Only operational and studio-verified payment options are shown below.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {enabledPayments.map((pm) => (
                  <label
                    key={pm.id}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.35rem',
                      padding: '1rem',
                      border: paymentId === pm.id ? '1.5px solid #681F35' : 'var(--border-gold)',
                      backgroundColor: paymentId === pm.id ? '#F8F4EE' : '#FFFFFF',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                      <input
                        type="radio"
                        name="payment"
                        checked={paymentId === pm.id}
                        onChange={() => setPaymentId(pm.id)}
                      />
                      <span style={{ fontWeight: 600 }}>{pm.name}</span>
                    </div>
                    <div style={{ fontSize: '0.84rem', color: 'var(--color-charcoal-muted)', paddingLeft: '1.5rem' }}>
                      {pm.description}
                    </div>
                    {paymentId === pm.id && (
                      <div
                        style={{
                          marginLeft: '1.5rem',
                          marginTop: '0.25rem',
                          padding: '0.55rem 0.75rem',
                          backgroundColor: '#FFFFFF',
                          borderLeft: '2px solid #D6B98C',
                          fontSize: '0.82rem',
                          color: 'var(--color-burgundy)',
                        }}
                      >
                        {pm.instructions}
                      </div>
                    )}
                  </label>
                ))}
              </div>
              {errors.payment && <span className="field__error">{errors.payment}</span>}
            </div>
          </div>

          {/* 05. Order Summary & 06. Terms & Place Order */}
          <aside className="card-surface" style={{ padding: '1.75rem', position: 'sticky', top: '96px' }}>
            <h2 style={{ fontSize: '1.4rem', marginBottom: '1.15rem' }}>05. Order Summary</h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.25rem' }}>
              {cart.map((item) => (
                <div key={item.artworkId} style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                  <img
                    src={item.image}
                    alt={item.title}
                    style={{ width: '52px', height: '62px', objectFit: 'cover', border: 'var(--border-gold)' }}
                  />
                  <div style={{ flex: 1, fontSize: '0.88rem' }}>
                    <div style={{ fontWeight: 600 }}>{item.title}</div>
                    <div style={{ color: 'var(--color-charcoal-muted)', fontSize: '0.8rem' }}>
                      Qty: {item.quantity}
                    </div>
                  </div>
                  <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>
                    {formatPKR(item.price * item.quantity)}
                  </div>
                </div>
              ))}
            </div>

            <div style={{ borderTop: '1px solid rgba(214,185,140,0.45)', paddingTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.55rem', fontSize: '0.9rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--color-charcoal-muted)' }}>Subtotal</span>
                <span>{formatPKR(cartSummary.subtotal)}</span>
              </div>
              {cartSummary.discount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-success)' }}>
                  <span>Discount</span>
                  <span>- {formatPKR(cartSummary.discount)}</span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--color-charcoal-muted)' }}>Delivery Charges</span>
                <span>{selectedDelivery.fee === 0 ? 'Complimentary' : formatPKR(selectedDelivery.fee)}</span>
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  borderTop: '1px solid rgba(34,28,26,0.14)',
                  paddingTop: '0.8rem',
                  marginTop: '0.35rem',
                  fontSize: '1.15rem',
                  fontWeight: 600,
                  color: 'var(--color-burgundy)',
                }}
              >
                <span>Final Payable</span>
                <span>{formatPKR(finalTotal)}</span>
              </div>
            </div>

            <div style={{ marginTop: '1.25rem' }}>
              <label style={{ display: 'flex', gap: '0.55rem', alignItems: 'flex-start', fontSize: '0.82rem', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={acceptTerms}
                  onChange={(e) => setAcceptTerms(e.target.checked)}
                  style={{ marginTop: '3px' }}
                />
                <span>
                  I accept LUMA’s{' '}
                  <Link to="/terms" style={{ textDecoration: 'underline', color: 'var(--color-burgundy)' }}>
                    Terms &amp; Conditions
                  </Link>{' '}
                  and{' '}
                  <Link to="/privacy-policy" style={{ textDecoration: 'underline', color: 'var(--color-burgundy)' }}>
                    Privacy Policy
                  </Link>.
                </span>
              </label>
              {errors.terms && <div className="field__error" style={{ marginTop: '0.35rem' }}>{errors.terms}</div>}
            </div>

            <button type="submit" className="btn btn--primary btn--full" style={{ marginTop: '1.25rem' }}>
              <Lock size={15} /> Place Order
            </button>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.45rem', marginTop: '0.9rem', fontSize: '0.78rem', color: 'var(--color-charcoal-muted)' }}>
              <ShieldCheck size={15} color="#2C5E3B" /> Insured art packaging &amp; authenticity guarantee
            </div>
          </aside>
        </form>
      </div>

      <style>{`
        .checkout-layout {
          display: grid;
          grid-template-columns: minmax(0, 1fr) 380px;
          gap: 2rem;
          align-items: start;
        }
        @media (max-width: 960px) {
          .checkout-layout {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </section>
  );
}
