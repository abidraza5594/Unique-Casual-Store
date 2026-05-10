import { Link } from 'react-router-dom';
import { Instagram, Facebook, Youtube, Twitter, Linkedin, Hash, MapPin, Phone, Mail } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { useSettings } from '../store/settings';

const SOCIAL_ICONS = {
  instagram: Instagram, facebook: Facebook, youtube: Youtube,
  twitter: Twitter, threads: Hash, linkedin: Linkedin,
};

export default function Footer() {
  const settings = useSettings(s => s.data);
  const [email, setEmail] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return toast.error('Enter a valid email');
    try {
      await api.post('/newsletter/subscribe', { email, source: 'footer' });
      toast.success('Welcome to the family. 10% off in your inbox.');
      setEmail('');
    } catch {
      toast.error('Subscription failed, try again later');
    }
  };

  const socialLinks = Object.entries(settings.social || {}).filter(([, v]) => v);

  return (
    <footer className="bg-ink-900 border-t border-ink-700 mt-20">
      <div className="container-uc py-12 md:py-16 grid sm:grid-cols-2 md:grid-cols-4 gap-10">
        <div className="sm:col-span-2 md:col-span-1">
          <div className="display text-2xl tracking-extra mb-4">
            <span className="text-bone">UNIQUE</span> <span className="text-gold">CASUAL</span>
          </div>
          <p className="text-sm text-bone-dim leading-relaxed">
            Premium menswear from the streets of Navi Mumbai. Established 2012.
            Wear your story.
          </p>
          {socialLinks.length > 0 && (
            <div className="flex gap-4 mt-5 flex-wrap">
              {socialLinks.map(([key, url]) => {
                const Icon = SOCIAL_ICONS[key] || Hash;
                return (
                  <a key={key} href={url} target="_blank" rel="noreferrer" aria-label={key} className="hover:text-gold transition">
                    <Icon size={18} />
                  </a>
                );
              })}
            </div>
          )}
        </div>

        <div>
          <h4 className="display tracking-extra text-gold mb-4 text-sm">Shop</h4>
          <ul className="space-y-2 text-sm text-bone-dim">
            <li><Link className="hover:text-bone link-underline" to="/shop/T-Shirts">T-Shirts</Link></li>
            <li><Link className="hover:text-bone link-underline" to="/shop/Shirts">Shirts</Link></li>
            <li><Link className="hover:text-bone link-underline" to="/shop/Jeans">Jeans</Link></li>
            <li><Link className="hover:text-bone link-underline" to="/shop/Trousers">Trousers</Link></li>
            <li><Link className="hover:text-bone link-underline" to="/shop/Ethnic">Ethnic</Link></li>
            <li><Link className="hover:text-bone link-underline" to="/shop/Accessories">Accessories</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="display tracking-extra text-gold mb-4 text-sm">Help</h4>
          <ul className="space-y-2 text-sm text-bone-dim">
            <li><Link className="hover:text-bone link-underline" to="/size-guide">Size Guide</Link></li>
            <li><Link className="hover:text-bone link-underline" to="/policy/shipping">Shipping & Returns</Link></li>
            <li><Link className="hover:text-bone link-underline" to="/policy/privacy">Privacy Policy</Link></li>
            <li><Link className="hover:text-bone link-underline" to="/contact">Contact Us</Link></li>
            <li><Link className="hover:text-bone link-underline" to="/about">About</Link></li>
          </ul>
        </div>

        <div className="sm:col-span-2 md:col-span-1">
          <h4 className="display tracking-extra text-gold mb-4 text-sm">Visit Our Store</h4>
          <div className="text-sm text-bone-dim space-y-3">
            <p className="flex items-start gap-2"><MapPin size={14} className="text-gold mt-1 shrink-0" />
              Shop No C4, F260, Sector-19,<br/>Airoli, Navi Mumbai,<br/>Maharashtra 400708
            </p>
            <a className="flex items-center gap-2 hover:text-bone" href={`tel:${settings.contactPhone}`}>
              <Phone size={14} className="text-gold" /> {settings.contactPhone}
            </a>
            <p className="flex items-center gap-2"><Mail size={14} className="text-gold" /> {settings.contactEmail}</p>
          </div>

          <form onSubmit={submit} className="mt-5">
            <label className="label">Newsletter</label>
            <div className="flex">
              <input value={email} onChange={e => setEmail(e.target.value)} placeholder="your@email.com" className="input flex-1" />
              <button type="submit" className="btn-gold !px-5">Join</button>
            </div>
          </form>
        </div>
      </div>
      <div className="border-t border-ink-700">
        <div className="container-uc py-5 flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-bone-dim text-center md:text-left">
          <span>© {new Date().getFullYear()} {settings.storeName || 'Unique Casual'}. All rights reserved.</span>
          <span>Made with ❤ in Airoli, Navi Mumbai</span>
        </div>
      </div>
    </footer>
  );
}
