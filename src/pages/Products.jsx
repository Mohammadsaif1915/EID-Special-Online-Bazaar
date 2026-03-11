import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiFilter, FiX, FiSearch, FiChevronDown } from 'react-icons/fi';
import { productsAPI } from '../api/store';
import ProductCard from '../components/ProductCard';

const CATS = ['all', 'kurtas', 'armani kurta', 'trending kurtas', 'ittar', 'perfumes'];

export default function Products() {
  const [params] = useSearchParams();
  const [search, setSearch] = useState(params.get('search') || '');
  const [category, setCategory] = useState(params.get('category') || 'all');
  const [sort, setSort] = useState('popular');
  const [priceRange, setPriceRange] = useState([0, 6000]);
  const [minRating, setMinRating] = useState(0);
  const [filterOpen, setFilterOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [allProducts, setAllProducts] = useState([]);
  const PER_PAGE = 12;

  useEffect(() => {
    setAllProducts(productsAPI.getAll());
  }, []);

  useEffect(() => {
    if (params.get('category')) setCategory(params.get('category'));
    if (params.get('search')) setSearch(params.get('search'));
  }, [params]);

  const isNew = params.get('filter') === 'new';
  const isDeals = params.get('filter') === 'deals';

  const { products: paginated, total, hasMore } = productsAPI.filter({
    category, search, minPrice: priceRange[0], maxPrice: priceRange[1],
    minRating, isNew, isDeals, sort, page, perPage: PER_PAGE
  });

  return (
    <div className="pt-16 min-h-screen bg-gray-50">
      <div className="bg-emerald-800 text-white py-10 islamic-pattern">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <h1 className="font-display text-3xl font-bold mb-2">Shop Eid Collection</h1>
          <p className="text-emerald-200 text-sm">{total} products available</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Search & Controls */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <FiSearch className="absolute left-3.5 top-3.5 text-gray-400" size={16} />
            <input
              value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search kurtas, attars, perfumes..."
              className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-emerald-400 focus:outline-none text-sm bg-white"
            />
          </div>
          <select value={sort} onChange={e => setSort(e.target.value)}
            className="px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-emerald-400 focus:outline-none text-sm bg-white font-semibold">
            <option value="popular">Most Popular</option>
            <option value="low">Price: Low to High</option>
            <option value="high">Price: High to Low</option>
            <option value="rating">Top Rated</option>
            <option value="discount">Best Discount</option>
          </select>
          <button onClick={() => setFilterOpen(!filterOpen)}
            className="flex items-center gap-2 px-5 py-3 border-2 border-gray-200 rounded-xl bg-white font-semibold text-sm hover:border-emerald-400 transition-colors">
            <FiFilter size={16} /> Filters
          </button>
        </div>

        {/* Category tabs */}
        <div className="flex gap-2 flex-wrap mb-6">
          {CATS.map(cat => (
            <button key={cat} onClick={() => { setCategory(cat); setPage(1); }}
              className={`px-4 py-2 rounded-full text-sm font-semibold transition-all capitalize ${
                category === cat
                  ? 'bg-emerald-600 text-white shadow'
                  : 'bg-white text-gray-600 border border-gray-200 hover:border-emerald-400 hover:text-emerald-700'
              }`}>
              {cat === 'all' ? 'All Categories' : cat}
            </button>
          ))}
        </div>

        {/* Filter Panel */}
        <AnimatePresence>
          {filterOpen && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }} className="overflow-hidden mb-6">
              <div className="bg-white border border-gray-200 rounded-2xl p-6 grid sm:grid-cols-2 gap-6">
                <div>
                  <label className="text-sm font-bold text-gray-700 mb-2 block">Price Range: ₹{priceRange[0]} – ₹{priceRange[1]}</label>
                  <input type="range" min="0" max="6000" step="100" value={priceRange[1]}
                    onChange={e => setPriceRange([priceRange[0], Number(e.target.value)])}
                    className="w-full" />
                </div>
                <div>
                  <label className="text-sm font-bold text-gray-700 mb-2 block">Min Rating: {minRating}★</label>
                  <div className="flex gap-2">
                    {[0, 3, 4, 4.5].map(r => (
                      <button key={r} onClick={() => setMinRating(r)}
                        className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-all ${minRating === r ? 'bg-amber-400 text-amber-900' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                        {r === 0 ? 'All' : `${r}+`}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Products grid */}
        {paginated.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="font-display text-xl font-bold text-gray-800 mb-2">No products found</h3>
            <p className="text-gray-500 text-sm">Try adjusting your filters</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
              {paginated.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
            </div>
            {hasMore && (
              <div className="text-center mt-10">
                <button onClick={() => setPage(p => p + 1)}
                  className="px-8 py-3 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition-colors">
                  Load More
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
