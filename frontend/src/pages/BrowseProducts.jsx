import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, SlidersHorizontal, RotateCcw } from 'lucide-react';
import api from '../api/axios';
import ProductCard from '../components/ProductCard';
import SkeletonCard from '../components/SkeletonCard';
import { formatPrice } from '../utils/helpers';

export default function BrowseProducts() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);

  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
  const [debouncedSearch, setDebouncedSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [availability, setAvailability] = useState(searchParams.get('availability') || '');
  const [maxPrice, setMaxPrice] = useState(Number(searchParams.get('maxPrice')) || 10000);
  const [sort, setSort] = useState(searchParams.get('sort') || 'newest');
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);

  useEffect(() => {
    api.get('/categories').then((res) => setCategories(res.data.data || [])).catch(() => {});
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput);
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const params = { page, limit: 9, sort };
        if (debouncedSearch) params.search = debouncedSearch;
        if (category) params.category = category;
        if (availability) params.availability = availability;
        if (maxPrice < 10000) params.maxPrice = maxPrice;

        setSearchParams(params, { replace: true });
        const res = await api.get('/products', { params });
        setProducts(res.data.data?.products || []);
        setPagination(res.data.data?.pagination || { page: 1, totalPages: 1, total: 0 });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [debouncedSearch, category, availability, maxPrice, sort, page]);

  const resetFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setCategory('');
    setAvailability('');
    setMaxPrice(10000);
    setSort('newest');
    setPage(1);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10"
    >
      <div className="mb-8">
        <p className="text-xs uppercase tracking-[0.25em] text-saffron">Midnight Bazaar Catalogue</p>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ivory mt-1">
          Explore Handcrafted Treasures
        </h1>
      </div>

      {/* Search & Sort Bar */}
      <div className="flex flex-col md:flex-row gap-4 mb-8">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-ivory/50 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search terracotta, indigo, bronze, Madhubani..."
            className="input-dark pl-11"
          />
        </div>
        <select
          value={sort}
          onChange={(e) => {
            setSort(e.target.value);
            setPage(1);
          }}
          className="input-dark md:w-56"
        >
          <option value="newest">Newest Arrivals</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="name_asc">Name: A to Z</option>
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Filter Sidebar */}
        <aside className="lg:col-span-3 space-y-6">
          <div className="glass-card p-5 space-y-6 sticky top-24">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-lg font-semibold flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-saffron" /> Filters
              </h3>
              <button
                onClick={resetFilters}
                className="text-xs text-peacock hover:text-saffron flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" /> Reset
              </button>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-ivory/60 mb-2">
                Category
              </label>
              <div className="space-y-1.5">
                <button
                  onClick={() => {
                    setCategory('');
                    setPage(1);
                  }}
                  className={`w-full text-left text-sm px-3 py-2 rounded-lg transition ${
                    category === '' ? 'bg-saffron/20 text-saffron font-medium' : 'hover:bg-white/5 text-ivory/80'
                  }`}
                >
                  All Categories
                </button>
                {categories.map((c) => (
                  <button
                    key={c._id}
                    onClick={() => {
                      setCategory(c._id);
                      setPage(1);
                    }}
                    className={`w-full text-left text-sm px-3 py-2 rounded-lg transition flex items-center gap-2 ${
                      category === c._id
                        ? 'bg-saffron/20 text-saffron font-medium'
                        : 'hover:bg-white/5 text-ivory/80'
                    }`}
                  >
                    <span>{c.icon}</span>
                    <span className="truncate">{c.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-2">
                <span className="uppercase tracking-wider text-ivory/60">Max Price</span>
                <span className="text-saffron font-semibold">
                  {maxPrice >= 10000 ? 'Any' : formatPrice(maxPrice)}
                </span>
              </div>
              <input
                type="range"
                min={500}
                max={10000}
                step={250}
                value={maxPrice}
                onChange={(e) => {
                  setMaxPrice(Number(e.target.value));
                  setPage(1);
                }}
                className="w-full accent-saffron cursor-pointer"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-ivory/60 mb-2">
                Availability
              </label>
              <select
                value={availability}
                onChange={(e) => {
                  setAvailability(e.target.value);
                  setPage(1);
                }}
                className="input-dark text-sm"
              >
                <option value="">All Statuses</option>
                <option value="in_stock">In Stock</option>
                <option value="made_to_order">Made to Order</option>
                <option value="out_of_stock">Out of Stock</option>
              </select>
            </div>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          <div className="flex justify-between items-center mb-4 text-sm text-ivory/60">
            <span>
              Showing <strong className="text-ivory">{products.length}</strong> of{' '}
              <strong className="text-ivory">{pagination.total}</strong> crafts
            </span>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="glass-card p-12 text-center">
              <p className="font-serif text-xl text-ivory">No crafts match your filters.</p>
              <p className="text-sm text-ivory/60 mt-2">Try widening your price range or clearing filters.</p>
              <button onClick={resetFilters} className="btn-saffron mt-5 text-sm">
                Reset Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {products.map((prod, idx) => (
                  <ProductCard key={prod._id} product={prod} index={idx} />
                ))}
              </div>

              {pagination.totalPages > 1 && (
                <div className="flex justify-center items-center gap-2 mt-10">
                  <button
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                    className="btn-outline py-2 px-4 text-sm disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <span className="text-sm text-ivory/75 px-3">
                    Page {pagination.page} of {pagination.totalPages}
                  </span>
                  <button
                    disabled={page >= pagination.totalPages}
                    onClick={() => setPage((p) => p + 1)}
                    className="btn-outline py-2 px-4 text-sm disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </motion.div>
  );
}