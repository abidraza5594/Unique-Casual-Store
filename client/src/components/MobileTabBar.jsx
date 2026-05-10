import { NavLink } from 'react-router-dom';
import { Home, ShoppingBag, Heart, User, Search } from 'lucide-react';
import { useCart } from '../store/cart';

const tabs = [
  { to: '/', icon: Home, label: 'Home' },
  { to: '/shop', icon: Search, label: 'Shop' },
  { to: '/cart', icon: ShoppingBag, label: 'Cart' },
  { to: '/wishlist', icon: Heart, label: 'Wishlist' },
  { to: '/account', icon: User, label: 'Account' },
];

export default function MobileTabBar() {
  const cartCount = useCart(s => s.count());
  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-ink-900/95 backdrop-blur-lg border-t border-ink-700 pb-[env(safe-area-inset-bottom)]">
      <ul className="flex justify-around">
        {tabs.map(({ to, icon: Icon, label }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={to === '/'}
              className={({ isActive }) => `flex flex-col items-center gap-0.5 py-3 px-3 text-[10px] uppercase tracking-extra ${isActive ? 'text-gold' : 'text-bone-dim'}`}
            >
              <span className="relative">
                <Icon size={20} />
                {to === '/cart' && cartCount > 0 && (
                  <span className="absolute -top-1 -right-2 bg-gold text-ink-950 text-[9px] w-3.5 h-3.5 rounded-full flex items-center justify-center font-semibold">{cartCount}</span>
                )}
              </span>
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
