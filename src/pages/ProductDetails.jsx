import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiStar, FiShoppingCart, FiHeart, FiArrowLeft, FiTruck, FiShield } from 'react-icons/fi';
import { productsAPI } from '../api/store';
import { useCart } from '../context/CartContext';
import ProductCard from '../components/ProductCard';

export default function ProductDetails() {
  const { id } = useParams();
  const { addToCart, addToWishlist, removeFromWishlist, isInWishlist, isInCart } = useCart();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [activeImg, setActiveImg] = useState(0);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    const p = productsAPI.getById(id);
    setProduct(p);
    if (p) {
      setRelated(productsAPI.getAll().filter(x => x.category === p.category && x.id !== p.id).slice(0, 4));
    }
    window.scrollTo(0, 0);
  }, [id]);

  if (!product) return (
    <div className="pt-16 min-h-screen flex items-center justify-center">
      <div className="text-center"><div className="text-6xl mb-4">😕</div><h2 className="text-xl font-bold text-gray-800">Product not found</h2></div>
    </div>
  );

  const inWishlist = isInWishlist(product.id);
  const inCart = isInCart(product.id);
  const imgs = product.images?.length ? product.images : [product.image];

  return (
    <div className="pt-16 min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <Link to="/products" className="inline-flex items-center gap-2 text-emerald-600 font-semibold text-sm mb-6 hover:text-emerald-800">
          <FiArrowLeft size={16} /> Back to Products
        </Link>

        <div className="bg-white rounded-3xl shadow-sm overflow-hidden mb-10">
          <div className="grid lg:grid-cols-2 gap-0">
            {/* Images */}
            <div className="p-8 bg-gray-50">
              <div className="aspect-square rounded-2xl overflow-hidden mb-4 bg-white">
                <img src={imgs[activeImg]} alt={product.name} className="w-full h-full object-cover" />
              </div>
              {imgs.length > 1 && (
                <div className="flex gap-3">
                  {imgs.map((img, i) => (
                    <button key={i} onClick={() => setActiveImg(i)}
                      className={`w-16 h-16 rounded-xl overflow-hidden border-2 transition-all ${activeImg === i ? 'border-emerald-500' : 'border-transparent'}`}>
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Details */}
            <div className="p-8">
              <div className="text-xs text-emerald-600 font-bold uppercase tracking-wider mb-2 capitalize">{product.category}</div>
              {product.badge && (
                <span className="inline-block px-3 py-1 bg-amber-100 text-amber-700 text-xs font-bold rounded-full mb-3">{product.badge}</span>
              )}
              <h1 className="font-display text-3xl font-bold text-gray-900 mb-4">{product.name}</h1>

              <div className="flex items-center gap-3 mb-5">
                <div className="flex gap-0.5">
                  {[1,2,3,4,5].map(s => (
                    <FiStar key={s} size={16} className={s <= Math.round(product.rating) ? 'text-amber-400 fill-amber-400' : 'text-gray-200 fill-gray-200'} />
                  ))}
                </div>
                <span className="font-bold text-sm text-gray-700">{product.rating}</span>
                <span className="text-gray-400 text-sm">({product.reviews} reviews)</span>
              </div>

              <div className="flex items-baseline gap-3 mb-6">
                <span className="text-4xl font-bold text-emerald-700">₹{product.price.toLocaleString('en-IN')}</span>
                {product.originalPrice > product.price && (
                  <>
                    <span className="text-xl text-gray-400 line-through">₹{product.originalPrice.toLocaleString('en-IN')}</span>
                    <span className="px-2 py-1 bg-rose-100 text-rose-600 text-sm font-bold rounded-lg">{product.discount}% OFF</span>
                  </>
                )}
              </div>

              <p className="text-gray-600 text-sm leading-relaxed mb-6">{product.description}</p>

              <div className="flex items-center gap-3 mb-6">
                <span className="text-sm font-semibold text-gray-700">Qty:</span>
                <div className="flex items-center border-2 border-gray-200 rounded-xl overflow-hidden">
                  <button onClick={() => setQty(q => Math.max(1, q-1))} className="w-10 h-10 flex items-center justify-center hover:bg-gray-100 font-bold text-lg">−</button>
                  <span className="w-10 text-center font-bold text-sm">{qty}</span>
                  <button onClick={() => setQty(q => Math.min(product.stock, q+1))} className="w-10 h-10 flex items-center justify-center hover:bg-gray-100 font-bold text-lg">+</button>
                </div>
                <span className="text-xs text-gray-400">{product.stock} in stock</span>
              </div>

              <div className="flex gap-3 mb-6">
                <button onClick={() => addToCart(product, qty)}
                  className={`flex-1 flex items-center justify-center gap-2 py-4 rounded-2xl font-bold transition-all ${
                    inCart ? 'bg-emerald-100 text-emerald-700 border-2 border-emerald-300' : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-lg'
                  }`}>
                  <FiShoppingCart size={18} /> {inCart ? 'Added to Cart' : 'Add to Cart'}
                </button>
                <button onClick={() => inWishlist ? removeFromWishlist(product.id) : addToWishlist(product)}
                  className={`w-14 h-14 rounded-2xl flex items-center justify-center border-2 transition-all ${
                    inWishlist ? 'bg-rose-500 border-rose-500 text-white' : 'border-gray-200 text-gray-400 hover:border-rose-400 hover:text-rose-500'
                  }`}>
                  <FiHeart size={20} fill={inWishlist ? 'currentColor' : 'none'} />
                </button>
              </div>

              <div className="flex gap-4 border-t border-gray-100 pt-5">
                {[[FiTruck, 'Free delivery over ₹999'], [FiShield, '30-day easy returns']].map(([Icon, text]) => (
                  <div key={text} className="flex items-center gap-2 text-xs text-gray-500">
                    <Icon size={14} className="text-emerald-500" />  {text}
                  </div>
                ))}
              </div>

              {product.tags?.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-5">
                  {product.tags.map(tag => (
                    <span key={tag} className="px-3 py-1 bg-gray-100 text-gray-600 text-xs font-semibold rounded-full capitalize">#{tag}</span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <section>
            <h2 className="font-display text-2xl font-bold text-gray-900 mb-6">You may also like</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
              {related.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
