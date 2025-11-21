<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import { useHead } from '@unhead/vue'
import { useRoute } from 'vue-router'
import { supabase } from '@/lib/supabaseClient'
import PostList from '@/components/PostList.vue'

type Post = {
  id: string
  title: string
  body: string
  author_id: string
  created_at: string
  updated_at: string
  profiles?: {
    display_name: string | null
  }
}

const route = useRoute()
const profile = ref<{
  display_name: string | null
  bio: string | null
  banner_image_url: string | null
  created_at: string | null
} | null>(null)
const posts = ref<Post[]>([])
const loading = ref(true)

// Computed values for SEO meta tags
const displayName = computed(() => {
  return profile.value?.display_name || 'Unknown User'
})

const pageDescription = computed(() => {
  const bio = profile.value?.bio || 'Writer on Scribe'
  return bio.length > 160 ? bio.substring(0, 160).trim() + '...' : bio
})

const pageTitle = computed(() => {
  return `${displayName.value} - Scribe`
})

// Set up meta tags reactively during setup
useHead({
  title: pageTitle,
  meta: [
    {
      name: 'description',
      content: pageDescription,
    },
    {
      property: 'og:title',
      content: pageTitle,
    },
    {
      property: 'og:description',
      content: pageDescription,
    },
    {
      property: 'og:type',
      content: 'profile',
    },
    {
      name: 'twitter:card',
      content: 'summary',
    },
    {
      name: 'twitter:title',
      content: pageTitle,
    },
    {
      name: 'twitter:description',
      content: pageDescription,
    },
  ],
})

async function loadProfile(userId: string) {
  loading.value = true
  try {
    // Fetch profile
    const { data: profileData, error: profileError } = await supabase
      .from('profiles')
      .select('display_name, bio, banner_image_url, created_at')
      .eq('id', userId)
      .single()

    if (profileError) throw profileError
    profile.value = profileData

    // Fetch user's posts
    const { data: postsData, error: postsError } = await supabase
      .from('posts')
      .select('*, profiles(display_name)')
      .eq('author_id', userId)
      .order('created_at', { ascending: false })

    if (postsError) throw postsError
    posts.value = postsData || []
  } catch (error) {
    console.error('Error loading profile:', error)
  } finally {
    loading.value = false
  }
}

// Watch for route changes (including same-route navigations)
watch(
  () => route.fullPath,
  () => {
    const userId = route.params.id as string
    if (userId) {
      loadProfile(userId)
    }
  },
  { immediate: true },
)

function formatDate(dateString: string): string {
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}
</script>

<template>
  <div class="profile-page">
    <div v-if="loading">Loading...</div>
    <template v-else-if="profile">
      <!-- Banner Image -->
      <div class="banner-container">
        <img
          v-if="profile.banner_image_url"
          :src="profile.banner_image_url"
          alt="Profile banner"
          class="banner-image"
        />
        <div v-else class="banner-placeholder"></div>
      </div>

      <header class="profile-header">
        <h1>{{ profile.display_name || 'Unknown User' }}</h1>
        <div class="bio-section">
          <p v-if="profile.bio" class="bio">{{ profile.bio }}</p>
          <p v-else class="bio empty">No bio yet.</p>
          <p v-if="profile.created_at" class="joined-date">
            Joined {{ formatDate(profile.created_at) }}
          </p>
        </div>
      </header>
      <section class="posts-section">
        <h2>Posts</h2>
        <PostList v-if="posts.length > 0" :posts="posts" />
        <p v-else class="no-posts">No posts yet.</p>
      </section>
    </template>
    <div v-else>Profile not found.</div>
  </div>
</template>

<style scoped>
.profile-page {
  max-width: 100%;
}

.banner-container {
  width: 100%;
  height: 150px;
  overflow: hidden;
  border-radius: 8px;
}

.banner-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.banner-placeholder {
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: var(--spacing-lg);
  display: flex;
  align-items: center;
  justify-content: center;
}

.profile-header {
  margin-bottom: var(--spacing-xl);
  margin-top: var(--spacing-md);
  padding-bottom: var(--spacing-lg);
  border-bottom: 1px solid var(--color-border);
}

h1 {
  font-size: 2.5rem;
  color: var(--color-text);
  margin-bottom: var(--spacing-md);
}

.bio-section {
  margin-top: var(--spacing-md);
}

.bio {
  font-family: var(--font-serif);
  font-size: 1.1rem;
  line-height: 1.8;
  color: var(--color-text);
  white-space: pre-wrap;
  margin: 0 0 var(--spacing-sm) 0;
}

.bio.empty {
  color: var(--color-text-light);
  font-style: italic;
}

.joined-date {
  font-size: 0.9rem;
  color: var(--color-text-light);
  margin: var(--spacing-sm) 0 0 0;
  font-style: italic;
}

.posts-section {
  margin-top: var(--spacing-xl);
}

.posts-section h2 {
  font-size: 1.8rem;
  color: var(--color-text);
  margin-bottom: var(--spacing-lg);
  padding-bottom: var(--spacing-sm);
  border-bottom: 1px solid var(--color-border);
}

.no-posts {
  color: var(--color-text-light);
  font-style: italic;
  padding: var(--spacing-lg) 0;
}

@media (max-width: 768px) {
  .banner-container {
    height: 120px;
    border-radius: 4px;
  }
  
  h1 {
    font-size: 1.75rem;
  }
  
  .posts-section h2 {
    font-size: 1.5rem;
  }
  
  .bio {
    font-size: 1rem;
    line-height: 1.7;
  }
  
  .profile-header {
    margin-bottom: var(--spacing-lg);
    margin-top: var(--spacing-sm);
  }
  
  .posts-section {
    margin-top: var(--spacing-lg);
  }
}

@media (max-width: 480px) {
  .banner-container {
    height: 100px;
  }
  
  h1 {
    font-size: 1.5rem;
  }
  
  .posts-section h2 {
    font-size: 1.25rem;
  }
}
</style>
