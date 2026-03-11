import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiTrash2, FiShoppingCart, FiHeart } from 'react-icons/fi';
import { useCart } from '../context/CartContext';

export default function Wishlist() {
  const { wishlist, removeFromWishlist, addToCart, isInCart } = useCart();

  if (wishlist.length === 0) return (
    <div className="pt-24 min-h-screen flex flex-col items-center justify-center text-center px-4">
      <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
        <div className="text-8xl mb-6">💝</div>
        <h2 className="font-display text-2xl font-bold text-gray-800 mb-3">Your wishlist is empty</h2>
        <p className="text-gray-500 mb-8">Save your favorite Eid products here!</p>
        <Link to="/products" className="px-8 py-3 bg-rose-500 text-white rounded-xl font-bold hover:bg-rose-600">
          Browse Products
        </Link>
      </motion.div>
    </div>
  );

  return (
    <div className="pt-16 min-h-screen bg-gray-50">
      <div className="bg-rose-50 py-10 border-b border-rose-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <FiHeart className="text-rose-500" size={28} fill="currentColor" />
            <h1 className="font-display text-3xl font-bold text-gray-900">My Wishlist ({wishlist.length})</h1>
          </div>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          <AnimatePresence>
            {wishlist.map((item, i) => (
              <motion.div key={item.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }} transition={{ delay: i * 0.05 }}
                className="bg-white rounded-2xl shadow-card overflow-hidden group">
                <div className="relative aspect-square overflow-hidden">
                  <img src={item.image} alt={item.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    onError={e => { e.target.src = `https://via.placeholder.com/400x400/ecfdf5/059669`; }} />
                  <button onClick={() => removeFromWishlist(item.id)}
                    className="absolute top-3 right-3 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-md text-rose-500 hover:bg-rose-500 hover:text-white transition-all">
                    <FiTrash2 size={14} />
                  </button>
                </div>
                <div className="p-4">
                  <div className="text-xs text-emerald-600 font-semibold uppercase capitalize mb-1">{item.category}</div>
                  <Link to={`/product/${item.id}`}>
                    <h3 className="font-semibold text-gray-800 text-sm leading-snug hover:text-emerald-700 line-clamp-2 mb-2">{item.name}</h3>
                  </Link>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-bold text-emerald-700">₹${item.price.toLocaleString("en-IN")}</div>
                      <div className="text-xs text-gray-400 line-through">${item.originalPrice}</div>
                    </div>
                    <button onClick={() => addToCart(item)}
                      className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                        isInCart(item.id) ? 'bg-emerald-100 text-emerald-700' : 'bg-emerald-600 text-white hover:bg-emerald-700'
                      }`}>
                      <FiShoppingCart size={12} />
                      {isInCart(item.id) ? 'In Cart' : 'Add to Cart'}
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
