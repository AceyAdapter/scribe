<script setup lang="ts">
import { useAuthStore } from '@/stores/auth'
import { useGoalsStore } from '@/stores/goals'
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { supabase } from '@/lib/supabaseClient'
import StreakDisplay from './StreakDisplay.vue'
import { PencilIcon } from 'lucide-vue-next'

const auth = useAuthStore()
const goalsStore = useGoalsStore()
const router = useRouter()
const route = useRoute()

const user = computed(() => auth.user)
const mobileMenuOpen = ref(false)
const profileMenuOpen = ref(false)
const displayName = ref<string | null>(null)
const profileMenuRef = ref<HTMLElement | null>(null)

async function fetchDisplayName() {
  if (!user.value) {
    displayName.value = null
    return
  }

  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('display_name')
      .eq('id', user.value.id)
      .single()

    if (error) throw error
    displayName.value = data?.display_name || null
  } catch (error) {
    console.error('Error fetching display name:', error)
    displayName.value = null
  }
}

const userDisplayName = computed(() => {
  return displayName.value || user.value?.email || 'User'
})

const userInitial = computed(() => {
  if (!user.value?.email) return 'U'
  return user.value.email.charAt(0).toUpperCase()
})

function handleClickOutside(event: MouseEvent) {
  if (profileMenuOpen.value && profileMenuRef.value && !profileMenuRef.value.contains(event.target as Node)) {
    profileMenuOpen.value = false
  }
}

onMounted(async () => {
  if (user.value) {
    await goalsStore.initialize(user.value.id)
    await fetchDisplayName()
  }
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})

watch(user, async (newUser) => {
  if (newUser) {
    await fetchDisplayName()
  } else {
    displayName.value = null
  }
})

function goToProfile() {
  if (user.value) {
    const profilePath = `/profile/${user.value.id}`
    // If already on profile page, force refresh by adding/removing query param
    if (route.path === profilePath) {
      router.replace({ path: profilePath, query: { _refresh: Date.now() } }).then(() => {
        router.replace({ path: profilePath })
      })
    } else {
      router.push(profilePath)
    }
  }
  profileMenuOpen.value = false
  mobileMenuOpen.value = false
}

function goToSettings() {
  router.push('/settings')
  profileMenuOpen.value = false
  mobileMenuOpen.value = false
}

async function logout() {
  await auth.signOut()
  router.push('/login')
  profileMenuOpen.value = false
  mobileMenuOpen.value = false
}

function toggleMobileMenu() {
  mobileMenuOpen.value = !mobileMenuOpen.value
}

function closeMobileMenu() {
  mobileMenuOpen.value = false
}

function toggleProfileMenu() {
  profileMenuOpen.value = !profileMenuOpen.value
}

function goToNewPost() {
  router.push('/posts/new')
  mobileMenuOpen.value = false
}

function goToProgress() {
  router.push('/progress')
  profileMenuOpen.value = false
  mobileMenuOpen.value = false
}
</script>

<template>
  <header class="app-header">
    <nav>
      <router-link to="/" class="logo" @click="closeMobileMenu">Scribe</router-link>
      <div class="nav-links" :class="{ 'mobile-open': mobileMenuOpen }">
        <template v-if="user">
          <!-- Desktop Navigation -->
          <div class="nav-desktop">
            <StreakDisplay />
            <button class="new-post-btn" @click="goToNewPost" title="New Post">
              <PencilIcon :size="18" />
            </button>
            <div class="profile-menu-wrapper" ref="profileMenuRef">
              <button class="profile-circle" @click="toggleProfileMenu" :title="userDisplayName">
                <span class="profile-initial">{{ userInitial }}</span>
              </button>
              <div class="profile-dropdown" v-if="profileMenuOpen">
                <button @click="goToProfile" class="dropdown-item">
                  <span class="dropdown-label">Profile</span>
                </button>
                <button @click="goToProgress" class="dropdown-item">
                  <span class="dropdown-label">Progress</span>
                </button>
                <button @click="goToSettings" class="dropdown-item">
                  <span class="dropdown-label">Settings</span>
                </button>
                <button @click="logout" class="dropdown-item">
                  <span class="dropdown-label">Logout</span>
                </button>
              </div>
            </div>
          </div>
          <!-- Mobile Navigation -->
          <div class="nav-mobile">
            <StreakDisplay />
            <router-link to="/posts/new" @click="closeMobileMenu">New Post</router-link>
            <router-link to="/progress" @click="closeMobileMenu">Progress</router-link>
            <a @click.prevent="goToProfile" href="#" class="user-link">
              <span class="user-name">{{ userDisplayName }}</span>
            </a>
            <router-link to="/settings" @click="closeMobileMenu">Settings</router-link>
            <button @click="logout">Logout</button>
          </div>
        </template>
        <template v-else>
          <router-link to="/login" @click="closeMobileMenu">Login</router-link>
        </template>
      </div>
      <button class="mobile-menu-toggle" @click="toggleMobileMenu" v-if="user">
        <span class="hamburger-icon" :class="{ 'open': mobileMenuOpen }">
          <span></span>
          <span></span>
          <span></span>
        </span>
      </button>
    </nav>
  </header>
</template>

<style scoped>
.app-header {
  padding: var(--spacing-md) 0;
  border-bottom: 1px solid var(--color-border);
  position: sticky;
  top: 0;
  background: var(--color-bg);
  z-index: 100;
}

nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
  max-width: 800px;
  margin: 0 auto;
  padding: 0 var(--spacing-md);
  position: relative;
}

.logo {
  font-family: var(--font-serif);
  font-weight: 700;
  font-size: 1.5rem;
  color: var(--color-text);
  letter-spacing: -0.02em;
  z-index: 101;
}

.nav-links {
  display: flex;
  gap: var(--spacing-md);
  align-items: center;
  font-size: 0.95rem;
  position: relative;
}

@media (min-width: 769px) {
  .nav-links {
    position: relative !important;
    right: auto !important;
    width: auto !important;
    height: auto !important;
    flex-direction: row !important;
    padding: 0 !important;
    box-shadow: none !important;
    overflow: visible !important;
  }
}

.nav-desktop {
  display: flex;
  gap: var(--spacing-md);
  align-items: center;
}

.nav-mobile {
  display: none;
}

.new-post-btn {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: var(--color-primary);
  color: white;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
  padding: 0;
}

.new-post-btn:hover {
  background: var(--color-primary-hover, var(--color-primary));
  transform: scale(1.05);
  text-decoration: none;
}

.new-post-btn :deep(svg) {
  stroke-width: 2;
}

.profile-menu-wrapper {
  position: relative;
}

.profile-circle {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: var(--color-border);
  border: 2px solid var(--color-border);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
  padding: 0;
}

.profile-circle:hover {
  border-color: var(--color-primary);
  transform: scale(1.05);
}

.profile-initial {
  font-size: 0.95rem;
  font-weight: 600;
  color: var(--color-text);
  line-height: 1;
}

.profile-dropdown {
  position: absolute;
  top: calc(100% + var(--spacing-sm));
  right: 0;
  background: var(--color-bg);
  border: 1px solid var(--color-border);
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  min-width: 160px;
  padding: var(--spacing-xs) 0;
  z-index: 1000;
}

.dropdown-item {
  width: 100%;
  padding: var(--spacing-sm) var(--spacing-md);
  text-align: left;
  background: none;
  border: none;
  color: var(--color-text);
  font-size: 0.95rem;
  cursor: pointer;
  transition: background 0.2s ease;
  display: flex;
  align-items: center;
}

.dropdown-item:hover {
  background: var(--color-border);
  color: var(--color-text);
  text-decoration: none;
}

.dropdown-label {
  color: var(--color-text);
}

.nav-links a {
  color: var(--color-text-light);
  white-space: nowrap;
}

.nav-links a:hover,
.nav-links a.router-link-active {
  color: var(--color-text);
}

.user-link {
  cursor: pointer;
}

.user-name {
  max-width: 150px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.mobile-menu-toggle {
  display: none;
  flex-direction: column;
  justify-content: center;
  width: 32px;
  height: 32px;
  padding: 0;
  z-index: 101;
}

.hamburger-icon {
  display: flex;
  flex-direction: column;
  gap: 5px;
  width: 24px;
  height: 18px;
  position: relative;
}

.hamburger-icon span {
  display: block;
  height: 2px;
  width: 100%;
  background: var(--color-text);
  transition: all 0.3s ease;
  transform-origin: center;
}

.hamburger-icon.open span:nth-child(1) {
  transform: rotate(45deg) translate(7px, 7px);
}

.hamburger-icon.open span:nth-child(2) {
  opacity: 0;
}

.hamburger-icon.open span:nth-child(3) {
  transform: rotate(-45deg) translate(7px, -7px);
}

@media (max-width: 768px) {
  .mobile-menu-toggle {
    display: flex;
  }

  .nav-desktop {
    display: none;
  }

  .nav-mobile {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    width: 100%;
    gap: var(--spacing-md);
  }

  .nav-links {
    position: fixed;
    top: 0;
    right: -100%;
    width: 280px;
    height: 100vh;
    background: var(--color-bg);
    border-left: 1px solid var(--color-border);
    flex-direction: column;
    align-items: flex-start;
    padding: var(--spacing-xl) var(--spacing-lg);
    gap: var(--spacing-lg);
    transition: right 0.3s ease;
    box-shadow: -2px 0 10px rgba(0, 0, 0, 0.1);
    overflow-y: auto;
  }

  .nav-links.mobile-open {
    right: 0;
  }

  .nav-links a,
  .nav-links button {
    width: 100%;
    text-align: left;
    padding: var(--spacing-sm) 0;
  }

  .user-name {
    max-width: 100%;
  }
}

@media (max-width: 480px) {
  .logo {
    font-size: 1.25rem;
  }

  .nav-links {
    width: 100%;
    right: -100%;
  }

  .nav-links.mobile-open {
    right: 0;
  }
}
</style>
