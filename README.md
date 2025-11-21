# Scribe

A daily writing platform that helps you build a consistent writing habit. Track your daily word goals, maintain writing streaks, and share your work with a community of writers.

## Features

- ✍️ **Daily Writing Goals** - Set and track daily word count goals (100, 200, 500, or 1000 words)
- 🔥 **Writing Streaks** - Track consecutive days of meeting your daily goal
- 📊 **Progress Dashboard** - Visualize your writing activity with an activity graph and statistics
- 📝 **Post Management** - Create, edit, and delete your writing posts
- 👤 **User Profiles** - Customize your profile with a display name, bio, and banner image
- 🔐 **Authentication** - Secure sign up, login, and password reset

## Tech Stack

- **Frontend:** Vue 3 (Composition API) + TypeScript
- **Build Tool:** Vite
- **State Management:** Pinia
- **Routing:** Vue Router
- **Backend:** Supabase (Auth & Database)
- **SEO:** @unhead/vue

## Getting Started

### Prerequisites

- Node.js (^20.19.0 || >=22.12.0)
- npm

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd writing-app
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
   - Create a `.env` file in the root directory
   - Add your Supabase credentials:
   ```
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. Start the development server:
```bash
npm run dev
```

The app will be available at `http://localhost:5173`

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run test:unit` - Run unit tests
- `npm run type-check` - Type check with TypeScript
- `npm run lint` - Lint and fix code
- `npm run format` - Format code with Prettier

## Project Structure

```
src/
├── components/     # Reusable UI components
├── pages/         # Page views
├── stores/        # Pinia state management
├── router/        # Vue Router configuration
├── lib/           # Utilities and configurations
└── types/         # TypeScript type definitions
```

## License

Private project
