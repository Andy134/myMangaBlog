<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { Eye, EyeOff, LockKeyhole, Mail } from 'lucide-vue-next'

const router = useRouter()
const email = ref('')
const password = ref('')
const showPassword = ref(false)
const remember = ref(true)
const loading = ref(false)
const error = ref('')

async function submit() {
  error.value = ''
  loading.value = true
  try {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.value, password: password.value }),
      credentials: 'include',
    })
    const data = await response.json()
    if (!response.ok) throw new Error(data.message || 'Đăng nhập thất bại.')
    localStorage.setItem('mangaflow_user', JSON.stringify(data.user))
    await router.replace('/dashboard')
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Đăng nhập thất bại.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="login-page">
    <section class="login-brand">
      <div class="brand-orb">M</div>
      <div><strong>Manga<span>Flow</span></strong><small>Administration</small></div>
      <p>Nền tảng quản trị<br />nội dung truyện tranh.</p>
    </section>

    <section class="login-panel">
      <form class="login-form" @submit.prevent="submit">
        <div class="login-heading">
          <p>TRANG QUẢN TRỊ</p>
          <h1>Đăng nhập</h1>
          <span>Nhập thông tin tài khoản để tiếp tục.</span>
        </div>

        <label>
          <span>Email</span>
          <div class="field"><Mail :size="17" /><input v-model="email" type="email" autocomplete="username" placeholder="admin@mangaflow.local" required /></div>
        </label>

        <label>
          <span>Mật khẩu</span>
          <div class="field"><LockKeyhole :size="17" /><input v-model="password" :type="showPassword ? 'text' : 'password'" autocomplete="current-password" placeholder="Nhập mật khẩu" required /><button type="button" @click="showPassword = !showPassword" :title="showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'"><EyeOff v-if="showPassword" :size="17" /><Eye v-else :size="17" /></button></div>
        </label>

        <div class="login-options">
          <label class="remember"><input v-model="remember" type="checkbox" /><span>Ghi nhớ đăng nhập</span></label>
          <button type="button" class="forgot">Quên mật khẩu?</button>
        </div>

        <p v-if="error" class="login-error">{{ error }}</p>
        <button class="login-submit" :disabled="loading" type="submit">{{ loading ? 'Đang đăng nhập...' : 'Đăng nhập' }}</button>
      </form>
      <small class="login-footer">© 2026 MangaFlow Administration</small>
    </section>
  </div>
</template>
