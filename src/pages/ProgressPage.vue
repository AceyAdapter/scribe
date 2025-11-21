<script setup lang="ts">
import { onMounted, computed } from 'vue'
import { useHead } from '@unhead/vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useGoalsStore } from '@/stores/goals'
import StreakDisplay from '@/components/StreakDisplay.vue'
import ActivityGraph from '@/components/ActivityGraph.vue'

useHead({
  title: 'Writing Progress - Scribe',
  meta: [
    {
      name: 'description',
      content: 'Track your daily writing goals, streaks, and progress on Scribe.',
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

const stats = computed(() => goalsStore.getWritingStats())

onMounted(async () => {
  if (!auth.user) {
    router.push('/login')
    return
  }

  await goalsStore.initialize(auth.user.id)
})
</script>

<template>
  <div class="progress-page">
    <header class="progress-header">
      <h1>Writing Progress</h1>
      <p class="subtitle">Track your daily writing goals and build consistent habits</p>
    </header>

    <div v-if="goalsStore.loading" class="loading">Loading your progress...</div>

    <template v-else>
      <div v-if="!goalsStore.dailyGoal" class="no-goal-message">
        <p>Set a daily word goal in <router-link to="/settings">Settings</router-link> to start tracking your progress!</p>
      </div>

      <template v-else>
        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-label">Current Streak</div>
            <div class="stat-value">{{ stats.currentStreak }}</div>
            <div class="stat-unit">days</div>
          </div>

          <div class="stat-card">
            <div class="stat-label">Longest Streak</div>
            <div class="stat-value">{{ stats.longestStreak }}</div>
            <div class="stat-unit">days</div>
          </div>

          <div class="stat-card">
            <div class="stat-label">Total Words</div>
            <div class="stat-value">{{ stats.totalWords.toLocaleString() }}</div>
            <div class="stat-unit">words written</div>
          </div>

          <div class="stat-card">
            <div class="stat-label">Goal Achievement</div>
            <div class="stat-value">{{ Math.round(stats.goalAchievementRate) }}%</div>
            <div class="stat-unit">{{ stats.daysActive }} days tracked</div>
          </div>
        </div>

        <div class="goal-info">
          <div class="goal-display">
            <span class="goal-label">Daily Goal:</span>
            <span class="goal-value">{{ goalsStore.dailyGoal }} words</span>
          </div>
          <router-link to="/settings" class="edit-goal-link">Edit Goal</router-link>
        </div>

        <div class="streak-section">
          <StreakDisplay />
        </div>

        <div class="activity-section">
          <ActivityGraph />
        </div>
      </template>
    </template>
  </div>
</template>

<style scoped>
.progress-page {
  max-width: 1200px;
  margin: 0 auto;
  padding: var(--spacing-lg, 1.5rem);
}

.progress-header {
  margin-bottom: var(--spacing-xl, 2rem);
  padding-bottom: var(--spacing-lg, 1.5rem);
  border-bottom: 1px solid var(--color-border, #e0e0e0);
}

h1 {
  font-size: 2.5rem;
  color: var(--color-text, #333);
  margin: 0 0 var(--spacing-sm, 0.5rem) 0;
}

.subtitle {
  color: var(--color-text-light, #666);
  font-size: 1rem;
  margin: 0;
}

.loading {
  text-align: center;
  padding: var(--spacing-xl, 2rem);
  color: var(--color-text-light, #666);
}

.no-goal-message {
  background: var(--color-bg-secondary, #f5f5f5);
  border: 1px solid var(--color-border, #e0e0e0);
  border-radius: 8px;
  padding: var(--spacing-xl, 2rem);
  text-align: center;
  color: var(--color-text, #333);
}

.no-goal-message a {
  color: var(--color-primary, #007bff);
  text-decoration: none;
  font-weight: 500;
}

.no-goal-message a:hover {
  text-decoration: underline;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: var(--spacing-lg, 1.5rem);
  margin-bottom: var(--spacing-xl, 2rem);
}

.stat-card {
  background: var(--color-bg, #fff);
  border: 1px solid var(--color-border, #e0e0e0);
  border-radius: 8px;
  padding: var(--spacing-lg, 1.5rem);
  text-align: center;
}

.stat-label {
  font-size: 0.85rem;
  color: var(--color-text-light, #666);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: var(--spacing-sm, 0.5rem);
}

.stat-value {
  font-size: 2.5rem;
  font-weight: 700;
  color: var(--color-text, #333);
  line-height: 1;
  margin-bottom: var(--spacing-xs, 0.25rem);
}

.stat-unit {
  font-size: 0.9rem;
  color: var(--color-text-light, #666);
}

.goal-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: var(--color-bg-secondary, #f5f5f5);
  border: 1px solid var(--color-border, #e0e0e0);
  border-radius: 8px;
  padding: var(--spacing-md, 1rem) var(--spacing-lg, 1.5rem);
  margin-bottom: var(--spacing-xl, 2rem);
}

.goal-display {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm, 0.5rem);
}

.goal-label {
  font-size: 0.95rem;
  color: var(--color-text-light, #666);
}

.goal-value {
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--color-text, #333);
}

.edit-goal-link {
  color: var(--color-primary, #007bff);
  text-decoration: none;
  font-size: 0.9rem;
  font-weight: 500;
}

.edit-goal-link:hover {
  text-decoration: underline;
}

.streak-section {
  margin-bottom: var(--spacing-xl, 2rem);
}

.activity-section {
  margin-bottom: var(--spacing-xl, 2rem);
}

@media (max-width: 768px) {
  .progress-page {
    padding: var(--spacing-md, 1rem);
  }
  
  h1 {
    font-size: 1.75rem;
  }
  
  .subtitle {
    font-size: 0.9rem;
  }
  
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: var(--spacing-md, 1rem);
  }
  
  .stat-card {
    padding: var(--spacing-md, 1rem);
  }
  
  .stat-value {
    font-size: 2rem;
  }
  
  .stat-label {
    font-size: 0.75rem;
  }
  
  .goal-info {
    flex-direction: column;
    align-items: flex-start;
    gap: var(--spacing-md, 1rem);
  }
  
  .progress-header {
    margin-bottom: var(--spacing-lg, 1.5rem);
  }
}

@media (max-width: 480px) {
  h1 {
    font-size: 1.5rem;
  }
  
  .stats-grid {
    grid-template-columns: 1fr;
  }
  
  .stat-value {
    font-size: 1.75rem;
  }
}
</style>

