import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import Artwork from '../models/Artwork.js';
import { requireAdmin } from '../auth.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UPLOAD_DIR = path.join(__dirname, '..', 'uploads');

// ensure the upload dir exists (fresh containers/hosts start without it)
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const router = express.Router();

/* ---------- Multer: store files on disk in /server/uploads ---------- */
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const safeBase = path
      .basename(file.originalname, path.extname(file.originalname))
      .replace(/[^a-z0-9_-]/gi, '_')
      .slice(0, 40);
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${safeBase}-${unique}${path.extname(file.originalname).toLowerCase()}`);
  },
});

const fileFilter = (req, file, cb) => {
  if (/^(image|video)\//.test(file.mimetype)) cb(null, true);
  else cb(new Error('Only image and video files are allowed.'));
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 100 * 1024 * 1024 }, // 100 MB
});

/* ---------- GET /api/artworks ---------- */
router.get('/', async (req, res, next) => {
  try {
    const { type } = req.query;
    const query = type && type !== 'all' ? { type } : {};
    const items = await Artwork.find(query).sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    next(err);
  }
});

/* ---------- POST /api/artworks ---------- */
router.post('/', requireAdmin, upload.single('media'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded.' });

    const type = req.file.mimetype.startsWith('video') ? 'video' : 'image';
    const artwork = await Artwork.create({
      type,
      filename: req.file.filename,
      url: `/uploads/${req.file.filename}`,
      caption: (req.body.caption || '').trim(),
      mimetype: req.file.mimetype,
      size: req.file.size,
    });
    res.status(201).json(artwork);
  } catch (err) {
    next(err);
  }
});

/* ---------- DELETE /api/artworks/:id ---------- */
router.delete('/:id', requireAdmin, async (req, res, next) => {
  try {
    const artwork = await Artwork.findById(req.params.id);
    if (!artwork) return res.status(404).json({ error: 'Not found.' });

    // remove the file from disk, then the DB record
    const filePath = path.join(UPLOAD_DIR, artwork.filename);
    fs.promises.unlink(filePath).catch(() => {}); // ignore if already gone
    await artwork.deleteOne();

    res.json({ ok: true, id: req.params.id });
  } catch (err) {
    next(err);
  }
});

export default router;
