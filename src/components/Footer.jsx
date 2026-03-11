import { Link } from 'react-router-dom';
import { FiInstagram, FiFacebook, FiTwitter, FiMail, FiPhone, FiMapPin } from 'react-icons/fi';
import { useState } from 'react';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSub = (e) => {
    e.preventDefault();
    if (email) { setSubscribed(true); setEmail(''); }
  };

  return (
    <footer className="bg-emerald-900 text-white">
      {/* Newsletter */}
      <div className="bg-emerald-800 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center">
          <div className="text-3xl mb-2">✉️</div>
          <h3 className="font-display text-2xl font-bold mb-2">Get Exclusive Eid Deals</h3>
          <p className="text-emerald-200 mb-6 text-sm">Subscribe for early access to sales, new arrivals, and special Eid promotions</p>
          {subscribed ? (
            <div className="text-amber-400 font-semibold text-lg">🎉 Eid Al-Zuha Mubarak! You're subscribed!</div>
          ) : (
            <form onSubmit={handleSub} className="flex gap-3 max-w-md mx-auto">
              <input value={email} onChange={e => setEmail(e.target.value)} type="email"
                placeholder="your@email.com" required
                className="flex-1 px-4 py-3 rounded-xl bg-emerald-700 border border-emerald-600 text-white placeholder-emerald-300 focus:outline-none focus:border-amber-400 text-sm" />
              <button type="submit" className="px-5 py-3 bg-amber-400 text-emerald-900 rounded-xl font-bold text-sm hover:bg-amber-300 transition-colors">
                Subscribe
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Main footer */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 bg-emerald-600 rounded-full flex items-center justify-center">
                <span className="text-white text-lg">☽</span>
              </div>
              <span className="font-display font-bold text-xl">EidBazaar</span>
            </div>
            <p className="text-emerald-300 text-sm leading-relaxed mb-4">
              Your premier destination for authentic Eid gifts, fashion, and celebrations. Making every Eid special since 2020.
            </p>
            <div className="text-amber-400 font-arabic text-lg">عيد مبارك وسعيد</div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-bold text-base mb-4 text-amber-400">Quick Links</h4>
            <ul className="space-y-2">
              {[['Home', '/'], ['Products', '/products'], ['Gift Builder', '/gift-builder'], ['Cart', '/cart'], ['Wishlist', '/wishlist']].map(([l, p]) => (
                <li key={p}><Link to={p} className="text-emerald-300 hover:text-white text-sm transition-colors">{l}</Link></li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h4 className="font-bold text-base mb-4 text-amber-400">Categories</h4>
            <ul className="space-y-2">
              {['Clothes', 'Perfumes', 'Gifts', 'Decorations', 'Sweets'].map(cat => (
                <li key={cat}>
                  <Link to={`/products?category=₹{cat.toLowerCase()}`}
                    className="text-emerald-300 hover:text-white text-sm transition-colors">{cat}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-bold text-base mb-4 text-amber-400">Contact</h4>
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm text-emerald-300">
                <FiMail size={14} /> <span>hello@eidbazaar.com</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-emerald-300">
                <FiPhone size={14} /> <span>+1 (555) 123-4567</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-emerald-300">
                <FiMapPin size={14} /> <span>Dubai, UAE</span>
              </div>
              <div className="flex gap-3 mt-4">
                {[FiInstagram, FiFacebook, FiTwitter].map((Icon, i) => (
                  <a key={i} href="#" className="w-9 h-9 rounded-full bg-emerald-800 hover:bg-emerald-700 flex items-center justify-center transition-colors">
                    <Icon size={16} className="text-emerald-300" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-emerald-800 mt-8 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-emerald-400 text-sm">© 2024 EidBazaar. All rights reserved.</p>
          <div className="flex gap-4">
            <span className="text-emerald-400 text-sm cursor-pointer hover:text-white">Privacy Policy</span>
            <span className="text-emerald-400 text-sm cursor-pointer hover:text-white">Terms of Service</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
