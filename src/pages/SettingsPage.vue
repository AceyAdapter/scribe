<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useHead } from '@unhead/vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useGoalsStore } from '@/stores/goals'
import { supabase } from '@/lib/supabaseClient'

useHead({
  title: 'Settings - Scribe',
  meta: [
    {
      name: 'description',
      content: 'Update your profile information and daily writing goals on Scribe.',
    },
    {
      name: 'robots',
      content: 'noindex',
    },
  ],
})

const auth = useAuthStore()
const goalsStore = useGoalsStore()
const router = useRouter()

const displayName = ref('')
const bio = ref('')
const dailyGoal = ref<number | null>(null)
const loading = ref(true)
const saving = ref(false)
const error = ref<string | null>(null)
const success = ref(false)

const goalOptions = [100, 200, 500, 1000]

onMounted(async () => {
  if (!auth.user) {
    router.push('/login')
    return
  }

  try {
    const { data, error: fetchError } = await supabase
      .from('profiles')
      .select('display_name, bio, daily_word_goal')
      .eq('id', auth.user.id)
      .single()

    if (fetchError) throw fetchError

    displayName.value = data?.display_name || ''
    bio.value = data?.bio || ''
    dailyGoal.value = data?.daily_word_goal || null
  } catch (err) {
    console.error('Error loading profile:', err)
    error.value = 'Failed to load profile settings'
  } finally {
    loading.value = false
  }
})

async function saveSettings() {
  if (!auth.user) return

  saving.value = true
  error.value = null
  success.value = false

  try {
    const { error: updateError } = await supabase
      .from('profiles')
      .update({
        display_name: displayName.value.trim() || null,
        bio: bio.value.trim() || null,
        daily_word_goal: dailyGoal.value,
      })
      .eq('id', auth.user.id)

    if (updateError) throw updateError

    // Update goals store
    goalsStore.dailyGoal = dailyGoal.value
    await goalsStore.fetchStats(auth.user.id)

    success.value = true
    setTimeout(() => {
      success.value = false
    }, 3000)
  } catch (err) {
    console.error('Error updating profile:', err)
    error.value = 'Failed to update profile settings'
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div class="settings-page">
    <div v-if="loading" class="loading">Loading...</div>
    <template v-else>
      <header class="settings-header">
        <h1>Profile Settings</h1>
        <p class="subtitle">Update your profile information and writing goals</p>
      </header>

      <form @submit.prevent="saveSettings" class="settings-form">
        <div v-if="error" class="error-message">{{ error }}</div>
        <div v-if="success" class="success-message">Settings saved successfully!</div>

        <div class="form-group">
          <label for="display-name">Display Name</label>
          <input
            id="display-name"
            v-model="displayName"
            type="text"
            placeholder="Enter your display name"
            class="form-input"
          />
        </div>

        <div class="form-group">
          <label for="bio">Bio</label>
          <textarea
            id="bio"
            v-model="bio"
            placeholder="Tell us about yourself..."
            rows="6"
            class="form-textarea"
          ></textarea>
        </div>

        <div class="form-group">
          <label for="daily-goal">Daily Word Goal</label>
          <p class="form-help">Set a daily word count goal to track your writing progress and build streaks.</p>
          <div class="goal-options">
            <button
              v-for="goal in goalOptions"
              :key="goal"
              type="button"
              class="goal-option"
              :class="{ active: dailyGoal === goal }"
              @click="dailyGoal = goal"
            >
              {{ goal }} words
            </button>
            <button
              type="button"
              class="goal-option"
              :class="{ active: dailyGoal === null }"
              @click="dailyGoal = null"
            >
              None
            </button>
          </div>
        </div>

        <div class="form-actions">
          <button type="submit" :disabled="saving" class="btn-primary">
            {{ saving ? 'Saving...' : 'Save Settings' }}
          </button>
          <router-link :to="`/profile/${auth.user?.id}`" class="btn-secondary">
            Cancel
          </router-link>
        </div>
      </form>
    </template>
  </div>
</template>

<style scoped>
.settings-page {
  max-width: 600px;
  margin: 0 auto;
}

.loading {
  text-align: center;
  padding: var(--spacing-xl);
  color: var(--color-text-light);
}

.settings-header {
  margin-bottom: var(--spacing-xl);
  padding-bottom: var(--spacing-lg);
  border-bottom: 1px solid var(--color-border);
}

h1 {
  font-size: 2rem;
  color: var(--color-text);
  margin-bottom: var(--spacing-sm);
}

.subtitle {
  color: var(--color-text-light);
  font-size: 0.95rem;
  margin: 0;
}

.settings-form {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-lg);
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}

label {
  font-weight: 500;
  color: var(--color-text);
  font-size: 0.95rem;
}

.form-input,
.form-textarea {
  padding: var(--spacing-md);
  border: 1px solid var(--color-border);
  border-radius: 4px;
  font-size: 1rem;
  font-family: inherit;
  color: var(--color-text);
  background: var(--color-bg, #fff);
  transition: border-color 0.2s;
}

.form-input:focus,
.form-textarea:focus {
  outline: none;
  border-color: var(--color-primary, #007bff);
}

.form-textarea {
  resize: vertical;
  min-height: 120px;
  font-family: var(--font-serif, inherit);
  line-height: 1.6;
}

.form-actions {
  display: flex;
  gap: var(--spacing-md);
  margin-top: var(--spacing-md);
}

.btn-primary,
.btn-secondary {
  padding: var(--spacing-md) var(--spacing-lg);
  border-radius: 4px;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  text-decoration: none;
  display: inline-block;
  text-align: center;
}

.btn-primary {
  background: var(--color-primary, #007bff);
  color: white;
  border: none;
}

.btn-primary:hover:not(:disabled) {
  background: var(--color-primary-dark, #0056b3);
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-secondary {
  background: transparent;
  color: var(--color-text);
  border: 1px solid var(--color-border);
}

.btn-secondary:hover {
  background: var(--color-bg-secondary, #f5f5f5);
}

.error-message {
  padding: var(--spacing-md);
  background: #fee;
  color: #c33;
  border-radius: 4px;
  border: 1px solid #fcc;
}

.success-message {
  padding: var(--spacing-md);
  background: #efe;
  color: #3c3;
  border-radius: 4px;
  border: 1px solid #cfc;
}

.form-help {
  font-size: 0.85rem;
  color: var(--color-text-light, #666);
  margin: 0 0 var(--spacing-sm, 0.5rem) 0;
}

.goal-options {
  display: flex;
  flex-wrap: wrap;
  gap: var(--spacing-sm, 0.5rem);
}

.goal-option {
  padding: var(--spacing-sm, 0.5rem) var(--spacing-md, 1rem);
  border: 2px solid var(--color-border, #e0e0e0);
  border-radius: 6px;
  background: var(--color-bg, #fff);
  color: var(--color-text, #333);
  font-size: 0.95rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.goal-option:hover {
  border-color: var(--color-primary, #007bff);
  background: var(--color-bg-secondary, #f5f5f5);
}

.goal-option.active {
  background: var(--color-primary, #007bff);
  color: white;
  border-color: var(--color-primary, #007bff);
}

@media (max-width: 768px) {
  .settings-page {
    padding: 0;
  }
  
  h1 {
    font-size: 1.5rem;
  }
  
  .settings-header {
    margin-bottom: var(--spacing-lg);
  }
  
  .form-actions {
    flex-direction: column;
  }
  
  .btn-primary,
  .btn-secondary {
    width: 100%;
  }
  
  .goal-options {
    flex-direction: column;
  }
  
  .goal-option {
    width: 100%;
    text-align: center;
  }
}

@media (max-width: 480px) {
  h1 {
    font-size: 1.25rem;
  }
  
  .form-input,
  .form-textarea {
    font-size: 16px; /* Prevents zoom on iOS */
  }
}
</style>

