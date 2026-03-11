import { useState } from 'react';
import { motion, AnimatePresence, Reorder } from 'framer-motion';
import { FiX, FiGift, FiShoppingCart, FiSave, FiPlus, FiCheck } from 'react-icons/fi';
import { useCart } from '../context/CartContext';
import { productsAPI } from '../api/store';

const BOX_STYLES = [
  { id: 'gold', label: 'Gold Luxury', bg: 'from-yellow-100 to-amber-100', border: 'border-amber-300', ribbon: 'bg-amber-400', emoji: '🟡', lid: '#f59e0b' },
  { id: 'green', label: 'Emerald Eid', bg: 'from-emerald-50 to-green-100', border: 'border-emerald-300', ribbon: 'bg-emerald-500', emoji: '🟢', lid: '#059669' },
  { id: 'royal', label: 'Royal Purple', bg: 'from-purple-50 to-violet-100', border: 'border-purple-300', ribbon: 'bg-purple-500', emoji: '🟣', lid: '#7c3aed' },
];

const GIFT_ITEMS = productsAPI.getAll().slice(0, 12);

export default function GiftBuilder() {
  const { addToCart } = useCart();
  const [boxStyle, setBoxStyle] = useState(BOX_STYLES[0]);
  const [selectedItems, setSelectedItems] = useState([]);
  const [message, setMessage] = useState('');
  const [saved, setSaved] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);
  const [activeCategory, setActiveCategory] = useState('all');

  const total = selectedItems.reduce((sum, i) => sum + i.price, 0);
  const MAX_ITEMS = 6;
  const cats = ['all', 'perfumes', 'sweets', 'gifts', 'decorations'];
  const filtered = activeCategory === 'all' ? GIFT_ITEMS : GIFT_ITEMS.filter(p => p.category === activeCategory);

  const addItem = (product) => {
    if (selectedItems.length >= MAX_ITEMS) return;
    if (selectedItems.find(i => i.id === product.id)) return;
    setSelectedItems(prev => [...prev, product]);
  };

  const removeItem = (id) => setSelectedItems(prev => prev.filter(i => i.id !== id));

  const handleSave = () => {
    const bundle = { style: boxStyle.id, items: selectedItems, message, total };
    localStorage.setItem('eid_gift_bundle', JSON.stringify(bundle));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleAddToCart = () => {
    selectedItems.forEach(item => addToCart(item));
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
  };

  return (
    <div className="pt-16 min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-800 to-emerald-700 text-white py-10 islamic-pattern">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="text-4xl">🎁</div>
            <div>
              <h1 className="font-display text-3xl font-bold">Eid Gift Builder</h1>
              <p className="text-emerald-200 text-sm">Create the perfect custom Eid gift box for your loved ones</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="grid lg:grid-cols-5 gap-8">
          {/* Left Panel - Item Selection */}
          <div className="lg:col-span-3 space-y-5">
            {/* Box Style Picker */}
            <div className="bg-white rounded-2xl shadow-card p-5">
              <h2 className="font-bold text-gray-800 mb-4 flex items-center gap-2">🎀 Choose Gift Box Style</h2>
              <div className="grid grid-cols-3 gap-3">
                {BOX_STYLES.map(style => (
                  <button key={style.id} onClick={() => setBoxStyle(style)}
                    className={`p-4 rounded-xl border-2 text-center transition-all ${
                      boxStyle.id === style.id ? `border-emerald-500 bg-emerald-50` : 'border-gray-200 hover:border-gray-300'
                    }`}>
                    <div className="text-3xl mb-2">{style.emoji}</div>
                    <div className="text-xs font-bold text-gray-700">{style.label}</div>
                    {boxStyle.id === style.id && <FiCheck className="text-emerald-600 mx-auto mt-1" size={14} />}
                  </button>
                ))}
              </div>
            </div>

            {/* Item Grid */}
            <div className="bg-white rounded-2xl shadow-card p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-gray-800">🛍️ Add Items to Box</h2>
                <span className="text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                  {selectedItems.length}/{MAX_ITEMS} items
                </span>
              </div>

              {/* Category Filter */}
              <div className="flex gap-2 flex-wrap mb-4">
                {cats.map(cat => (
                  <button key={cat} onClick={() => setActiveCategory(cat)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                      activeCategory === cat ? 'bg-emerald-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}>
                    {cat === 'all' ? 'All' : cat.charAt(0).toUpperCase() + cat.slice(1)}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {filtered.map(product => {
                  const isSelected = selectedItems.find(i => i.id === product.id);
                  const isFull = selectedItems.length >= MAX_ITEMS && !isSelected;
                  return (
                    <motion.button key={product.id} onClick={() => isSelected ? removeItem(product.id) : addItem(product)}
                      whileTap={{ scale: 0.97 }}
                      disabled={isFull}
                      className={`relative overflow-hidden rounded-xl border-2 text-left transition-all ${
                        isSelected ? 'border-emerald-500 bg-emerald-50' : isFull ? 'border-gray-100 opacity-40 cursor-not-allowed' : 'border-gray-200 hover:border-emerald-300'
                      }`}>
                      <div className="aspect-square overflow-hidden">
                        <img src={product.image} alt={product.name}
                          className="w-full h-full object-cover"
                          onError={e => { e.target.src = `https://via.placeholder.com/200x200/ecfdf5/059669`; }} />
                      </div>
                      <div className="p-2.5">
                        <div className="text-xs font-semibold text-gray-700 line-clamp-2 leading-snug">{product.name}</div>
                        <div className="text-emerald-600 font-bold text-sm mt-1">${product.price}</div>
                      </div>
                      {isSelected && (
                        <div className="absolute top-2 right-2 w-6 h-6 bg-emerald-500 rounded-full flex items-center justify-center">
                          <FiCheck size={12} className="text-white" />
                        </div>
                      )}
                      {!isSelected && !isFull && (
                        <div className="absolute top-2 right-2 w-6 h-6 bg-white/80 rounded-full flex items-center justify-center shadow">
                          <FiPlus size={12} className="text-emerald-600" />
                        </div>
                      )}
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {/* Greeting Message */}
            <div className="bg-white rounded-2xl shadow-card p-5">
              <h2 className="font-bold text-gray-800 mb-3">💌 Add Eid Greeting Message</h2>
              <textarea value={message} onChange={e => setMessage(e.target.value)} rows={3}
                placeholder="Write your Eid Mubarak greeting here... عيد مبارك وسعيد"
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-emerald-400 focus:outline-none text-sm resize-none" />
              <div className="flex gap-2 mt-2 flex-wrap">
                {['Eid Mubarak! 🌙', 'Wishing you joy & blessings ✨', 'With love on Eid 💚', 'Taqabbal Allahu minna wa minkum 🤲'].map(msg => (
                  <button key={msg} onClick={() => setMessage(msg)}
                    className="text-xs px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-full border border-emerald-100 hover:bg-emerald-100 transition-colors">
                    {msg}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Panel - Gift Box Preview */}
          <div className="lg:col-span-2">
            <div className="sticky top-24 space-y-5">
              {/* Gift Box Visual */}
              <div className="bg-white rounded-2xl shadow-card p-6">
                <h2 className="font-bold text-gray-800 mb-4 text-center">🎁 Gift Box Preview</h2>
                
                {/* Box Visual */}
                <div className={`relative rounded-2xl border-2 ${boxStyle.border} bg-gradient-to-br ${boxStyle.bg} p-4 mb-4 min-h-52 gift-drop-zone`}>
                  {/* Ribbon */}
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className={`absolute inset-x-0 top-1/2 h-0.5 ${boxStyle.ribbon} opacity-40`} />
                    <div className={`absolute inset-y-0 left-1/2 w-0.5 ${boxStyle.ribbon} opacity-40`} />
                    <div className={`w-10 h-10 rounded-full ${boxStyle.ribbon} opacity-30 flex items-center justify-center text-white text-xl z-10`}>🎀</div>
                  </div>
                  
                  {selectedItems.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-40 text-center">
                      <div className="text-4xl mb-2 opacity-40">📦</div>
                      <p className="text-gray-400 text-xs">Add items to fill your gift box</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 gap-2 relative z-10">
                      <AnimatePresence>
                        {selectedItems.map((item, i) => (
                          <motion.div key={item.id}
                            initial={{ scale: 0, rotate: -10 }} animate={{ scale: 1, rotate: 0 }}
                            exit={{ scale: 0, rotate: 10 }}
                            className="relative aspect-square rounded-lg overflow-hidden shadow-md cursor-pointer"
                            onClick={() => removeItem(item.id)}>
                            <img src={item.image} alt={item.name} className="w-full h-full object-cover"
                              onError={e => { e.target.src = `https://via.placeholder.com/100x100/ecfdf5/059669`; }} />
                            <div className="absolute inset-0 bg-black/0 hover:bg-black/20 transition-colors flex items-center justify-center opacity-0 hover:opacity-100">
                              <FiX className="text-white" size={18} />
                            </div>
                          </motion.div>
                        ))}
                        {[...Array(MAX_ITEMS - selectedItems.length)].map((_, i) => (
                          <div key={`empty-${i}`} className="aspect-square rounded-lg border-2 border-dashed border-gray-200 flex items-center justify-center">
                            <FiPlus className="text-gray-300" size={16} />
                          </div>
                        ))}
                      </AnimatePresence>
                    </div>
                  )}
                </div>

                {/* Selected Items List */}
                {selectedItems.length > 0 && (
                  <div className="space-y-2 mb-4">
                    {selectedItems.map(item => (
                      <div key={item.id} className="flex items-center gap-2 text-sm">
                        <span className="text-emerald-500">✓</span>
                        <span className="flex-1 text-gray-700 truncate">{item.name}</span>
                        <span className="text-emerald-600 font-semibold">₹${item.price.toLocaleString("en-IN")}</span>
                        <button onClick={() => removeItem(item.id)} className="text-gray-300 hover:text-rose-500">
                          <FiX size={14} />
                        </button>
                      </div>
                    ))}
                    {message && (
                      <div className="mt-2 p-2 bg-amber-50 rounded-lg border border-amber-100 text-xs text-amber-700 italic">
                        💌 "{message}"
                      </div>
                    )}
                  </div>
                )}

                {/* Total */}
                <div className="border-t pt-4">
                  <div className="flex justify-between text-lg font-bold mb-4">
                    <span>Bundle Total</span>
                    <span className="text-emerald-700">${total.toFixed(2)}</span>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={handleSave} disabled={selectedItems.length === 0}
                      className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl border-2 text-sm font-bold transition-all ${
                        saved ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-gray-200 text-gray-700 hover:border-gray-300'
                      } disabled:opacity-40 disabled:cursor-not-allowed`}>
                      {saved ? <><FiCheck size={14} /> Saved!</> : <><FiSave size={14} /> Save</>}
                    </button>
                    <button onClick={handleAddToCart} disabled={selectedItems.length === 0}
                      className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-bold transition-all ${
                        addedToCart ? 'bg-emerald-500 text-white' : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm'
                      } disabled:opacity-40 disabled:cursor-not-allowed`}>
                      {addedToCart ? <><FiCheck size={14} /> Added!</> : <><FiShoppingCart size={14} /> Add Bundle to Cart</>}
                    </button>
                  </div>
                </div>
              </div>

              {/* Tips */}
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4">
                <h3 className="font-bold text-amber-800 text-sm mb-2">💡 Gift Builder Tips</h3>
                <ul className="text-xs text-amber-700 space-y-1">
                  <li>• Add up to 6 items to your gift box</li>
                  <li>• Click items in the box preview to remove them</li>
                  <li>• Save your bundle to continue later</li>
                  <li>• Free Eid wrapping included with every gift box!</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
