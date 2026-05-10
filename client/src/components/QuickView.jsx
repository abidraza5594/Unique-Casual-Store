import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShoppingBag, ArrowRight, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import SafeImage from './SafeImage';
import { useCart } from '../store/cart';
import { useWishlist } from '../store/wishlist';
import { inr } from '../utils/format';
import useBodyLock from '../hooks/useBodyLock';

export default function QuickView({ product, onClose }) {
  const [activeImg, setActiveImg] = useState(0);
  const [size, setSize] = useState('');
  const add = useCart(s => s.add);
  const { has, toggle } = useWishlist();
  const open = !!product;

  useBodyLock(open);

  useEffect(() => {
    if (product) {
      setActiveImg(0);
      setSize(product.variants?.find(v => v.stock > 0)?.size || '');
    }
  }, [product]);

  const onAdd = () => {
    if (!size) return toast.error('Choose a size');
    add({
      product: product._id,
      name: product.name,
      image: product.images?.[0],
      size,
      color: product.colors?.[0]?.name,
      price: product.price,
      quantity: 1,
    });
    toast.success('Added to bag');
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-ink-950/80 backdrop-blur-sm z-50"
          />
          <motion.div
            initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 30, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.2, 0.8, 0.2, 1] }}
            className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-0 md:p-6 pointer-events-none overflow-y-auto"
          >
            <div className="bg-ink-900 border border-ink-700 max-w-3xl w-full pointer-events-auto relative max-h-[92vh] overflow-y-auto">
              <button onClick={onClose} aria-label="Close" className="absolute top-4 right-4 p-2 z-10 bg-ink-950/60 backdrop-blur hover:text-gold">
                <X size={18} />
              </button>

              <div className="grid sm:grid-cols-2">
                <div>
                  <SafeImage src={product.images?.[activeImg]} alt={product.name} className="w-full aspect-[4/5] object-cover" />
                  {product.images?.length > 1 && (
                    <div className="grid grid-cols-4 gap-1 p-2">
                      {product.images.slice(0, 4).map((img, i) => (
                        <button key={i} onClick={() => setActiveImg(i)}
                          className={`aspect-square overflow-hidden border ${i === activeImg ? 'border-gold' : 'border-ink-700'}`}>
                          <SafeImage src={img} className="w-full h-full object-cover" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <div className="p-5 md:p-6">
                  {product.tags?.[0] && <span className="badge bg-gold text-ink-950 inline-block mb-3">{product.tags[0]}</span>}
                  <h2 className="display text-2xl md:text-3xl tracking-extra leading-none">{product.name}</h2>
                  <div className="flex items-baseline gap-2 mt-3">
                    <span className="text-2xl text-gold display">{inr(product.price)}</span>
                    {product.mrp > product.price && (
                      <span className="text-bone-dim text-sm line-through">{inr(product.mrp)}</span>
                    )}
                  </div>
                  <p className="text-sm text-bone-dim mt-4 line-clamp-3">{product.description}</p>

                  <div className="mt-5">
                    <div className="label">Size</div>
                    <div className="flex flex-wrap gap-2">
                      {product.variants?.map(v => (
                        <button key={v.size}
                          onClick={() => v.stock > 0 && setSize(v.size)} disabled={v.stock <= 0}
                          className={`min-w-[2.5rem] px-3 py-2 border text-xs uppercase tracking-extra transition
                            ${size === v.size ? 'border-gold bg-gold/10 text-gold' : 'border-ink-600'}
                            ${v.stock <= 0 ? 'opacity-30 line-through cursor-not-allowed' : 'hover:border-bone'}
                          `}>{v.size}</button>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6 grid grid-cols-2 gap-2">
                    <button onClick={onAdd} className="btn-gold !text-xs">
                      <ShoppingBag size={14} /> Add
                    </button>
                    <Link to={`/product/${product.slug}`} onClick={onClose} className="btn-ghost !text-xs">
                      Details <ArrowRight size={14} />
                    </Link>
                  </div>
                  <button onClick={() => toggle(product._id)} className="mt-3 inline-flex items-center gap-2 text-xs text-bone-dim hover:text-gold uppercase tracking-extra">
                    <Heart size={14} className={has(product._id) ? 'fill-gold text-gold' : ''} />
                    {has(product._id) ? 'In wishlist' : 'Add to wishlist'}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
