import { useEffect, useMemo, useRef, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { X, SlidersHorizontal } from 'lucide-react';
import api from '../utils/api';
import ProductCard, { ProductCardSkeleton } from '../components/ProductCard';
import QuickView from '../components/QuickView';

const CATEGORIES = ['T-Shirts', 'Shirts', 'Jeans', 'Trousers', 'Ethnic', 'Accessories'];
const SIZES = ['S', 'M', 'L', 'XL', 'XXL'];
const COLORS = [
  { name: 'Onyx', hex: '#0A0A0A' }, { name: 'Bone', hex: '#F5F0E8' }, { name: 'Gold', hex: '#C9A84C' },
  { name: 'Olive', hex: '#5b6233' }, { name: 'Wine', hex: '#5e1f24' }, { name: 'Indigo', hex: '#1f2a44' },
  { name: 'Sand', hex: '#d8c9a8' }, { name: 'Charcoal', hex: '#2a2a2a' },
];
const PER_PAGE = 12;

export default function Shop() {
  const { category } = useParams();
  const [search] = useSearchParams();
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [open, setOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const sentinelRef = useRef(null);

  const initial = useMemo(() => ({
    category: category ? [category] : [],
    size: [], color: [],
    minPrice: 0, maxPrice: 7000,
    sort: search.get('sort') || 'newest',
    tag: search.get('tag') ? [search.get('tag')] : [],
    q: search.get('q') || '',
  }), [category, search]);

  const [filters, setFilters] = useState(initial);
  useEffect(() => { setFilters(initial); setPage(1); }, [initial]);

  // Build query params
  const buildParams = (pageNum) => {
    const p = {
      sort: filters.sort,
      minPrice: filters.minPrice,
      maxPrice: filters.maxPrice,
      limit: PER_PAGE,
      page: pageNum,
    };
    if (filters.category.length) p.category = filters.category.join(',');
    if (filters.size.length) p.size = filters.size.join(',');
    if (filters.color.length) p.color = filters.color.join(',');
    if (filters.tag.length) p.tag = filters.tag.join(',');
    if (filters.q) p.q = filters.q;
    return p;
  };

  // First page / filter change
  useEffect(() => {
    setLoading(true);
    setPage(1);
    api.get('/products', { params: buildParams(1) })
      .then(({ data }) => {
        setItems(data.items);
        setTotal(data.total);
        setPages(data.pages);
      })
      .finally(() => setLoading(false));
  }, [filters]);

  // Infinite-scroll: when sentinel is visible, fetch next page
  useEffect(() => {
    const node = sentinelRef.current;
    if (!node) return;
    const obs = new IntersectionObserver(async (entries) => {
      if (!entries[0].isIntersecting) return;
      if (loading || loadingMore) return;
      if (page >= pages) return;
      setLoadingMore(true);
      const next = page + 1;
      try {
        const { data } = await api.get('/products', { params: buildParams(next) });
        setItems(prev => [...prev, ...data.items]);
        setPage(next);
      } finally { setLoadingMore(false); }
    }, { rootMargin: '400px' });
    obs.observe(node);
    return () => obs.disconnect();
  }, [page, pages, loading, loadingMore, filters]);

  const toggle = (key, val) => setFilters(f => ({
    ...f, [key]: f[key].includes(val) ? f[key].filter(v => v !== val) : [...f[key], val],
  }));

  return (
    <div className="container-uc">
      <div className="border-b border-ink-700 pb-6 mb-8">
        <div className="text-xs uppercase tracking-extra text-gold mb-2">Shop</div>
        <h1 className="display text-5xl md:text-7xl leading-none">{category || 'All Pieces'}</h1>
        <p className="text-bone-dim mt-3 max-w-2xl">Discover the latest collection — handpicked, hand-finished.</p>
      </div>

      <div className="flex flex-wrap items-center gap-3 mb-6">
        <button onClick={() => setOpen(true)} className="md:hidden btn-ghost !px-4 !py-2 text-xs">
          <SlidersHorizontal size={14} /> Filters
        </button>
        <span className="text-xs uppercase tracking-extra text-bone-dim">
          {loading ? '...' : `${total} ${total === 1 ? 'piece' : 'pieces'}`}
        </span>
        <select
          value={filters.sort}
          onChange={e => setFilters(f => ({ ...f, sort: e.target.value }))}
          className="ml-auto bg-ink-900 border border-ink-700 text-xs px-3 py-2 uppercase tracking-extra"
        >
          <option value="newest">Newest</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="popular">Popular</option>
        </select>
      </div>

      <div className="grid md:grid-cols-[260px_1fr] gap-8">
        <aside className={`md:block ${open ? 'fixed inset-0 z-50 bg-ink-950 p-6 overflow-y-auto' : 'hidden'}`}>
          {open && (
            <div className="flex justify-between items-center mb-6 md:hidden">
              <h3 className="display text-2xl tracking-extra">Filters</h3>
              <button onClick={() => setOpen(false)}><X /></button>
            </div>
          )}

          <FilterGroup title="Category">
            {CATEGORIES.map(c => (
              <Checkbox key={c} label={c} checked={filters.category.includes(c)} onChange={() => toggle('category', c)} />
            ))}
          </FilterGroup>

          <FilterGroup title="Size">
            <div className="flex flex-wrap gap-2">
              {SIZES.map(s => (
                <button
                  key={s}
                  onClick={() => toggle('size', s)}
                  className={`w-10 h-10 border text-xs uppercase tracking-extra transition ${filters.size.includes(s) ? 'border-gold text-gold bg-gold/10' : 'border-ink-600 hover:border-bone'}`}
                >{s}</button>
              ))}
            </div>
          </FilterGroup>

          <FilterGroup title="Color">
            <div className="flex flex-wrap gap-2">
              {COLORS.map(c => (
                <button
                  key={c.name}
                  onClick={() => toggle('color', c.name)}
                  title={c.name}
                  className={`w-8 h-8 rounded-full border-2 transition ${filters.color.includes(c.name) ? 'border-gold scale-110' : 'border-ink-600'}`}
                  style={{ background: c.hex }}
                />
              ))}
            </div>
          </FilterGroup>

          <FilterGroup title={`Price: ₹${filters.minPrice} – ₹${filters.maxPrice}`}>
            <input
              type="range" min="0" max="7000" step="100"
              value={filters.maxPrice}
              onChange={e => setFilters(f => ({ ...f, maxPrice: Number(e.target.value) }))}
              className="w-full accent-gold"
            />
          </FilterGroup>

          <button
            onClick={() => setFilters({ ...initial, category: [], size: [], color: [], tag: [], minPrice: 0, maxPrice: 7000 })}
            className="text-xs uppercase tracking-extra text-bone-dim hover:text-gold"
          >Clear all filters</button>

          {open && (
            <button onClick={() => setOpen(false)} className="btn-gold w-full mt-6 md:hidden">Show {total} results</button>
          )}
        </aside>

        <div>
          <motion.div layout className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {loading
              ? [...Array(8)].map((_, i) => <ProductCardSkeleton key={i} />)
              : items.length
                ? items.map(p => <ProductCard key={p._id} product={p} onQuickView={setQuickViewProduct} />)
                : <div className="col-span-full text-center py-20 text-bone-dim">No pieces match your filters.</div>
            }
            {loadingMore && [...Array(4)].map((_, i) => <ProductCardSkeleton key={`l-${i}`} />)}
          </motion.div>

          {/* Sentinel for infinite scroll */}
          <div ref={sentinelRef} className="h-px" />

          {!loading && items.length > 0 && page >= pages && (
            <p className="text-center text-xs text-bone-dim uppercase tracking-extra py-12">
              You've seen it all — {total} {total === 1 ? 'piece' : 'pieces'}
            </p>
          )}
        </div>
      </div>

      <QuickView product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />
    </div>
  );
}

function FilterGroup({ title, children }) {
  return (
    <div className="mb-8">
      <h3 className="display tracking-extra text-sm text-gold mb-4">{title}</h3>
      <div className="space-y-2">{children}</div>
    </div>
  );
}

function Checkbox({ label, checked, onChange }) {
  return (
    <label className="flex items-center gap-2 cursor-pointer text-sm hover:text-gold transition">
      <span className={`w-4 h-4 border ${checked ? 'border-gold bg-gold' : 'border-ink-500'} flex items-center justify-center`}>
        {checked && <span className="w-2 h-2 bg-ink-950" />}
      </span>
      <input type="checkbox" checked={checked} onChange={onChange} className="hidden" />
      {label}
    </label>
  );
}
