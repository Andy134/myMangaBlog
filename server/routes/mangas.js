import { Router } from 'express'
import Manga from '../models/Manga.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()
router.use(requireAuth)

function canMutate(user) {
  return ['super_admin', 'admin', 'editor'].includes(user.role)
}

function makeSlug(value) {
  return String(value || '')
    .normalize('NFD')
    .replaceAll(/[\u0300-\u036f]/g, '')
    .replaceAll('đ', 'd')
    .replaceAll('Đ', 'D')
    .toLowerCase()
    .trim()
    .replaceAll(/[^a-z0-9]+/g, '-')
    .replaceAll(/^-+|-+$/g, '')
}

router.get('/', async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1)
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10))
    const query = {}

    if (req.query.search) {
      const search = String(req.query.search).trim()
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { alternativeTitle: { $regex: search, $options: 'i' } },
        { slug: { $regex: search, $options: 'i' } },
      ]
    }
    if (req.query.status) query.status = req.query.status
    if (req.query.crawlStatus) query.crawlStatus = req.query.crawlStatus
    if (req.query.source) query.source = req.query.source

    const [items, total] = await Promise.all([
      Manga.find(query).sort({ updatedAt: -1 }).skip((page - 1) * limit).limit(limit),
      Manga.countDocuments(query),
    ])

    res.json({ items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } })
  } catch {
    res.status(500).json({ message: 'Không thể tải danh sách truyện.' })
  }
})

router.post('/', async (req, res) => {
  if (!canMutate(req.user)) return res.status(403).json({ message: 'Bạn không có quyền thêm truyện.' })
  try {
    const body = req.body || {}
    if (!String(body.title || '').trim()) return res.status(400).json({ message: 'Tên truyện là bắt buộc.' })

    const slug = makeSlug(body.slug || body.title)
    if (!slug) return res.status(400).json({ message: 'Slug không hợp lệ.' })

    const manga = await Manga.create({
      ...body,
      slug,
      genres: Array.isArray(body.genres) ? body.genres : String(body.genres || '').split(',').map(v => v.trim()).filter(Boolean),
    })
    res.status(201).json({ manga })
  } catch (error) {
    if (error?.code === 11000) return res.status(409).json({ message: 'Slug truyện đã tồn tại.' })
    res.status(500).json({ message: 'Không thể tạo truyện.' })
  }
})

router.get('/:id', async (req, res) => {
  try {
    const manga = await Manga.findById(req.params.id)
    if (!manga) return res.status(404).json({ message: 'Không tìm thấy truyện.' })
    res.json({ manga })
  } catch {
    res.status(404).json({ message: 'Không tìm thấy truyện.' })
  }
})

router.put('/:id', async (req, res) => {
  if (!canMutate(req.user)) return res.status(403).json({ message: 'Bạn không có quyền cập nhật truyện.' })
  try {
    const body = req.body || {}
    if (!String(body.title || '').trim()) return res.status(400).json({ message: 'Tên truyện là bắt buộc.' })

    const updates = {
      ...body,
      slug: makeSlug(body.slug || body.title),
      genres: Array.isArray(body.genres) ? body.genres : String(body.genres || '').split(',').map(v => v.trim()).filter(Boolean),
    }
    const manga = await Manga.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true })
    if (!manga) return res.status(404).json({ message: 'Không tìm thấy truyện.' })
    res.json({ manga })
  } catch (error) {
    if (error?.code === 11000) return res.status(409).json({ message: 'Slug truyện đã tồn tại.' })
    res.status(500).json({ message: 'Không thể cập nhật truyện.' })
  }
})

router.post('/:id/crawl', async (req, res) => {
  if (!canMutate(req.user)) return res.status(403).json({ message: 'Bạn không có quyền crawl truyện.' })
  try {
    const manga = await Manga.findByIdAndUpdate(req.params.id, {
      lastCrawledAt: new Date(), crawlStatus: 'Hoạt động',
    }, { new: true })
    if (!manga) return res.status(404).json({ message: 'Không tìm thấy truyện.' })
    res.json({ manga, message: 'Đã gửi yêu cầu crawl truyện.' })
  } catch {
    res.status(500).json({ message: 'Không thể crawl truyện.' })
  }
})

router.delete('/:id', async (req, res) => {
  if (!canMutate(req.user)) return res.status(403).json({ message: 'Bạn không có quyền xóa truyện.' })
  try {
    const manga = await Manga.findByIdAndDelete(req.params.id)
    if (!manga) return res.status(404).json({ message: 'Không tìm thấy truyện.' })
    res.json({ ok: true })
  } catch {
    res.status(500).json({ message: 'Không thể xóa truyện.' })
  }
})

export default router
