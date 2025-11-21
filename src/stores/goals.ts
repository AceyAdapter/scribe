import { defineStore } from 'pinia'
import { supabase } from '@/lib/supabaseClient'
import type { User } from '@supabase/supabase-js'

export interface DailyWritingStat {
  id: string
  user_id: string
  date: string
  word_count: number
  goal_met: boolean
  created_at: string
  updated_at: string
}

export interface WritingStats {
  currentStreak: number
  longestStreak: number
  totalWords: number
  daysActive: number
  goalAchievementRate: number
}

export const useGoalsStore = defineStore('goals', {
  state: () => ({
    dailyGoal: null as number | null,
    currentStreak: 0,
    longestStreak: 0,
    stats: [] as DailyWritingStat[],
    loading: false,
  }),
  actions: {
    async fetchDailyGoal(userId: string) {
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('daily_word_goal')
          .eq('id', userId)
          .single()

        if (error) throw error
        this.dailyGoal = data?.daily_word_goal || null
      } catch (error) {
        console.error('Error fetching daily goal:', error)
      }
    },
    async setDailyGoal(userId: string, goal: number | null) {
      try {
        const { error } = await supabase
          .from('profiles')
          .update({ daily_word_goal: goal })
          .eq('id', userId)

        if (error) throw error
        this.dailyGoal = goal
        // Recalculate stats after goal change
        await this.fetchStats(userId)
      } catch (error) {
        console.error('Error setting daily goal:', error)
        throw error
      }
    },
    async fetchStats(userId: string, days: number = 365) {
      this.loading = true
      try {
        const startDate = new Date()
        startDate.setDate(startDate.getDate() - days)

        const { data, error } = await supabase
          .from('daily_writing_stats')
          .select('*')
          .eq('user_id', userId)
          .gte('date', startDate.toISOString().split('T')[0])
          .order('date', { ascending: false })

        if (error) throw error
        this.stats = data || []
        this.calculateStreaks()
      } catch (error) {
        console.error('Error fetching stats:', error)
      } finally {
        this.loading = false
      }
    },
    calculateStreaks() {
      if (!this.dailyGoal || this.stats.length === 0) {
        this.currentStreak = 0
        this.longestStreak = 0
        return
      }

      // Sort stats by date descending
      const sortedStats = [...this.stats]
        .filter(stat => stat.goal_met)
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

      if (sortedStats.length === 0) {
        this.currentStreak = 0
        this.longestStreak = 0
        return
      }

      // Calculate current streak (consecutive days from today backwards)
      let currentStreak = 0
      const today = new Date()
      today.setHours(0, 0, 0, 0)

      for (let i = 0; i < sortedStats.length; i++) {
        const stat = sortedStats[i]
        if (!stat) break
        const statDate = new Date(stat.date)
        statDate.setHours(0, 0, 0, 0)
        const daysDiff = Math.floor((today.getTime() - statDate.getTime()) / (1000 * 60 * 60 * 24))

        if (daysDiff === i) {
          currentStreak++
        } else {
          break
        }
      }

      // Calculate longest streak
      let longestStreak = 0
      let tempStreak = 1

      for (let i = 1; i < sortedStats.length; i++) {
        const prevStat = sortedStats[i - 1]
        const currStat = sortedStats[i]
        if (!prevStat || !currStat) break
        const prevDate = new Date(prevStat.date)
        const currDate = new Date(currStat.date)
        const daysDiff = Math.floor((prevDate.getTime() - currDate.getTime()) / (1000 * 60 * 60 * 24))

        if (daysDiff === 1) {
          tempStreak++
        } else {
          longestStreak = Math.max(longestStreak, tempStreak)
          tempStreak = 1
        }
      }
      longestStreak = Math.max(longestStreak, tempStreak)

      this.currentStreak = currentStreak
      this.longestStreak = longestStreak
    },
    getWritingStats(): WritingStats {
      const goalMetDays = this.stats.filter(stat => stat.goal_met).length
      const totalDays = this.stats.length
      const totalWords = this.stats.reduce((sum, stat) => sum + stat.word_count, 0)

      return {
        currentStreak: this.currentStreak,
        longestStreak: this.longestStreak,
        totalWords,
        daysActive: totalDays,
        goalAchievementRate: totalDays > 0 ? (goalMetDays / totalDays) * 100 : 0,
      }
    },
    async initialize(userId: string) {
      await Promise.all([
        this.fetchDailyGoal(userId),
        this.fetchStats(userId),
      ])
    },
  },
})

