<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { Plus, ArrowUpRight, RefreshCw, CalendarClock, BookOpen, Eye, Users, TrendingUp, MoreHorizontal, ChevronRight } from 'lucide-vue-next'

interface AuthUser { name: string }

const currentUser = ref<AuthUser | null>(null)
const greetingName = computed(() => {
  const name = currentUser.value?.name?.trim()
  return name ? name.split(/\s+/)[0] : 'bạn'
})

async function loadCurrentUser() {
  const response = await fetch('/api/auth/me', { credentials: 'include' }).catch(() => null)
  if (!response?.ok) return
  const data = await response.json()
  currentUser.value = data.user
}

onMounted(loadCurrentUser)

const stats = [
  { label: 'Tổng đầu truyện', value: '128', delta: '+8 truyện tháng này', icon: BookOpen, tone: 'coral' },
  { label: 'Lượt đọc hôm nay', value: '24.8K', delta: '+12.5% so với hôm qua', icon: Eye, tone: 'violet' },
  { label: 'Người dùng', value: '3,842', delta: '+156 tài khoản mới', icon: Users, tone: 'blue' },
  { label: 'Doanh thu affiliate', value: '18.4M', delta: '+9.2% tháng này', icon: TrendingUp, tone: 'green' },
]

const mangas = [
  { title: 'One Piece', chapter: 'Chương 1124', source: 'VnManga', status: 'Cập nhật', time: '5 phút trước', cover: 'https://images.unsplash.com/photo-1613376023733-0a73315d9b06?w=120&h=160&fit=crop' },
  { title: 'Jujutsu Kaisen', chapter: 'Chương 268', source: 'ComicHUB', status: 'Cập nhật', time: '18 phút trước', cover: 'https://images.unsplash.com/photo-1601850494422-3cf14624b0b3?w=120&h=160&fit=crop' },
  { title: 'Solo Leveling', chapter: 'Chương 199', source: 'MangaVN', status: 'Chờ kiểm tra', time: '1 giờ trước', cover: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=120&h=160&fit=crop' },
  { title: 'Chainsaw Man', chapter: 'Chương 171', source: 'VnManga', status: 'Cập nhật', time: '2 giờ trước', cover: 'https://images.unsplash.com/photo-1614583224978-f05ce51ef5fa?w=120&h=160&fit=crop' },
]

const jobs = [
  { name: 'Crawl One Piece', detail: 'VnManga • Mỗi 30 phút', state: 'Đang chạy', color: '#4f46e5' },
  { name: 'Crawl Jujutsu Kaisen', detail: 'ComicHUB • Mỗi giờ', state: 'Thành công', color: '#16a34a' },
  { name: 'Cập nhật Solo Leveling', detail: 'MangaVN • Hàng ngày', state: 'Cần kiểm tra', color: '#f59e0b' },
]
</script>

<template>
  <div class="page">
    <section class="page-heading">
      <div><p class="eyebrow">TỔNG QUAN</p><h1>Xin chào, {{ greetingName }} <span>👋</span></h1></div>
      <div class="heading-actions">
        <button class="btn secondary"><RefreshCw :size="16" />Crawl thủ công</button>
        <button class="btn primary"><Plus :size="17" />Thêm truyện</button>
      </div>
    </section>

    <section class="stats-grid">
      <article v-for="stat in stats" :key="stat.label" class="stat-card">
        <div class="stat-top"><span>{{ stat.label }}</span><div class="stat-icon" :class="stat.tone"><component :is="stat.icon" :size="18" /></div></div>
        <strong>{{ stat.value }}</strong>
        <p><ArrowUpRight :size="14" />{{ stat.delta }}</p>
      </article>
    </section>

    <section class="dashboard-grid">
      <article class="panel manga-panel">
        <div class="panel-header"><div><p class="eyebrow">NỘI DUNG</p><h2>Cập nhật gần đây</h2></div><button class="text-btn">Xem tất cả <ChevronRight :size="16" /></button></div>
        <div class="table">
          <div v-for="manga in mangas" :key="manga.title" class="manga-row">
            <img :src="manga.cover" :alt="manga.title" />
            <div class="manga-info"><strong>{{ manga.title }}</strong><span>{{ manga.chapter }}</span></div>
            <div class="source"><small>Nguồn</small><strong>{{ manga.source }}</strong></div>
            <div class="status"><span :class="manga.status === 'Cập nhật' ? 'success' : 'warning'"><i></i>{{ manga.status }}</span><small>{{ manga.time }}</small></div>
            <button class="more"><MoreHorizontal :size="18" /></button>
          </div>
        </div>
      </article>

      <article class="panel jobs-panel">
        <div class="panel-header"><div><p class="eyebrow">TỰ ĐỘNG HÓA</p><h2>Crawl jobs</h2></div><button class="icon-soft"><CalendarClock :size="18" /></button></div>
        <div class="jobs">
          <div v-for="job in jobs" :key="job.name" class="job-row">
            <span class="job-dot" :style="{ background: job.color }"></span>
            <div><strong>{{ job.name }}</strong><small>{{ job.detail }}</small></div>
            <span class="job-state" :style="{ color: job.color }">{{ job.state }}</span>
          </div>
        </div>
        <button class="schedule-btn"><CalendarClock :size="16" />Quản lý lịch cập nhật</button>
      </article>
    </section>

    <section class="bottom-banner">
      <div><span class="live-dot"></span><strong>Hệ thống hoạt động ổn định</strong></div>
      <p>3 nguồn đang crawl · Cập nhật lần cuối 09:42 hôm nay</p>
      <button>Xem nhật ký <ChevronRight :size="15" /></button>
    </section>
  </div>
</template>
