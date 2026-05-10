import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ShoppingBag, Heart, User, Menu, X } from 'lucide-react';
import api from '../utils/api';
import { useCart } from '../store/cart';
import { useAuth } from '../store/auth';
import useBodyLock from '../hooks/useBodyLock';

const NAV = [
  { to: '/shop', label: 'Shop' },
  { to: '/shop/T-Shirts', label: 'T-Shirts' },
  { to: '/shop/Shirts', label: 'Shirts' },
  { to: '/shop/Jeans', label: 'Jeans' },
  { to: '/shop/Ethnic', label: 'Ethnic' },
  { to: '/about', label: 'Story' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [openSearch, setOpenSearch] = useState(false);
  const [openMenu, setOpenMenu] = useState(false);
  const [q, setQ] = useState('');
  const [suggest, setSuggest] = useState([]);
  const cartCount = useCart(s => s.count());
  const openCart = useCart(s => s.open);
  const { user } = useAuth();
  const nav = useNavigate();

  useBodyLock(openMenu || openSearch);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!q) { setSuggest([]); return; }
    const t = setTimeout(async () => {
      try { const { data } = await api.get('/products/suggest', { params: { q } }); setSuggest(data.items); }
      catch {}
    }, 200);
    return () => clearTimeout(t);
  }, [q]);

  return (
    <header className={`fixed top-7 left-0 right-0 z-40 transition-all ${scrolled ? 'bg-ink-950/85 backdrop-blur-lg border-b border-ink-700' : 'bg-transparent'}`}>
      <div className="container-uc flex items-center justify-between h-16 md:h-20">
        <button className="md:hidden text-bone" onClick={() => setOpenMenu(true)} aria-label="Menu">
          <Menu size={22} />
        </button>

        <Link to="/" className="display text-2xl md:text-3xl tracking-extra">
          <span className="text-bone">UNIQUE</span> <span className="text-gold">CASUAL</span>
        </Link>

        <nav className="hidden md:flex items-center gap-7">
          {NAV.map(n => (
            <NavLink
              key={n.to} to={n.to}
              className={({ isActive }) => `text-xs uppercase tracking-extra link-underline ${isActive ? 'text-gold' : 'text-bone-dim hover:text-bone'}`}
              end={n.to === '/shop'}
            >
              {n.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-3 md:gap-4">
          <button onClick={() => setOpenSearch(true)} aria-label="Search" className="hover:text-gold transition-colors"><Search size={18} /></button>
          <Link to="/wishlist" className="hidden md:inline-flex hover:text-gold transition-colors" aria-label="Wishlist"><Heart size={18} /></Link>
          <Link to={user ? '/account' : '/login'} className="hidden md:inline-flex hover:text-gold transition-colors" aria-label="Account"><User size={18} /></Link>
          <button onClick={openCart} className="relative hover:text-gold transition-colors" aria-label="Cart">
            <ShoppingBag size={18} />
            <AnimatePresence>
              {cartCount > 0 && (
                <motion.span
                  key={cartCount}
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.5, opacity: 0 }}
                  className="absolute -top-2 -right-2 bg-gold text-ink-950 text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-semibold"
                >
                  {cartCount}
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
      </div>

      {/* Search overlay */}
      <AnimatePresence>
        {openSearch && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-ink-950/95 backdrop-blur-md z-50"
            onClick={() => setOpenSearch(false)}
          >
            <motion.div
              initial={{ y: -20 }} animate={{ y: 0 }} exit={{ y: -20 }}
              className="container-uc pt-32"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-center gap-3 border-b-2 border-gold pb-3">
                <Search size={22} className="text-gold" />
                <input
                  autoFocus
                  value={q}
                  onChange={e => setQ(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter' && q.trim()) { setOpenSearch(false); nav(`/shop?q=${encodeURIComponent(q)}`); } }}
                  placeholder="What are you looking for?"
                  className="flex-1 bg-transparent text-2xl md:text-4xl display tracking-extra focus:outline-none placeholder:text-bone/30"
                />
                <button onClick={() => setOpenSearch(false)}><X size={22} /></button>
              </div>
              {suggest.length > 0 && (
                <div className="mt-6 grid grid-cols-2 md:grid-cols-3 gap-4">
                  {suggest.map(s => (
                    <Link key={s._id} to={`/product/${s.slug}`} onClick={() => setOpenSearch(false)} className="flex gap-3 items-center p-3 hover:bg-ink-800 transition">
                      <img src={s.images?.[0]} alt="" className="w-14 h-16 object-cover" />
                      <div>
                        <div className="text-sm">{s.name}</div>
                        <div className="text-xs text-gold">₹{s.price}</div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
              <div className="mt-6 text-xs uppercase tracking-extra text-bone-dim">
                Try: tee, denim, kurta, bomber
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile menu */}
      <AnimatePresence>
        {openMenu && (
          <motion.div
            initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }}
            transition={{ type: 'tween', duration: 0.35 }}
            className="fixed inset-0 z-[60] bg-ink-950 md:hidden flex flex-col overflow-y-auto overscroll-contain"
          >
            <div className="flex justify-between items-center p-5 border-b border-ink-700 sticky top-0 bg-ink-950 z-10">
              <span className="display text-2xl"><span className="text-bone">UNIQUE</span> <span className="text-gold">CASUAL</span></span>
              <button onClick={() => setOpenMenu(false)} aria-label="Close menu"><X /></button>
            </div>
            <div className="flex-1 p-6 flex flex-col gap-4">
              {NAV.map(n => (
                <NavLink key={n.to} to={n.to} onClick={() => setOpenMenu(false)} className="display text-3xl tracking-extra text-bone hover:text-gold transition">
                  {n.label}
                </NavLink>
              ))}
              <hr className="border-ink-700 my-4" />
              <Link to={user ? '/account' : '/login'} onClick={() => setOpenMenu(false)} className="text-sm uppercase tracking-extra">{user ? 'My account' : 'Login / Signup'}</Link>
              <Link to="/wishlist" onClick={() => setOpenMenu(false)} className="text-sm uppercase tracking-extra">Wishlist</Link>
              <a href="tel:08828155875" className="text-sm uppercase tracking-extra">Call Store</a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
