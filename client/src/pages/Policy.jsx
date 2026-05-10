import { useParams } from 'react-router-dom';

const CONTENT = {
  shipping: {
    title: 'Shipping & Returns',
    body: [
      'Free shipping on orders above ₹999 within India.',
      'For orders below ₹999, a flat ₹79 shipping charge applies.',
      'Cash on Delivery available pan-India.',
      'Standard delivery: 1–2 days within Mumbai, 3–5 days for the rest of India.',
      'Easy 7-day return policy on all unworn items with original tags.',
      'Refunds are credited to the original payment method within 5–7 business days.',
      'For defective items, please contact us within 48 hours of delivery.',
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    body: [
      'We respect your privacy and only collect information necessary to fulfill your orders and improve your experience.',
      'Personal information collected: name, email, phone, shipping address. We do not sell or share with third parties.',
      'Payment information is processed securely via Razorpay; we do not store card details on our servers.',
      'Cookies are used for cart persistence, login, and analytics. You may disable them in your browser.',
      'You may request deletion of your account and personal data anytime by emailing hello@uniquecasual.in.',
    ],
  },
  terms: {
    title: 'Terms of Service',
    body: [
      'By using this website you agree to our terms.',
      'All product images, names, and content are property of Unique Casual.',
      'Prices and availability are subject to change without notice.',
      'We reserve the right to refuse service in cases of suspected fraud.',
    ],
  },
};

export default function Policy() {
  const { type } = useParams();
  const c = CONTENT[type] || { title: 'Policy', body: ['Not found.'] };
  return (
    <div className="container-uc max-w-3xl">
      <h1 className="display text-5xl md:text-7xl tracking-extra">{c.title}</h1>
      <ul className="mt-10 space-y-4 text-bone-dim leading-relaxed">
        {c.body.map((p, i) => <li key={i} className="flex gap-3"><span className="text-gold">—</span>{p}</li>)}
      </ul>
    </div>
  );
}
