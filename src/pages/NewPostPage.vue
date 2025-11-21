<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { supabase } from '@/lib/supabaseClient'
import { useAuthStore } from '@/stores/auth'
import { useGoalsStore } from '@/stores/goals'
import { useRouter } from 'vue-router'
import PostForm from '@/components/PostForm.vue'
import { calculateWordCount } from '@/lib/wordCount'

const auth = useAuthStore()
const goalsStore = useGoalsStore()
const router = useRouter()
const loading = ref(false)

onMounted(async () => {
  if (auth.user) {
    await goalsStore.fetchDailyGoal(auth.user.id)
  }
})

async function handleSubmit({ title, body }: { title: string; body: string }) {
  loading.value = true
  try {
    if (!auth.user?.id) {
      throw new Error('User not authenticated')
    }
    const wordCount = calculateWordCount(body)
    const { error } = await supabase.from('posts').insert({
      title,
      body,
      author_id: auth.user.id,
      word_count: wordCount,
    })
    if (error) throw error

    // Refresh stats after creating post (trigger will update daily stats)
    if (auth.user) {
      await goalsStore.fetchStats(auth.user.id)
    }

    router.push('/')
  } catch (error) {
    console.error('Error creating post:', error)
    alert('Failed to create post')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="new-post-page">
    <h1>Create New Post</h1>
    <PostForm @submit="handleSubmit" :loading="loading" :daily-goal="goalsStore.dailyGoal" />
  </div>
</template>

<style scoped>
.new-post-page {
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

