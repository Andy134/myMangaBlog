<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { Plus, Search, RefreshCw, SlidersHorizontal, MoreHorizontal, ChevronLeft, ChevronRight, Pencil, Trash2, RotateCw, X, BookOpen } from 'lucide-vue-next'
import { useRouter } from 'vue-router'

interface Manga {
  _id: string
  title: string
  alternativeTitle?: string
  slug: string
  description?: string
  cover?: string
  author?: string
  genres?: string[]
  status: 'Đang tiến hành' | 'Hoàn thành' | 'Tạm dừng'
  source?: string
  sourceUrl?: string
  crawlStatus: 'Hoạt động' | 'Chờ kiểm tra' | 'Tạm dừng' | 'Lỗi'
  latestChapter?: string
  isActive: boolean
  viewCount?: number
  updatedAt?: string
}

const router = useRouter()

const items = ref<Manga[]>([])
const loading = ref(false)
const error = ref('')
const search = ref('')
const status = ref('')
const crawlStatus = ref('')
const page = ref(1)
const pages = ref(1)
const total = ref(0)
const modalOpen = ref(false)
const saving = ref(false)
const editingId = ref<string | null>(null)
const menuId = ref<string | null>(null)

const emptyForm = { title: '', alternativeTitle: '', slug: '', description: '', cover: '', author: '', genres: '', status: 'Đang tiến hành', source: '', sourceUrl: '', crawlStatus: 'Hoạt động', latestChapter: '', isActive: true }
const form = ref({ ...emptyForm })

async function load() {
  loading.value = true
  error.value = ''
  try {
    const params = new URLSearchParams({ page: String(page.value), limit: '10' })
    if (search.value) params.set('search', search.value)
    if (status.value) params.set('status', status.value)
    if (crawlStatus.value) params.set('crawlStatus', crawlStatus.value)
    const response = await fetch(`/api/mangas?${params}`, { credentials: 'include' })
    const data = await response.json()
    if (!response.ok) throw new Error(data.message)
    items.value = data.items
    total.value = data.pagination.total
    pages.value = data.pagination.pages || 1
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Không thể tải danh sách truyện.'
  } finally {
    loading.value = false
  }
}

const activeCount = computed(() => items.value.filter(manga => manga.isActive).length)

function openChapters(manga: Manga) {
  menuId.value = null
  router.push(`/mangas/${manga._id}/chapters`)
}

function openCreate() {
  editingId.value = null
  form.value = { ...emptyForm }
  modalOpen.value = true
}

function openEdit(manga: Manga) {
  menuId.value = null
  editingId.value = manga._id
  form.value = {
    title: manga.title,
    alternativeTitle: manga.alternativeTitle || '',
    slug: manga.slug,
    description: manga.description || '',
    cover: manga.cover || '',
    author: manga.author || '',
    genres: (manga.genres || []).join(', '),
    status: manga.status,
    source: manga.source || '',
    sourceUrl: manga.sourceUrl || '',
    crawlStatus: manga.crawlStatus,
    latestChapter: manga.latestChapter || '',
    isActive: manga.isActive,
  }
  modalOpen.value = true
}

async function save() {
  if (!form.value.title.trim()) return
  saving.value = true
  error.value = ''
  try {
    const response = await fetch(editingId.value ? `/api/mangas/${editingId.value}` : '/api/mangas', {
      method: editingId.value ? 'PUT' : 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form.value),
    })
    const data = await response.json()
    if (!response.ok) throw new Error(data.message)
    modalOpen.value = false
    await load()
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Không thể lưu truyện.'
  } finally {
    saving.value = false
  }
}

async function crawl(manga: Manga) {
  menuId.value = null
  await fetch(`/api/mangas/${manga._id}/crawl`, { method: 'POST', credentials: 'include' })
  await load()
}

async function removeManga(manga: Manga) {
  menuId.value = null
  if (!confirm(`Xóa truyện “${manga.title}”?`)) return
  await fetch(`/api/mangas/${manga._id}`, { method: 'DELETE', credentials: 'include' })
  await load()
}

function changePage(nextPage: number) {
  page.value = Math.max(1, Math.min(pages.value, nextPage))
  load()
}

function formatDate(value?: string) {
  if (!value) return 'Chưa cập nhật'
  return new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))
}

let searchTimer: number
function onSearch() {
  globalThis.clearTimeout(searchTimer)
  searchTimer = globalThis.setTimeout(() => { page.value = 1; load() }, 300)
}

onMounted(load)
</script>

<template>
  <div class="page manga-page">
    <section class="page-heading manga-heading">
      <div><p class="eyebrow">NỘI DUNG</p><h1>Quản lý truyện</h1></div>
      <div class="heading-actions"><button class="btn secondary" @click="load"><RefreshCw :size="16" />Làm mới</button><button class="btn primary" @click="openCreate"><Plus :size="17" />Thêm truyện</button></div>
    </section>

    <section class="manga-stats">
      <article><span>Tổng truyện</span><strong>{{ total }}</strong></article>
      <article><span>Đang hoạt động</span><strong>{{ activeCount }}</strong></article>
      <article><span>Trạng thái crawl</span><strong>{{ crawlStatus || 'Tất cả' }}</strong></article>
      <article><span>Trang</span><strong>{{ page }}/{{ pages }}</strong></article>
    </section>

    <section class="manga-panel">
      <div class="manga-toolbar">
        <div class="manga-search"><Search :size="16" /><input v-model="search" placeholder="Tìm tên truyện, tên gốc hoặc slug..." @input="onSearch" /></div>
        <div class="filter-group">
          <label><SlidersHorizontal :size="15" /><select v-model="status" @change="page = 1; load()"><option value="">Tất cả tình trạng</option><option>Đang tiến hành</option><option>Hoàn thành</option><option>Tạm dừng</option></select></label>
          <select v-model="crawlStatus" @change="page = 1; load()"><option value="">Tất cả crawl</option><option>Hoạt động</option><option>Chờ kiểm tra</option><option>Tạm dừng</option><option>Lỗi</option></select>
        </div>
      </div>

      <p v-if="error" class="manga-error">{{ error }}</p>
      <div v-if="loading" class="manga-empty">Đang tải dữ liệu...</div>
      <div v-else-if="!items.length" class="manga-empty"><strong>Chưa có truyện nào</strong><span>Thêm truyện đầu tiên để bắt đầu quản lý nội dung.</span><button class="btn primary" @click="openCreate"><Plus :size="16" />Thêm truyện</button></div>

      <div v-else class="manga-table">
        <div class="manga-table-head"><span>Truyện</span><span>Chương mới</span><span>Nguồn</span><span>Trạng thái</span><span>Cập nhật</span><span></span></div>
        <div v-for="manga in items" :key="manga._id" class="manga-table-row">
          <div class="manga-cell-title"><img :src="manga.cover || 'https://placehold.co/80x110/f1f2f5/777983?text=Manga'" :alt="manga.title" /><div><strong>{{ manga.title }}</strong><small>{{ manga.genres?.join(', ') || 'Chưa phân loại' }}</small></div></div>
          <strong class="chapter-cell">{{ manga.latestChapter || 'Chưa có' }}</strong>
          <div class="source-cell"><strong>{{ manga.source || 'Chưa cấu hình' }}</strong><small>{{ manga.crawlStatus }}</small></div>
          <div><span class="crawl-state" :class="manga.crawlStatus === 'Hoạt động' ? 'green' : manga.crawlStatus === 'Lỗi' ? 'red' : 'amber'"><i></i>{{ manga.crawlStatus }}</span></div>
          <small class="updated-cell">{{ formatDate(manga.updatedAt) }}</small>
          <div class="row-actions"><button class="more" @click="menuId = menuId === manga._id ? null : manga._id"><MoreHorizontal :size="18" /></button><div v-if="menuId === manga._id" class="action-menu"><button @click="openEdit(manga)"><Pencil :size="14" />Chỉnh sửa</button><button @click="openChapters(manga)"><BookOpen :size="14" />Quản lý chapter</button><button @click="crawl(manga)"><RotateCw :size="14" />Crawl lại</button><button class="danger" @click="removeManga(manga)"><Trash2 :size="14" />Xóa truyện</button></div></div>
        </div>
      </div>

      <footer v-if="items.length" class="manga-pagination"><span>{{ total }} truyện</span><div><button :disabled="page === 1" @click="changePage(page - 1)"><ChevronLeft :size="16" /></button><button v-for="p in pages" :key="p" :class="{ active: p === page }" @click="changePage(p)">{{ p }}</button><button :disabled="page === pages" @click="changePage(page + 1)"><ChevronRight :size="16" /></button></div></footer>
    </section>

    <div v-if="modalOpen" class="modal-backdrop" @click.self="modalOpen = false">
      <section class="manga-modal"><header><div><p class="eyebrow">THÔNG TIN TRUYỆN</p><h2>{{ editingId ? 'Chỉnh sửa truyện' : 'Thêm truyện mới' }}</h2></div><button @click="modalOpen = false"><X :size="18" /></button></header>
        <form @submit.prevent="save">
          <div class="form-grid"><label class="wide"><span>Tên truyện *</span><input v-model="form.title" required /></label><label><span>Tên gốc</span><input v-model="form.alternativeTitle" /></label><label><span>Slug</span><input v-model="form.slug" placeholder="Tự tạo nếu để trống" /></label><label><span>Tác giả</span><input v-model="form.author" /></label><label><span>Thể loại</span><input v-model="form.genres" placeholder="Action, Fantasy, Drama" /></label><label><span>Tình trạng truyện</span><select v-model="form.status"><option>Đang tiến hành</option><option>Hoàn thành</option><option>Tạm dừng</option></select></label><label><span>Nguồn truyện</span><input v-model="form.source" /></label><label><span>URL nguồn</span><input v-model="form.sourceUrl" type="url" /></label><label><span>Chương mới nhất</span><input v-model="form.latestChapter" /></label><label><span>Trạng thái crawl</span><select v-model="form.crawlStatus"><option>Hoạt động</option><option>Chờ kiểm tra</option><option>Tạm dừng</option><option>Lỗi</option></select></label><label class="wide"><span>Ảnh bìa (URL)</span><input v-model="form.cover" type="url" /></label><label class="wide"><span>Mô tả</span><textarea v-model="form.description" rows="3"></textarea></label></div>
          <footer><label class="active-check"><input v-model="form.isActive" type="checkbox" /><span>Đang hoạt động</span></label><div><button type="button" class="btn secondary" @click="modalOpen = false">Hủy</button><button type="submit" class="btn primary" :disabled="saving">{{ saving ? 'Đang lưu...' : 'Lưu truyện' }}</button></div></footer>
        </form>
      </section>
    </div>
  </div>
</template>
