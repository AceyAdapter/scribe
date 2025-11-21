import { defineStore } from 'pinia'
import { supabase } from '@/lib/supabaseClient'
import type { User } from '@supabase/supabase-js'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null as User | null,
    loading: false,
  }),
  actions: {
    async fetchUser() {
      const { data } = await supabase.auth.getUser()
      this.user = data.user ?? null
    },
    async signIn(email: string) {
      this.loading = true
      try {
        const { error } = await supabase.auth.signInWithOtp({
          email,
        })
        if (error) throw error
        alert('Check your email for the login link!')
      } catch (error) {
        console.error(error)
      } finally {
        this.loading = false
      }
    },
    async signInWithPassword(email: string, password: string) {
      this.loading = true
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        })
        if (error) throw error
        this.user = data.user
      } catch (error) {
        console.error(error)
        throw error
      } finally {
        this.loading = false
      }
    },
    async signUp(email: string, password: string) {
      this.loading = true
      try {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
        })
        if (error) throw error
        if (data.user) {
          this.user = data.user
        }
      } catch (error) {
        console.error(error)
        throw error
      } finally {
        this.loading = false
      }
    },
    async signOut() {
      await supabase.auth.signOut()
      this.user = null
    },
    async resetPassword(email: string) {
      this.loading = true
      try {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        })
        if (error) throw error
        return { success: true }
      } catch (error) {
        console.error(error)
        throw error
      } finally {
        this.loading = false
      }
    },
    async updatePassword(newPassword: string) {
      this.loading = true
      try {
        const { error } = await supabase.auth.updateUser({
          password: newPassword,
        })
        if (error) throw error
        return { success: true }
      } catch (error) {
        console.error(error)
        throw error
      } finally {
        this.loading = false
      }
    },
  },
})
