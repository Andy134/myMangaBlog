import 'dotenv/config'
import mongoose from 'mongoose'
import User from './models/User.js'

async function seedAdmin() {
  if (!process.env.MONGODB_URI) throw new Error('Thiếu MONGODB_URI trong file .env')

  await mongoose.connect(process.env.MONGODB_URI)
  const email = (process.env.ADMIN_EMAIL || 'admin@mangaflow.local').trim().toLowerCase()
  const password = process.env.ADMIN_PASSWORD || 'ChangeMe123!'

  let admin = await User.findOne({ email }).select('+password')
  if (!admin) {
    admin = await User.create({ name: 'Super Admin', email, password, role: 'super_admin', active: true })
    console.log(`Đã tạo tài khoản admin: ${email}`)
  } else {
    console.log(`Tài khoản admin đã tồn tại: ${email}`)
  }

  await mongoose.disconnect()
}

seedAdmin().catch(async (error) => {
  console.error(error.message)
  await mongoose.disconnect().catch(() => {})
  process.exit(1)
})
