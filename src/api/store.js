// ─── EidBazaar REST API (localStorage-backed) ─────────────────────────────────
// This module simulates a REST API for the store. All data is persisted in localStorage.

const PRODUCTS_KEY = 'eid_products';
const ORDERS_KEY = 'eid_orders';

// ─── Default product catalog ──────────────────────────────────────────────────
const DEFAULT_PRODUCTS = [
  {
    id: 1,
    name: "Royal Oud Attar",
    category: "ittar",
    price: 349,
    originalPrice: 499,
    discount: 30,
    rating: 4.8,
    reviews: 234,
    stock: 50,
    badge: "Best Seller",
    isNew: false,
    isFeatured: true,
    image: "https://images.unsplash.com/photo-1617791160536-598cf32026fb?w=400&h=400&fit=crop",
    images: [
      "https://images.unsplash.com/photo-1617791160536-598cf32026fb?w=600&h=600&fit=crop",
      "https://images.unsplash.com/photo-1584704135557-d8bf8c609d2f?w=600&h=600&fit=crop"
    ],
    description: "A luxurious pure oud attar from the finest Arabian forests, combined with rose and amber. Perfect for Eid Al-Zuha prayers and celebrations. Long-lasting fragrance that embodies royalty.",
    tags: ["oud", "attar", "arabic", "luxury"]
  },
  {
    id: 2,
    name: "Musk Al Tahara Attar",
    category: "ittar",
    price: 249,
    originalPrice: 349,
    discount: 29,
    rating: 4.6,
    reviews: 98,
    stock: 45,
    badge: "Trending",
    isNew: true,
    isFeatured: false,
    image: "https://images.unsplash.com/photo-1594130758889-fdd0a0e04e0c?w=400&h=400&fit=crop",
    images: ["https://images.unsplash.com/photo-1594130758889-fdd0a0e04e0c?w=600&h=600&fit=crop"],
    description: "Pure musk attar known for its purity and long-lasting scent. A classic choice for Eid prayers. Alcohol-free and suitable for all occasions.",
    tags: ["musk", "attar", "pure", "prayer"]
  },
  {
    id: 3,
    name: "Rose & Sandal Attar",
    category: "ittar",
    price: 299,
    originalPrice: 399,
    discount: 25,
    rating: 4.7,
    reviews: 156,
    stock: 60,
    badge: "Eid Special",
    isNew: true,
    isFeatured: true,
    image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=400&fit=crop",
    images: ["https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&h=600&fit=crop"],
    description: "Delightful blend of rose and sandalwood attar. Refreshing, floral, and long-lasting – a favourite for Eid mornings.",
    tags: ["rose", "sandal", "attar", "floral"]
  },
  {
    id: 4,
    name: "Classic White Kurta",
    category: "kurtas",
    price: 799,
    originalPrice: 1199,
    discount: 33,
    rating: 4.9,
    reviews: 187,
    stock: 30,
    badge: "Eid Special",
    isNew: true,
    isFeatured: true,
    image: "https://images.unsplash.com/photo-1603006905003-be475563bc59?w=400&h=400&fit=crop",
    images: ["https://images.unsplash.com/photo-1603006905003-be475563bc59?w=600&h=600&fit=crop"],
    description: "Premium quality white cotton kurta with elegant subtle embroidery at the collar and cuffs. Perfect for Eid Al-Zuha prayers and celebrations.",
    tags: ["kurta", "white", "men", "eid"]
  },
  {
    id: 5,
    name: "Sky Blue Embroidered Kurta",
    category: "kurtas",
    price: 999,
    originalPrice: 1499,
    discount: 33,
    rating: 4.7,
    reviews: 143,
    stock: 25,
    badge: null,
    isNew: true,
    isFeatured: false,
    image: "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=400&h=400&fit=crop",
    images: ["https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=600&h=600&fit=crop"],
    description: "Elegant sky blue kurta with intricate floral embroidery. Made from premium cotton fabric for all-day comfort during Eid celebrations.",
    tags: ["kurta", "blue", "embroidery", "men"]
  },
  {
    id: 6,
    name: "Pathani Suit – Olive Green",
    category: "kurtas",
    price: 1299,
    originalPrice: 1799,
    discount: 28,
    rating: 4.8,
    reviews: 211,
    stock: 20,
    badge: "Popular",
    isNew: false,
    isFeatured: true,
    image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=400&fit=crop",
    images: ["https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&h=600&fit=crop"],
    description: "Traditional Pathani suit in rich olive green. Comes with matching salwar. Perfect for Eid prayers and family gatherings.",
    tags: ["pathani", "suit", "olive", "traditional"]
  },
  {
    id: 7,
    name: "Armani Exchange Men's Kurta",
    category: "armani kurta",
    price: 3999,
    originalPrice: 5499,
    discount: 27,
    rating: 4.9,
    reviews: 312,
    stock: 20,
    badge: "Premium",
    isNew: false,
    isFeatured: true,
    image: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=400&h=400&fit=crop",
    images: ["https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=600&h=600&fit=crop"],
    description: "Exclusive Armani Exchange designer kurta for men. Premium fabric with signature Armani stitching. A statement piece for Eid celebrations.",
    tags: ["armani", "designer", "kurta", "premium"]
  },
  {
    id: 8,
    name: "Armani Slim-Fit Kurta – Charcoal",
    category: "armani kurta",
    price: 4499,
    originalPrice: 6199,
    discount: 27,
    rating: 4.8,
    reviews: 198,
    stock: 15,
    badge: "Luxury",
    isNew: true,
    isFeatured: true,
    image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&h=400&fit=crop",
    images: ["https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=600&h=600&fit=crop"],
    description: "Sophisticated charcoal slim-fit Armani kurta. Crafted with high-grade fabric and minimal detailing for an elite, modern Eid look.",
    tags: ["armani", "slim-fit", "charcoal", "luxury"]
  },
  {
    id: 9,
    name: "Armani White Royal Kurta",
    category: "armani kurta",
    price: 4999,
    originalPrice: 6999,
    discount: 29,
    rating: 5.0,
    reviews: 421,
    stock: 10,
    badge: "Top Pick",
    isNew: false,
    isFeatured: true,
    image: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=400&h=400&fit=crop",
    images: ["https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=600&h=600&fit=crop"],
    description: "The pinnacle of Armani kurta collection. Pure white, silk-blend fabric with gold thread details. Ultimate Eid statement piece.",
    tags: ["armani", "white", "royal", "silk"]
  },
  {
    id: 10,
    name: "Linen Printed Kurta Set",
    category: "trending kurtas",
    price: 1199,
    originalPrice: 1699,
    discount: 29,
    rating: 4.7,
    reviews: 203,
    stock: 40,
    badge: "Trending",
    isNew: true,
    isFeatured: true,
    image: "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=400&h=400&fit=crop",
    images: ["https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=600&h=600&fit=crop"],
    description: "Stylish linen kurta set trending this Eid season. Breathable fabric perfect for hot weather. Includes matching pajama with modern cut.",
    tags: ["linen", "trending", "kurta", "set"]
  },
  {
    id: 11,
    name: "Bandhani Kurta – Maroon",
    category: "trending kurtas",
    price: 1499,
    originalPrice: 1999,
    discount: 25,
    rating: 4.6,
    reviews: 178,
    stock: 35,
    badge: "Trending",
    isNew: true,
    isFeatured: false,
    image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=400&h=400&fit=crop",
    images: ["https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600&h=600&fit=crop"],
    description: "Vibrant maroon bandhani kurta that's all the rage this Eid. Traditional tie-dye patterns meet modern silhouettes.",
    tags: ["bandhani", "maroon", "trending", "tie-dye"]
  },
  {
    id: 12,
    name: "Armani Code Perfume 100ml",
    category: "perfumes",
    price: 3999,
    originalPrice: 5499,
    discount: 27,
    rating: 4.8,
    reviews: 156,
    stock: 60,
    badge: "Luxury",
    isNew: false,
    isFeatured: true,
    image: "https://images.unsplash.com/photo-1549488344-1f9b8d2bd1f3?w=400&h=400&fit=crop",
    images: ["https://images.unsplash.com/photo-1549488344-1f9b8d2bd1f3?w=600&h=600&fit=crop"],
    description: "Giorgio Armani Code for Men – a timeless oriental woody fragrance. Features bergamot, olive blossom, and guaiac wood. The ultimate Eid gift.",
    tags: ["armani", "perfume", "luxury", "gift"]
  },
  {
    id: 13,
    name: "Arabian Oud Perfume Spray 75ml",
    category: "perfumes",
    price: 1799,
    originalPrice: 2499,
    discount: 28,
    rating: 4.6,
    reviews: 178,
    stock: 75,
    badge: null,
    isNew: true,
    isFeatured: false,
    image: "https://images.unsplash.com/photo-1587017539504-67cfbddac569?w=400&h=400&fit=crop",
    images: ["https://images.unsplash.com/photo-1587017539504-67cfbddac569?w=600&h=600&fit=crop"],
    description: "An intense Arabian oud perfume spray for men. Combines oud, sandalwood and amber for a bold, long-lasting fragrance perfect for Eid.",
    tags: ["oud", "spray", "arabian", "men"]
  },
  {
    id: 14,
    name: "Musk & Rose Eau de Parfum 50ml",
    category: "perfumes",
    price: 1299,
    originalPrice: 1799,
    discount: 28,
    rating: 4.5,
    reviews: 94,
    stock: 80,
    badge: "New Arrival",
    isNew: true,
    isFeatured: false,
    image: "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=400&h=400&fit=crop",
    images: ["https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=600&h=600&fit=crop"],
    description: "Soft, floral Musk and Rose EDP. Versatile enough for day or night Eid celebrations. Fresh, romantic, long-lasting.",
    tags: ["musk", "rose", "edp", "floral"]
  },
];

// ─── Products API ─────────────────────────────────────────────────────────────

function initProducts() {
  const stored = localStorage.getItem(PRODUCTS_KEY);
  if (!stored) {
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(DEFAULT_PRODUCTS));
  }
}

export const productsAPI = {
  getAll: () => {
    initProducts();
    return JSON.parse(localStorage.getItem(PRODUCTS_KEY) || '[]');
  },

  getById: (id) => {
    const products = productsAPI.getAll();
    return products.find(p => p.id === Number(id)) || null;
  },

  create: (product) => {
    const products = productsAPI.getAll();
    const newProduct = {
      ...product,
      id: Date.now(),
      rating: product.rating || 4.5,
      reviews: product.reviews || 0,
      isNew: product.isNew ?? true,
      isFeatured: product.isFeatured ?? false,
    };
    products.push(newProduct);
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
    return { success: true, product: newProduct };
  },

  update: (id, data) => {
    const products = productsAPI.getAll();
    const idx = products.findIndex(p => p.id === Number(id));
    if (idx === -1) return { success: false, error: 'Product not found' };
    products[idx] = { ...products[idx], ...data };
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
    return { success: true, product: products[idx] };
  },

  delete: (id) => {
    const products = productsAPI.getAll();
    const filtered = products.filter(p => p.id !== Number(id));
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(filtered));
    return { success: true };
  },

  filter: ({ category, search, minPrice, maxPrice, minRating, isNew, isDeals, sort, page = 1, perPage = 12 }) => {
    let products = productsAPI.getAll();

    if (category && category !== 'all') products = products.filter(p => p.category === category);
    if (search) products = products.filter(p =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      (p.tags || []).some(t => t.includes(search.toLowerCase()))
    );
    if (minPrice !== undefined) products = products.filter(p => p.price >= minPrice);
    if (maxPrice !== undefined) products = products.filter(p => p.price <= maxPrice);
    if (minRating) products = products.filter(p => p.rating >= minRating);
    if (isNew) products = products.filter(p => p.isNew);
    if (isDeals) products = products.filter(p => p.discount >= 20);

    if (sort === 'low') products.sort((a, b) => a.price - b.price);
    else if (sort === 'high') products.sort((a, b) => b.price - a.price);
    else if (sort === 'rating') products.sort((a, b) => b.rating - a.rating);
    else if (sort === 'discount') products.sort((a, b) => b.discount - a.discount);
    else products.sort((a, b) => b.reviews - a.reviews);

    const total = products.length;
    const paginated = products.slice(0, page * perPage);
    return { products: paginated, total, hasMore: paginated.length < total };
  },

  getFeatured: () => productsAPI.getAll().filter(p => p.isFeatured).slice(0, 8),
  getNew: () => productsAPI.getAll().filter(p => p.isNew).slice(0, 4),
  getFlashSale: () => productsAPI.getAll().filter(p => p.discount >= 25).slice(0, 4),

  reset: () => {
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(DEFAULT_PRODUCTS));
    return { success: true };
  }
};

// ─── Orders API ───────────────────────────────────────────────────────────────
export const ordersAPI = {
  create: (order) => {
    const orders = JSON.parse(localStorage.getItem(ORDERS_KEY) || '[]');
    const newOrder = { ...order, id: `EID${Date.now()}`, createdAt: new Date().toISOString(), status: 'confirmed' };
    orders.push(newOrder);
    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
    return { success: true, order: newOrder };
  },

  getByUser: (userId) => {
    const orders = JSON.parse(localStorage.getItem(ORDERS_KEY) || '[]');
    return orders.filter(o => o.userId === userId);
  },

  getAll: () => JSON.parse(localStorage.getItem(ORDERS_KEY) || '[]'),
};

// ─── Stats API (admin) ────────────────────────────────────────────────────────
export const statsAPI = {
  get: () => {
    const products = productsAPI.getAll();
    const orders = ordersAPI.getAll();
    const users = JSON.parse(localStorage.getItem('eid_users') || '[]');
    const revenue = orders.reduce((sum, o) => sum + (o.total || 0), 0);
    return { totalProducts: products.length, totalOrders: orders.length, totalUsers: users.length, revenue };
  }
};
