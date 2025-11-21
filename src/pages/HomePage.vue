<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useHead } from '@unhead/vue'
import { supabase } from '@/lib/supabaseClient'
import PostList from '@/components/PostList.vue'

useHead({
  title: 'Latest Stories - Scribe',
  meta: [
    {
      name: 'description',
      content: 'Discover the latest stories from the Scribe community. Read posts from writers building their daily writing habit.',
    },
    {
      property: 'og:title',
      content: 'Latest Stories - Scribe',
    },
    {
      property: 'og:description',
      content: 'Discover the latest stories from the Scribe community.',
    },
    {
      property: 'og:type',
      content: 'website',
    },
  ],
})

const posts = ref<any[]>([])
const loading = ref(true)

onMounted(async () => {
  try {
    const { data, error } = await supabase
      .from('posts')
      .select('*, profiles(display_name)')
      .order('created_at', { ascending: false })
    
    if (error) throw error
    posts.value = data || []
  } catch (error) {
    console.error('Error loading posts:', error)
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div class="home-page">
    <header>
      <h1>Latest Stories</h1>
    </header>
    <div v-if="loading">Loading...</div>
    <PostList v-else :posts="posts" />
  </div>
</template>

<style scoped>
.home-page {
  max-width: 100%;
}
header {
  margin-bottom: var(--spacing-lg);
  padding-bottom: var(--spacing-sm);
  border-bottom: 1px solid var(--color-border);
}
h1 {
  font-size: 2rem;
  color: var(--color-text);
  margin: 0;
}

@media (max-width: 768px) {
  h1 {
    font-size: 1.5rem;
  }
  
  header {
    margin-bottom: var(--spacing-md);
  }
}
</style>
