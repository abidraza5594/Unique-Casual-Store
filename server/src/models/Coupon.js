import mongoose from 'mongoose';

const couponSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true, uppercase: true, trim: true },
  type: { type: String, enum: ['flat', 'percent'], required: true },
  value: { type: Number, required: true, min: 0 },
  minOrderValue: { type: Number, default: 0 },
  maxDiscount: { type: Number, default: 0 },
  expiresAt: Date,
  usageLimit: { type: Number, default: 0 },
  usedCount: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

couponSchema.methods.isValidNow = function () {
  if (!this.isActive) return false;
  if (this.expiresAt && this.expiresAt < new Date()) return false;
  if (this.usageLimit > 0 && this.usedCount >= this.usageLimit) return false;
  return true;
};

couponSchema.methods.applyTo = function (subtotal) {
  if (subtotal < (this.minOrderValue || 0)) return 0;
  let d = this.type === 'flat' ? this.value : Math.round((subtotal * this.value) / 100);
  if (this.maxDiscount > 0) d = Math.min(d, this.maxDiscount);
  return Math.min(d, subtotal);
};

export default mongoose.model('Coupon', couponSchema);
