import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiArrowRight, FiStar, FiShoppingBag, FiTruck, FiShield, FiRefreshCw, FiUser, FiLock } from 'react-icons/fi';
import { productsAPI } from '../api/store';
import { useAuth } from '../context/AuthContext';
import ProductCard from '../components/ProductCard';
import CountdownTimer from '../components/CountdownTimer';

const CATS = [
  { name: 'Kurtas', icon: '👘', color: 'from-emerald-50 to-emerald-100', border: 'border-emerald-200', text: 'text-emerald-700', cat: 'kurtas' },
  { name: 'Armani Kurta', icon: '✨', color: 'from-amber-50 to-amber-100', border: 'border-amber-200', text: 'text-amber-700', cat: 'armani kurta' },
  { name: 'Trending Kurtas', icon: '🔥', color: 'from-orange-50 to-orange-100', border: 'border-orange-200', text: 'text-orange-700', cat: 'trending kurtas' },
  { name: 'Attar', icon: '🕌', color: 'from-purple-50 to-purple-100', border: 'border-purple-200', text: 'text-purple-700', cat: 'ittar' },
  { name: 'Perfumes', icon: '🌸', color: 'from-rose-50 to-rose-100', border: 'border-rose-200', text: 'text-rose-700', cat: 'perfumes' },
];

const TESTIMONIALS = [
  { name: 'Mohammad Arif', avatar: '👨', text: 'EidBazaar has the best kurtas for Eid! The Armani kurta got so many compliments.', stars: 5 },
  { name: 'Zubair Khan', avatar: '🧔', text: 'Ordered the Royal Oud Attar — absolutely divine fragrance! Perfect for Eid prayers. Fast delivery too.', stars: 5 },
  { name: 'Imran Sheikh', avatar: '👨‍💼', text: 'The trending pathani suit was exactly as shown. High quality fabric, will definitely order again!', stars: 5 },
];

export default function Home() {
  const flashTarget = new Date(Date.now() + 8 * 3600000);
  const { user } = useAuth();
  const navigate = useNavigate();
  const [featured, setFeatured] = useState([]);
  const [flashSale, setFlashSale] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const allProducts = productsAPI.getAll();

  useEffect(() => {
    setFeatured(productsAPI.getFeatured());
    setFlashSale(productsAPI.getFlashSale());
    setNewArrivals(productsAPI.getNew());
  }, []);

  return (
    <div className="pt-16">
      {/* HERO */}
      <section
        className="relative min-h-[90vh] flex items-center overflow-hidden islamic-pattern"
        style={{ background: 'linear-gradient(135deg, #064e3b 0%, #065f46 50%, #064e3b 100%)' }}
      >
        {[...Array(20)].map((_, i) => (
          <div key={i} className="absolute animate-twinkle" style={{
            left: `${(i * 17 + 3) % 100}%`, top: `${(i * 23 + 7) % 100}%`,
            animationDelay: `${(i * 0.3) % 3}s`, animationDuration: `${2 + (i % 2)}s`
          }}>
            <span className="text-amber-300 text-xs">✦</span>
          </div>
        ))}

        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid lg:grid-cols-2 gap-12 items-center py-20">
          <motion.div initial={{ opacity: 0, x: -50 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8 }}>
            <div className="inline-flex items-center gap-2 bg-amber-400/20 border border-amber-400/30 text-amber-300 px-4 py-2 rounded-full text-sm font-semibold mb-6">
              <span>✦</span> Eid Al-Zuha Sale — Up to 40% Off
            </div>
            <h1 className="font-display text-5xl md:text-6xl lg:text-7xl font-bold text-white leading-tight mb-4">
              Celebrate<br />
              <span style={{ background: 'linear-gradient(90deg,#f59e0b,#fde68a,#f59e0b)', backgroundSize: '200%', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', animation: 'shimmer 3s linear infinite' }}>
                Eid
              </span><br />
              <span className="text-white">in Style</span>
            </h1>
            <p className="text-emerald-100 text-lg mb-8 max-w-lg leading-relaxed font-semibold drop-shadow">
              Discover our exclusive men's collection of kurtas, Armani kurtas, attars and perfumes. Look your best this Eid Al-Zuha!
            </p>
            <div className="flex flex-wrap gap-4">
              {user ? (
                <Link to="/products"
                  className="flex items-center gap-2 px-8 py-4 bg-amber-400 text-emerald-900 rounded-2xl font-bold text-base hover:bg-amber-300 transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5">
                  Shop Now <FiArrowRight />
                </Link>
              ) : (
                <Link to="/register"
                  className="flex items-center gap-2 px-8 py-4 bg-amber-400 text-emerald-900 rounded-2xl font-bold text-base hover:bg-amber-300 transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5">
                  Join & Shop <FiArrowRight />
                </Link>
              )}
              <Link to="/gift-builder"
                className="flex items-center gap-2 px-8 py-4 border-2 border-white/50 text-white rounded-2xl font-bold text-base hover:bg-white/10 transition-all">
                🎁 Build Gift Box
              </Link>
            </div>

            {/* Auth CTA for guests */}
            {!user && (
              <motion.div
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
                className="mt-6 flex items-center gap-4 bg-white/10 border border-white/20 rounded-2xl px-5 py-4"
              >
                <FiLock className="text-amber-400 flex-shrink-0" size={20} />
                <div>
                  <p className="text-white text-sm font-semibold">Login to access the full store</p>
                  <p className="text-emerald-300 text-xs mt-0.5">Register for free — instant access to all products</p>
                </div>
                <Link to="/login" className="ml-auto flex-shrink-0 px-4 py-2 bg-white text-emerald-800 rounded-xl font-bold text-xs hover:bg-amber-50 transition-colors">
                  Login
                </Link>
              </motion.div>
            )}

            <div className="flex gap-8 mt-10">
              {[['10k+', 'Happy Customers'], ['500+', 'Products'], ['Free', 'Eid Wrapping']].map(([num, label]) => (
                <div key={label}>
                  <div className="text-2xl font-bold text-amber-400">{num}</div>
                  <div className="text-emerald-200 text-xs font-semibold">{label}</div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Hero Visual */}
          <motion.div className="relative flex items-center justify-center"
            initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, delay: 0.2 }}>
            <div className="relative w-80 h-80">
              <div className="absolute inset-0 rounded-full border-2 border-amber-400/30 animate-spin-slow" />
              <div className="absolute inset-4 rounded-full border border-amber-400/20 animate-spin-slow" style={{ animationDirection: 'reverse', animationDuration: '12s' }} />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="animate-float">
                  <div className="w-48 h-48 bg-gradient-to-br from-amber-300 to-amber-500 rounded-full flex items-center justify-center shadow-2xl relative">
                    <div className="w-40 h-40 bg-emerald-800 rounded-full absolute top-2 left-6" />
                    <span className="relative text-6xl z-10">☽</span>
                  </div>
                </div>
              </div>
              {[
                { emoji: '👘', label: 'Kurtas', top: '5%', left: '-10%' },
                { emoji: '🌸', label: 'Perfumes', top: '5%', right: '-10%' },
                { emoji: '🕌', label: 'Attar', bottom: '10%', left: '-5%' },
                { emoji: '✨', label: 'Armani', bottom: '10%', right: '-5%' },
              ].map(({ emoji, label, ...style }) => (
                <motion.div key={label} style={{ position: 'absolute', ...style }}
                  animate={{ y: [0, -8, 0] }} transition={{ duration: 2, repeat: Infinity, repeatType: 'reverse' }}
                  className="bg-white rounded-2xl shadow-xl px-3 py-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
                  <span className="text-xl">{emoji}</span>
                  <span className="hidden sm:block">{label}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Trust badges */}
      <section className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              [FiTruck, 'Free Delivery', 'On orders over ₹999'],
              [FiShield, 'Secure Payment', '100% Protected'],
              [FiRefreshCw, 'Easy Returns', '30-day policy'],
              [FiStar, 'Premium Quality', 'Curated for men'],
            ].map(([Icon, title, sub]) => (
              <div key={title} className="flex items-center gap-3 py-2">
                <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Icon className="text-emerald-600" size={18} />
                </div>
                <div><div className="font-bold text-sm text-gray-800">{title}</div><div className="text-xs text-gray-500">{sub}</div></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 text-emerald-600 font-semibold text-sm mb-3">
              <span className="text-amber-400">✦</span> Shop by Category
            </div>
            <h2 className="font-display text-3xl font-bold text-gray-900">Eid Al-Zuha Men's Collection</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {CATS.map((cat, i) => (
              <motion.div key={cat.name} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}>
                {user ? (
                  <Link to={`/products?category=${encodeURIComponent(cat.cat)}`}
                    className={`flex flex-col items-center p-6 rounded-2xl bg-gradient-to-br ${cat.color} border ${cat.border} hover:shadow-lg transition-all hover:-translate-y-1 group`}>
                    <div className="text-4xl mb-3 group-hover:scale-110 transition-transform">{cat.icon}</div>
                    <div className={`font-bold text-sm text-center ${cat.text}`}>{cat.name}</div>
                    <div className="text-xs text-gray-500 mt-1">{allProducts.filter(p => p.category === cat.cat).length} items</div>
                  </Link>
                ) : (
                  <div onClick={() => navigate('/login')} className={`flex flex-col items-center p-6 rounded-2xl bg-gradient-to-br ${cat.color} border ${cat.border} hover:shadow-lg transition-all hover:-translate-y-1 group cursor-pointer`}>
                    <div className="text-4xl mb-3 group-hover:scale-110 transition-transform">{cat.icon}</div>
                    <div className={`font-bold text-sm text-center ${cat.text}`}>{cat.name}</div>
                    <div className="text-xs text-gray-400 mt-1 flex items-center gap-1"><FiLock size={10} /> Login to view</div>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products – always visible as preview */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-end justify-between mb-10">
            <div>
              <div className="inline-flex items-center gap-2 text-emerald-600 font-semibold text-sm mb-2">
                <span className="text-amber-400">✦</span> Handpicked for You
              </div>
              <h2 className="font-display text-3xl font-bold text-gray-900">Featured Products</h2>
            </div>
            {user && (
              <Link to="/products" className="flex items-center gap-1 text-emerald-600 font-semibold text-sm hover:text-emerald-800">
                View All <FiArrowRight size={14} />
              </Link>
            )}
          </div>
          {user ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
              {featured.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
            </div>
          ) : (
            <div className="relative">
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5 opacity-40 blur-sm pointer-events-none select-none">
                {featured.slice(0, 4).map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
              </div>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div className="bg-white rounded-3xl shadow-2xl px-10 py-8 text-center max-w-sm">
                  <div className="text-5xl mb-4">🔒</div>
                  <h3 className="font-display text-xl font-bold text-gray-900 mb-2">Login to See Products</h3>
                  <p className="text-gray-500 text-sm mb-5">Create a free account or login to browse our full collection</p>
                  <div className="flex gap-3">
                    <Link to="/login" className="flex-1 py-3 bg-emerald-600 text-white rounded-xl font-bold text-sm hover:bg-emerald-700">Login</Link>
                    <Link to="/register" className="flex-1 py-3 border-2 border-emerald-600 text-emerald-700 rounded-xl font-bold text-sm hover:bg-emerald-50">Register</Link>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Flash Sale */}
      <section className="py-16 bg-emerald-900 islamic-pattern">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-10 gap-6">
            <div>
              <div className="flex items-center gap-2 text-amber-400 font-bold text-sm mb-2">
                ⚡ Flash Sale — Limited Time Only
              </div>
              <h2 className="font-display text-3xl font-bold text-white">Eid Al-Zuha Mega Deals</h2>
              <p className="text-emerald-300 text-sm mt-1">Grab these deals before they're gone!</p>
            </div>
            <CountdownTimer targetDate={flashTarget} />
          </div>
          {user ? (
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {flashSale.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
            </div>
          ) : (
            <div className="text-center py-10">
              <div className="text-6xl mb-4">⚡</div>
              <p className="text-emerald-200 text-lg font-semibold mb-5">Exclusive deals — login to unlock</p>
              <Link to="/login" className="px-8 py-3 bg-amber-400 text-emerald-900 rounded-2xl font-bold hover:bg-amber-300 transition-colors">
                Login to See Deals
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* New Arrivals */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-end justify-between mb-10">
            <div>
              <div className="inline-flex items-center gap-2 text-emerald-600 font-semibold text-sm mb-2">
                <span className="text-amber-400">✦</span> Just Arrived
              </div>
              <h2 className="font-display text-3xl font-bold text-gray-900">New Arrivals</h2>
            </div>
            {user && (
              <Link to="/products?filter=new" className="flex items-center gap-1 text-emerald-600 font-semibold text-sm hover:text-emerald-800">
                See All <FiArrowRight size={14} />
              </Link>
            )}
          </div>
          {user ? (
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {newArrivals.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {newArrivals.map((p, i) => (
                <div key={p.id} onClick={() => navigate('/login')} className="cursor-pointer bg-white rounded-2xl shadow overflow-hidden group hover:-translate-y-1 transition-all">
                  <div className="aspect-square relative overflow-hidden bg-gray-100">
                    <img src={p.image} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform opacity-70" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="bg-white/90 rounded-full p-3"><FiLock className="text-emerald-600" size={24} /></div>
                    </div>
                  </div>
                  <div className="p-4">
                    <div className="h-4 bg-gray-200 rounded animate-pulse mb-2 w-3/4" />
                    <div className="h-4 bg-gray-200 rounded animate-pulse w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 text-emerald-600 font-semibold text-sm mb-3">
              <span className="text-amber-400">✦</span> What Our Customers Say
            </div>
            <h2 className="font-display text-3xl font-bold text-gray-900">Happy Eid Shoppers</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.15 }}
                className="bg-emerald-50 border border-emerald-100 rounded-2xl p-6">
                <div className="flex gap-1 mb-4">
                  {[...Array(t.stars)].map((_, s) => <FiStar key={s} size={14} className="text-amber-400 fill-amber-400" />)}
                </div>
                <p className="text-gray-700 text-sm leading-relaxed mb-5 italic">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-emerald-200 rounded-full flex items-center justify-center text-xl">{t.avatar}</div>
                  <div>
                    <div className="font-semibold text-sm text-gray-800">{t.name}</div>
                    <div className="text-xs text-emerald-600">Verified Buyer</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Eid Countdown */}
      <section className="py-12 bg-emerald-900 text-center islamic-pattern">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-amber-400 font-arabic text-2xl mb-2">عيد الأضحى مبارك</div>
          <h3 className="font-display text-2xl font-bold text-white mb-6">Eid Al-Zuha Countdown</h3>
          <div className="flex justify-center">
            <CountdownTimer targetDate={new Date('2026-03-20T00:00:00')} />
          </div>
          <p className="text-emerald-300 text-sm mt-6">Shop early for the best selection and guaranteed delivery before Eid</p>
          {!user && (
            <div className="mt-8">
              <Link to="/register" className="px-10 py-4 bg-amber-400 text-emerald-900 rounded-2xl font-bold hover:bg-amber-300 transition-colors text-lg shadow-xl">
                Join EidBazaar Free — Shop Now ✨
              </Link>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
