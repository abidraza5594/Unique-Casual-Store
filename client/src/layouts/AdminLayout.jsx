import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Package, ShoppingCart, Users, Box, Tag, BarChart3, Settings, LogOut, Store, Menu, X,
} from 'lucide-react';
import { useAuth } from '../store/auth';
import AdminNotifications from '../components/AdminNotifications';

const NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingCart },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/inventory', label: 'Inventory', icon: Box },
  { to: '/admin/coupons', label: 'Coupons', icon: Tag },
  { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!user) nav('/admin/login', { replace: true });
    else if (user.role !== 'admin') nav('/', { replace: true });
  }, [user, nav]);

  // Close drawer on route change
  useEffect(() => { setMobileOpen(false); }, [location.pathname]);

  if (!user || user.role !== 'admin') return null;

  const sidebarContent = (
    <>
      <Link to="/admin" className="display text-2xl tracking-extra px-6 py-6 border-b border-ink-700 block">
        <span className="text-bone">UC</span> <span className="text-gold">Admin</span>
      </Link>
      <nav className="flex-1 p-3 overflow-y-auto">
        {NAV.map(n => (
          <NavLink
            key={n.to} to={n.to} end={n.end}
            className={({ isActive }) => `flex items-center gap-3 px-4 py-3 text-sm transition rounded-sm
              ${isActive ? 'bg-gold/10 text-gold' : 'text-bone-dim hover:text-bone hover:bg-ink-800'}`}
          >
            <n.icon size={16} /> {n.label}
          </NavLink>
        ))}
      </nav>
      <div className="p-4 border-t border-ink-700 text-sm">
        <Link to="/" className="flex items-center gap-2 text-bone-dim hover:text-bone py-2">
          <Store size={14} /> View Storefront
        </Link>
        <button onClick={() => { logout(); nav('/admin/login'); }} className="flex items-center gap-2 text-bone-dim hover:text-gold py-2">
          <LogOut size={14} /> Logout
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-ink-950 md:grid md:grid-cols-[260px_1fr]">
      {/* Desktop sidebar */}
      <aside className="border-r border-ink-700 bg-ink-900 hidden md:flex md:flex-col md:sticky md:top-0 md:h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile top bar */}
      <header className="md:hidden sticky top-0 z-30 bg-ink-900/95 backdrop-blur border-b border-ink-700 flex items-center justify-between px-4 h-14 relative">
        <button onClick={() => setMobileOpen(true)} aria-label="Open menu" className="p-2 -ml-2">
          <Menu size={20} />
        </button>
        <Link to="/admin" className="display text-lg tracking-extra">
          <span className="text-bone">UC</span> <span className="text-gold">Admin</span>
        </Link>
        <div className="flex items-center -mr-2 relative">
          <AdminNotifications />
          <Link to="/" aria-label="Storefront" className="p-2 text-bone-dim hover:text-bone">
            <Store size={18} />
          </Link>
        </div>
      </header>

      {/* Desktop top notification bar (overlay) */}
      <div className="hidden md:flex absolute top-4 right-6 z-30 items-center gap-2">
        <div className="relative"><AdminNotifications /></div>
      </div>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 md:hidden"
            />
            <motion.aside
              initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }}
              transition={{ type: 'tween', duration: 0.3 }}
              className="fixed top-0 left-0 bottom-0 w-72 bg-ink-900 border-r border-ink-700 z-50 md:hidden flex flex-col"
            >
              <button onClick={() => setMobileOpen(false)} aria-label="Close menu" className="absolute top-4 right-4 p-1 text-bone-dim hover:text-gold">
                <X size={20} />
              </button>
              {sidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <main className="p-4 sm:p-6 md:p-10 overflow-x-hidden min-w-0">
        <Outlet />
      </main>
    </div>
  );
}
