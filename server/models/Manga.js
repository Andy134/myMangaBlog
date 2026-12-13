import mongoose from 'mongoose'

const mangaSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  alternativeTitle: { type: String, trim: true, default: '' },
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
  description: { type: String, trim: true, default: '' },
  cover: { type: String, trim: true, default: '' },
  author: { type: String, trim: true, default: '' },
  genres: [{ type: String, trim: true }],
  status: { type: String, enum: ['Đang tiến hành', 'Hoàn thành', 'Tạm dừng'], default: 'Đang tiến hành' },
  source: { type: String, trim: true, default: '' },
  sourceUrl: { type: String, trim: true, default: '' },
  crawlStatus: { type: String, enum: ['Hoạt động', 'Chờ kiểm tra', 'Tạm dừng', 'Lỗi'], default: 'Hoạt động' },
  latestChapter: { type: String, trim: true, default: '' },
  isActive: { type: Boolean, default: true },
  viewCount: { type: Number, default: 0 },
  lastCrawledAt: Date,
}, { timestamps: true })

export default mongoose.model('Manga', mangaSchema)
