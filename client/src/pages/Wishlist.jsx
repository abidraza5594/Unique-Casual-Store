import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import ProductCard from '../components/ProductCard';
import { useWishlist } from '../store/wishlist';

export default function Wishlist() {
  const ids = useWishlist(s => s.ids);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!ids.length) { setProducts([]); setLoading(false); return; }
    Promise.all(ids.map(id => api.get(`/products/${id}`).then(r => r.data.product).catch(() => null)))
      .then(list => setProducts(list.filter(Boolean)))
      .finally(() => setLoading(false));
  }, [ids]);

  return (
    <div className="container-uc">
      <h1 className="display text-5xl md:text-7xl tracking-extra">Your <span className="text-gold">Wishlist</span></h1>
      <p className="text-bone-dim mt-2 mb-10">Stories you'd like to wear next.</p>

      {loading ? <p className="text-bone-dim">Loading...</p>
        : !products.length ? (
          <div className="text-center py-20">
            <p className="text-bone-dim mb-6">Your wishlist is empty.</p>
            <Link to="/shop" className="btn-gold">Browse the Shop</Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {products.map(p => <ProductCard key={p._id} product={p} />)}
          </div>
        )}
    </div>
  );
}
