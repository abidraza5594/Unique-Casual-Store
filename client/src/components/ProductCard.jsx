import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, ShoppingBag, Eye } from 'lucide-react';
import toast from 'react-hot-toast';
import SafeImage from './SafeImage';
import { useCart } from '../store/cart';
import { useWishlist } from '../store/wishlist';
import { inr } from '../utils/format';

export default function ProductCard({ product, onQuickView }) {
  const add = useCart(s => s.add);
  const { has, toggle } = useWishlist();
  const wished = has(product._id);

  const totalStock = (product.variants || []).reduce((s, v) => s + (v.stock || 0), 0);
  const inStock = totalStock > 0;
  const firstSize = product.variants?.find(v => v.stock > 0)?.size;

  const onAdd = (e) => {
    e.preventDefault(); e.stopPropagation();
    if (!inStock) return toast.error('Out of stock');
    if (!firstSize) return toast.error('Out of stock');
    add({
      product: product._id,
      name: product.name,
      image: product.images?.[0],
      size: firstSize,
      color: product.colors?.[0]?.name,
      price: product.price,
      quantity: 1,
      maxStock: product.variants?.find(v => v.size === firstSize)?.stock,
    });
    toast.success(`Added · ${product.name}`);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
      className="group relative"
    >
      <Link to={`/product/${product.slug}`} className="block">
        <div className="relative overflow-hidden bg-ink-800 aspect-[4/5]">
          <motion.div whileHover={{ scale: 1.08 }} transition={{ duration: 0.6 }} className="w-full h-full">
            <SafeImage src={product.images?.[0]} alt={product.name} className="w-full h-full object-cover" />
          </motion.div>
          {product.images?.[1] && (
            <SafeImage
              src={product.images[1]} alt=""
              className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 transition-opacity duration-500"
            />
          )}

          {!inStock && (
            <div className="absolute inset-0 bg-ink-950/70 backdrop-blur-[1px] flex items-center justify-center">
              <span className="display text-2xl tracking-extra text-gold border border-gold px-4 py-2">Sold Out</span>
            </div>
          )}

          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-1">
            {product.tags?.includes('new') && <span className="badge bg-gold text-ink-950">New</span>}
            {product.tags?.includes('sale') && <span className="badge bg-ink-950 text-gold border border-gold">Sale</span>}
            {product.tags?.includes('best-seller') && <span className="badge bg-bone text-ink-950">Best Seller</span>}
            {product.tags?.includes('limited') && <span className="badge bg-red-700 text-white">Limited</span>}
          </div>

          {/* Wishlist */}
          <button
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggle(product._id); }}
            className="absolute top-3 right-3 w-9 h-9 bg-ink-950/60 backdrop-blur-sm flex items-center justify-center hover:bg-ink-950 transition"
            aria-label="Wishlist"
          >
            <Heart size={16} className={wished ? 'fill-gold text-gold' : ''} />
          </button>

          {/* Hover actions */}
          {inStock && (
            <div className="absolute inset-x-0 bottom-0 translate-y-full group-hover:translate-y-0 transition-transform duration-300 bg-ink-950/85 backdrop-blur-sm p-3 flex gap-2">
              <button onClick={onAdd} className="flex-1 py-2.5 text-[11px] uppercase tracking-extra bg-gold text-ink-950 hover:tracking-widest transition-all flex items-center justify-center gap-2">
                <ShoppingBag size={14} /> Add
              </button>
              {onQuickView && (
                <button
                  onClick={(e) => { e.preventDefault(); e.stopPropagation(); onQuickView(product); }}
                  className="px-3 border border-bone/30 hover:border-gold hover:text-gold transition" aria-label="Quick view">
                  <Eye size={14} />
                </button>
              )}
            </div>
          )}
        </div>

        <div className="pt-4">
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-sm md:text-[15px] leading-tight">{product.name}</h3>
            {product.colors?.length > 0 && (
              <div className="flex gap-1 mt-1">
                {product.colors.slice(0, 3).map(c => (
                  <span key={c.name} className="w-3 h-3 rounded-full border border-ink-600" style={{ background: c.hex }} title={c.name} />
                ))}
              </div>
            )}
          </div>
          <div className="mt-1 flex items-baseline gap-2 flex-wrap">
            <span className="text-gold">{inr(product.price)}</span>
            {product.mrp > product.price && (
              <>
                <span className="text-bone-dim text-xs line-through">{inr(product.mrp)}</span>
                <span className="text-[10px] uppercase text-green-400">
                  {Math.round(((product.mrp - product.price) / product.mrp) * 100)}% off
                </span>
              </>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="space-y-3">
      <div className="aspect-[4/5] skel" />
      <div className="h-3 w-3/4 skel" />
      <div className="h-3 w-1/3 skel" />
    </div>
  );
}
