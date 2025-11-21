<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useGoalsStore } from '@/stores/goals'

const goalsStore = useGoalsStore()

const weeks = ref(53) // Show 53 weeks (about 1 year)
const daysPerWeek = 7

const activityData = computed(() => {
  const data: { [key: string]: { wordCount: number; goalMet: boolean } } = {}
  
  goalsStore.stats.forEach(stat => {
    data[stat.date] = {
      wordCount: stat.word_count,
      goalMet: stat.goal_met,
    }
  })

  return data
})

const calendar = computed(() => {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  
  // Get the date for the first day of the calendar (weeks * 7 days ago)
  const startDate = new Date(today)
  startDate.setDate(startDate.getDate() - (weeks.value * daysPerWeek - 1))
  
  // Adjust to start on a Sunday
  const dayOfWeek = startDate.getDay()
  startDate.setDate(startDate.getDate() - dayOfWeek)
  
  const calendarData: Array<Array<{ date: Date; wordCount: number; goalMet: boolean }>> = []
  
  let currentDate = new Date(startDate)
  for (let week = 0; week < weeks.value; week++) {
    const weekData: Array<{ date: Date; wordCount: number; goalMet: boolean }> = []
    for (let day = 0; day < daysPerWeek; day++) {
      const dateStr = currentDate.toISOString().split('T')[0]
      const stat = dateStr ? activityData.value[dateStr] : undefined
      
      weekData.push({
        date: new Date(currentDate),
        wordCount: stat?.wordCount || 0,
        goalMet: stat?.goalMet || false,
      })
      
      currentDate.setDate(currentDate.getDate() + 1)
    }
    calendarData.push(weekData)
  }
  
  return calendarData
})

const getIntensity = (wordCount: number, goalMet: boolean) => {
  if (wordCount === 0) return 0
  if (goalMet) return 4 // Highest intensity for goal met
  if (wordCount >= 500) return 3
  if (wordCount >= 200) return 2
  return 1
}

const getTooltip = (day: { date: Date; wordCount: number; goalMet: boolean }) => {
  const dateStr = day.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  if (day.wordCount === 0) {
    return `${dateStr}: No writing`
  }
  return `${dateStr}: ${day.wordCount} words${day.goalMet ? ' ✓ Goal met!' : ''}`
}

const monthLabels = computed(() => {
  const labels: Array<{ month: string; weekIndex: number }> = []
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  
  let lastMonth = -1
  calendar.value.forEach((week, weekIndex) => {
    if (week.length > 0 && week[0]) {
      const firstDay = week[0].date
      const month = firstDay.getMonth()
      if (month !== lastMonth && weekIndex % 4 === 0 && months[month]) {
        labels.push({ month: months[month], weekIndex })
        lastMonth = month
      }
    }
  })
  
  return labels
})
</script>

<template>
  <div class="activity-graph">
    <div class="graph-header">
      <h3>Writing Activity</h3>
      <div class="legend">
        <span class="legend-label">Less</span>
        <div class="legend-squares">
          <div class="legend-square" :class="`intensity-${i}`" v-for="i in [0, 1, 2, 3, 4]" :key="i"></div>
        </div>
        <span class="legend-label">More</span>
      </div>
    </div>
    
    <div class="graph-container">
      <div class="month-labels">
        <div
          v-for="label in monthLabels"
          :key="label.weekIndex"
          class="month-label"
          :style="{ left: `${(label.weekIndex / weeks) * 100}%` }"
        >
          {{ label.month }}
        </div>
      </div>
      
      <div class="calendar">
        <div class="day-labels">
          <div class="day-label" v-for="(day, index) in ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']" :key="index">
            <span v-if="index % 2 === 0">{{ day }}</span>
          </div>
        </div>
        
        <div class="weeks">
          <div v-for="(week, weekIndex) in calendar" :key="weekIndex" class="week">
            <div
              v-for="(day, dayIndex) in week"
              :key="dayIndex"
              class="day-square"
              :class="`intensity-${getIntensity(day.wordCount, day.goalMet)}`"
              :title="getTooltip(day)"
            ></div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.activity-graph {
  background: var(--color-bg, #fff);
  border-radius: 8px;
  padding: var(--spacing-lg, 1.5rem);
  border: 1px solid var(--color-border, #e0e0e0);
}

.graph-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--spacing-md, 1rem);
  flex-wrap: wrap;
  gap: var(--spacing-md, 1rem);
}

h3 {
  margin: 0;
  font-size: 1.25rem;
  color: var(--color-text, #333);
}

.legend {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm, 0.5rem);
  font-size: 0.85rem;
  color: var(--color-text-light, #666);
}

.legend-squares {
  display: flex;
  gap: 2px;
}

.legend-square {
  width: 12px;
  height: 12px;
  border-radius: 2px;
}

.graph-container {
  position: relative;
  overflow-x: auto;
}

.month-labels {
  position: relative;
  height: 20px;
  margin-bottom: var(--spacing-sm, 0.5rem);
}

.month-label {
  position: absolute;
  font-size: 0.75rem;
  color: var(--color-text-light, #666);
  white-space: nowrap;
}

.calendar {
  display: flex;
  gap: 4px;
}

.day-labels {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-right: var(--spacing-sm, 0.5rem);
  padding-top: 20px;
}

.day-label {
  height: 12px;
  font-size: 0.7rem;
  color: var(--color-text-light, #666);
  line-height: 12px;
}

.weeks {
  display: flex;
  gap: 4px;
}

.week {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.day-square {
  width: 12px;
  height: 12px;
  border-radius: 2px;
  cursor: pointer;
  transition: opacity 0.2s;
}

.day-square:hover {
  opacity: 0.8;
  outline: 2px solid var(--color-primary, #007bff);
  outline-offset: 2px;
}

.intensity-0 {
  background: var(--color-bg-secondary, #ebedf0);
}

.intensity-1 {
  background: #c6e48b;
}

.intensity-2 {
  background: #7bc96f;
}

.intensity-3 {
  background: #239a3b;
}

.intensity-4 {
  background: #196127;
}

@media (max-width: 768px) {
  .activity-graph {
    padding: var(--spacing-md, 1rem);
  }
  
  .graph-header {
    flex-direction: column;
    align-items: flex-start;
  }
  
  h3 {
    font-size: 1.1rem;
  }
  
  .graph-container {
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
  }
  
  .calendar {
    min-width: 600px; /* Ensure minimum width for readability */
  }
}

@media (max-width: 480px) {
  .activity-graph {
    padding: var(--spacing-sm, 0.5rem);
  }
  
  h3 {
    font-size: 1rem;
  }
  
  .legend {
    font-size: 0.75rem;
  }
  
  .legend-square,
  .day-square {
    width: 10px;
    height: 10px;
  }
  
  .day-label {
    font-size: 0.65rem;
  }
  
  .month-label {
    font-size: 0.7rem;
  }
}
</style>

