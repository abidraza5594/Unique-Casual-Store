import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';
import Product from '../models/Product.js';
import Coupon from '../models/Coupon.js';
import Settings from '../models/Settings.js';

// Real product photos via DummyJSON CDN — all guaranteed to load (200 OK)
const D = 'https://cdn.dummyjson.com/product-images';

// Pools organized by visual category
const POOLS = {
  // Men's shirts photos — male models wearing shirts/tees, full menswear poses
  shirts: [
    `${D}/mens-shirts/blue-&-black-check-shirt/1.webp`,
    `${D}/mens-shirts/blue-&-black-check-shirt/2.webp`,
    `${D}/mens-shirts/blue-&-black-check-shirt/3.webp`,
    `${D}/mens-shirts/blue-&-black-check-shirt/4.webp`,
    `${D}/mens-shirts/man-plaid-shirt/1.webp`,
    `${D}/mens-shirts/man-plaid-shirt/2.webp`,
    `${D}/mens-shirts/man-plaid-shirt/3.webp`,
    `${D}/mens-shirts/man-plaid-shirt/4.webp`,
    `${D}/mens-shirts/man-short-sleeve-shirt/1.webp`,
    `${D}/mens-shirts/man-short-sleeve-shirt/2.webp`,
    `${D}/mens-shirts/man-short-sleeve-shirt/3.webp`,
    `${D}/mens-shirts/man-short-sleeve-shirt/4.webp`,
    `${D}/mens-shirts/men-check-shirt/1.webp`,
    `${D}/mens-shirts/men-check-shirt/2.webp`,
    `${D}/mens-shirts/men-check-shirt/3.webp`,
    `${D}/mens-shirts/men-check-shirt/4.webp`,
  ],
  tshirts: [
    `${D}/mens-shirts/gigabyte-aorus-men-tshirt/1.webp`,
    `${D}/mens-shirts/gigabyte-aorus-men-tshirt/2.webp`,
    `${D}/mens-shirts/gigabyte-aorus-men-tshirt/3.webp`,
    `${D}/mens-shirts/gigabyte-aorus-men-tshirt/4.webp`,
    `${D}/mens-shirts/man-short-sleeve-shirt/1.webp`,
    `${D}/mens-shirts/man-short-sleeve-shirt/2.webp`,
    `${D}/mens-shirts/man-short-sleeve-shirt/3.webp`,
    `${D}/mens-shirts/man-short-sleeve-shirt/4.webp`,
    `${D}/mens-shirts/blue-&-black-check-shirt/1.webp`,
    `${D}/mens-shirts/blue-&-black-check-shirt/2.webp`,
    `${D}/mens-shirts/men-check-shirt/1.webp`,
    `${D}/mens-shirts/men-check-shirt/2.webp`,
  ],
  shoes: [
    `${D}/mens-shoes/nike-air-jordan-1-red-and-black/1.webp`,
    `${D}/mens-shoes/nike-air-jordan-1-red-and-black/2.webp`,
    `${D}/mens-shoes/nike-air-jordan-1-red-and-black/3.webp`,
    `${D}/mens-shoes/nike-air-jordan-1-red-and-black/4.webp`,
    `${D}/mens-shoes/nike-baseball-cleats/1.webp`,
    `${D}/mens-shoes/nike-baseball-cleats/2.webp`,
    `${D}/mens-shoes/puma-future-rider-trainers/1.webp`,
    `${D}/mens-shoes/puma-future-rider-trainers/2.webp`,
    `${D}/mens-shoes/puma-future-rider-trainers/3.webp`,
    `${D}/mens-shoes/sports-sneakers-off-white-&-red/1.webp`,
    `${D}/mens-shoes/sports-sneakers-off-white-&-red/2.webp`,
  ],
  watches: [
    `${D}/mens-watches/brown-leather-belt-watch/1.webp`,
    `${D}/mens-watches/brown-leather-belt-watch/2.webp`,
    `${D}/mens-watches/brown-leather-belt-watch/3.webp`,
    `${D}/mens-watches/longines-master-collection/1.webp`,
    `${D}/mens-watches/longines-master-collection/2.webp`,
    `${D}/mens-watches/longines-master-collection/3.webp`,
    `${D}/mens-watches/rolex-cellini-date-black-dial/1.webp`,
    `${D}/mens-watches/rolex-cellini-date-black-dial/2.webp`,
    `${D}/mens-watches/rolex-cellini-moonphase/1.webp`,
    `${D}/mens-watches/rolex-cellini-moonphase/2.webp`,
    `${D}/mens-watches/rolex-datejust/1.webp`,
    `${D}/mens-watches/rolex-datejust/2.webp`,
    `${D}/mens-watches/rolex-submariner-watch/1.webp`,
    `${D}/mens-watches/rolex-submariner-watch/2.webp`,
  ],
  sunglasses: [
    `${D}/sunglasses/black-sun-glasses/1.webp`,
    `${D}/sunglasses/black-sun-glasses/2.webp`,
    `${D}/sunglasses/black-sun-glasses/3.webp`,
    `${D}/sunglasses/classic-sun-glasses/1.webp`,
    `${D}/sunglasses/classic-sun-glasses/2.webp`,
    `${D}/sunglasses/green-and-black-glasses/1.webp`,
    `${D}/sunglasses/green-and-black-glasses/2.webp`,
    `${D}/sunglasses/party-glasses/1.webp`,
    `${D}/sunglasses/sunglasses/1.webp`,
    `${D}/sunglasses/sunglasses/2.webp`,
  ],
};

// Pick 4 photos from a pool, deterministically offset by slug
const pick = (pool, slug, count = 4) => {
  let h = 0;
  for (const c of slug) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return Array.from({ length: count }, (_, i) => pool[(h + i) % pool.length]);
};

// Map each product to the right pool
const POOL_BY_CATEGORY = {
  'T-Shirts': 'tshirts',
  'Shirts': 'shirts',
  'Jeans': 'shirts',     // mens-shirts photos show models wearing pants too
  'Trousers': 'shirts',
  'Ethnic': 'shirts',    // formal collared shirts work for ethnic feel
  'Accessories': 'watches',
};
const POOL_BY_SLUG = {
  // Per-product overrides
  'aviator-sunglasses': 'sunglasses',
  'suede-loafers': 'shoes',
  'heritage-watch-strap': 'watches',
  'leather-wallet': 'watches',
  'vintage-leather-belt': 'watches',
  'solid-brass-chain': 'watches',
  'brass-signet-ring': 'watches',
  'midnight-bomber': 'shirts',
  'black-denim-overshirt': 'shirts',
  // Ethnic specifics — use shirts pool for now (shows male models)
};
const imgsFor = (slug, category) => {
  const poolName = POOL_BY_SLUG[slug] || POOL_BY_CATEGORY[category] || 'shirts';
  return pick(POOLS[poolName], slug, 4);
};

// Color palettes (re-used across products)
const C = {
  Onyx: { name: 'Onyx', hex: '#0A0A0A' },
  Bone: { name: 'Bone', hex: '#F5F0E8' },
  Charcoal: { name: 'Charcoal', hex: '#2a2a2a' },
  Olive: { name: 'Olive', hex: '#5b6233' },
  Wine: { name: 'Wine', hex: '#5e1f24' },
  Indigo: { name: 'Indigo', hex: '#1f2a44' },
  Sand: { name: 'Sand', hex: '#d8c9a8' },
  Ivory: { name: 'Ivory', hex: '#efe6d2' },
  Brass: { name: 'Brass', hex: '#C9A84C' },
  Cognac: { name: 'Cognac', hex: '#7b4a2a' },
  Slate: { name: 'Slate', hex: '#3a3a3a' },
  Dust: { name: 'Dust', hex: '#a89880' },
  StoneWash: { name: 'Stone Wash', hex: '#8a8e9c' },
  Forest: { name: 'Forest', hex: '#2f4a3a' },
  Rust: { name: 'Rust', hex: '#a9572a' },
  Mocha: { name: 'Mocha', hex: '#4d3528' },
  Sage: { name: 'Sage', hex: '#8a9c8a' },
  Maroon: { name: 'Maroon', hex: '#4a1f24' },
  Mustard: { name: 'Mustard', hex: '#c2922a' },
};

// Variant generators
const FULL_RANGE = ['S', 'M', 'L', 'XL', 'XXL'];
const PANT_RANGE = ['M', 'L', 'XL', 'XXL'];
const stocks = (sizes, base = 8) => sizes.map(s => ({ size: s, stock: base + Math.floor(Math.random() * 10) }));
const oneSize = (n = 20) => [{ size: 'FREE', stock: n }];

const products = [
  // ===================== T-SHIRTS (14) =====================
  { name: 'Onyx Oversized Tee', slug: 'onyx-oversized-tee', category: 'T-Shirts', price: 1299, mrp: 1799,
    description: 'Heavyweight 240 GSM cotton oversized tee in deep onyx black. Drop-shoulder cut, ribbed neck, embroidered chest mark.',
    colors: [C.Onyx, C.Bone, C.Olive], variants: stocks(FULL_RANGE), tags: ['new', 'best-seller'], seed: 'onyx-tee' },
  { name: 'Heritage Henley Tee', slug: 'heritage-henley-tee', category: 'T-Shirts', price: 1499, mrp: 1999,
    description: 'Three-button henley in slub cotton. Heritage cut, modern hand.',
    colors: [C.Olive, C.Onyx, C.Bone], variants: stocks(FULL_RANGE), tags: ['new'], seed: 'henley' },
  { name: 'Mumbai Skyline Graphic Tee', slug: 'mumbai-skyline-tee', category: 'T-Shirts', price: 1199, mrp: 1599,
    description: 'Hand-screened skyline of Mumbai across the chest. 220 GSM combed cotton.',
    colors: [C.Onyx, C.Charcoal], variants: stocks(FULL_RANGE), tags: ['new', 'sale'], seed: 'mumbai-tee' },
  { name: 'Bone Box-Fit Tee', slug: 'bone-boxfit-tee', category: 'T-Shirts', price: 999, mrp: 1399,
    description: 'Boxy modern silhouette in soft bone cotton. The everyday hero.',
    colors: [C.Bone, C.Sand, C.Ivory], variants: stocks(FULL_RANGE), tags: ['best-seller'], seed: 'bone-tee' },
  { name: 'Acid Wash Streetwear Tee', slug: 'acid-wash-tee', category: 'T-Shirts', price: 1399, mrp: 1899,
    description: 'Garment-dyed acid-wash tee with raw-cut hem. Each piece slightly unique.',
    colors: [C.Charcoal, C.Wine], variants: stocks(FULL_RANGE), tags: ['new', 'limited'], seed: 'acid-tee' },
  { name: 'Striped Resort Tee', slug: 'striped-resort-tee', category: 'T-Shirts', price: 1099, mrp: 1499,
    description: 'Breton stripe tee in summer-weight cotton. Riviera vibes, Mumbai cut.',
    colors: [C.Bone, C.Indigo], variants: stocks(FULL_RANGE), tags: ['sale'], seed: 'stripe-tee' },
  { name: 'Charcoal Pocket Tee', slug: 'charcoal-pocket-tee', category: 'T-Shirts', price: 899, mrp: 1199,
    description: 'Classic pocket tee in soft charcoal. The base layer of every wardrobe.',
    colors: [C.Charcoal, C.Onyx, C.Bone], variants: stocks(FULL_RANGE), tags: ['best-seller'], seed: 'pocket-tee' },
  { name: 'Vintage Wash Tee', slug: 'vintage-wash-tee', category: 'T-Shirts', price: 1299, mrp: 1699,
    description: 'Pre-washed vintage tee with broken-in feel from day one.',
    colors: [C.Sand, C.Olive, C.Wine], variants: stocks(FULL_RANGE), tags: ['new'], seed: 'vintage-tee' },
  { name: 'Wine Drop-Shoulder Tee', slug: 'wine-drop-shoulder-tee', category: 'T-Shirts', price: 1399, mrp: 1899,
    description: 'Deep wine drop-shoulder tee with ribbed crew neck.',
    colors: [C.Wine, C.Maroon], variants: stocks(FULL_RANGE), tags: ['new', 'limited'], seed: 'wine-tee' },
  { name: 'Olive Camp Tee', slug: 'olive-camp-tee', category: 'T-Shirts', price: 1199, mrp: 1599,
    description: 'Earthy olive camp tee with subtle chest pocket.',
    colors: [C.Olive, C.Forest], variants: stocks(FULL_RANGE), tags: ['best-seller'], seed: 'olive-tee' },
  { name: 'Tonal Logo Tee', slug: 'tonal-logo-tee', category: 'T-Shirts', price: 1499, mrp: 1999,
    description: 'Embroidered tonal logo on premium long-staple cotton. Quiet luxury.',
    colors: [C.Onyx, C.Bone, C.Sage], variants: stocks(FULL_RANGE), tags: ['new', 'best-seller'], seed: 'tonal-tee' },
  { name: 'Bandhgala Mock-Neck Tee', slug: 'bandhgala-mock-neck-tee', category: 'T-Shirts', price: 1599, mrp: 2199,
    description: 'Mock-neck tee inspired by traditional bandhgala collar. Elevated everyday.',
    colors: [C.Onyx, C.Ivory], variants: stocks(FULL_RANGE), tags: ['new', 'limited'], seed: 'bandhgala-tee' },
  { name: 'Stone Tank Top', slug: 'stone-tank-top', category: 'T-Shirts', price: 799, mrp: 1099,
    description: 'Heavyweight stone-washed tank for the gym, the beach, the bar.',
    colors: [C.Bone, C.StoneWash, C.Onyx], variants: stocks(FULL_RANGE), tags: ['sale'], seed: 'tank' },
  { name: 'Long-Sleeve Crew Tee', slug: 'long-sleeve-crew-tee', category: 'T-Shirts', price: 1599, mrp: 2099,
    description: 'Heavy-knit long-sleeve crew. Layer it under or rock it solo.',
    colors: [C.Charcoal, C.Olive, C.Bone], variants: stocks(FULL_RANGE), tags: ['new'], seed: 'long-sleeve' },

  // ===================== SHIRTS (12) =====================
  { name: 'Gold Thread Linen Shirt', slug: 'gold-thread-linen-shirt', category: 'Shirts', price: 1899, mrp: 2499,
    description: 'Pure linen full-sleeve shirt with subtle gold thread mandarin collar detail. Resort-cut.',
    colors: [C.Sand, C.Charcoal, C.Ivory], variants: stocks(FULL_RANGE), tags: ['best-seller'], seed: 'linen-shirt' },
  { name: 'Midnight Bomber Jacket', slug: 'midnight-bomber', category: 'Shirts', price: 3999, mrp: 5499,
    description: 'Quilted satin bomber jacket. Ribbed cuffs, hidden pocket, embroidered crest.',
    colors: [C.Onyx, C.Wine], variants: stocks(FULL_RANGE), tags: ['limited', 'best-seller'], seed: 'bomber' },
  { name: 'Cuban Collar Resort Shirt', slug: 'cuban-collar-resort-shirt', category: 'Shirts', price: 1799, mrp: 2399,
    description: 'Open Cuban collar shirt in viscose blend. Print-block paisley on bone base.',
    colors: [C.Bone, C.Olive], variants: stocks(FULL_RANGE), tags: ['new'], seed: 'cuban' },
  { name: 'Oxford Button-Down', slug: 'oxford-button-down', category: 'Shirts', price: 1999, mrp: 2599,
    description: 'Classic Oxford in heavyweight cotton. Tailored fit with contrast inner placket.',
    colors: [C.Bone, C.Indigo, C.Sage], variants: stocks(FULL_RANGE), tags: ['best-seller'], seed: 'oxford' },
  { name: 'Charcoal Flannel Shirt', slug: 'charcoal-flannel', category: 'Shirts', price: 2199, mrp: 2799,
    description: 'Brushed flannel in deep charcoal. Made for monsoon Mumbai mornings.',
    colors: [C.Charcoal, C.Maroon], variants: stocks(FULL_RANGE), tags: ['new'], seed: 'flannel' },
  { name: 'Khadi Mandarin Shirt', slug: 'khadi-mandarin-shirt', category: 'Shirts', price: 2499, mrp: 3299,
    description: 'Handwoven khadi with mandarin collar. Slightly slub, fully soulful.',
    colors: [C.Ivory, C.Sand], variants: stocks(FULL_RANGE), tags: ['limited'], seed: 'khadi-shirt' },
  { name: 'Black Denim Overshirt', slug: 'black-denim-overshirt', category: 'Shirts', price: 2799, mrp: 3499,
    description: 'Heavy black denim overshirt with chest flap pockets. Layer or solo.',
    colors: [C.Onyx, C.Charcoal], variants: stocks(FULL_RANGE), tags: ['new', 'best-seller'], seed: 'denim-overshirt' },
  { name: 'Striped Banker Shirt', slug: 'striped-banker-shirt', category: 'Shirts', price: 1999, mrp: 2599,
    description: 'Crisp banker-stripe poplin with white contrast collar.',
    colors: [C.Bone, C.Indigo], variants: stocks(FULL_RANGE), tags: ['best-seller'], seed: 'banker' },
  { name: 'Forest Corduroy Shirt', slug: 'forest-corduroy-shirt', category: 'Shirts', price: 2299, mrp: 2999,
    description: 'Fine-wale corduroy in deep forest. The autumn favorite.',
    colors: [C.Forest, C.Mocha], variants: stocks(FULL_RANGE), tags: ['new'], seed: 'cord-shirt' },
  { name: 'Ivory Linen Kurta-Shirt', slug: 'ivory-linen-kurta-shirt', category: 'Shirts', price: 2199, mrp: 2899,
    description: 'Hybrid kurta-shirt in pure linen. Long enough for ceremony, sharp enough for the bar.',
    colors: [C.Ivory, C.Bone], variants: stocks(FULL_RANGE), tags: ['new', 'best-seller'], seed: 'kurta-shirt' },
  { name: 'Wine Velvet Tuxedo Shirt', slug: 'wine-velvet-shirt', category: 'Shirts', price: 3499, mrp: 4499,
    description: 'Crushed velvet tuxedo shirt in deep wine. For the man who arrives last.',
    colors: [C.Wine, C.Onyx], variants: stocks(FULL_RANGE), tags: ['limited'], seed: 'velvet-shirt' },
  { name: 'Sage Camp-Collar Shirt', slug: 'sage-camp-collar', category: 'Shirts', price: 1799, mrp: 2399,
    description: 'Open-camp collar shirt in sage. Light, breathable, weekend-coded.',
    colors: [C.Sage, C.Bone], variants: stocks(FULL_RANGE), tags: ['new'], seed: 'sage-shirt' },

  // ===================== JEANS (10) =====================
  { name: 'Raw Selvedge Denim', slug: 'raw-selvedge-denim', category: 'Jeans', price: 3299, mrp: 4499,
    description: 'Unwashed 14oz selvedge denim, slim-straight. Will fade to your story.',
    colors: [C.Indigo], variants: stocks(PANT_RANGE), tags: ['best-seller'], seed: 'selvedge' },
  { name: 'Airoli Carpenter Jean', slug: 'airoli-carpenter-jean', category: 'Jeans', price: 2799, mrp: 3499,
    description: 'Loose carpenter jean with utility loops. Inspired by the workshops of Sector 19.',
    colors: [C.StoneWash, C.Indigo], variants: stocks(PANT_RANGE), tags: ['new'], seed: 'carpenter' },
  { name: 'Onyx Skinny Jean', slug: 'onyx-skinny-jean', category: 'Jeans', price: 2299, mrp: 2999,
    description: 'Pitch-black skinny denim with stretch comfort.',
    colors: [C.Onyx], variants: stocks(PANT_RANGE), tags: ['best-seller'], seed: 'onyx-jean' },
  { name: 'Faded Wash Tapered Jean', slug: 'faded-wash-tapered-jean', category: 'Jeans', price: 2499, mrp: 3299,
    description: 'Mid-rise tapered jean with hand-faded knee whiskering.',
    colors: [C.StoneWash], variants: stocks(PANT_RANGE), tags: ['new'], seed: 'faded-jean' },
  { name: 'Distressed Loose Jean', slug: 'distressed-loose-jean', category: 'Jeans', price: 2599, mrp: 3399,
    description: 'Loose-fit destructed denim with carefully placed rips.',
    colors: [C.Indigo, C.StoneWash], variants: stocks(PANT_RANGE), tags: ['new', 'limited'], seed: 'destroy-jean' },
  { name: 'Light Wash Bootcut', slug: 'light-wash-bootcut', category: 'Jeans', price: 2399, mrp: 3199,
    description: 'Light wash bootcut for that 90s heritage shape.',
    colors: [C.StoneWash], variants: stocks(PANT_RANGE), tags: ['sale'], seed: 'bootcut' },
  { name: 'Black Stretch Jean', slug: 'black-stretch-jean', category: 'Jeans', price: 2099, mrp: 2699,
    description: 'Slim-fit black jean with 2-way stretch. Office to bar in one move.',
    colors: [C.Onyx, C.Charcoal], variants: stocks(PANT_RANGE), tags: ['best-seller'], seed: 'stretch-jean' },
  { name: 'Indigo Wide Leg Jean', slug: 'indigo-wide-leg-jean', category: 'Jeans', price: 2799, mrp: 3599,
    description: 'Heavy 13oz indigo wide-leg. The new street silhouette.',
    colors: [C.Indigo], variants: stocks(PANT_RANGE), tags: ['new'], seed: 'wide-jean' },
  { name: 'Vintage Patch Jean', slug: 'vintage-patch-jean', category: 'Jeans', price: 2899, mrp: 3799,
    description: 'Hand-patched vintage-style jean with sashiko stitch detail.',
    colors: [C.Indigo], variants: stocks(PANT_RANGE), tags: ['limited'], seed: 'patch-jean' },
  { name: 'Ecru Painter Jean', slug: 'ecru-painter-jean', category: 'Jeans', price: 2599, mrp: 3299,
    description: 'Off-white painter pant in heavy cotton drill. Loops, splatter, story.',
    colors: [C.Bone, C.Sand], variants: stocks(PANT_RANGE), tags: ['new'], seed: 'painter' },

  // ===================== TROUSERS (10) =====================
  { name: 'Bombay Cargo Pant', slug: 'bombay-cargo-pant', category: 'Trousers', price: 2499, mrp: 3299,
    description: 'Tactical-cut cotton twill cargo with six pockets and tapered ankle. Made in Mumbai.',
    colors: [C.Slate, C.Dust, C.Olive], variants: stocks(PANT_RANGE), tags: ['new'], seed: 'cargo' },
  { name: 'Charcoal Pleated Trouser', slug: 'charcoal-pleated-trouser', category: 'Trousers', price: 2199, mrp: 2999,
    description: 'Drape-pleated trouser in heavyweight wool blend. Tailored, modern.',
    colors: [C.Charcoal, C.Olive], variants: stocks(PANT_RANGE), tags: ['sale'], seed: 'pleated' },
  { name: 'Linen Resort Pant', slug: 'linen-resort-pant', category: 'Trousers', price: 1899, mrp: 2599,
    description: 'Pure linen drawstring pant. Beach-ready, board-meeting capable.',
    colors: [C.Bone, C.Sand, C.Olive], variants: stocks(PANT_RANGE), tags: ['best-seller'], seed: 'linen-pant' },
  { name: 'Tapered Wool Trouser', slug: 'tapered-wool-trouser', category: 'Trousers', price: 2799, mrp: 3499,
    description: 'Lightweight wool trouser, tapered. Tailoring with attitude.',
    colors: [C.Charcoal, C.Onyx], variants: stocks(PANT_RANGE), tags: ['new'], seed: 'wool-pant' },
  { name: 'Wide Drape Trouser', slug: 'wide-drape-trouser', category: 'Trousers', price: 2399, mrp: 3199,
    description: 'High-rise wide-leg with sharp drape. Inspired by Italian tailoring.',
    colors: [C.Mocha, C.Onyx], variants: stocks(PANT_RANGE), tags: ['new'], seed: 'wide-trouser' },
  { name: 'Olive Joggers', slug: 'olive-joggers', category: 'Trousers', price: 1599, mrp: 2099,
    description: 'Heavy fleece joggers in deep olive. Ribbed cuff, deep pockets.',
    colors: [C.Olive, C.Charcoal, C.Onyx], variants: stocks(PANT_RANGE), tags: ['best-seller'], seed: 'jogger' },
  { name: 'Striped Banker Trouser', slug: 'striped-banker-trouser', category: 'Trousers', price: 2299, mrp: 2999,
    description: 'Subtle banker-stripe pant with welted back pockets.',
    colors: [C.Charcoal, C.Indigo], variants: stocks(PANT_RANGE), tags: ['new'], seed: 'striped-trouser' },
  { name: 'Khaki Chino', slug: 'khaki-chino', category: 'Trousers', price: 1799, mrp: 2399,
    description: 'Mid-weight cotton chino in heritage khaki. Clean, capable, classic.',
    colors: [C.Sand, C.Olive, C.Charcoal], variants: stocks(PANT_RANGE), tags: ['sale'], seed: 'chino' },
  { name: 'Drop-Crotch Cargo', slug: 'drop-crotch-cargo', category: 'Trousers', price: 2599, mrp: 3399,
    description: 'Drop-crotch street cargo with utility straps. Big silhouette energy.',
    colors: [C.Onyx, C.Slate], variants: stocks(PANT_RANGE), tags: ['new', 'limited'], seed: 'drop-cargo' },
  { name: 'Pleated Linen Pant', slug: 'pleated-linen-pant', category: 'Trousers', price: 2099, mrp: 2799,
    description: 'Single-pleat pure linen pant. Wedding garden lawn ready.',
    colors: [C.Ivory, C.Sand], variants: stocks(PANT_RANGE), tags: ['new', 'best-seller'], seed: 'pleated-linen' },

  // ===================== ETHNIC (10) =====================
  { name: 'Mughal Bandhgala Kurta', slug: 'mughal-bandhgala-kurta', category: 'Ethnic', price: 4499, mrp: 5999,
    description: 'Hand-embroidered cotton-silk kurta with bandhgala collar. Festive ready.',
    colors: [C.Ivory, C.Onyx, C.Wine], variants: stocks(FULL_RANGE), tags: ['new', 'limited'], seed: 'bandhgala-kurta' },
  { name: 'Embroidered Nehru Jacket', slug: 'embroidered-nehru-jacket', category: 'Ethnic', price: 3899, mrp: 4999,
    description: 'Silk-blend Nehru jacket with hand-embroidered placket. Pairs over kurta or shirt.',
    colors: [C.Wine, C.Onyx, C.Ivory], variants: stocks(FULL_RANGE), tags: ['new', 'limited'], seed: 'nehru' },
  { name: 'Ivory Pathani Suit', slug: 'ivory-pathani-suit', category: 'Ethnic', price: 4999, mrp: 6499,
    description: 'Classic pathani salwar-kurta set in pure cotton. Eid-ready.',
    colors: [C.Ivory, C.Sand, C.Olive], variants: stocks(FULL_RANGE), tags: ['best-seller'], seed: 'pathani' },
  { name: 'Silk Sherwani', slug: 'silk-sherwani', category: 'Ethnic', price: 8999, mrp: 12999,
    description: 'Heavy silk sherwani with hand-stitched gold embroidery. Wedding-grade.',
    colors: [C.Ivory, C.Onyx, C.Wine], variants: stocks(FULL_RANGE), tags: ['limited'], seed: 'sherwani' },
  { name: 'Cotton Long Kurta', slug: 'cotton-long-kurta', category: 'Ethnic', price: 1899, mrp: 2499,
    description: 'Everyday long kurta in 100% cotton. Easy festival to office.',
    colors: [C.Bone, C.Sand, C.Forest, C.Maroon], variants: stocks(FULL_RANGE), tags: ['best-seller'], seed: 'long-kurta' },
  { name: 'Block Print Short Kurta', slug: 'block-print-short-kurta', category: 'Ethnic', price: 1699, mrp: 2299,
    description: 'Hand-block printed short kurta from Jaipur artisans.',
    colors: [C.Ivory, C.Indigo], variants: stocks(FULL_RANGE), tags: ['new'], seed: 'block-print' },
  { name: 'Velvet Bandi Vest', slug: 'velvet-bandi-vest', category: 'Ethnic', price: 2999, mrp: 3999,
    description: 'Crushed velvet bandi waistcoat. Layer over kurta for instant ceremony.',
    colors: [C.Wine, C.Onyx, C.Forest], variants: stocks(FULL_RANGE), tags: ['new', 'limited'], seed: 'bandi' },
  { name: 'Linen Kurta Pajama Set', slug: 'linen-kurta-pajama-set', category: 'Ethnic', price: 2799, mrp: 3699,
    description: 'Coordinated linen kurta with drawstring pajama. Breathable and refined.',
    colors: [C.Ivory, C.Sand, C.Sage], variants: stocks(FULL_RANGE), tags: ['best-seller', 'new'], seed: 'kurta-set' },
  { name: 'Embroidered Mojari', slug: 'embroidered-mojari', category: 'Ethnic', price: 1499, mrp: 1999,
    description: 'Hand-stitched leather mojari with thread-work embroidery. Wedding-ready.',
    colors: [C.Cognac, C.Onyx, C.Ivory], variants: stocks(['M', 'L', 'XL'], 5), tags: ['limited'], seed: 'mojari' },
  { name: 'Silk Stole', slug: 'silk-stole', category: 'Ethnic', price: 999, mrp: 1399,
    description: 'Pure silk dupatta-style stole. Drape it over your sherwani or jacket.',
    colors: [C.Ivory, C.Wine, C.Mustard], variants: oneSize(15), tags: ['new'], seed: 'stole' },

  // ===================== ACCESSORIES (12) =====================
  { name: 'Solid Brass Chain', slug: 'solid-brass-chain', category: 'Accessories', price: 899, mrp: 1299,
    description: 'Brushed solid brass chain, 22 inches. Tarnish-finished for character.',
    colors: [C.Brass], variants: oneSize(20), tags: ['sale'], seed: 'chain' },
  { name: 'Vintage Leather Belt', slug: 'vintage-leather-belt', category: 'Accessories', price: 1199, mrp: 1599,
    description: 'Hand-finished full-grain leather belt with antique brass buckle.',
    colors: [C.Cognac, C.Onyx], variants: stocks(['M', 'L', 'XL'], 8), tags: ['best-seller'], seed: 'belt' },
  { name: 'Canvas Tote Bag', slug: 'canvas-tote-bag', category: 'Accessories', price: 999, mrp: 1399,
    description: 'Heavy 14oz canvas tote with reinforced base. Carry your story.',
    colors: [C.Bone, C.Onyx, C.Olive], variants: oneSize(25), tags: ['new'], seed: 'tote' },
  { name: 'Aviator Sunglasses', slug: 'aviator-sunglasses', category: 'Accessories', price: 1499, mrp: 1999,
    description: 'Polarised aviator sunglasses with brushed-gold frame.',
    colors: [C.Brass, C.Onyx], variants: oneSize(18), tags: ['new', 'best-seller'], seed: 'aviator' },
  { name: 'Wool Beanie', slug: 'wool-beanie', category: 'Accessories', price: 699, mrp: 999,
    description: '100% merino wool beanie with cuffed brim.',
    colors: [C.Onyx, C.Charcoal, C.Olive, C.Maroon], variants: oneSize(30), tags: ['sale'], seed: 'beanie' },
  { name: 'Leather Wallet', slug: 'leather-wallet', category: 'Accessories', price: 1799, mrp: 2399,
    description: 'Bifold full-grain leather wallet with 8 card slots and a hidden compartment.',
    colors: [C.Cognac, C.Onyx], variants: oneSize(15), tags: ['best-seller'], seed: 'wallet' },
  { name: 'Cotton Bandana', slug: 'cotton-bandana', category: 'Accessories', price: 399, mrp: 599,
    description: 'Hand-stitched paisley bandana in soft cotton. Tie it, knot it, own it.',
    colors: [C.Wine, C.Indigo, C.Onyx], variants: oneSize(40), tags: ['sale'], seed: 'bandana' },
  { name: 'Brass Signet Ring', slug: 'brass-signet-ring', category: 'Accessories', price: 1299, mrp: 1799,
    description: 'Hand-cast brass signet ring with engraved UC monogram.',
    colors: [C.Brass], variants: stocks(['S', 'M', 'L'], 10), tags: ['limited'], seed: 'ring' },
  { name: 'Suede Loafers', slug: 'suede-loafers', category: 'Accessories', price: 3499, mrp: 4499,
    description: 'Italian suede penny loafers with leather sole. Hand-finished.',
    colors: [C.Cognac, C.Mocha, C.Onyx], variants: stocks(['M', 'L', 'XL', 'XXL'], 6), tags: ['new', 'best-seller'], seed: 'loafers' },
  { name: 'Heritage Watch Strap', slug: 'heritage-watch-strap', category: 'Accessories', price: 1599, mrp: 2199,
    description: 'Hand-cut leather watch strap. 20mm and 22mm available.',
    colors: [C.Cognac, C.Onyx], variants: oneSize(20), tags: ['new'], seed: 'strap' },
  { name: 'Linen Pocket Square', slug: 'linen-pocket-square', category: 'Accessories', price: 599, mrp: 899,
    description: 'Hand-rolled linen pocket square. Subtle, sharp.',
    colors: [C.Bone, C.Wine, C.Indigo, C.Sage], variants: oneSize(35), tags: ['new'], seed: 'pocket-square' },
  { name: 'Knit Tie', slug: 'knit-tie', category: 'Accessories', price: 1099, mrp: 1499,
    description: 'Square-end knit silk tie. Texture without effort.',
    colors: [C.Onyx, C.Wine, C.Forest, C.Mustard], variants: oneSize(20), tags: ['best-seller'], seed: 'knit-tie' },
];

async function run() {
  await connectDB();
  console.log('Resetting database...');
  // Drop the products collection entirely so stale indexes are removed
  try { await mongoose.connection.collection('products').drop(); } catch {}
  await Promise.all([
    User.deleteMany({}),
    Coupon.deleteMany({}),
    Settings.deleteMany({}),
  ]);
  // Build fresh indexes that match the current schema
  await Product.syncIndexes();

  await Settings.create({
    social: {
      instagram: 'https://instagram.com/uniquecasual',
      facebook: 'https://facebook.com/uniquecasual',
      youtube: 'https://youtube.com/@uniquecasual',
      twitter: '',
      threads: '',
      linkedin: '',
    },
  });

  const admin = new User({
    name: 'Unique Casual Admin',
    email: process.env.ADMIN_EMAIL || 'admin@uniquecasual.in',
    role: 'admin',
    phone: '8828155875',
  });
  admin.password = process.env.ADMIN_PASSWORD || 'Admin@123';
  await admin.save();

  const customer = new User({
    name: 'Aarav Sharma',
    email: 'aarav@example.com',
    phone: '9999999999',
  });
  customer.password = 'Customer@123';
  await customer.save();

  // Materialize products with images
  const finalProducts = products.map(p => ({
    name: p.name,
    slug: p.slug,
    description: p.description,
    category: p.category,
    price: p.price,
    mrp: p.mrp,
    images: imgsFor(p.slug, p.category),
    colors: p.colors,
    variants: p.variants,
    tags: p.tags || [],
    isActive: true,
    ratingAvg: 4 + Math.random(),
    ratingCount: Math.floor(20 + Math.random() * 200),
  }));

  await Product.insertMany(finalProducts);

  await Coupon.insertMany([
    { code: 'WELCOME10', type: 'percent', value: 10, minOrderValue: 999, maxDiscount: 500 },
    { code: 'FIRSTBUY', type: 'flat', value: 200, minOrderValue: 1499 },
    { code: 'AIROLI500', type: 'flat', value: 500, minOrderValue: 2999, maxDiscount: 500, usageLimit: 100 },
    { code: 'FLAT15', type: 'percent', value: 15, minOrderValue: 1999, maxDiscount: 800 },
  ]);

  // Print summary
  const byCat = finalProducts.reduce((acc, p) => { acc[p.category] = (acc[p.category] || 0) + 1; return acc; }, {});
  console.log(`\nSeeded ${finalProducts.length} products:`);
  Object.entries(byCat).forEach(([k, v]) => console.log(`  ${k.padEnd(14)} ${v}`));
  console.log(`\nUsers: 2  ·  Coupons: 4`);
  console.log(`\nAdmin login: ${admin.email} / ${process.env.ADMIN_PASSWORD || 'Admin@123'}\n`);
  await mongoose.disconnect();
  process.exit(0);
}

run().catch(err => { console.error(err); process.exit(1); });
