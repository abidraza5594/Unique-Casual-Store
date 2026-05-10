import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, ShoppingBag, Truck, ShieldCheck, RotateCcw, ChevronDown, Eye } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { useCart } from '../store/cart';
import { useWishlist } from '../store/wishlist';
import { inr } from '../utils/format';
import ProductCard from '../components/ProductCard';
import SafeImage from '../components/SafeImage';
import SEO from '../components/SEO';

const STREET_VIEW = 'https://www.google.com/local/place/fid/0x3be7bf50ca76d135:0xca279574da018f32/photosphere?iu=https://streetviewpixels-pa.googleapis.com/v1/thumbnail?panoid%3DxhK2QrOjVwyKNb3uORs9-w%26cb_client%3Dlu.gallery.gps%26w%3D160%26h%3D106%26yaw%3D312.6598%26pitch%3D0%26thumbfov%3D100&ik=CAISFnhoSzJRk9qVnd5S05iM3VPUnM5LXc%3D';

export default function ProductPage() {
  const { slug } = useParams();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [active, setActive] = useState(0);
  const [size, setSize] = useState('');
  const [color, setColor] = useState('');
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState('description');
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [pin, setPin] = useState('');
  const [pinResult, setPinResult] = useState(null);
  const add = useCart(s => s.add);
  const openCart = useCart(s => s.open);
  const { has, toggle } = useWishlist();

  // Hover zoom
  const imgWrapRef = useRef(null);
  const [zoomPos, setZoomPos] = useState({ x: 50, y: 50 });
  const [zooming, setZooming] = useState(false);

  useEffect(() => {
    setProduct(null);
    api.get(`/products/slug/${slug}`).then(({ data }) => {
      setProduct(data.product);
      setSize(data.product.variants?.find(v => v.stock > 0)?.size || '');
      setColor(data.product.colors?.[0]?.name || '');
      api.get(`/products/${data.product._id}/related`).then(r => setRelated(r.data.items));
    }).catch(() => toast.error('Product not found'));
  }, [slug]);

  // When color changes, if it has its own image, switch active gallery to that image index
  useEffect(() => {
    if (!product || !color) return;
    const c = product.colors?.find(x => x.name === color);
    if (c?.image) {
      const idx = product.images.indexOf(c.image);
      if (idx >= 0) setActive(idx);
    }
  }, [color, product]);

  if (!product) {
    return (
      <div className="container-uc grid md:grid-cols-2 gap-10">
        <div className="aspect-[4/5] skel" />
        <div className="space-y-4">
          <div className="h-10 w-3/4 skel" />
          <div className="h-5 w-1/3 skel" />
          <div className="h-32 skel" />
        </div>
      </div>
    );
  }

  const variant = product.variants?.find(v => v.size === size);
  const stockForSize = variant?.stock ?? 0;
  const totalStock = product.variants?.reduce((s, v) => s + v.stock, 0) || 0;
  const inStock = totalStock > 0;

  const onAddToCart = () => {
    if (!inStock) return toast.error('Out of stock');
    if (!size) return toast.error('Please choose a size');
    if (qty > stockForSize) return toast.error(`Only ${stockForSize} left in size ${size}`);
    add({
      product: product._id,
      name: product.name,
      image: product.images[0],
      size, color, price: product.price, quantity: qty,
      maxStock: stockForSize,
    });
    toast.success('Added to bag');
  };

  const onBuyNow = () => { onAddToCart(); openCart(); };

  const onCheckPincode = async () => {
    if (!/^\d{6}$/.test(pin)) return toast.error('Enter a valid 6-digit pincode');
    try {
      const { data } = await api.get(`/users/deliverable/${pin}`);
      setPinResult(data);
    } catch { setPinResult({ deliverable: false }); }
  };

  const onMouseMove = (e) => {
    const r = imgWrapRef.current?.getBoundingClientRect();
    if (!r) return;
    const x = ((e.clientX - r.left) / r.width) * 100;
    const y = ((e.clientY - r.top) / r.height) * 100;
    setZoomPos({ x: Math.max(0, Math.min(100, x)), y: Math.max(0, Math.min(100, y)) });
  };

  return (
    <div className="container-uc">
      <SEO
        title={`${product.name} — Unique Casual`}
        description={product.description}
        image={product.images?.[0]}
      />

      <div className="grid md:grid-cols-2 gap-10 lg:gap-16">
        {/* Gallery */}
        <div className="md:sticky md:top-32 self-start">
          <div
            ref={imgWrapRef}
            onMouseEnter={() => setZooming(true)}
            onMouseLeave={() => setZooming(false)}
            onMouseMove={onMouseMove}
            className="relative aspect-[4/5] overflow-hidden bg-ink-800 group"
          >
            <motion.div
              key={active}
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}
              className="w-full h-full bg-no-repeat bg-cover transition-transform duration-200"
              style={{
                backgroundImage: `url(${product.images[active]})`,
                backgroundSize: zooming ? '200%' : 'cover',
                backgroundPosition: zooming ? `${zoomPos.x}% ${zoomPos.y}%` : 'center',
              }}
            />
            <a href={STREET_VIEW} target="_blank" rel="noreferrer" className="absolute bottom-4 right-4 px-3 py-2 bg-ink-950/80 backdrop-blur text-xs uppercase tracking-extra text-gold flex items-center gap-2 hover:bg-ink-950">
              <Eye size={14} /> 360° View
            </a>
            {!inStock && (
              <div className="absolute top-4 left-4 px-3 py-1.5 bg-ink-950 text-red-400 border border-red-400 text-xs uppercase tracking-extra">
                Sold Out
              </div>
            )}
          </div>
          <div className="grid grid-cols-4 gap-2 mt-3">
            {product.images.map((img, i) => (
              <button key={i} onClick={() => setActive(i)} className={`aspect-square overflow-hidden border ${i === active ? 'border-gold' : 'border-ink-700'}`}>
                <SafeImage src={img} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* Info */}
        <div>
          {product.tags?.[0] && (
            <span className="badge bg-gold text-ink-950">{product.tags[0]}</span>
          )}
          <h1 className="display text-4xl md:text-6xl leading-none mt-4">{product.name}</h1>

          <div className="flex items-baseline gap-3 mt-4 flex-wrap">
            <span className="text-3xl text-gold display">{inr(product.price)}</span>
            {product.mrp > product.price && (
              <>
                <span className="text-bone-dim line-through">{inr(product.mrp)}</span>
                <span className="text-green-400 text-xs uppercase tracking-extra">
                  {Math.round(((product.mrp - product.price) / product.mrp) * 100)}% off
                </span>
              </>
            )}
          </div>
          <p className="text-xs text-bone-dim mt-1">Inclusive of all taxes</p>

          {/* Color */}
          {product.colors?.length > 0 && (
            <div className="mt-8">
              <div className="label">Color · <span className="text-bone">{color}</span></div>
              <div className="flex gap-2 flex-wrap">
                {product.colors.map(c => (
                  <button
                    key={c.name} onClick={() => setColor(c.name)}
                    title={c.name}
                    className={`w-9 h-9 rounded-full border-2 ${color === c.name ? 'border-gold scale-110' : 'border-ink-600'} transition`}
                    style={{ background: c.hex }}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Size */}
          <div className="mt-8">
            <div className="flex justify-between items-end mb-2">
              <span className="label !mb-0">Size {variant && variant.stock <= 5 && variant.stock > 0 && <span className="text-red-400 normal-case ml-2">Only {variant.stock} left!</span>}</span>
              <button onClick={() => setShowSizeGuide(true)} className="text-xs uppercase tracking-extra text-gold link-underline">Size Guide</button>
            </div>
            <div className="flex flex-wrap gap-2">
              {product.variants?.map(v => (
                <button
                  key={v.size} onClick={() => v.stock > 0 && setSize(v.size)} disabled={v.stock <= 0}
                  className={`min-w-[3rem] px-3 py-2 border text-sm uppercase tracking-extra transition
                    ${size === v.size ? 'border-gold bg-gold/10 text-gold' : 'border-ink-600'}
                    ${v.stock <= 0 ? 'opacity-30 line-through cursor-not-allowed' : 'hover:border-bone'}
                  `}
                >{v.size}</button>
              ))}
            </div>
          </div>

          {/* Quantity */}
          <div className="mt-8">
            <div className="label">Quantity</div>
            <div className="flex items-center gap-3">
              <button onClick={() => setQty(q => Math.max(1, q - 1))} className="w-10 h-10 border border-ink-600 hover:border-gold">−</button>
              <span className="w-10 text-center">{qty}</span>
              <button onClick={() => setQty(q => Math.min(stockForSize || 10, q + 1))} className="w-10 h-10 border border-ink-600 hover:border-gold">+</button>
            </div>
          </div>

          {/* CTAs */}
          <div className="mt-8 grid grid-cols-2 gap-3">
            <motion.button
              whileTap={{ scale: 0.98 }} onClick={onAddToCart} disabled={!inStock}
              className={`btn-dark border-gold text-gold transition flex items-center justify-center gap-2 ${!inStock ? 'opacity-40 cursor-not-allowed' : 'hover:bg-gold hover:text-ink-950'}`}
            >
              <ShoppingBag size={16} /> {inStock ? 'Add to Bag' : 'Sold Out'}
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.98 }} onClick={onBuyNow} disabled={!inStock}
              className={`btn-gold ${!inStock ? 'opacity-40 cursor-not-allowed' : ''}`}
            >
              Buy Now
            </motion.button>
          </div>
          <button onClick={() => toggle(product._id)} className="mt-3 inline-flex items-center gap-2 text-sm text-bone-dim hover:text-gold">
            <Heart size={16} className={has(product._id) ? 'fill-gold text-gold' : ''} /> {has(product._id) ? 'In your wishlist' : 'Add to wishlist'}
          </button>

          {/* Pincode */}
          <div className="mt-8 p-5 border border-ink-700 bg-ink-900/40">
            <div className="label">Check delivery</div>
            <div className="flex gap-2">
              <input value={pin} onChange={e => setPin(e.target.value)} placeholder="Enter pincode" className="input flex-1" maxLength={6} />
              <button onClick={onCheckPincode} className="btn-ghost !px-5">Check</button>
            </div>
            {pinResult && (
              <p className={`mt-3 text-sm ${pinResult.deliverable ? 'text-green-400' : 'text-red-400'}`}>
                {pinResult.deliverable
                  ? `✓ Delivers in ${pinResult.etaDays} days. COD available.`
                  : 'Sorry, we don\'t deliver to this pincode yet.'}
              </p>
            )}
          </div>

          <div className="mt-6 grid grid-cols-3 gap-2 text-[11px] uppercase tracking-extra text-bone-dim">
            <div className="flex items-center gap-2"><Truck size={14} className="text-gold"/> Free above ₹999</div>
            <div className="flex items-center gap-2"><RotateCcw size={14} className="text-gold"/> 7-day returns</div>
            <div className="flex items-center gap-2"><ShieldCheck size={14} className="text-gold"/> Quality assured</div>
          </div>

          {/* Tabs */}
          <div className="mt-10 border-t border-ink-700">
            {[
              { id: 'description', label: 'Description', body: product.description },
              { id: 'size', label: 'Size Guide', body: 'Refer to our universal size chart on the size guide page. All measurements are in inches.' },
              { id: 'shipping', label: 'Shipping & Returns', body: 'Free delivery above ₹999. COD available pan-India. 7-day easy returns.' },
            ].map(t => (
              <div key={t.id} className="border-b border-ink-700">
                <button
                  onClick={() => setTab(tab === t.id ? '' : t.id)}
                  className="w-full flex items-center justify-between py-4 text-sm uppercase tracking-extra"
                >
                  {t.label}
                  <ChevronDown size={16} className={`transition ${tab === t.id ? 'rotate-180 text-gold' : ''}`} />
                </button>
                {tab === t.id && (
                  <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} className="text-sm text-bone-dim leading-relaxed pb-5">
                    {t.body}
                  </motion.div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Related */}
      {related.length > 0 && (
        <section className="mt-24">
          <h2 className="display text-3xl md:text-4xl tracking-extra mb-8">You May Also <span className="text-gold">Like</span></h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {related.slice(0, 4).map(p => <ProductCard key={p._id} product={p} />)}
          </div>
        </section>
      )}

      {/* Size guide modal */}
      {showSizeGuide && (
        <div className="fixed inset-0 z-50 bg-ink-950/80 backdrop-blur flex items-center justify-center p-4" onClick={() => setShowSizeGuide(false)}>
          <div className="bg-ink-900 border border-ink-700 max-w-2xl w-full p-8" onClick={e => e.stopPropagation()}>
            <h3 className="display text-3xl tracking-extra mb-4">Size Guide <span className="text-gold">(in)</span></h3>
            <table className="w-full text-sm">
              <thead className="border-b border-ink-700 text-bone-dim uppercase tracking-extra text-xs">
                <tr><th className="py-2 text-left">Size</th><th>Chest</th><th>Waist</th><th>Length</th></tr>
              </thead>
              <tbody>
                {[['S', 38, 32, 27], ['M', 40, 34, 28], ['L', 42, 36, 29], ['XL', 44, 38, 30], ['XXL', 46, 40, 31]].map(r => (
                  <tr key={r[0]} className="border-b border-ink-700/50">
                    <td className="py-2 text-gold">{r[0]}</td><td className="text-center">{r[1]}</td><td className="text-center">{r[2]}</td><td className="text-center">{r[3]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <button onClick={() => setShowSizeGuide(false)} className="btn-ghost mt-6 w-full">Close</button>
          </div>
        </div>
      )}
    </div>
  );
}
