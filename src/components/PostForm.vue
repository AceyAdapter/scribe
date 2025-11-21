<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { calculateWordCount } from '@/lib/wordCount'

const props = defineProps<{
  initialTitle?: string
  initialBody?: string
  loading?: boolean
  dailyGoal?: number | null
}>()

const emit = defineEmits<{
  (e: 'submit', payload: { title: string; body: string }): void
}>()

const title = ref('')
const body = ref('')

const wordCount = computed(() => {
  return calculateWordCount(body.value)
})

onMounted(() => {
  if (props.initialTitle) title.value = props.initialTitle
  if (props.initialBody) body.value = props.initialBody
})

function handleSubmit() {
  emit('submit', { title: title.value, body: body.value })
}
</script>

<template>
  <form @submit.prevent="handleSubmit" class="post-form">
    <div class="form-group">
      <label for="title">Title</label>
      <input id="title" v-model="title" type="text" required />
    </div>

    <div class="form-group">
      <div class="label-row">
        <label for="body">Body</label>
        <div class="word-count-container">
          <span class="word-count">{{ wordCount }} {{ wordCount === 1 ? 'word' : 'words' }}</span>
          <span v-if="dailyGoal" class="daily-goal">Goal: {{ dailyGoal }}</span>
        </div>
      </div>
      <textarea id="body" v-model="body" rows="10" required></textarea>
    </div>

    <button type="submit" :disabled="loading">
      {{ loading ? 'Saving...' : 'Save Post' }}
    </button>
  </form>
</template>

<style scoped>
.post-form {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-lg);
  max-width: 100%;
}
.form-group {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}
label {
  font-weight: 600;
  font-size: 0.9rem;
  color: var(--color-text);
}
.label-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.word-count-container {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  flex-wrap: wrap;
}

.word-count {
  font-size: 0.85rem;
  color: var(--color-text-light);
  font-weight: normal;
}

.daily-goal {
  font-size: 0.85rem;
  color: var(--color-primary);
  font-weight: 500;
}
input, textarea {
  padding: var(--spacing-md);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  font-family: var(--font-sans);
  font-size: 1rem;
  color: var(--color-text);
  background: var(--color-surface);
  transition: border-color 0.2s ease;
}
input:focus, textarea:focus {
  outline: none;
  border-color: var(--color-primary);
}
button {
  align-self: flex-start;
  padding: var(--spacing-md) var(--spacing-lg);
  background: var(--color-text);
  color: var(--color-bg);
  border: none;
  border-radius: var(--radius-md);
  font-weight: 600;
  transition: background-color 0.2s ease;
}
button:hover {
  background-color: var(--color-primary);
}
button:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

@media (max-width: 768px) {
  .post-form {
    gap: var(--spacing-md);
  }

  .label-row {
    flex-wrap: wrap;
    gap: var(--spacing-xs);
  }

  button {
    width: 100%;
    align-self: stretch;
  }

  input,
  textarea {
    font-size: 16px; /* Prevents zoom on iOS */
  }
}
</style>

