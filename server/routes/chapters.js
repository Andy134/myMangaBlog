import { Router } from 'express'
import Manga from '../models/Manga.js'
import Chapter from '../models/Chapter.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router({ mergeParams: true })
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

async function ensureManga(req, res) {
  const manga = await Manga.findById(req.params.mangaId)
  if (!manga) {
    res.status(404).json({ message: 'Không tìm thấy truyện.' })
    return null
  }
  return manga
}

async function refreshLatestChapter(mangaId) {
  const latest = await Chapter.findOne({ manga: mangaId, isActive: true }).sort({ publishedAt: -1, createdAt: -1 })
  await Manga.findByIdAndUpdate(mangaId, { latestChapter: latest ? latest.number : '' })
}

router.get('/', async (req, res) => {
  try {
    if (!await ensureManga(req, res)) return
    const page = Math.max(1, Number(req.query.page) || 1)
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 50))
    const query = { manga: req.params.mangaId }
    if (req.query.search) {
      const search = String(req.query.search).trim()
      query.$or = [
        { number: { $regex: search, $options: 'i' } },
        { title: { $regex: search, $options: 'i' } },
        { slug: { $regex: search, $options: 'i' } },
      ]
    }

    const [items, total] = await Promise.all([
      Chapter.find(query).sort({ publishedAt: -1, createdAt: -1 }).skip((page - 1) * limit).limit(limit),
      Chapter.countDocuments(query),
    ])
    res.json({ items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } })
  } catch {
    res.status(500).json({ message: 'Không thể tải danh sách chapter.' })
  }
})

router.post('/', async (req, res) => {
  if (!canMutate(req.user)) return res.status(403).json({ message: 'Bạn không có quyền thêm chapter.' })
  try {
    const manga = await ensureManga(req, res)
    if (!manga) return

    const body = req.body || {}
    const number = String(body.number || '').trim()
    if (!number) return res.status(400).json({ message: 'Số chapter là bắt buộc.' })

    const baseSlug = makeSlug(body.slug || `chapter-${number}-${body.title || ''}`)
    const slug = baseSlug || `chapter-${number}`
    const pages = Array.isArray(body.pages)
      ? body.pages.map(String).filter(Boolean)
      : String(body.pages || '').split('\n').map(v => v.trim()).filter(Boolean)

    const chapter = await Chapter.create({
      manga: manga._id,
      number,
      title: String(body.title || '').trim(),
      slug,
      sourceUrl: String(body.sourceUrl || '').trim(),
      publishedAt: body.publishedAt ? new Date(body.publishedAt) : new Date(),
      pages,
      isActive: body.isActive !== false,
    })
    await refreshLatestChapter(manga._id)
    res.status(201).json({ chapter })
  } catch (error) {
    if (error?.code === 11000) return res.status(409).json({ message: 'Số hoặc slug chapter đã tồn tại.' })
    res.status(500).json({ message: 'Không thể tạo chapter.' })
  }
})

router.put('/:chapterId', async (req, res) => {
  if (!canMutate(req.user)) return res.status(403).json({ message: 'Bạn không có quyền cập nhật chapter.' })
  try {
    const manga = await ensureManga(req, res)
    if (!manga) return

    const body = req.body || {}
    const number = String(body.number || '').trim()
    if (!number) return res.status(400).json({ message: 'Số chapter là bắt buộc.' })

    const pages = Array.isArray(body.pages)
      ? body.pages.map(String).filter(Boolean)
      : String(body.pages || '').split('\n').map(v => v.trim()).filter(Boolean)

    const updates = {
      number,
      title: String(body.title || '').trim(),
      slug: makeSlug(body.slug || `chapter-${number}-${body.title || ''}`),
      sourceUrl: String(body.sourceUrl || '').trim(),
      publishedAt: body.publishedAt ? new Date(body.publishedAt) : undefined,
      pages,
      isActive: body.isActive !== false,
    }
    if (!updates.slug) updates.slug = `chapter-${number}`

    const chapter = await Chapter.findOneAndUpdate(
      { _id: req.params.chapterId, manga: manga._id },
      updates,
      { new: true, runValidators: true },
    )
    if (!chapter) return res.status(404).json({ message: 'Không tìm thấy chapter.' })
    await refreshLatestChapter(manga._id)
    res.json({ chapter })
  } catch (error) {
    if (error?.code === 11000) return res.status(409).json({ message: 'Số hoặc slug chapter đã tồn tại.' })
    res.status(500).json({ message: 'Không thể cập nhật chapter.' })
  }
})

router.delete('/:chapterId', async (req, res) => {
  if (!canMutate(req.user)) return res.status(403).json({ message: 'Bạn không có quyền xóa chapter.' })
  try {
    const manga = await ensureManga(req, res)
    if (!manga) return
    const chapter = await Chapter.findOneAndDelete({ _id: req.params.chapterId, manga: manga._id })
    if (!chapter) return res.status(404).json({ message: 'Không tìm thấy chapter.' })
    await refreshLatestChapter(manga._id)
    res.json({ ok: true })
  } catch {
    res.status(500).json({ message: 'Không thể xóa chapter.' })
  }
})

export default router
