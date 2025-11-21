<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useRouter } from 'vue-router'
import { supabase } from '@/lib/supabaseClient'

const auth = useAuthStore()
const router = useRouter()

const password = ref('')
const confirmPassword = ref('')
const error = ref('')
const message = ref('')
const isValidSession = ref(false)

onMounted(async () => {
  // Check if there's a valid session from the password reset link
  const { data: { session } } = await supabase.auth.getSession()
  if (session) {
    isValidSession.value = true
  } else {
    error.value = 'Invalid or expired reset link. Please request a new password reset.'
  }
})

async function handleResetPassword() {
  error.value = ''
  message.value = ''

  if (!password.value) {
    error.value = 'Please enter a new password'
    return
  }

  if (password.value.length < 6) {
    error.value = 'Password must be at least 6 characters long'
    return
  }

  if (password.value !== confirmPassword.value) {
    error.value = 'Passwords do not match'
    return
  }

  try {
    await auth.updatePassword(password.value)
    message.value = 'Password updated successfully! Redirecting to login...'
    setTimeout(() => {
      router.push('/login')
    }, 2000)
  } catch (err: any) {
    error.value = err.message || 'Failed to update password. Please try again.'
  }
}
</script>

<template>
  <div class="reset-password-page">
    <h1>Reset Password</h1>
    <div v-if="!isValidSession" class="error-message">
      {{ error }}
      <p class="back-link">
        <router-link to="/login">Back to Login</router-link>
      </p>
    </div>
    <div v-else>
      <form @submit.prevent="handleResetPassword" class="reset-form">
        <div class="form-group">
          <label>New Password</label>
          <input v-model="password" type="password" required placeholder="Enter new password" />
        </div>
        <div class="form-group">
          <label>Confirm Password</label>
          <input v-model="confirmPassword" type="password" required placeholder="Confirm new password" />
        </div>
        <div v-if="message" class="message success">
          {{ message }}
        </div>
        <div v-if="error" class="message error">
          {{ error }}
        </div>
        <button type="submit" :disabled="auth.loading">
          {{ auth.loading ? 'Updating...' : 'Update Password' }}
        </button>
      </form>
    </div>
  </div>
</template>

<style scoped>
.reset-password-page {
  max-width: 400px;
  margin: 2rem auto;
}
.reset-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}
input {
  padding: 0.5rem;
}
button {
  padding: 0.5rem;
  background: #42b883;
  color: white;
  border: none;
  cursor: pointer;
}
button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
.message {
  padding: 0.75rem;
  border-radius: 4px;
}
.message.success {
  background: #d4edda;
  color: #155724;
  border: 1px solid #c3e6cb;
}
.message.error {
  background: #f8d7da;
  color: #721c24;
  border: 1px solid #f5c6cb;
}
.error-message {
  padding: 1rem;
  background: #f8d7da;
  color: #721c24;
  border: 1px solid #f5c6cb;
  border-radius: 4px;
}
.back-link {
  margin-top: 1rem;
}
.back-link a {
  color: #42b883;
  text-decoration: none;
}
.back-link a:hover {
  text-decoration: underline;
}

@media (max-width: 768px) {
  .reset-password-page {
    max-width: 100%;
    margin: 1rem auto;
    padding: 0 var(--spacing-md);
  }
  
  h1 {
    font-size: 1.5rem;
  }
  
  input {
    font-size: 16px; /* Prevents zoom on iOS */
  }
  
  button {
    width: 100%;
  }
}
</style>

