import 'dotenv/config'
import express from 'express'
import cookieParser from 'cookie-parser'
import cors from 'cors'
import mongoose from 'mongoose'
import authRoutes from './routes/auth.js'
import mangaRoutes from './routes/mangas.js'
import chapterRoutes from './routes/chapters.js'

const app = express()
const port = Number(process.env.PORT || 3000)

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }))
app.use(express.json())
app.use(cookieParser())
app.use('/api/auth', authRoutes)
app.use('/api/mangas', mangaRoutes)
app.use('/api/mangas/:mangaId/chapters', chapterRoutes)

app.get('/api/health', (_req, res) => res.json({ ok: true }))

async function start() {
  if (!process.env.MONGODB_URI) {
    console.error('Thiếu MONGODB_URI. Hãy tạo file .env từ .env.example.')
    process.exit(1)
  }
  if (!process.env.JWT_SECRET) {
    console.error('Thiếu JWT_SECRET trong file .env.')
    process.exit(1)
  }

  await mongoose.connect(process.env.MONGODB_URI)
  console.log('Đã kết nối MongoDB')

  app.listen(port, '127.0.0.1', () => {
    console.log(`API server: http://127.0.0.1:${port}`)
  })
}

start().catch((error) => {
  console.error('Không thể khởi động server:', error.message)
  process.exit(1)
})
