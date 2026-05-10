import { Router } from 'express';
import multer from 'multer';
import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { authRequired, adminOnly } from '../middleware/auth.js';

const router = Router();
const uploadDir = path.join(process.cwd(), 'uploads');
fs.mkdirSync(uploadDir, { recursive: true });

const useCloudinary = !!(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET);

let storage;
if (useCloudinary) {
  const { v2: cloudinary } = await import('cloudinary');
  const { CloudinaryStorage } = await import('multer-storage-cloudinary');
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
  storage = new CloudinaryStorage({ cloudinary, params: { folder: 'unique-casual', allowed_formats: ['jpg', 'jpeg', 'png', 'webp'] } });
} else {
  storage = multer.diskStorage({
    destination: uploadDir,
    filename: (_req, file, cb) => {
      const id = crypto.randomBytes(8).toString('hex');
      cb(null, `${Date.now()}-${id}${path.extname(file.originalname)}`);
    },
  });
}

const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

router.post('/', authRequired, adminOnly, upload.array('files', 8), (req, res) => {
  const urls = (req.files || []).map(f => useCloudinary ? f.path : `/uploads/${f.filename}`);
  res.json({ urls });
});

export default router;
