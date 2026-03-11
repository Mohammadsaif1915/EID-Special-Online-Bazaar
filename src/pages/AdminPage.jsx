import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { productsAPI, ordersAPI, statsAPI } from '../api/store';
import {
  FiPackage, FiPlus, FiEdit2, FiTrash2, FiSearch,
  FiLogOut, FiX, FiCheck, FiStar, FiTag, FiImage,
  FiShoppingBag, FiUsers, FiDollarSign, FiRefreshCw, FiSave, FiAlertTriangle,
  FiMapPin, FiPhone, FiMail, FiEye, FiCreditCard, FiChevronRight
} from 'react-icons/fi';

const CATEGORIES = ['kurtas', 'armani kurta', 'trending kurtas', 'ittar', 'perfumes'];

const EMPTY_FORM = {
  name: '', category: 'kurtas', price: '', originalPrice: '',
  discount: '', stock: '', badge: '', description: '',
  image: '', isNew: false, isFeatured: false, tags: '',
  rating: '4.5', reviews: '0',
};

export default function AdminPage() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [stats, setStats] = useState({ totalProducts: 0, totalOrders: 0, totalUsers: 0, revenue: 0 });
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null); // null | 'add' | 'edit' | 'delete'
  const [form, setForm] = useState(EMPTY_FORM);
  const [editId, setEditId] = useState(null);
  const [saved, setSaved] = useState(false);
  const [activeTab, setActiveTab] = useState('products');
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);

  useEffect(() => {
    if (!isAdmin) { navigate('/'); return; }
    loadData();
  }, [isAdmin]);

  const loadData = () => {
    setProducts(productsAPI.getAll());
    setStats(statsAPI.get());
    setOrders(ordersAPI.getAll());
    setUsers(JSON.parse(localStorage.getItem('eid_users') || '[]'));
  };

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.category.toLowerCase().includes(search.toLowerCase())
  );

  const openAdd = () => { setForm(EMPTY_FORM); setEditId(null); setModal('add'); setSaved(false); };
  const openEdit = (p) => {
    setForm({
      ...EMPTY_FORM, ...p,
      price: String(p.price), originalPrice: String(p.originalPrice || ''),
      discount: String(p.discount || ''), stock: String(p.stock || ''),
      rating: String(p.rating || '4.5'), reviews: String(p.reviews || '0'),
      tags: (p.tags || []).join(', '),
    });
    setEditId(p.id);
    setModal('edit');
    setSaved(false);
  };
  const openDelete = (p) => { setEditId(p.id); setModal('delete'); };

  const calcDiscount = (price, original) => {
    if (!price || !original || Number(original) <= Number(price)) return 0;
    return Math.round((1 - Number(price) / Number(original)) * 100);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const discount = form.discount || calcDiscount(form.price, form.originalPrice);
    const data = {
      ...form,
      price: Number(form.price),
      originalPrice: Number(form.originalPrice) || Number(form.price),
      discount: Number(discount),
      stock: Number(form.stock) || 0,
      rating: Number(form.rating) || 4.5,
      reviews: Number(form.reviews) || 0,
      tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
      images: form.image ? [form.image] : [],
    };
    if (editId) {
      productsAPI.update(editId, data);
    } else {
      productsAPI.create(data);
    }
    setSaved(true);
    setTimeout(() => { setModal(null); setSaved(false); loadData(); }, 900);
  };

  const handleDelete = () => {
    productsAPI.delete(editId);
    setModal(null);
    loadData();
  };

  const handleReset = () => {
    if (window.confirm('Reset all products to defaults? This cannot be undone.')) {
      productsAPI.reset();
      loadData();
    }
  };

  const f = (field, val) => setForm(prev => ({ ...prev, [field]: val }));

  if (!isAdmin) return null;

  return (
    <div className="pt-16 min-h-screen bg-gray-50">
      {/* Admin Header */}
      <div className="bg-gradient-to-r from-gray-900 to-emerald-900 text-white py-8 px-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="font-display text-3xl font-bold">Admin Panel</h1>
            <p className="text-gray-300 text-sm mt-1">EidBazaar Store Management</p>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={handleReset}
              className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-xl text-sm font-semibold transition-colors">
              <FiRefreshCw size={14} /> Reset Products
            </button>
            <button onClick={() => { logout(); navigate('/'); }}
              className="flex items-center gap-2 px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-300 rounded-xl text-sm font-semibold transition-colors">
              <FiLogOut size={14} /> Logout
            </button>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { icon: FiPackage, label: 'Products', value: stats.totalProducts, color: 'bg-emerald-500', bg: 'bg-emerald-50' },
            { icon: FiShoppingBag, label: 'Orders', value: stats.totalOrders, color: 'bg-blue-500', bg: 'bg-blue-50' },
            { icon: FiUsers, label: 'Users', value: stats.totalUsers, color: 'bg-amber-500', bg: 'bg-amber-50' },
            { icon: FiDollarSign, label: 'Revenue', value: `₹${stats.revenue.toLocaleString('en-IN')}`, color: 'bg-rose-500', bg: 'bg-rose-50' },
          ].map(({ icon: Icon, label, value, color, bg }) => (
            <div key={label} className={`${bg} rounded-2xl p-5 flex items-center gap-4`}>
              <div className={`${color} w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0`}>
                <Icon size={22} className="text-white" />
              </div>
              <div>
                <p className="text-xs text-gray-500 font-semibold">{label}</p>
                <p className="text-2xl font-bold text-gray-900">{value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-gray-200">
          {[['products', '📦 Products'], ['orders', '🛒 Orders'], ['users', '👥 Users']].map(([tab, label]) => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`px-5 py-3 font-semibold text-sm transition-all border-b-2 -mb-px ${
                activeTab === tab ? 'border-emerald-500 text-emerald-700' : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}>
              {label}
            </button>
          ))}
        </div>

        {/* Products Tab */}
        {activeTab === 'products' && (
          <>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-5">
              <div className="relative flex-1 max-w-sm">
                <FiSearch className="absolute left-3.5 top-3.5 text-gray-400" size={15} />
                <input value={search} onChange={e => setSearch(e.target.value)}
                  placeholder="Search products..."
                  className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-emerald-400 focus:outline-none text-sm" />
              </div>
              <button onClick={openAdd}
                className="flex items-center gap-2 px-5 py-3 bg-emerald-600 text-white rounded-xl font-bold text-sm hover:bg-emerald-700 transition-colors shadow-md">
                <FiPlus size={16} /> Add New Product
              </button>
            </div>

            <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-100 bg-gray-50">
                      {['Product', 'Category', 'Price', 'Stock', 'Rating', 'Status', 'Actions'].map(h => (
                        <th key={h} className="text-left px-4 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map(p => (
                      <tr key={p.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3">
                            <img src={p.image} alt={p.name} className="w-12 h-12 rounded-xl object-cover flex-shrink-0" onError={e => { e.target.src = 'https://via.placeholder.com/48'; }} />
                            <div>
                              <p className="font-semibold text-gray-800 text-sm line-clamp-1 max-w-[160px]">{p.name}</p>
                              {p.badge && <span className="text-xs px-2 py-0.5 bg-amber-100 text-amber-700 rounded-full font-semibold">{p.badge}</span>}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4"><span className="capitalize text-sm text-gray-600 bg-gray-100 px-2 py-1 rounded-lg">{p.category}</span></td>
                        <td className="px-4 py-4">
                          <div>
                            <p className="font-bold text-emerald-700 text-sm">₹{p.price.toLocaleString('en-IN')}</p>
                            {p.discount > 0 && <p className="text-xs text-rose-500 font-semibold">-{p.discount}%</p>}
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <span className={`text-sm font-semibold ${p.stock < 10 ? 'text-rose-500' : 'text-gray-700'}`}>{p.stock}</span>
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-1">
                            <FiStar size={12} className="text-amber-400 fill-amber-400" />
                            <span className="text-sm font-semibold text-gray-700">{p.rating}</span>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex flex-col gap-1">
                            {p.isFeatured && <span className="text-xs px-2 py-0.5 bg-emerald-100 text-emerald-700 rounded-full font-semibold w-fit">Featured</span>}
                            {p.isNew && <span className="text-xs px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full font-semibold w-fit">New</span>}
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-2">
                            <button onClick={() => openEdit(p)}
                              className="p-2 rounded-lg text-blue-600 hover:bg-blue-50 transition-colors"><FiEdit2 size={15} /></button>
                            <button onClick={() => openDelete(p)}
                              className="p-2 rounded-lg text-red-500 hover:bg-red-50 transition-colors"><FiTrash2 size={15} /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {filtered.length === 0 && (
                  <div className="text-center py-16 text-gray-400">
                    <FiPackage size={40} className="mx-auto mb-3 opacity-40" />
                    <p className="font-semibold">No products found</p>
                  </div>
                )}
              </div>
            </div>
          </>
        )}

        {/* Orders Tab */}
        {activeTab === 'orders' && (
          <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
            {orders.length === 0 ? (
              <div className="text-center py-20 text-gray-400">
                <FiShoppingBag size={40} className="mx-auto mb-3 opacity-40" />
                <p className="font-semibold">No orders yet</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-100 bg-gray-50">
                      {['Order ID', 'Customer', 'Total', 'Date', 'Status', ''].map(h => (
                        <th key={h} className="text-left px-4 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map(o => (
                      <tr key={o.id} className="border-b border-gray-50 hover:bg-emerald-50 cursor-pointer transition-colors" onClick={() => setSelectedOrder(o)}>
                        <td className="px-4 py-4 font-mono text-xs text-gray-600">{o.id}</td>
                        <td className="px-4 py-4"><p className="font-semibold text-sm text-gray-800">{o.userName || '—'}</p><p className="text-xs text-gray-400">{o.userEmail || '—'}</p></td>
                        <td className="px-4 py-4 font-bold text-emerald-700">₹{(o.total || 0).toLocaleString('en-IN')}</td>
                        <td className="px-4 py-4 text-sm text-gray-500">{new Date(o.createdAt).toLocaleDateString('en-IN')}</td>
                        <td className="px-4 py-4"><span className="px-2 py-1 bg-emerald-100 text-emerald-700 text-xs font-bold rounded-full capitalize">{o.status}</span></td>
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-1 text-emerald-600 font-semibold text-xs">
                            <FiEye size={14} /> View <FiChevronRight size={13} />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Order Detail Modal */}
        <AnimatePresence>
          {selectedOrder && (
            <motion.div className="fixed inset-0 bg-black/60 z-50 flex items-start justify-center p-4 overflow-y-auto"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={(e) => { if (e.target === e.currentTarget) setSelectedOrder(null); }}>
              <motion.div className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl my-8"
                initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}>

                {/* Modal Header */}
                <div className="flex items-center justify-between p-6 border-b border-gray-100">
                  <div>
                    <h2 className="font-display text-xl font-bold text-gray-900">Order Details</h2>
                    <p className="text-xs font-mono text-gray-400 mt-0.5">{selectedOrder.id}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="px-3 py-1 bg-emerald-100 text-emerald-700 text-sm font-bold rounded-full capitalize">{selectedOrder.status}</span>
                    <button onClick={() => setSelectedOrder(null)} className="p-2 rounded-lg hover:bg-gray-100"><FiX size={20} /></button>
                  </div>
                </div>

                <div className="p-6 space-y-6">
                  {/* Customer & Delivery Address */}
                  <div className="bg-blue-50 border border-blue-100 rounded-2xl p-5">
                    <h3 className="font-bold text-gray-800 text-sm mb-4 flex items-center gap-2">
                      <FiMapPin className="text-blue-500" size={15} /> Delivery Address
                    </h3>
                    <div className="grid sm:grid-cols-2 gap-3">
                      <div className="flex items-center gap-2 text-sm text-gray-700">
                        <span className="font-semibold w-16 text-gray-500 text-xs">Name</span>
                        <span className="font-bold">{selectedOrder.address?.name || selectedOrder.userName || '—'}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-700">
                        <FiPhone size={13} className="text-gray-400 flex-shrink-0" />
                        <span>{selectedOrder.address?.phone || '—'}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-700">
                        <FiMail size={13} className="text-gray-400 flex-shrink-0" />
                        <span className="truncate">{selectedOrder.userEmail || '—'}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-700">
                        <span className="font-semibold w-16 text-gray-500 text-xs">City</span>
                        <span>{selectedOrder.address?.city || '—'}</span>
                      </div>
                      <div className="sm:col-span-2 flex items-start gap-2 text-sm text-gray-700">
                        <FiMapPin size={13} className="text-gray-400 flex-shrink-0 mt-0.5" />
                        <span>
                          {[selectedOrder.address?.address, selectedOrder.address?.city, selectedOrder.address?.zip]
                            .filter(Boolean).join(', ') || '—'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Ordered Products */}
                  <div>
                    <h3 className="font-bold text-gray-800 text-sm mb-4 flex items-center gap-2">
                      <FiShoppingBag className="text-emerald-500" size={15} /> Ordered Items ({(selectedOrder.items || []).length})
                    </h3>
                    <div className="space-y-3">
                      {(selectedOrder.items || []).length === 0 ? (
                        <p className="text-gray-400 text-sm">No item details available</p>
                      ) : (
                        (selectedOrder.items || []).map((item, i) => (
                          <div key={i} className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl">
                            <img src={item.image} alt={item.name}
                              className="w-14 h-14 rounded-xl object-cover flex-shrink-0"
                              onError={e => { e.target.src = 'https://via.placeholder.com/56/ecfdf5/059669?text=EID'; }} />
                            <div className="flex-1 min-w-0">
                              <p className="font-bold text-gray-800 text-sm line-clamp-1">{item.name}</p>
                              <p className="text-xs text-emerald-600 font-semibold capitalize mt-0.5">{item.category}</p>
                              <p className="text-xs text-gray-400 mt-0.5">Qty: {item.qty} × ₹{item.price?.toLocaleString('en-IN')}</p>
                            </div>
                            <p className="font-bold text-gray-800 text-sm flex-shrink-0">
                              ₹{((item.price || 0) * (item.qty || 1)).toLocaleString('en-IN')}
                            </p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Payment & Total */}
                  <div className="bg-gray-50 rounded-2xl p-5">
                    <h3 className="font-bold text-gray-800 text-sm mb-4 flex items-center gap-2">
                      <FiCreditCard className="text-gray-500" size={15} /> Payment Summary
                    </h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between text-gray-600">
                        <span>Subtotal</span>
                        <span>₹{(selectedOrder.subtotal || 0).toLocaleString('en-IN')}</span>
                      </div>
                      <div className="flex justify-between text-gray-600">
                        <span>Shipping</span>
                        <span>{selectedOrder.shipping === 0 ? 'Free' : `₹${selectedOrder.shipping}`}</span>
                      </div>
                      <div className="flex justify-between font-bold text-gray-900 text-base border-t border-gray-200 pt-2 mt-2">
                        <span>Total</span>
                        <span className="text-emerald-700">₹{(selectedOrder.total || 0).toLocaleString('en-IN')}</span>
                      </div>
                      <div className="flex justify-between text-gray-500 text-xs pt-1">
                        <span>Payment Method</span>
                        <span className="capitalize font-semibold">{selectedOrder.payment === 'cod' ? '💵 Cash on Delivery' : selectedOrder.payment === 'upi' ? '📱 UPI' : '💳 Card'}</span>
                      </div>
                      <div className="flex justify-between text-gray-500 text-xs">
                        <span>Order Date</span>
                        <span>{new Date(selectedOrder.createdAt).toLocaleString('en-IN')}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="px-6 pb-6">
                  <button onClick={() => setSelectedOrder(null)}
                    className="w-full py-3 bg-emerald-600 text-white rounded-2xl font-bold hover:bg-emerald-700 transition-colors">
                    Close
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
            {users.length === 0 ? (
              <div className="text-center py-20 text-gray-400">
                <FiUsers size={40} className="mx-auto mb-3 opacity-40" />
                <p className="font-semibold">No registered users yet</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-100 bg-gray-50">
                      {['User', 'Email', 'Phone', 'City', 'Joined'].map(h => (
                        <th key={h} className="text-left px-4 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {users.map(u => (
                      <tr key={u.id} className="border-b border-gray-50 hover:bg-gray-50">
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 bg-amber-400 rounded-full flex items-center justify-center font-bold text-emerald-900 text-sm flex-shrink-0">
                              {u.name?.charAt(0)?.toUpperCase()}
                            </div>
                            <span className="font-semibold text-sm text-gray-800">{u.name}</span>
                          </div>
                        </td>
                        <td className="px-4 py-4 text-sm text-gray-600">{u.email}</td>
                        <td className="px-4 py-4 text-sm text-gray-600">{u.phone || '—'}</td>
                        <td className="px-4 py-4 text-sm text-gray-600">{u.city || '—'}</td>
                        <td className="px-4 py-4 text-sm text-gray-500">{u.joinedAt ? new Date(u.joinedAt).toLocaleDateString('en-IN') : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      <AnimatePresence>
        {(modal === 'add' || modal === 'edit') && (
          <motion.div className="fixed inset-0 bg-black/60 z-50 flex items-start justify-center p-4 overflow-y-auto"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={(e) => { if (e.target === e.currentTarget) setModal(null); }}>
            <motion.div className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl my-8"
              initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}>
              <div className="flex items-center justify-between p-6 border-b border-gray-100">
                <h2 className="font-display text-xl font-bold text-gray-900">
                  {modal === 'add' ? '➕ Add New Product' : '✏️ Edit Product'}
                </h2>
                <button onClick={() => setModal(null)} className="p-2 rounded-lg hover:bg-gray-100"><FiX size={20} /></button>
              </div>

              <form onSubmit={handleSave} className="p-6 space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="text-sm font-bold text-gray-700 mb-1 block">Product Name *</label>
                    <input required value={form.name} onChange={e => f('name', e.target.value)}
                      placeholder="e.g. Royal Oud Attar" className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-emerald-400 focus:outline-none text-sm" />
                  </div>

                  <div>
                    <label className="text-sm font-bold text-gray-700 mb-1 block">Category *</label>
                    <select required value={form.category} onChange={e => f('category', e.target.value)}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-emerald-400 focus:outline-none text-sm">
                      {CATEGORIES.map(c => <option key={c} value={c} className="capitalize">{c}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className="text-sm font-bold text-gray-700 mb-1 block">Badge (optional)</label>
                    <input value={form.badge} onChange={e => f('badge', e.target.value)}
                      placeholder="e.g. Best Seller, New, Trending"
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-emerald-400 focus:outline-none text-sm" />
                  </div>

                  <div>
                    <label className="text-sm font-bold text-gray-700 mb-1 block">Price (₹) *</label>
                    <input required type="number" min="1" value={form.price} onChange={e => { f('price', e.target.value); if (form.originalPrice) f('discount', calcDiscount(e.target.value, form.originalPrice)); }}
                      placeholder="e.g. 349"
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-emerald-400 focus:outline-none text-sm" />
                  </div>

                  <div>
                    <label className="text-sm font-bold text-gray-700 mb-1 block">Original Price (₹)</label>
                    <input type="number" value={form.originalPrice} onChange={e => { f('originalPrice', e.target.value); f('discount', calcDiscount(form.price, e.target.value)); }}
                      placeholder="e.g. 499"
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-emerald-400 focus:outline-none text-sm" />
                  </div>

                  <div>
                    <label className="text-sm font-bold text-gray-700 mb-1 block">Discount % (auto-calc)</label>
                    <input type="number" min="0" max="100" value={form.discount} onChange={e => f('discount', e.target.value)}
                      placeholder="Auto-calculated"
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-emerald-400 focus:outline-none text-sm" />
                  </div>

                  <div>
                    <label className="text-sm font-bold text-gray-700 mb-1 block">Stock Quantity *</label>
                    <input required type="number" min="0" value={form.stock} onChange={e => f('stock', e.target.value)}
                      placeholder="e.g. 50"
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-emerald-400 focus:outline-none text-sm" />
                  </div>

                  <div>
                    <label className="text-sm font-bold text-gray-700 mb-1 block">Rating (1–5)</label>
                    <input type="number" min="1" max="5" step="0.1" value={form.rating} onChange={e => f('rating', e.target.value)}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-emerald-400 focus:outline-none text-sm" />
                  </div>

                  <div>
                    <label className="text-sm font-bold text-gray-700 mb-1 block">Review Count</label>
                    <input type="number" min="0" value={form.reviews} onChange={e => f('reviews', e.target.value)}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-emerald-400 focus:outline-none text-sm" />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="text-sm font-bold text-gray-700 mb-1 block flex items-center gap-1"><FiImage size={14} /> Image URL (Google/Unsplash) *</label>
                    <input required value={form.image} onChange={e => f('image', e.target.value)}
                      placeholder="https://..."
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-emerald-400 focus:outline-none text-sm" />
                    {form.image && (
                      <div className="mt-2 w-20 h-20 rounded-xl overflow-hidden border-2 border-gray-200">
                        <img src={form.image} alt="preview" className="w-full h-full object-cover" onError={e => { e.target.style.display='none'; }} />
                      </div>
                    )}
                  </div>

                  <div className="sm:col-span-2">
                    <label className="text-sm font-bold text-gray-700 mb-1 block">Description *</label>
                    <textarea required rows={3} value={form.description} onChange={e => f('description', e.target.value)}
                      placeholder="Describe the product..."
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-emerald-400 focus:outline-none text-sm resize-none" />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="text-sm font-bold text-gray-700 mb-1 block flex items-center gap-1"><FiTag size={14} /> Tags (comma-separated)</label>
                    <input value={form.tags} onChange={e => f('tags', e.target.value)}
                      placeholder="e.g. oud, attar, arabic, luxury"
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-emerald-400 focus:outline-none text-sm" />
                  </div>

                  <div className="flex items-center gap-6">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={form.isFeatured} onChange={e => f('isFeatured', e.target.checked)}
                        className="w-4 h-4 accent-emerald-600" />
                      <span className="text-sm font-semibold text-gray-700">Featured Product</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={form.isNew} onChange={e => f('isNew', e.target.checked)}
                        className="w-4 h-4 accent-emerald-600" />
                      <span className="text-sm font-semibold text-gray-700">Mark as New</span>
                    </label>
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <button type="submit"
                    className={`flex-1 flex items-center justify-center gap-2 py-3.5 rounded-2xl font-bold transition-all ${
                      saved ? 'bg-emerald-100 text-emerald-700' : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-md'
                    }`}>
                    {saved ? <><FiCheck size={16} /> Saved!</> : <><FiSave size={16} /> {modal === 'add' ? 'Add Product' : 'Save Changes'}</>}
                  </button>
                  <button type="button" onClick={() => setModal(null)}
                    className="px-6 py-3.5 border-2 border-gray-200 text-gray-600 rounded-2xl font-semibold hover:bg-gray-50">
                    Cancel
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Confirm */}
      <AnimatePresence>
        {modal === 'delete' && (
          <motion.div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div className="bg-white rounded-3xl w-full max-w-sm p-8 text-center shadow-2xl"
              initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}>
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <FiAlertTriangle size={28} className="text-red-500" />
              </div>
              <h2 className="font-display text-xl font-bold text-gray-900 mb-2">Delete Product?</h2>
              <p className="text-gray-500 text-sm mb-6">This action cannot be undone. The product will be permanently removed.</p>
              <div className="flex gap-3">
                <button onClick={handleDelete}
                  className="flex-1 py-3 bg-red-500 text-white rounded-2xl font-bold hover:bg-red-600">Delete</button>
                <button onClick={() => setModal(null)}
                  className="flex-1 py-3 border-2 border-gray-200 text-gray-600 rounded-2xl font-semibold hover:bg-gray-50">Cancel</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}