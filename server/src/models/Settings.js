import mongoose from 'mongoose';

const settingsSchema = new mongoose.Schema({
  storeName: { type: String, default: 'Unique Casual' },
  logo: String,
  announcement: { type: String, default: 'Free delivery above ₹999 | Shop Now' },
  freeDeliveryAbove: { type: Number, default: 999 },
  deliveryCharge: { type: Number, default: 79 },
  codEnabled: { type: Boolean, default: true },
  notificationEmail: String,
  // Contact and social
  contactPhone: { type: String, default: '08828155875' },
  contactEmail: { type: String, default: 'hello@uniquecasual.in' },
  whatsappNumber: { type: String, default: '918828155875' },
  whatsappMessage: { type: String, default: "Hi! I'm interested in your products at Unique Casual" },
  social: {
    instagram: { type: String, default: '' },
    facebook: { type: String, default: '' },
    youtube: { type: String, default: '' },
    twitter: { type: String, default: '' },
    threads: { type: String, default: '' },
    linkedin: { type: String, default: '' },
  },
  // Tax / GST
  gstEnabled: { type: Boolean, default: false },
  gstPercent: { type: Number, default: 5 },
  gstInclusive: { type: Boolean, default: true }, // true = price already includes GST
  gstNumber: { type: String, default: '' }, // shown on invoice
  invoicePrefix: { type: String, default: 'UC' },
}, { timestamps: true });

settingsSchema.statics.getOrCreate = async function () {
  let s = await this.findOne();
  if (!s) s = await this.create({});
  return s;
};

export default mongoose.model('Settings', settingsSchema);
