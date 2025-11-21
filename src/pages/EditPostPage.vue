<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { supabase } from '@/lib/supabaseClient'
import { useAuthStore } from '@/stores/auth'
import { useGoalsStore } from '@/stores/goals'
import PostForm from '@/components/PostForm.vue'
import { calculateWordCount } from '@/lib/wordCount'

type Post = {
  id: string
  title: string
  body: string
  author_id: string
  word_count: number | null
  created_at: string
  updated_at: string
}

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const goalsStore = useGoalsStore()

const loading = ref(true)
const saving = ref(false)
const post = ref<Post | null>(null)

const id = route.params.id as string

onMounted(async () => {
  if (auth.user) {
    await goalsStore.fetchDailyGoal(auth.user.id)
  }
  
  try {
    const { data, error } = await supabase
      .from('posts')
      .select('*')
      .eq('id', id)
      .single()

    if (error) throw error
    post.value = data

    // Check ownership
    if (!post.value || post.value.author_id !== auth.user?.id) {
      alert('You can only edit your own posts')
      router.push('/')
      return
    }
  } catch (error) {
    console.error('Error loading post:', error)
    router.push('/')
  } finally {
    loading.value = false
  }
})

async function handleSubmit({ title, body }: { title: string; body: string }) {
  saving.value = true
  try {
    const wordCount = calculateWordCount(body)
    const { error } = await supabase
      .from('posts')
      .update({ title, body, word_count: wordCount, updated_at: new Date().toISOString() })
      .eq('id', id)

    if (error) throw error

    // Refresh stats after updating post (trigger will update daily stats)
    if (auth.user) {
      await goalsStore.fetchStats(auth.user.id)
    }

    router.push(`/posts/${id}`)
  } catch (error) {
    console.error('Error updating post:', error)
    alert('Failed to update post')
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div class="edit-post-page">
    <h1>Edit Post</h1>
    <div v-if="loading">Loading...</div>
    <PostForm
      v-else-if="post"
      :initial-title="post.title"
      :initial-body="post.body"
      :loading="saving"
      :daily-goal="goalsStore.dailyGoal"
      @submit="handleSubmit"
    />
    <div v-else>Post not found</div>
  </div>
</template>

<style scoped>
.edit-post-page {
  max-width: 100%;
}

h1 {
  font-size: 2rem;
  margin-bottom: var(--spacing-lg);
}

@media (max-width: 768px) {
  h1 {
    font-size: 1.5rem;
    margin-bottom: var(--spacing-md);
  }
}
</style>

