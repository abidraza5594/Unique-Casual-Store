import mongoose from 'mongoose';

const variantSchema = new mongoose.Schema({
  size: { type: String, enum: ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL', 'FREE'], required: true },
  stock: { type: Number, default: 0, min: 0 },
}, { _id: false });

const colorSchema = new mongoose.Schema({
  name: String,
  hex: String,
  image: String,
}, { _id: false });

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true, lowercase: true },
  description: { type: String, default: '' },
  category: {
    type: String,
    enum: ['T-Shirts', 'Shirts', 'Jeans', 'Trousers', 'Ethnic', 'Accessories'],
    required: true,
  },
  price: { type: Number, required: true, min: 0 },
  mrp: { type: Number, required: true, min: 0 },
  images: [{ type: String }],
  colors: [colorSchema],
  variants: [variantSchema],
  tags: [{ type: String, enum: ['new', 'best-seller', 'sale', 'limited'] }],
  ratingAvg: { type: Number, default: 0 },
  ratingCount: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

productSchema.virtual('discountPct').get(function () {
  if (!this.mrp || this.mrp <= this.price) return 0;
  return Math.round(((this.mrp - this.price) / this.mrp) * 100);
});

productSchema.virtual('inStock').get(function () {
  return (this.variants || []).some(v => v.stock > 0);
});

productSchema.set('toJSON', { virtuals: true });
productSchema.index({ name: 'text', description: 'text' });
productSchema.index({ tags: 1 });
productSchema.index({ category: 1 });

export default mongoose.model('Product', productSchema);
