import { Outlet } from 'react-router-dom';
import { motion } from 'framer-motion';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import AnnouncementBar from '../components/AnnouncementBar.jsx';
import CartDrawer from '../components/CartDrawer.jsx';
import WhatsAppButton from '../components/WhatsAppButton.jsx';
import MobileTabBar from '../components/MobileTabBar.jsx';

export default function StoreLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-ink-950 text-bone selection:bg-gold selection:text-ink-950">
      <AnnouncementBar />
      <Navbar />
      <motion.main
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }}
        className="flex-1 pt-24 md:pt-28 pb-24 md:pb-0"
      >
        <Outlet />
      </motion.main>
      <Footer />
      <CartDrawer />
      <WhatsAppButton />
      <MobileTabBar />
    </div>
  );
}
