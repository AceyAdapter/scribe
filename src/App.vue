<script setup lang="ts">
import { RouterView, useRoute } from 'vue-router'
import AppHeader from '@/components/AppHeader.vue'

const route = useRoute()
</script>

<template>
  <AppHeader />
  <main class="container">
    <RouterView :key="route.fullPath" />
  </main>
</template>

<style>
:root {
  /* Cozy Minimalist Palette */
  --color-bg: #fdfbf7; /* Warm off-white */
  --color-text: #2c2c2c; /* Soft black */
  --color-text-light: #6b6b6b;
  --color-primary: #8c7b75; /* Muted earth tone */
  --color-primary-hover: #6d5f5a;
  --color-border: #e6e2dd;
  --color-surface: #ffffff;

  /* Typography */
  --font-serif: 'Merriweather', serif;
  --font-sans: 'Inter', sans-serif;

  /* Spacing */
  --spacing-sm: 0.5rem;
  --spacing-md: 1rem;
  --spacing-lg: 2rem;

  /* Radius */
  --radius-sm: 4px;
  --radius-md: 8px;
}

body {
  font-family: var(--font-sans);
  background-color: var(--color-bg);
  color: var(--color-text);
  margin: 0;
  padding: 0;
  line-height: 1.6;
  -webkit-font-smoothing: antialiased;
}

h1,
h2,
h3,
h4,
h5,
h6 {
  font-family: var(--font-serif);
  font-weight: 700;
  color: var(--color-text);
  margin-top: 0;
}

a {
  color: inherit;
  text-decoration: none;
  transition: color 0.2s ease;
}

a:hover {
  color: var(--color-primary);
}

button {
  font-family: var(--font-sans);
  cursor: pointer;
}

.container {
  max-width: 800px; /* More focused reading width */
  margin: 0 auto;
  padding: var(--spacing-lg) var(--spacing-md);
}

@media (max-width: 768px) {
  .container {
    padding: var(--spacing-md);
  }
}

@media (max-width: 480px) {
  .container {
    padding: var(--spacing-sm) var(--spacing-md);
  }
}
</style>
