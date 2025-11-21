<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useHead } from '@unhead/vue'
import { useRoute, useRouter } from 'vue-router'
import { supabase } from '@/lib/supabaseClient'
import { useAuthStore } from '@/stores/auth'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const post = ref<any>(null)
const loading = ref(true)

const id = route.params.id as string

const isAuthor = computed(() => {
  return post.value && auth.user && post.value.author_id === auth.user.id
})

// Computed values for SEO meta tags
const pageTitle = computed(() => {
  return post.value ? `${post.value.title} - Scribe` : 'Post - Scribe'
})

const pageDescription = computed(() => {
  if (!post.value) return 'Read this post on Scribe'
  const body = post.value.body || ''
  return body.length > 160
    ? body.substring(0, 160).replace(/\s+/g, ' ').trim() + '...'
    : body.replace(/\s+/g, ' ').trim() || 'Read this post on Scribe'
})

const postTitle = computed(() => {
  return post.value?.title || 'Post'
})

const authorName = computed(() => {
  return post.value?.profiles?.display_name || 'Unknown'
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
      content: postTitle,
    },
    {
      property: 'og:description',
      content: pageDescription,
    },
    {
      property: 'og:type',
      content: 'article',
    },
    {
      property: 'article:author',
      content: authorName,
    },
    {
      name: 'twitter:card',
      content: 'summary',
    },
    {
      name: 'twitter:title',
      content: postTitle,
    },
    {
      name: 'twitter:description',
      content: pageDescription,
    },
  ],
})

onMounted(async () => {
  try {
    const { data, error } = await supabase
      .from('posts')
      .select('*, profiles(display_name)')
      .eq('id', id)
      .single()

    if (error) throw error
    post.value = data
  } catch (error) {
    console.error('Error loading post:', error)
  } finally {
    loading.value = false
  }
})

async function deletePost() {
  if (!confirm('Are you sure?')) return

  try {
    const { error } = await supabase.from('posts').delete().eq('id', id)

    if (error) throw error
    router.push('/')
  } catch (error) {
    console.error('Error deleting post:', error)
    alert('Failed to delete post')
  }
}
</script>

<template>
  <div class="post-detail-page">
    <div v-if="loading">Loading...</div>
    <template v-else-if="post">
      <header>
        <h1>{{ post.title }}</h1>
        <div class="meta">
          By
          <router-link :to="`/profile/${post.author_id}`" class="author-link">{{
            post.profiles?.display_name || 'Unknown'
          }}</router-link>
          on {{ new Date(post.created_at).toLocaleDateString() }}
          <span v-if="post.word_count !== null && post.word_count !== undefined" class="word-count">
            • {{ post.word_count.toLocaleString() }} {{ post.word_count === 1 ? 'word' : 'words' }}
          </span>
        </div>
        <div v-if="isAuthor" class="actions">
          <router-link :to="`/posts/${post.id}/edit`">Edit</router-link>
          <button @click="deletePost" class="delete-btn">Delete</button>
        </div>
      </header>
      <div class="content">
        {{ post.body }}
      </div>
    </template>
    <div v-else>Post not found.</div>
  </div>
</template>

<style scoped>
.post-detail-page {
  max-width: 100%;
}
header {
  margin-bottom: var(--spacing-lg);
  padding-bottom: var(--spacing-md);
  border-bottom: 1px solid var(--color-border);
}
h1 {
  font-size: 2.5rem;
  line-height: 1.2;
  margin-bottom: var(--spacing-sm);
}
.meta {
  color: var(--color-text-light);
  font-family: var(--font-sans);
  font-size: 0.95rem;
  margin: var(--spacing-sm) 0;
}
.author-link {
  color: var(--color-text-light);
}
.author-link:hover {
  color: var(--color-primary);
}
.actions {
  margin-top: var(--spacing-md);
  display: flex;
  gap: var(--spacing-md);
  font-size: 0.9rem;
}
.actions a {
  color: var(--color-text-light);
  text-decoration: underline;
}
.actions a:hover {
  color: var(--color-primary);
}
.delete-btn {
  color: #d32f2f;
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
  font: inherit;
  text-decoration: underline;
}
.delete-btn:hover {
  color: #b71c1c;
}
.content {
  font-family: var(--font-serif);
  font-size: 1.1rem;
  line-height: 1.8;
  color: var(--color-text);
  white-space: pre-wrap;
}

@media (max-width: 768px) {
  h1 {
    font-size: 1.75rem;
    line-height: 1.3;
  }
  
  .meta {
    font-size: 0.85rem;
  }
  
  .content {
    font-size: 1rem;
    line-height: 1.7;
  }
  
  .actions {
    flex-wrap: wrap;
    gap: var(--spacing-sm);
  }
}

@media (max-width: 480px) {
  h1 {
    font-size: 1.5rem;
  }
  
  .word-count {
    display: block;
    margin-top: var(--spacing-xs);
  }
}
</style>
