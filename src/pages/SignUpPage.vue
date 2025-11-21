<script setup lang="ts">
import { ref } from 'vue'
import { useHead } from '@unhead/vue'
import { useAuthStore } from '@/stores/auth'
import { useRouter } from 'vue-router'

useHead({
  title: 'Sign Up - Scribe',
  meta: [
    {
      name: 'description',
      content: 'Create your Scribe account and start building your daily writing habit today.',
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

async function handleSignUp() {
  try {
    await auth.signUp(email.value, password.value)
    if (auth.user) {
      router.push(`/profile/${auth.user.id}`)
    } else {
      alert('Please check your email for the confirmation link.')
    }
  } catch (e) {
    alert('Error signing up: ' + e)
  }
}
</script>

<template>
  <div class="signup-page">
    <h1>Sign Up</h1>
    <form @submit.prevent="handleSignUp" class="signup-form">
      <div class="form-group">
        <label>Email</label>
        <input v-model="email" type="email" required />
      </div>
      <div class="form-group">
        <label>Password</label>
        <input v-model="password" type="password" required />
      </div>
      <button type="submit" :disabled="auth.loading">
        {{ auth.loading ? 'Loading...' : 'Sign Up' }}
      </button>
    </form>
    <p class="login-link">Already have an account? <router-link to="/login">Login</router-link></p>
  </div>
</template>

<style scoped>
.signup-page {
  max-width: 400px;
  margin: 2rem auto;
}
.signup-form {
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
.login-link {
  margin-top: 1rem;
  text-align: center;
}

@media (max-width: 768px) {
  .signup-page {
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
