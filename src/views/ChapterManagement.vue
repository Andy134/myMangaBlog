<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft, Plus, Search, RefreshCw, Pencil, Trash2, X } from 'lucide-vue-next'

interface Chapter {
  _id: string
  number: string
  title?: string
  slug: string
  sourceUrl?: string
  publishedAt?: string
  pages?: string[]
  isActive: boolean
}

interface Manga {
  _id: string
  title: string
  cover?: string
}

const route = useRoute()
const router = useRouter()
const mangaId = String(route.params.mangaId)
const manga = ref<Manga | null>(null)
const items = ref<Chapter[]>([])
const loading = ref(false)
const saving = ref(false)
const error = ref('')
const search = ref('')
const modalOpen = ref(false)
const editingId = ref<string | null>(null)

const emptyForm = { number: '', title: '', slug: '', sourceUrl: '', publishedAt: new Date().toISOString().slice(0, 16), pages: '', isActive: true }
const form = ref({ ...emptyForm })

async function loadManga() {
  const response = await fetch(`/api/mangas/${mangaId}`, { credentials: 'include' })
  const data = await response.json()
  if (!response.ok) throw new Error(data.message)
  manga.value = data.manga
}

async function load() {
  loading.value = true
  error.value = ''
  try {
    await loadManga()
    const params = new URLSearchParams()
    if (search.value) params.set('search', search.value)
    const response = await fetch(`/api/mangas/${mangaId}/chapters?${params}`, { credentials: 'include' })
    const data = await response.json()
    if (!response.ok) throw new Error(data.message)
    items.value = data.items
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Không thể tải chapter.'
  } finally {
    loading.value = false
  }
}

const activeCount = computed(() => items.value.filter(chapter => chapter.isActive).length)

function openCreate() {
  editingId.value = null
  form.value = { ...emptyForm, publishedAt: new Date().toISOString().slice(0, 16) }
  modalOpen.value = true
}

function openEdit(chapter: Chapter) {
  editingId.value = chapter._id
  form.value = {
    number: chapter.number,
    title: chapter.title || '',
    slug: chapter.slug,
    sourceUrl: chapter.sourceUrl || '',
    publishedAt: chapter.publishedAt ? new Date(chapter.publishedAt).toISOString().slice(0, 16) : new Date().toISOString().slice(0, 16),
    pages: (chapter.pages || []).join('\n'),
    isActive: chapter.isActive,
  }
  modalOpen.value = true
}

async function save() {
  if (!form.value.number.trim()) return
  saving.value = true
  error.value = ''
  try {
    const response = await fetch(editingId.value
      ? `/api/mangas/${mangaId}/chapters/${editingId.value}`
      : `/api/mangas/${mangaId}/chapters`, {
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
    error.value = err instanceof Error ? err.message : 'Không thể lưu chapter.'
  } finally {
    saving.value = false
  }
}

async function removeChapter(chapter: Chapter) {
  if (!confirm(`Xóa Chapter ${chapter.number}?`)) return
  try {
    const response = await fetch(`/api/mangas/${mangaId}/chapters/${chapter._id}`, {
      method: 'DELETE', credentials: 'include',
    })
    const data = await response.json()
    if (!response.ok) throw new Error(data.message)
    await load()
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Không thể xóa chapter.'
  }
}

function formatDate(value?: string) {
  if (!value) return 'Chưa đặt lịch'
  return new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))
}

let searchTimer: number
function onSearch() {
  globalThis.clearTimeout(searchTimer)
  searchTimer = globalThis.setTimeout(load, 300)
}

onMounted(load)
</script>

<template>
  <div class="page chapter-page">
    <section class="page-heading chapter-heading">
      <div class="chapter-title">
        <button class="chapter-back" @click="router.push('/mangas')"><ArrowLeft :size="18" /></button>
        <div><p class="eyebrow">QUẢN LÝ CHAPTER</p><h1>{{ manga?.title || 'Đang tải truyện...' }}</h1></div>
      </div>
      <div class="heading-actions">
        <button class="btn secondary" @click="load"><RefreshCw :size="16" />Làm mới</button>
        <button class="btn primary" @click="openCreate"><Plus :size="17" />Thêm chapter</button>
      </div>
    </section>

    <section class="chapter-stats">
      <article><span>Tổng chapter</span><strong>{{ items.length }}</strong></article>
      <article><span>Đang xuất bản</span><strong>{{ activeCount }}</strong></article>
      <article><span>Trang ảnh</span><strong>{{ items.reduce((sum, chapter) => sum + (chapter.pages?.length || 0), 0) }}</strong></article>
    </section>

    <section class="chapter-panel">
      <div class="chapter-toolbar">
        <div class="chapter-search"><Search :size="16" /><input v-model="search" placeholder="Tìm số chapter, tiêu đề hoặc slug..." @input="onSearch" /></div>
      </div>

      <p v-if="error" class="manga-error">{{ error }}</p>
      <div v-if="loading" class="manga-empty">Đang tải dữ liệu...</div>
      <div v-else-if="!items.length" class="manga-empty"><strong>Chưa có chapter nào</strong><span>Thêm chapter đầu tiên cho truyện này.</span><button class="btn primary" @click="openCreate"><Plus :size="16" />Thêm chapter</button></div>

      <div v-else class="chapter-table">
        <div class="chapter-table-head"><span>Chapter</span><span>Ngày đăng</span><span>Trang</span><span>Trạng thái</span><span></span></div>
        <div v-for="chapter in items" :key="chapter._id" class="chapter-table-row">
          <div class="chapter-name"><strong>Chapter {{ chapter.number }}</strong><small>{{ chapter.title || 'Không có tiêu đề' }}</small></div>
          <small>{{ formatDate(chapter.publishedAt) }}</small>
          <strong>{{ chapter.pages?.length || 0 }} trang</strong>
          <span class="chapter-status" :class="chapter.isActive ? 'green' : 'gray'"><i></i>{{ chapter.isActive ? 'Đang xuất bản' : 'Đã tạm dừng' }}</span>
          <div class="chapter-actions"><button title="Chỉnh sửa" @click="openEdit(chapter)"><Pencil :size="15" /></button><button class="danger" title="Xóa" @click="removeChapter(chapter)"><Trash2 :size="15" /></button></div>
        </div>
      </div>
    </section>

    <div v-if="modalOpen" class="modal-backdrop" @click.self="modalOpen = false">
      <section class="manga-modal chapter-modal">
        <header><div><p class="eyebrow">THÔNG TIN CHAPTER</p><h2>{{ editingId ? 'Chỉnh sửa chapter' : 'Thêm chapter mới' }}</h2></div><button @click="modalOpen = false"><X :size="18" /></button></header>
        <form @submit.prevent="save">
          <div class="form-grid">
            <label><span>Số chapter *</span><input v-model="form.number" required placeholder="Ví dụ: 101" /></label>
            <label><span>Tiêu đề</span><input v-model="form.title" placeholder="Tiêu đề chapter" /></label>
            <label><span>Slug</span><input v-model="form.slug" placeholder="Tự tạo nếu để trống" /></label>
            <label><span>Ngày xuất bản</span><input v-model="form.publishedAt" type="datetime-local" /></label>
            <label class="wide"><span>URL nguồn</span><input v-model="form.sourceUrl" type="url" placeholder="https://..." /></label>
            <label class="wide"><span>Danh sách trang ảnh</span><textarea v-model="form.pages" rows="6" placeholder="Mỗi URL ảnh một dòng"></textarea></label>
          </div>
          <footer>
            <label class="active-check"><input v-model="form.isActive" type="checkbox" /><span>Đang xuất bản</span></label>
            <div><button type="button" class="btn secondary" @click="modalOpen = false">Hủy</button><button type="submit" class="btn primary" :disabled="saving">{{ saving ? 'Đang lưu...' : 'Lưu chapter' }}</button></div>
          </footer>
        </form>
      </section>
    </div>
  </div>
</template>
