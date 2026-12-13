import { Router } from 'express'
import jwt from 'jsonwebtoken'
import User from '../models/User.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()

function signToken(user) {
  return jwt.sign({ sub: user._id.toString(), role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' })
}

function setAuthCookie(res, token) {
  res.cookie('manga_token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  })
}

router.post('/login', async (req, res) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase()
    const password = String(req.body.password || '')
    if (!email || !password) return res.status(400).json({ message: 'Vui lòng nhập email và mật khẩu.' })

    const user = await User.findOne({ email }).select('+password')
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Email hoặc mật khẩu không đúng.' })
    }
    if (!user.active) return res.status(403).json({ message: 'Tài khoản đã bị vô hiệu hóa.' })

    user.lastLoginAt = new Date()
    await user.save()

    setAuthCookie(res, signToken(user))
    const safeUser = await User.findById(user._id).select('-password')
    res.json({ user: safeUser })
  } catch (error) {
    res.status(500).json({ message: 'Không thể đăng nhập lúc này.' })
  }
})

router.post('/logout', (_req, res) => {
  res.clearCookie('manga_token')
  res.json({ ok: true })
})

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: req.user })
})

export default router
