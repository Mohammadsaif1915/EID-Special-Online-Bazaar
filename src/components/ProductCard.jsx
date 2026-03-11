import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FiHeart, FiShoppingCart, FiStar, FiEye } from 'react-icons/fi';
import { useCart } from '../context/CartContext';

export default function ProductCard({ product, index = 0 }) {
  const { addToCart, addToWishlist, removeFromWishlist, isInCart, isInWishlist } = useCart();
  const inWishlist = isInWishlist(product.id);
  const inCart = isInCart(product.id);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
      className="product-card bg-white rounded-2xl shadow-card hover:shadow-card-hover overflow-hidden group"
    >
      {/* Image */}
      <div className="relative overflow-hidden aspect-square bg-gray-50">
        <img src={product.image} alt={product.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          onError={e => { e.target.src = `https://via.placeholder.com/400x400/ecfdf5/059669?text=${product.name.slice(0,2)}`; }} />

        {/* Overlay actions */}
        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
          <Link to={`/product/${product.id}`}
            className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-lg hover:bg-emerald-50 transition-colors">
            <FiEye size={18} className="text-emerald-700" />
          </Link>
          <button onClick={() => inCart ? null : addToCart(product)}
            className="w-10 h-10 bg-emerald-600 rounded-full flex items-center justify-center shadow-lg hover:bg-emerald-700 transition-colors">
            <FiShoppingCart size={18} className="text-white" />
          </button>
        </div>

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {product.discount > 0 && (
            <span className="px-2.5 py-1 bg-rose-500 text-white text-xs font-bold rounded-full shadow">
              -{product.discount}%
            </span>
          )}
          {product.badge && (
            <span className="px-2.5 py-1 bg-amber-400 text-amber-900 text-xs font-bold rounded-full shadow">
              {product.badge}
            </span>
          )}
          {product.isNew && !product.badge && (
            <span className="px-2.5 py-1 bg-emerald-500 text-white text-xs font-bold rounded-full shadow">NEW</span>
          )}
        </div>

        {/* Wishlist */}
        <button
          onClick={() => inWishlist ? removeFromWishlist(product.id) : addToWishlist(product)}
          className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center shadow-md transition-all ${
            inWishlist ? 'bg-rose-500 text-white' : 'bg-white text-gray-400 hover:text-rose-500'
          }`}>
          <FiHeart size={14} fill={inWishlist ? 'currentColor' : 'none'} />
        </button>
      </div>

      {/* Content */}
      <div className="p-4">
        <div className="text-xs text-emerald-600 font-semibold uppercase tracking-wider mb-1 capitalize">
          {product.category}
        </div>
        <Link to={`/product/${product.id}`}>
          <h3 className="font-display font-semibold text-gray-800 text-base leading-snug hover:text-emerald-700 transition-colors line-clamp-2 mb-2">
            {product.name}
          </h3>
        </Link>

        {/* Rating */}
        <div className="flex items-center gap-1.5 mb-3">
          <div className="flex gap-0.5">
            {[1,2,3,4,5].map(s => (
              <FiStar key={s} size={12}
                className={s <= Math.round(product.rating) ? 'text-amber-400 fill-amber-400' : 'text-gray-200 fill-gray-200'} />
            ))}
          </div>
          <span className="text-xs text-gray-500">({product.reviews})</span>
        </div>

        {/* Price & CTA */}
        <div className="flex items-center justify-between">
          <div>
            <div className="font-bold text-lg text-emerald-700">₹{product.price.toLocaleString('en-IN')}</div>
            {product.originalPrice > product.price && (
              <div className="text-xs text-gray-400 line-through">₹{product.originalPrice.toLocaleString('en-IN')}</div>
            )}
          </div>
          <button
            onClick={() => addToCart(product)}
            className={`px-3 py-2 rounded-xl text-xs font-bold transition-all ${
              inCart
                ? 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm'
            }`}>
            {inCart ? '✓ Added' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </motion.div>
  );
}
