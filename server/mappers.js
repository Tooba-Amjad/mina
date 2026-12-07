export function mapArtwork(r) {
  return {
    id: r.id,
    sku: r.sku,
    slug: r.slug,
    title: r.title,
    artistId: r.artist_id,
    artistName: r.artist_name,
    category: r.category,
    subcategory: r.subcategory,
    price: r.price,
    salePrice: r.sale_price,
    artworkType: r.artwork_type,
    size: r.size,
    dimensions: r.dimensions,
    height: r.height,
    width: r.width,
    depth: r.depth,
    unit: r.unit,
    orientation: r.orientation,
    colour: r.colour,
    availability: r.availability,
    stock: r.stock,
    lowStockThreshold: r.low_stock_threshold,
    publicationStatus: r.publication_status,
    badge: r.badge,
    isBestseller: Boolean(r.is_bestseller),
    isNewArrival: Boolean(r.is_new_arrival),
    salesCount: r.sales_count,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
    medium: r.medium,
    materials: r.materials,
    framing: r.framing,
    yearCreated: r.year_created,
    editionInfo: r.edition_info,
    tags: JSON.parse(r.tags_json || '[]'),
    seoTitle: r.seo_title,
    seoDescription: r.seo_description,
    shortDescription: r.short_description,
    story: r.story,
    shippingInfo: r.shipping_info,
    images: JSON.parse(r.images_json || '[]'),
    altTexts: JSON.parse(r.alt_texts_json || '[]'),
  };
}

export function mapCategory(r) {
  return {
    id: r.id,
    name: r.name,
    slug: r.slug,
    description: r.description,
    image: r.image,
    parentCategory: r.parent_category,
    displayOrder: r.display_order,
    published: Boolean(r.published),
  };
}

export function mapCollection(r) {
  return {
    id: r.id,
    title: r.title,
    slug: r.slug,
    description: r.description,
    coverImage: r.cover_image,
    displayOrder: r.display_order,
    showOnHome: Boolean(r.show_on_home),
    artworkIds: JSON.parse(r.artwork_ids_json || '[]'),
  };
}

export function mapArtist(r) {
  return {
    id: r.id,
    name: r.name,
    role: r.role,
    city: r.city,
    specialty: r.specialty,
    bio: r.bio,
    fullBio: r.full_bio,
    website: r.website,
    instagram: r.instagram,
    featured: Boolean(r.featured),
    status: r.status,
    image: r.image,
  };
}

export function mapOrder(r) {
  return {
    id: r.id,
    orderNumber: r.order_number,
    createdAt: r.created_at,
    customer: JSON.parse(r.customer_json),
    shippingAddress: JSON.parse(r.shipping_address_json),
    deliveryMethod: JSON.parse(r.delivery_method_json),
    paymentMethod: r.payment_method,
    paymentLabel: r.payment_label,
    paymentStatus: r.payment_status,
    transactionRef: r.transaction_ref,
    courier: r.courier,
    trackingNumber: r.tracking_number,
    internalNotes: r.internal_notes,
    items: JSON.parse(r.items_json),
    subtotal: r.subtotal,
    discount: r.discount,
    couponCode: r.coupon_code,
    shippingFee: r.shipping_fee,
    tax: r.tax,
    total: r.total,
    refundedAmount: r.refunded_amount,
    status: r.status,
    history: JSON.parse(r.history_json || '[]'),
  };
}

export function mapCustomRequest(r) {
  return {
    id: r.id,
    createdAt: r.created_at,
    fullName: r.full_name,
    email: r.email,
    phone: r.phone,
    category: r.category,
    style: r.style,
    size: r.size,
    colours: r.colours,
    medium: r.medium,
    quantity: r.quantity,
    budgetRange: r.budget_range,
    preferredDate: r.preferred_date,
    ideaDescription: r.idea_description,
    specialInstructions: r.special_instructions,
    references: JSON.parse(r.references_json || '[]'),
    status: r.status,
    quote: r.quote_json ? JSON.parse(r.quote_json) : null,
    internalNotes: r.internal_notes,
    convertedOrderId: r.converted_order_id,
  };
}

export function mapCoupon(r) {
  return {
    code: r.code,
    campaignName: r.campaign_name,
    type: r.type,
    value: r.value,
    minSubtotal: r.min_subtotal,
    maxDiscount: r.max_discount,
    usageLimit: r.usage_limit,
    perCustomerLimit: r.per_customer_limit,
    usedCount: r.used_count,
    startDate: r.start_date,
    expiryDate: r.expiry_date,
    applicableCategory: r.applicable_category,
    active: Boolean(r.active),
    description: r.description,
  };
}

export function mapBanner(r) {
  return {
    id: r.id,
    title: r.title,
    heading: r.heading,
    description: r.description,
    image: r.image,
    ctaLabel: r.cta_label,
    destinationUrl: r.destination_url,
    startDate: r.start_date,
    endDate: r.end_date,
    active: Boolean(r.active),
  };
}

export function mapReview(r) {
  return {
    id: r.id,
    artworkId: r.artwork_id,
    artworkTitle: r.artwork_title,
    authorName: r.author_name,
    city: r.city,
    rating: r.rating,
    quote: r.quote,
    verifiedPurchase: Boolean(r.verified_purchase),
    status: r.status,
    createdAt: r.created_at,
  };
}

export function mapCustomer(r) {
  return {
    id: r.id,
    fullName: r.full_name,
    email: r.email,
    phone: r.phone,
    active: Boolean(r.active),
    notes: r.notes,
    addresses: JSON.parse(r.addresses_json || '[]'),
    createdAt: r.created_at,
  };
}

export function mapMedia(r) {
  return {
    id: r.id,
    name: r.name,
    url: r.url,
    type: r.type,
    sizeKb: r.size_kb,
    alt: r.alt,
    uploadedAt: r.uploaded_at,
  };
}

export function mapStaff(r) {
  return {
    id: r.id,
    name: r.name,
    email: r.email,
    role: r.role,
    active: Boolean(r.active),
    lastLogin: r.last_login,
  };
}
