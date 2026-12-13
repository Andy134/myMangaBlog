import jwt from 'jsonwebtoken'
import User from '../models/User.js'

export async function requireAuth(req, res, next) {
  const token = req.cookies?.manga_token

  if (!token) return res.status(401).json({ message: 'Bạn chưa đăng nhập.' })

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET)
    const user = await User.findById(payload.sub).select('-password')
    if (!user || !user.active) return res.status(401).json({ message: 'Tài khoản không hoạt động.' })
    req.user = user
    next()
  } catch {
    return res.status(401).json({ message: 'Phiên đăng nhập đã hết hạn.' })
  }
}

export function requireSuperAdmin(req, res, next) {
  if (req.user.role !== 'super_admin') {
    return res.status(403).json({ message: 'Bạn không có quyền thực hiện thao tác này.' })
  }
  next()
}
