import mongoose from 'mongoose'

const chapterSchema = new mongoose.Schema({
  manga: { type: mongoose.Schema.Types.ObjectId, ref: 'Manga', required: true, index: true },
  number: { type: String, required: true, trim: true },
  title: { type: String, trim: true, default: '' },
  slug: { type: String, required: true, trim: true },
  sourceUrl: { type: String, trim: true, default: '' },
  publishedAt: { type: Date, default: Date.now },
  pages: [{ type: String, trim: true }],
  isActive: { type: Boolean, default: true },
}, { timestamps: true })

chapterSchema.index({ manga: 1, number: 1 }, { unique: true })
chapterSchema.index({ manga: 1, slug: 1 }, { unique: true })

export default mongoose.model('Chapter', chapterSchema)
