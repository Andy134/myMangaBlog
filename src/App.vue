<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import {
  LayoutDashboard, LibraryBig, Database, RefreshCw, Newspaper,
  ShoppingBag, Users, ShieldCheck, Settings, Search, Bell,
  ChevronDown, LogOut, PanelLeftClose, PanelLeftOpen,
} from 'lucide-vue-next'
import { useRoute, useRouter } from 'vue-router'

interface AuthUser {
  name: string
  role: 'super_admin' | 'admin' | 'editor' | 'viewer'
}

const collapsed = ref(false)
const activeMenu = ref('Tổng quan')
const currentUser = ref<AuthUser | null>(null)
const route = useRoute()
const router = useRouter()

const roleLabels: Record<AuthUser['role'], string> = {
  super_admin: 'Super Admin',
  admin: 'Quản trị viên',
  editor: 'Biên tập viên',
  viewer: 'Người xem',
}

const displayName = computed(() => currentUser.value?.name || 'Người dùng')
const avatarText = computed(() => displayName.value
  .split(/\s+/)
  .filter(Boolean)
  .slice(0, 2)
  .map((part) => part.charAt(0).toUpperCase())
  .join('') || 'U')
const roleLabel = computed(() => currentUser.value ? roleLabels[currentUser.value.role] : 'Đang tải')

async function loadCurrentUser() {
  const response = await fetch('/api/auth/me', { credentials: 'include' }).catch(() => null)
  if (!response?.ok) return
  const data = await response.json()
  currentUser.value = data.user
}

onMounted(loadCurrentUser)

const menu = [
  { label: 'Tổng quan', icon: LayoutDashboard, path: '/dashboard' },
  { label: 'Quản lý truyện', icon: LibraryBig, path: '/mangas' },
  { label: 'Nguồn truyện', icon: Database },
  { label: 'Crawl & lịch cập nhật', icon: RefreshCw },
  { label: 'Bài viết', icon: Newspaper },
]
const commerce = [
  { label: 'Sản phẩm affiliate', icon: ShoppingBag },
]
const system = [
  { label: 'Người dùng', icon: Users },
  { label: 'Phân quyền', icon: ShieldCheck },
  { label: 'Cài đặt', icon: Settings },
]

function selectMenu(item: { label: string; path?: string }) {
  activeMenu.value = item.label
  if (item.path) router.push(item.path)
}

watch(() => route.path, (path) => {
  if (path.startsWith('/mangas')) activeMenu.value = 'Quản lý truyện'
  else if (path.startsWith('/dashboard')) activeMenu.value = 'Tổng quan'
}, { immediate: true })

async function logout() {
  await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' }).catch(() => null)
  localStorage.removeItem('mangaflow_user')
  globalThis.location.href = '/login'
}
</script>

<template>
  <div class="app-shell" :class="{ collapsed }">
    <aside class="sidebar">
      <div class="brand">
        <div class="brand-mark"><span>M</span></div>
        <div class="brand-copy">
          <strong>Manga<span>Flow</span></strong>
          <small>Administration</small>
        </div>
      </div>

      <nav class="nav">
        <div class="nav-section">
          <p>QUẢN LÝ NỘI DUNG</p>
          <button v-for="item in menu" :key="item.label" :class="{ active: activeMenu === item.label }" @click="selectMenu(item)">
            <component :is="item.icon" :size="18" :stroke-width="1.8" />
            <span>{{ item.label }}</span>
          </button>
        </div>
        <div class="nav-section">
          <p>THƯƠNG MẠI</p>
          <button v-for="item in commerce" :key="item.label" :class="{ active: activeMenu === item.label }" @click="selectMenu(item)">
            <component :is="item.icon" :size="18" :stroke-width="1.8" /><span>{{ item.label }}</span>
          </button>
        </div>
        <div class="nav-section">
          <p>HỆ THỐNG</p>
          <button v-for="item in system" :key="item.label" :class="{ active: activeMenu === item.label }" @click="selectMenu(item)">
            <component :is="item.icon" :size="18" :stroke-width="1.8" /><span>{{ item.label }}</span>
          </button>
        </div>
      </nav>

      <div class="sidebar-footer">
        <div class="profile">
          <div class="avatar">{{ avatarText }}</div>
          <div class="profile-copy"><strong>{{ displayName }}</strong><small>{{ roleLabel }}</small></div>
          <ChevronDown :size="16" />
        </div>
      </div>
    </aside>

    <main class="main">
      <header class="topbar">
        <button class="collapse-btn" @click="collapsed = !collapsed" :title="collapsed ? 'Mở rộng' : 'Thu gọn'">
          <PanelLeftOpen v-if="collapsed" :size="20" /><PanelLeftClose v-else :size="20" />
        </button>
        <div class="search"><Search :size="17" /><input placeholder="Tìm truyện, nguồn, bài viết..." /><kbd>⌘ K</kbd></div>
        <div class="top-actions">
          <button class="icon-btn notification"><Bell :size="19" /><i></i></button>
          <button class="icon-btn" title="Đăng xuất" @click="logout"><LogOut :size="19" /></button>
        </div>
      </header>
      <router-view />
    </main>
  </div>
</template>
