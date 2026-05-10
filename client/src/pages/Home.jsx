import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, MapPin, Star, Quote } from 'lucide-react';
import api from '../utils/api';
import ProductCard, { ProductCardSkeleton } from '../components/ProductCard';

const HERO_BG = 'https://images.unsplash.com/photo-1520975916090-3105956dac38?auto=format&fit=crop&w=1800&q=80';

export default function Home() {
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], [0, 200]);
  const opacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  const [featured, setFeatured] = useState([]);
  const [bestSellers, setBestSellers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [a, b] = await Promise.all([
          api.get('/products', { params: { tag: 'new', limit: 8 } }),
          api.get('/products', { params: { tag: 'best-seller', limit: 8 } }),
        ]);
        setFeatured(a.data.items);
        setBestSellers(b.data.items);
      } finally { setLoading(false); }
    })();
  }, []);

  return (
    <>
      {/* HERO */}
      <section ref={heroRef} className="relative h-[92vh] min-h-[640px] -mt-24 md:-mt-28 overflow-hidden">
        <motion.div style={{ y }} className="absolute inset-0">
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${HERO_BG})` }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-ink-950/40 via-ink-950/70 to-ink-950" />
          <div className="absolute inset-0 grain" />
        </motion.div>

        <motion.div style={{ opacity }} className="relative z-10 container-uc h-full flex flex-col justify-end pb-24">
          <div className="max-w-3xl">
            <motion.div
              initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="inline-flex items-center gap-2 mb-6 px-3 py-1 border border-gold/40 text-gold text-[11px] uppercase tracking-extra"
            >
              <span className="w-1.5 h-1.5 bg-gold rounded-full animate-pulse" />
              Drop 04 — Now Live
            </motion.div>

            <h1 className="display text-[18vw] md:text-[10vw] leading-[0.85] tracking-tight">
              {'WEAR YOUR'.split('').map((ch, i) => (
                <motion.span
                  key={`a-${i}`} className="inline-block"
                  initial={{ y: '110%', opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.05 * i, duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
                >{ch === ' ' ? ' ' : ch}</motion.span>
              ))}
              <br />
              <span className="text-gold">
                {'STORY'.split('').map((ch, i) => (
                  <motion.span
                    key={`b-${i}`} className="inline-block"
                    initial={{ y: '110%', opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.5 + 0.06 * i, duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
                  >{ch}</motion.span>
                ))}
              </span>
            </h1>

            <motion.p
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }}
              className="text-bone-dim mt-6 max-w-md"
            >
              Heritage menswear, handcrafted in Mumbai. From street to ceremony — built for the man who writes his own narrative.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.2 }}
              className="flex gap-3 mt-8"
            >
              <Link to="/shop" className="btn-gold group">
                Shop Now <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link to="/about" className="btn-ghost">Our Story</Link>
            </motion.div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.6 }}
          className="absolute bottom-6 left-0 right-0 flex justify-center text-[10px] uppercase tracking-extra text-bone-dim z-10"
        >
          <span className="animate-float">scroll ↓</span>
        </motion.div>
      </section>

      {/* COLLECTIONS */}
      <section className="container-uc py-20 md:py-28">
        <SectionHeading kicker="Collections" title="Find Your Drop" />
        <div className="grid md:grid-cols-3 gap-4 mt-10">
          {[
            { title: 'New Arrivals', img: 'https://images.unsplash.com/photo-1490578474895-699cd4e2cf59?auto=format&fit=crop&w=900&q=80', to: '/shop?tag=new' },
            { title: 'Best Sellers', img: 'https://images.unsplash.com/photo-1542327897-d73f4005b533?auto=format&fit=crop&w=900&q=80', to: '/shop?tag=best-seller' },
            { title: 'Sale', img: 'https://images.unsplash.com/photo-1495121605193-b116b5b9c5fe?auto=format&fit=crop&w=900&q=80', to: '/shop?tag=sale' },
          ].map((c, i) => (
            <Link key={c.title} to={c.to} className="relative group overflow-hidden aspect-[3/4] block">
              <motion.img
                src={c.img} alt={c.title}
                initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/30 to-transparent" />
              <div className="absolute inset-x-6 bottom-6">
                <div className="display text-3xl md:text-4xl">{c.title}</div>
                <div className="mt-2 inline-flex items-center gap-2 text-gold text-xs uppercase tracking-extra">
                  Explore <ArrowRight size={14} className="group-hover:translate-x-1 transition" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* NEW ARRIVALS — drag carousel */}
      <section className="py-20 md:py-28 bg-ink-900/60">
        <div className="container-uc">
          <div className="flex items-end justify-between mb-10">
            <SectionHeading kicker="Just Dropped" title="New Arrivals" inline />
            <Link to="/shop?tag=new" className="hidden md:inline-flex link-underline text-xs uppercase tracking-extra text-gold">
              View All →
            </Link>
          </div>
        </div>
        <DragCarousel>
          {loading
            ? [...Array(6)].map((_, i) => <div key={i} className="w-[260px] md:w-[320px] shrink-0"><ProductCardSkeleton /></div>)
            : featured.map(p => <div key={p._id} className="w-[260px] md:w-[320px] shrink-0"><ProductCard product={p} /></div>)
          }
        </DragCarousel>
      </section>

      {/* OUR STORY */}
      <section className="container-uc py-20 md:py-32 grid md:grid-cols-2 gap-12 items-center">
        <motion.img
          src="https://images.unsplash.com/photo-1516762689617-e1cffcef479d?auto=format&fit=crop&w=900&q=80"
          alt="Store"
          initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="aspect-[4/5] object-cover"
        />
        <div>
          <div className="text-xs uppercase tracking-extra text-gold mb-3">Since 2012</div>
          <h2 className="display text-5xl md:text-7xl leading-[0.9] mb-6">A small shop.<br/>A loud <span className="text-gold">voice.</span></h2>
          <p className="text-bone-dim leading-relaxed mb-4">
            Born inside a corner unit in Sector 19, Airoli, Unique Casual was started by craftsmen
            who refused to follow trends. We make clothes for the man who walks his own line —
            from college labs to wedding floors.
          </p>
          <p className="text-bone-dim leading-relaxed mb-8">
            Every piece is cut, sewn, and finished by hand. Every story we wear, we earn.
          </p>
          <div className="flex gap-3">
            <Link to="/about" className="btn-gold">Read Our Story</Link>
            <Link to="/contact" className="btn-ghost">Visit Store</Link>
          </div>
        </div>
      </section>

      {/* BEST SELLERS GRID */}
      <section className="container-uc py-20 md:py-28">
        <SectionHeading kicker="Hall of Fame" title="Best Sellers" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 mt-10">
          {loading
            ? [...Array(8)].map((_, i) => <ProductCardSkeleton key={i} />)
            : bestSellers.map(p => <ProductCard key={p._id} product={p} />)
          }
        </div>
      </section>

      {/* INSTAGRAM GRID */}
      <section className="bg-ink-900/60 py-20">
        <div className="container-uc">
          <SectionHeading kicker="@uniquecasual" title="Lived In, Worn Out" />
          <div className="grid grid-cols-3 md:grid-cols-6 gap-2 mt-10">
            {[
              'photo-1521572163474-6864f9cf17ab',
              'photo-1520975916090-3105956dac38',
              'photo-1490578474895-699cd4e2cf59',
              'photo-1495121605193-b116b5b9c5fe',
              'photo-1542327897-d73f4005b533',
              'photo-1507003211169-0a1dd7228f2d',
            ].map((id, i) => (
              <a
                key={i} href="https://instagram.com" target="_blank" rel="noreferrer"
                className="aspect-square overflow-hidden block group relative"
              >
                <img
                  src={`https://images.unsplash.com/${id}?auto=format&fit=crop&w=400&q=80`}
                  alt=""
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-ink-950/0 group-hover:bg-ink-950/40 transition flex items-center justify-center opacity-0 group-hover:opacity-100">
                  <span className="text-gold text-xs uppercase tracking-extra">View</span>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <Testimonials />

      {/* MAP / VISIT */}
      <section className="container-uc py-20 md:py-28 grid md:grid-cols-2 gap-8 items-stretch">
        <div>
          <SectionHeading kicker="Find Us" title="Visit Our Flagship" />
          <p className="text-bone-dim mt-6 leading-relaxed">
            Step into our store at Sector 19, Airoli — the original drop point.
            Try on, take stock, share a chai with the team.
          </p>
          <div className="mt-8 space-y-3 text-sm">
            <p className="flex items-start gap-3"><MapPin size={18} className="text-gold mt-0.5 shrink-0" /> Shop No C4, F260, Sector-19, Airoli, Navi Mumbai, Maharashtra 400708</p>
            <p className="text-bone-dim">Mon – Sun · 11:00 AM – 10:00 PM</p>
            <a className="inline-block text-gold link-underline" href="tel:08828155875">+91 7738744275</a>
          </div>
          <div className="mt-8 flex gap-3">
            <a className="btn-gold" href="https://www.google.com/maps/search/?api=1&query=Unique+Casual+Sector+19+Airoli" target="_blank" rel="noreferrer">Get Directions</a>
            <a className="btn-ghost" href="https://wa.me/918828155875">WhatsApp Us</a>
          </div>
        </div>
        <div className="aspect-square md:aspect-auto min-h-[360px]">
          <iframe
            title="Store Map"
            className="w-full h-full grayscale-[20%] contrast-110"
            src="https://www.google.com/maps?q=Sector+19+Airoli+Navi+Mumbai+400708&output=embed"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </section>
    </>
  );
}

function SectionHeading({ kicker, title, inline = false }) {
  return (
    <div className={inline ? '' : 'text-center'}>
      <div className="text-xs uppercase tracking-extra text-gold mb-2">{kicker}</div>
      <h2 className="display text-4xl md:text-6xl leading-none">{title}</h2>
    </div>
  );
}

function DragCarousel({ children }) {
  const ref = useRef(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    setWidth(el.scrollWidth - el.clientWidth);
  }, [children]);
  return (
    <motion.div ref={ref} className="overflow-x-auto no-scrollbar cursor-grab active:cursor-grabbing">
      <motion.div
        drag="x"
        dragConstraints={{ right: 0, left: -width }}
        className="flex gap-4 md:gap-6 px-5 md:px-8"
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

function Testimonials() {
  const items = [
    { name: 'Rohit P.', text: 'The fits are insane. Linen shirt drapes like couture. Best Indian streetwear brand right now.' },
    { name: 'Karan M.', text: 'Bought my wedding kurta here. Compliments for weeks. The hand-embroidery is real.' },
    { name: 'Aditya S.', text: 'Walked in to browse, walked out with three pieces. Staff knows menswear.' },
  ];
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setIdx(i => (i + 1) % items.length), 5000);
    return () => clearInterval(t);
  }, []);
  return (
    <section className="container-uc py-20 md:py-28">
      <div className="text-center max-w-3xl mx-auto">
        <Quote size={32} className="text-gold mx-auto mb-6" />
        <motion.blockquote
          key={idx}
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
          className="display text-3xl md:text-5xl leading-tight"
        >
          "{items[idx].text}"
        </motion.blockquote>
        <div className="mt-8">
          <div className="flex gap-1 justify-center text-gold mb-2">{[...Array(5)].map((_, i) => <Star key={i} size={14} fill="#C9A84C" />)}</div>
          <div className="text-xs uppercase tracking-extra text-bone-dim">— {items[idx].name}</div>
        </div>
        <div className="flex gap-2 mt-6 justify-center">
          {items.map((_, i) => (
            <button key={i} onClick={() => setIdx(i)} className={`h-1 transition-all ${i === idx ? 'w-8 bg-gold' : 'w-4 bg-ink-600'}`} />
          ))}
        </div>
      </div>
    </section>
  );
}
