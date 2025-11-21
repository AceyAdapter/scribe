<script setup lang="ts">
defineProps<{
  posts: any[]
}>()
</script>

<template>
  <div class="post-list">
    <div v-for="post in posts" :key="post.id" class="post-card">
      <h3>
        <router-link :to="`/posts/${post.id}`">{{ post.title }}</router-link>
      </h3>
      <p class="meta">
        By
        <router-link :to="`/profile/${post.author_id}`" class="author-link">{{
          post.profiles?.display_name || 'Unknown'
        }}</router-link>
        on {{ new Date(post.created_at).toLocaleDateString() }}
      </p>
    </div>
    <p v-if="posts.length === 0">No posts yet.</p>
  </div>
</template>

<style scoped>
.post-list {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-lg);
}
.post-card {
  padding-bottom: var(--spacing-lg);
  border-bottom: 1px solid var(--color-border);
}
.post-card:last-child {
  border-bottom: none;
}
h3 {
  font-size: 1.5rem;
  margin-bottom: var(--spacing-sm);
}
h3 a {
  color: var(--color-text);
}
h3 a:hover {
  color: var(--color-primary);
}
.meta {
  color: var(--color-text-light);
  font-size: 0.9rem;
  font-family: var(--font-sans);
}
.author-link {
  color: var(--color-text-light);
}
.author-link:hover {
  color: var(--color-primary);
}

@media (max-width: 768px) {
  .post-list {
    gap: var(--spacing-md);
  }
  
  .post-card {
    padding-bottom: var(--spacing-md);
  }
  
  h3 {
    font-size: 1.25rem;
  }
  
  .meta {
    font-size: 0.85rem;
  }
}

@media (max-width: 480px) {
  h3 {
    font-size: 1.1rem;
  }
}
</style>
