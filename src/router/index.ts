import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import LandingPage from '@/pages/LandingPage.vue'
import HomePage from '@/pages/HomePage.vue'
import LoginPage from '@/pages/LoginPage.vue'
import SignUpPage from '@/pages/SignUpPage.vue'
import NewPostPage from '@/pages/NewPostPage.vue'
import EditPostPage from '@/pages/EditPostPage.vue'
import PostDetailPage from '@/pages/PostDetailPage.vue'
import ProfilePage from '@/pages/ProfilePage.vue'
import SettingsPage from '@/pages/SettingsPage.vue'
import ResetPasswordPage from '@/pages/ResetPasswordPage.vue'
import ProgressPage from '@/pages/ProgressPage.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'landing',
      component: LandingPage,
    },
    {
      path: '/feed',
      name: 'home',
      component: HomePage,
    },
    {
      path: '/login',
      name: 'login',
      component: LoginPage,
    },
    {
      path: '/signup',
      name: 'signup',
      component: SignUpPage,
    },
    {
      path: '/posts/new',
      name: 'new-post',
      component: NewPostPage,
      meta: { requiresAuth: true },
    },
    {
      path: '/posts/:id',
      name: 'post-detail',
      component: PostDetailPage,
    },
    {
      path: '/posts/:id/edit',
      name: 'edit-post',
      component: EditPostPage,
      meta: { requiresAuth: true },
    },
    {
      path: '/profile/:id',
      name: 'profile',
      component: ProfilePage,
    },
    {
      path: '/settings',
      name: 'settings',
      component: SettingsPage,
      meta: { requiresAuth: true },
    },
    {
      path: '/progress',
      name: 'progress',
      component: ProgressPage,
      meta: { requiresAuth: true },
    },
    {
      path: '/reset-password',
      name: 'reset-password',
      component: ResetPasswordPage,
    },
  ],
})

router.beforeEach(async (to, from, next) => {
  const auth = useAuthStore()
  // ensure user is fetched
  if (!auth.user && !auth.loading) {
    await auth.fetchUser()
  }

  const requiresAuth = to.meta.requiresAuth

  if (requiresAuth && !auth.user) {
    return next('/login')
  }
  next()
})

export default router
