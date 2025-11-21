<script setup lang="ts">
import { useHead } from '@unhead/vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const auth = useAuthStore()

useHead({
  title: 'Scribe - Build Your Daily Writing Habit',
  meta: [
    {
      name: 'description',
      content: 'Writing is a superpower. Build your daily writing streak. Set your daily word goal, track your progress, and watch your writing habit grow. Share your work or keep it private. Discover stories from fellow writers.',
    },
    {
      property: 'og:title',
      content: 'Scribe - Build Your Daily Writing Habit',
    },
    {
      property: 'og:description',
      content: 'Writing is a superpower. Build your daily writing streak. Set your daily word goal, track your progress, and watch your writing habit grow.',
    },
    {
      property: 'og:type',
      content: 'website',
    },
    {
      name: 'twitter:card',
      content: 'summary_large_image',
    },
    {
      name: 'twitter:title',
      content: 'Scribe - Build Your Daily Writing Habit',
    },
    {
      name: 'twitter:description',
      content: 'Writing is a superpower. Build your daily writing streak.',
    },
  ],
})

function getStarted() {
  if (auth.user) {
    router.push('/feed')
  } else {
    router.push('/signup')
  }
}

function viewFeed() {
  router.push('/feed')
}
</script>

<template>
  <div class="landing-page">
    <!-- Hero Section -->
    <section class="hero">
      <h1 class="hero-title">Scribe</h1>
      <p class="hero-subtitle">Writing is a superpower. Build your daily writing streak.</p>
      <p class="hero-description">
        Set your daily word goal, track your progress, and watch your writing habit grow.
        Share your work or keep it private. Discover stories from fellow writers.
      </p>
      <div class="hero-actions">
        <button class="btn-primary" @click="getStarted">Get Started</button>
        <button class="btn-secondary" @click="viewFeed">Explore Stories</button>
      </div>
    </section>

    <!-- Features Section -->
    <section class="features">
      <div class="feature">
        <h3>Daily Goals</h3>
        <p>Set your word count goal (100, 200, 500, or 1000 words per day) and track your progress.</p>
      </div>
      <div class="feature">
        <h3>Writing Streak</h3>
        <p>Build consistency with a visual activity graph showing your daily writing habits.</p>
      </div>
      <div class="feature">
        <h3>Simple Editor</h3>
        <p>Focus on your words with a clean, distraction-free writing experience and live word count.</p>
      </div>
      <div class="feature">
        <h3>Share or Keep Private</h3>
        <p>Publish your work for others to discover, or keep your drafts private.</p>
      </div>
      <div class="feature">
        <h3>Discover Stories</h3>
        <p>Search and read posts from the community of writers building their craft.</p>
      </div>
      <div class="feature">
        <h3>Track Progress</h3>
        <p>See your writing journey unfold with detailed statistics and insights.</p>
      </div>
    </section>

    <!-- CTA Section -->
    <section class="cta">
      <h2>Start Your Writing Journey Today</h2>
      <p>Join a community dedicated to the craft of writing. Every word counts.</p>
      <button class="btn-primary" @click="getStarted">Begin Writing</button>
    </section>
  </div>
</template>

<style scoped>
.landing-page {
  max-width: 1000px;
  margin: 0 auto;
  padding: var(--spacing-lg) var(--spacing-md);
}

/* Hero Section */
.hero {
  text-align: center;
  padding: 4rem 0 3rem;
  max-width: 700px;
  margin: 0 auto;
}

.hero-title {
  font-size: 4rem;
  font-family: var(--font-serif);
  font-weight: 700;
  color: var(--color-text);
  margin: 0 0 var(--spacing-md);
  letter-spacing: -0.02em;
}

.hero-subtitle {
  font-size: 1.5rem;
  font-family: var(--font-serif);
  color: var(--color-text);
  margin: 0 0 var(--spacing-md);
  font-weight: 400;
}

.hero-description {
  font-size: 1.1rem;
  color: var(--color-text-light);
  line-height: 1.7;
  margin: 0 0 var(--spacing-lg);
}

.hero-actions {
  display: flex;
  gap: var(--spacing-md);
  justify-content: center;
  flex-wrap: wrap;
}

/* Buttons */
.btn-primary,
.btn-secondary {
  padding: 0.75rem 2rem;
  font-size: 1rem;
  font-family: var(--font-sans);
  border-radius: var(--radius-md);
  border: none;
  cursor: pointer;
  transition: all 0.2s ease;
  font-weight: 500;
}

.btn-primary {
  background-color: var(--color-primary);
  color: white;
}

.btn-primary:hover {
  background-color: var(--color-primary-hover);
  transform: translateY(-1px);
}

.btn-secondary {
  background-color: transparent;
  color: var(--color-text);
  border: 1px solid var(--color-border);
}

.btn-secondary:hover {
  border-color: var(--color-primary);
  color: var(--color-primary);
}

/* Features Section */
.features {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: var(--spacing-lg);
  margin: 4rem 0;
  padding: 3rem 0;
  border-top: 1px solid var(--color-border);
  border-bottom: 1px solid var(--color-border);
}

.feature {
  padding: var(--spacing-md);
}

.feature h3 {
  font-size: 1.3rem;
  margin: 0 0 var(--spacing-sm);
  color: var(--color-text);
}

.feature p {
  color: var(--color-text-light);
  line-height: 1.6;
  margin: 0;
}

/* CTA Section */
.cta {
  text-align: center;
  padding: 3rem 0;
  max-width: 600px;
  margin: 0 auto;
}

.cta h2 {
  font-size: 2rem;
  margin: 0 0 var(--spacing-md);
  color: var(--color-text);
}

.cta p {
  font-size: 1.1rem;
  color: var(--color-text-light);
  margin: 0 0 var(--spacing-lg);
  line-height: 1.7;
}

@media (max-width: 768px) {
  .hero-title {
    font-size: 3rem;
  }

  .hero-subtitle {
    font-size: 1.25rem;
  }

  .features {
    grid-template-columns: 1fr;
    gap: var(--spacing-md);
  }

  .hero-actions {
    flex-direction: column;
  }

  .btn-primary,
  .btn-secondary {
    width: 100%;
  }

  .hero {
    padding: 2rem 0 1.5rem;
  }

  .features {
    margin: 2rem 0;
    padding: 2rem 0;
  }

  .cta {
    padding: 2rem 0;
  }

  .cta h2 {
    font-size: 1.5rem;
  }
}

@media (max-width: 480px) {
  .hero-title {
    font-size: 2.5rem;
  }

  .hero-subtitle {
    font-size: 1.1rem;
  }

  .hero-description {
    font-size: 1rem;
  }

  .landing-page {
    padding: var(--spacing-md);
  }
}
</style>

