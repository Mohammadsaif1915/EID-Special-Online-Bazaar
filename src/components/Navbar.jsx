import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiShoppingCart, FiHeart, FiSearch, FiMenu, FiX, FiGift, FiUser, FiLogOut, FiSettings } from 'react-icons/fi';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { cartCount, wishlist } = useCart();
  const { user, logout, isAdmin } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [profileOpen, setProfileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const navLinks = [
    { label: 'Home', path: '/' },
    ...(user && !isAdmin ? [
      { label: 'Products', path: '/products' },
      { label: 'Deals', path: '/products?filter=deals' },
      { label: '🎁 Gift Box', path: '/gift-builder' },
    ] : []),
    ...(isAdmin ? [{ label: '⚙️ Admin', path: '/admin' }] : []),
  ];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setMobileOpen(false); setProfileOpen(false); }, [location]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) { navigate(`/products?search=${query}`); setSearchOpen(false); setQuery(''); }
  };

  return (
    <motion.nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? 'bg-white/95 backdrop-blur-md shadow-lg' : 'bg-white/80 backdrop-blur-sm'
      }`}
      initial={{ y: -80 }} animate={{ y: 0 }} transition={{ duration: 0.5 }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-9 h-9 bg-emerald-600 rounded-full flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
              <span className="text-white text-lg">☽</span>
            </div>
            <div>
              <span className="font-display font-bold text-emerald-800 text-xl leading-none">EidBazaar</span>
              <div className="text-xs text-amber-500 font-semibold tracking-wider">عيد مبارك</div>
            </div>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map(({ label, path }) => (
              <Link key={path} to={path}
                className={`px-4 py-2 rounded-lg font-semibold text-sm transition-all ${
                  location.pathname === path
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'text-gray-600 hover:text-emerald-700 hover:bg-emerald-50'
                }`}
              >{label}</Link>
            ))}
          </div>

          {/* Right icons */}
          <div className="flex items-center gap-1">
            {user && !isAdmin && (
              <>
                <button onClick={() => setSearchOpen(!searchOpen)}
                  className="p-2.5 rounded-lg text-gray-600 hover:text-emerald-700 hover:bg-emerald-50 transition-all">
                  <FiSearch size={20} />
                </button>
                <Link to="/wishlist" className="p-2.5 rounded-lg text-gray-600 hover:text-rose-500 hover:bg-rose-50 transition-all relative">
                  <FiHeart size={20} />
                  {wishlist.length > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-rose-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                      {wishlist.length}
                    </span>
                  )}
                </Link>
                <Link to="/cart" className="p-2.5 rounded-lg text-gray-600 hover:text-emerald-700 hover:bg-emerald-50 transition-all relative">
                  <FiShoppingCart size={20} />
                  {cartCount > 0 && (
                    <motion.span key={cartCount}
                      initial={{ scale: 0.5 }} animate={{ scale: 1 }}
                      className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-emerald-600 text-white text-xs rounded-full flex items-center justify-center font-bold badge-pulse">
                      {cartCount}
                    </motion.span>
                  )}
                </Link>
              </>
            )}

            {/* User/Profile */}
            <div className="relative">
              {user ? (
                <>
                  <button onClick={() => setProfileOpen(!profileOpen)}
                    className="p-2 rounded-lg hover:bg-emerald-50 transition-all flex items-center gap-1">
                    <div className={`w-8 h-8 ${isAdmin ? 'bg-rose-500' : 'bg-amber-400'} rounded-full flex items-center justify-center text-white font-bold text-sm`}>
                      {isAdmin ? '⚙' : user.name?.charAt(0)?.toUpperCase()}
                    </div>
                  </button>
                  <AnimatePresence>
                    {profileOpen && (
                      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 8 }}
                        className="absolute right-0 top-12 bg-white rounded-2xl shadow-xl border border-gray-100 w-52 overflow-hidden z-50">
                        <div className="px-4 py-3 border-b border-gray-100">
                          <p className="font-bold text-gray-800 text-sm">{user.name}</p>
                          <p className="text-gray-400 text-xs truncate">{user.email}</p>
                          {isAdmin && <span className="text-xs text-rose-500 font-bold">Administrator</span>}
                        </div>
                        {!isAdmin && (
                          <Link to="/profile" className="flex items-center gap-2 px-4 py-3 text-gray-700 hover:bg-emerald-50 text-sm font-semibold">
                            <FiUser size={15} /> My Profile
                          </Link>
                        )}
                        {isAdmin && (
                          <Link to="/admin" className="flex items-center gap-2 px-4 py-3 text-gray-700 hover:bg-emerald-50 text-sm font-semibold">
                            <FiSettings size={15} /> Admin Panel
                          </Link>
                        )}
                        <button onClick={() => { logout(); setProfileOpen(false); }}
                          className="flex items-center gap-2 px-4 py-3 text-red-500 hover:bg-red-50 text-sm font-semibold w-full">
                          <FiLogOut size={15} /> Logout
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </>
              ) : (
                <div className="flex items-center gap-2">
                  <Link to="/login" className="px-4 py-2 text-emerald-700 font-semibold text-sm hover:bg-emerald-50 rounded-lg transition-colors">
                    Login
                  </Link>
                  <Link to="/register" className="px-4 py-2 bg-emerald-600 text-white rounded-lg font-semibold text-sm hover:bg-emerald-700 transition-colors shadow-sm">
                    Register
                  </Link>
                </div>
              )}
            </div>

            {user && !isAdmin && (
              <Link to="/products"
                className="hidden md:flex items-center gap-1.5 ml-2 px-4 py-2 bg-emerald-600 text-white rounded-lg font-semibold text-sm hover:bg-emerald-700 transition-colors shadow-sm">
                <FiGift size={14} /> Shop Now
              </Link>
            )}

            <button className="md:hidden p-2.5 rounded-lg text-gray-600 hover:bg-gray-100"
              onClick={() => setMobileOpen(!mobileOpen)}>
              {mobileOpen ? <FiX size={20} /> : <FiMenu size={20} />}
            </button>
          </div>
        </div>

        {/* Search bar */}
        <AnimatePresence>
          {searchOpen && user && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }} className="overflow-hidden pb-3">
              <form onSubmit={handleSearch} className="flex gap-2">
                <input value={query} onChange={e => setQuery(e.target.value)} autoFocus
                  placeholder="Search for kurtas, perfumes, attar..."
                  className="flex-1 px-4 py-2.5 border-2 border-emerald-200 rounded-xl focus:border-emerald-500 focus:outline-none text-sm" />
                <button type="submit" className="px-4 py-2.5 bg-emerald-600 text-white rounded-xl font-semibold text-sm hover:bg-emerald-700">
                  Search
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }} className="md:hidden bg-white border-t border-gray-100 px-4 py-3 space-y-1">
            {navLinks.map(({ label, path }) => (
              <Link key={path} to={path}
                className="block px-4 py-2.5 rounded-lg font-semibold text-gray-700 hover:bg-emerald-50 hover:text-emerald-700">
                {label}
              </Link>
            ))}
            {user ? (
              <>
                {!isAdmin && <Link to="/profile" className="block px-4 py-2.5 rounded-lg font-semibold text-gray-700 hover:bg-emerald-50">👤 My Profile</Link>}
                <button onClick={logout} className="block w-full text-left px-4 py-2.5 rounded-lg font-semibold text-red-500 hover:bg-red-50">Logout</button>
              </>
            ) : (
              <div className="flex gap-2 pt-1">
                <Link to="/login" className="flex-1 py-2.5 border-2 border-emerald-600 text-emerald-700 rounded-lg font-semibold text-center">Login</Link>
                <Link to="/register" className="flex-1 py-2.5 bg-emerald-600 text-white rounded-lg font-semibold text-center">Register</Link>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}
