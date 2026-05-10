import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="container-uc text-center py-20">
      <h1 className="display text-[20vw] md:text-[14vw] leading-none gold-text-shine">404</h1>
      <p className="text-bone-dim mt-4">This page got lost between Sector 18 and Sector 20.</p>
      <Link to="/" className="btn-gold mt-8">Take Me Home</Link>
    </div>
  );
}
