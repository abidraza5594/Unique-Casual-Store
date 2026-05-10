import mongoose from 'mongoose';
import dns from 'node:dns';

// Some Indian ISPs / Windows DNS configurations don't resolve SRV records
// reliably, which breaks mongodb+srv://... URIs. Force public DNS.
dns.setServers(['8.8.8.8', '1.1.1.1', '8.8.4.4']);

export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is not set in .env');
  mongoose.set('strictQuery', true);
  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 15000,
    socketTimeoutMS: 45000,
  });
  console.log('MongoDB connected');
}
