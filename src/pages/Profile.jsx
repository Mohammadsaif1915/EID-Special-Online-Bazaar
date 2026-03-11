import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiUser, FiMapPin, FiPhone, FiSave, FiLogOut, FiShoppingBag, FiMail, FiCalendar, FiEdit2, FiCheck } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { ordersAPI } from '../api/store';

export default function Profile() {
  const { user, updateProfile, logout } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    address: user?.address || '',
    city: user?.city || '',
    zip: user?.zip || '',
  });
  const [saved, setSaved] = useState(false);
  const [editing, setEditing] = useState(false);

  if (!user) {
    return (
      <div className="pt-16 min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="text-6xl mb-4">👤</div>
          <h2 className="font-display text-2xl font-bold text-gray-800 mb-3">Please Login First</h2>
          <Link to="/login" className="px-6 py-3 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700">
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  const orders = ordersAPI.getByUser(user.id);

  const handleSave = (e) => {
    e.preventDefault();
    updateProfile(form);
    setSaved(true);
    setEditing(false);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const joinDate = user.joinedAt ? new Date(user.joinedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' }) : 'N/A';

  return (
    <div className="pt-16 min-h-screen bg-gray-50">
      <div className="max-w-3xl mx-auto px-4 py-10">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>

          {/* Profile Header Card */}
          <div className="bg-gradient-to-r from-emerald-700 to-emerald-800 rounded-3xl p-8 text-white mb-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/4" />
            <div className="absolute bottom-0 left-20 w-24 h-24 bg-amber-400/10 rounded-full translate-y-1/2" />
            <div className="flex items-center gap-6 relative">
              <div className="w-20 h-20 bg-amber-400 rounded-2xl flex items-center justify-center text-3xl font-bold text-emerald-900 shadow-lg flex-shrink-0">
                {user.name?.charAt(0)?.toUpperCase()}
              </div>
              <div className="flex-1">
                <h1 className="font-display text-2xl font-bold">{user.name}</h1>
                <div className="flex items-center gap-2 text-emerald-300 text-sm mt-1">
                  <FiMail size={13} /> {user.email}
                </div>
                {user.phone && (
                  <div className="flex items-center gap-2 text-emerald-300 text-sm mt-0.5">
                    <FiPhone size={13} /> {user.phone}
                  </div>
                )}
                <div className="flex items-center gap-2 text-amber-300 text-xs mt-2">
                  <FiCalendar size={12} /> Member since {joinDate}
                </div>
              </div>
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-3 gap-4 mt-7 pt-6 border-t border-white/20">
              {[
                ['🛒', orders.length, 'Total Orders'],
                ['💰', `₹${orders.reduce((s, o) => s + (o.total || 0), 0).toLocaleString('en-IN')}`, 'Total Spent'],
                ['🎁', user.city || '—', 'City'],
              ].map(([icon, value, label]) => (
                <div key={label} className="text-center">
                  <div className="text-xl mb-1">{icon}</div>
                  <div className="font-bold text-lg">{value}</div>
                  <div className="text-emerald-300 text-xs">{label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Personal Details */}
          <div className="bg-white rounded-3xl shadow-sm p-8 mb-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-display text-xl font-bold text-gray-900 flex items-center gap-2">
                <FiUser className="text-emerald-600" /> Personal Details
              </h2>
              <button onClick={() => setEditing(!editing)}
                className="flex items-center gap-2 px-4 py-2 text-emerald-600 border-2 border-emerald-200 rounded-xl font-semibold text-sm hover:bg-emerald-50 transition-colors">
                <FiEdit2 size={14} /> {editing ? 'Cancel' : 'Edit Profile'}
              </button>
            </div>

            {!editing ? (
              <div className="grid sm:grid-cols-2 gap-5">
                {[
                  ['Full Name', form.name || user.name, FiUser],
                  ['Email', user.email, FiMail],
                  ['Phone', form.phone || user.phone || 'Not set', FiPhone],
                  ['City', form.city || 'Not set', FiMapPin],
                  ['Address', form.address || 'Not set', FiMapPin],
                  ['PIN Code', form.zip || 'Not set', FiMapPin],
                ].map(([label, value, Icon]) => (
                  <div key={label} className="flex items-start gap-3 p-4 bg-gray-50 rounded-2xl">
                    <div className="w-9 h-9 bg-emerald-100 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Icon size={14} className="text-emerald-600" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 font-semibold mb-0.5">{label}</p>
                      <p className="text-sm font-semibold text-gray-800">{value}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <form onSubmit={handleSave} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  {[
                    ['Full Name', 'name', 'text', 'Your full name'],
                    ['Phone', 'phone', 'tel', '10-digit mobile number'],
                    ['City', 'city', 'text', 'Your city'],
                    ['PIN Code', 'zip', 'text', '6-digit PIN'],
                  ].map(([label, field, type, placeholder]) => (
                    <div key={field}>
                      <label className="text-sm font-semibold text-gray-700 mb-1.5 block">{label}</label>
                      <input type={type} placeholder={placeholder}
                        value={form[field]} onChange={e => setForm(f => ({ ...f, [field]: e.target.value }))}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-emerald-400 focus:outline-none text-sm" />
                    </div>
                  ))}
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-1.5 block">Full Address</label>
                  <textarea rows={3} placeholder="House no, Street, Area"
                    value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-emerald-400 focus:outline-none text-sm resize-none" />
                </div>
                <button type="submit"
                  className="flex items-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition-colors shadow-md">
                  {saved ? <><FiCheck size={16} /> Saved!</> : <><FiSave size={16} /> Save Changes</>}
                </button>
              </form>
            )}
          </div>

          {/* Orders */}
          <div className="bg-white rounded-3xl shadow-sm p-8 mb-6">
            <h2 className="font-display text-xl font-bold text-gray-900 flex items-center gap-2 mb-6">
              <FiShoppingBag className="text-emerald-600" /> My Orders
            </h2>
            {orders.length === 0 ? (
              <div className="text-center py-8">
                <div className="text-5xl mb-3">🛒</div>
                <p className="text-gray-500 text-sm">No orders yet. Start shopping!</p>
                <Link to="/products" className="inline-block mt-4 px-6 py-2.5 bg-emerald-600 text-white rounded-xl font-bold text-sm hover:bg-emerald-700">
                  Browse Products
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {orders.map(order => (
                  <div key={order.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl">
                    <div>
                      <p className="font-bold text-gray-800 text-sm">#{order.id}</p>
                      <p className="text-gray-400 text-xs">{new Date(order.createdAt).toLocaleDateString('en-IN')}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-emerald-700">₹{order.total?.toLocaleString('en-IN')}</p>
                      <span className="text-xs px-2 py-0.5 bg-emerald-100 text-emerald-700 rounded-full font-semibold capitalize">{order.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Logout */}
          <button onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-4 border-2 border-red-200 text-red-500 rounded-2xl font-bold hover:bg-red-50 transition-colors">
            <FiLogOut size={18} /> Logout from EidBazaar
          </button>
        </motion.div>
      </div>
    </div>
  );
}
