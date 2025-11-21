<script setup lang="ts">
import { computed } from 'vue'
import { useGoalsStore } from '@/stores/goals'

const goalsStore = useGoalsStore()

const streakText = computed(() => {
  if (goalsStore.currentStreak === 0) {
    return 'No streak yet'
  }
  return `${goalsStore.currentStreak} day${goalsStore.currentStreak === 1 ? '' : 's'}`
})

const hasGoal = computed(() => goalsStore.dailyGoal !== null)
</script>

<template>
  <div class="streak-display" v-if="hasGoal">
    <span class="streak-icon">🔥</span>
    <span class="streak-value">{{ streakText }}</span>
  </div>
</template>

<style scoped>
.streak-display {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.25rem 0.5rem;
  background: var(--color-bg-secondary, #f5f5f5);
  border-radius: 4px;
  font-size: 0.85rem;
  white-space: nowrap;
}

.streak-icon {
  font-size: 1rem;
  line-height: 1;
}

.streak-value {
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--color-text, #333);
  line-height: 1;
}
</style>

