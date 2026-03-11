import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiTrash2, FiArrowRight, FiShoppingBag, FiMinus, FiPlus } from 'react-icons/fi';
import { useCart } from '../context/CartContext';

export default function Cart() {
  const { cart, removeFromCart, updateQty, clearCart } = useCart();

  const subtotal = cart.reduce((s, item) => s + item.price * item.qty, 0);
  const shipping = subtotal >= 999 ? 0 : 99;
  const total = subtotal + shipping;

  if (cart.length === 0) return (
    <div className="pt-16 min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <div className="text-7xl mb-4">🛒</div>
        <h2 className="font-display text-2xl font-bold text-gray-800 mb-3">Your cart is empty</h2>
        <p className="text-gray-500 text-sm mb-6">Add some amazing Eid products to your cart!</p>
        <Link to="/products" className="px-8 py-3.5 bg-emerald-600 text-white rounded-2xl font-bold hover:bg-emerald-700 shadow-lg">
          Start Shopping
        </Link>
      </div>
    </div>
  );

  return (
    <div className="pt-16 min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="font-display text-3xl font-bold text-gray-900 flex items-center gap-3">
            <FiShoppingBag className="text-emerald-600" /> My Cart
            <span className="text-lg text-gray-400 font-normal">({cart.length} items)</span>
          </h1>
          <button onClick={clearCart} className="text-red-500 text-sm font-semibold hover:underline">Clear All</button>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            <AnimatePresence>
              {cart.map(item => (
                <motion.div key={item.id}
                  layout exit={{ opacity: 0, x: -20 }}
                  className="bg-white rounded-2xl shadow-sm p-5 flex gap-4 items-center">
                  <img src={item.image} alt={item.name} className="w-20 h-20 rounded-xl object-cover flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-emerald-600 font-semibold uppercase tracking-wider capitalize mb-0.5">{item.category}</p>
                    <h3 className="font-display font-bold text-gray-800 text-sm leading-snug line-clamp-2">{item.name}</h3>
                    <p className="text-emerald-700 font-bold mt-1">₹{item.price.toLocaleString('en-IN')}</p>
                  </div>
                  <div className="flex flex-col items-end gap-3">
                    <button onClick={() => removeFromCart(item.id)} className="text-gray-400 hover:text-red-500 transition-colors">
                      <FiTrash2 size={16} />
                    </button>
                    <div className="flex items-center border-2 border-gray-200 rounded-xl overflow-hidden">
                      <button onClick={() => updateQty(item.id, item.qty - 1)} disabled={item.qty <= 1}
                        className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 disabled:opacity-40"><FiMinus size={14} /></button>
                      <span className="w-8 text-center font-bold text-sm">{item.qty}</span>
                      <button onClick={() => updateQty(item.id, item.qty + 1)}
                        className="w-8 h-8 flex items-center justify-center hover:bg-gray-100"><FiPlus size={14} /></button>
                    </div>
                    <p className="font-bold text-gray-800 text-sm">₹{(item.price * item.qty).toLocaleString('en-IN')}</p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <div>
            <div className="bg-white rounded-2xl shadow-sm p-6 sticky top-24">
              <h2 className="font-display text-lg font-bold text-gray-900 mb-5">Order Summary</h2>
              <div className="space-y-3 mb-5">
                <div className="flex justify-between text-sm text-gray-600"><span>Subtotal ({cart.reduce((s, i) => s + i.qty, 0)} items)</span><span>₹{subtotal.toLocaleString('en-IN')}</span></div>
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Shipping</span>
                  <span className={shipping === 0 ? 'text-emerald-600 font-bold' : ''}>{shipping === 0 ? 'Free 🎉' : `₹${shipping}`}</span>
                </div>
                {shipping > 0 && <p className="text-xs text-gray-400">Add ₹{(999 - subtotal).toLocaleString('en-IN')} more for free shipping</p>}
              </div>
              <div className="border-t border-gray-100 pt-4 mb-6">
                <div className="flex justify-between font-bold text-gray-900 text-lg">
                  <span>Total</span><span className="text-emerald-700">₹{total.toLocaleString('en-IN')}</span>
                </div>
              </div>
              <Link to="/checkout"
                className="flex items-center justify-center gap-2 w-full py-4 bg-emerald-600 text-white rounded-2xl font-bold hover:bg-emerald-700 transition-colors shadow-md">
                Proceed to Checkout <FiArrowRight />
              </Link>
              <Link to="/products" className="block text-center text-sm text-emerald-600 font-semibold mt-4 hover:underline">
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
