<script setup lang="ts">
import { ref } from 'vue'
import { useHead } from '@unhead/vue'
import { useAuthStore } from '@/stores/auth'
import { useRouter } from 'vue-router'

useHead({
  title: 'Login - Scribe',
  meta: [
    {
      name: 'description',
      content: 'Sign in to your Scribe account to continue building your daily writing habit.',
    },
    {
      name: 'robots',
      content: 'noindex',
    },
  ],
})

const auth = useAuthStore()
const router = useRouter()

const email = ref('')
const password = ref('')
const showResetForm = ref(false)
const resetEmail = ref('')
const resetMessage = ref('')
const resetError = ref('')

async function handleLogin() {
  try {
    await auth.signInWithPassword(email.value, password.value)
    if (auth.user) {
      router.push(`/profile/${auth.user.id}`)
    }
  } catch (error) {
    // Error handling is done in the store
  }
}

async function handleResetPassword() {
  resetMessage.value = ''
  resetError.value = ''
  
  if (!resetEmail.value) {
    resetError.value = 'Please enter your email address'
    return
  }

  try {
    await auth.resetPassword(resetEmail.value)
    resetMessage.value = 'Password reset email sent! Check your inbox for instructions.'
    resetEmail.value = ''
    setTimeout(() => {
      showResetForm.value = false
      resetMessage.value = ''
    }, 3000)
  } catch (error: any) {
    resetError.value = error.message || 'Failed to send reset email. Please try again.'
  }
}

function toggleResetForm() {
  showResetForm.value = !showResetForm.value
  resetMessage.value = ''
  resetError.value = ''
  resetEmail.value = ''
}
</script>

<template>
  <div class="login-page">
    <h1>Login</h1>
    <form @submit.prevent="handleLogin" class="login-form">
      <div class="form-group">
        <label>Email</label>
        <input v-model="email" type="email" required />
      </div>
      <div class="form-group">
        <label>Password</label>
        <input v-model="password" type="password" required />
      </div>
      <button type="submit" :disabled="auth.loading">
        {{ auth.loading ? 'Loading...' : 'Sign In' }}
      </button>
    </form>
    <p class="forgot-password-link">
      <a href="#" @click.prevent="toggleResetForm">Forgot Password?</a>
    </p>
    <div v-if="showResetForm" class="reset-form">
      <h2>Reset Password</h2>
      <p class="reset-instructions">
        Enter your email address and we'll send you a link to reset your password.
      </p>
      <form @submit.prevent="handleResetPassword" class="login-form">
        <div class="form-group">
          <label>Email</label>
          <input v-model="resetEmail" type="email" required placeholder="Enter your email" />
        </div>
        <div v-if="resetMessage" class="message success">
          {{ resetMessage }}
        </div>
        <div v-if="resetError" class="message error">
          {{ resetError }}
        </div>
        <div class="form-actions">
          <button type="submit" :disabled="auth.loading">
            {{ auth.loading ? 'Sending...' : 'Send Reset Link' }}
          </button>
          <button type="button" @click="toggleResetForm" class="cancel-button">
            Cancel
          </button>
        </div>
      </form>
    </div>
    <p class="signup-link">
      Don't have an account? <router-link to="/signup">Sign Up</router-link>
    </p>
  </div>
</template>

<style scoped>
.login-page {
  max-width: 400px;
  margin: 2rem auto;
}
.login-form {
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
.forgot-password-link {
  margin-top: 1rem;
  text-align: center;
}
.forgot-password-link a {
  color: #42b883;
  text-decoration: none;
}
.forgot-password-link a:hover {
  text-decoration: underline;
}
.reset-form {
  margin-top: 2rem;
  padding: 1.5rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  background: #f9f9f9;
}
.reset-form h2 {
  margin-top: 0;
  font-size: 1.25rem;
}
.reset-instructions {
  margin-bottom: 1rem;
  color: #666;
  font-size: 0.9rem;
}
.form-actions {
  display: flex;
  gap: 0.5rem;
}
.cancel-button {
  background: #6c757d;
}
.cancel-button:hover {
  background: #5a6268;
}
.message {
  padding: 0.75rem;
  border-radius: 4px;
  margin-bottom: 1rem;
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
.signup-link {
  margin-top: 1rem;
  text-align: center;
}

@media (max-width: 768px) {
  .login-page {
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
  
  .reset-form {
    padding: var(--spacing-md);
  }
  
  .form-actions {
    flex-direction: column;
  }
  
  .form-actions button {
    width: 100%;
  }
}
</style>
