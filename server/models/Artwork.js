import mongoose from 'mongoose';

const artworkSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['image', 'video'], required: true },
    filename: { type: String, required: true }, // stored filename on disk
    url: { type: String, required: true },       // public path, e.g. /uploads/xyz.png
    caption: { type: String, default: '', maxlength: 200 },
    mimetype: { type: String, required: true },
    size: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model('Artwork', artworkSchema);
