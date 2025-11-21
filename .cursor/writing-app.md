# Scribe Project Documentation

## Project Overview

Scribe is a daily writing platform built with Vue 3 and Supabase. It helps users build a consistent writing habit by tracking daily word goals, maintaining writing streaks, and providing a simple, distraction-free editor. Users can share their work publicly or keep it private, and discover stories from fellow writers.

## Tech Stack

- **Frontend Framework:** Vue 3 (Composition API)
- **Build Tool:** Vite
- **State Management:** Pinia
- **Routing:** Vue Router
- **Backend / Database:** Supabase (Auth & Database)
- **Head Management:** @unhead/vue (for SEO metadata)
- **Language:** TypeScript

## Database Schema

### `posts`

Stores the content of the blog posts.

- `id` (uuid, primary key): Unique identifier for the post.
- `title` (text): The title of the post.
- `body` (text): The main content of the post.
- `author_id` (uuid, foreign key): References `profiles.id` (or `auth.users.id`). Links the post to its author.
- `word_count` (integer): The number of words in the post body, calculated automatically when creating or updating a post.
- `created_at` (timestamp with time zone): When the post was created.
- `updated_at` (timestamp with time zone): When the post was last updated.

### `profiles`

Stores public user profile information. Linked 1:1 with `auth.users`.

- `id` (uuid, primary key): References `auth.users.id`.
- `display_name` (text): The public display name of the user.
- `bio` (text): The user's biography or description.
- `banner_image_url` (text): Optional URL for the user's profile banner image.
- `created_at` (timestamp with time zone): When the profile was created (matches user account creation date).
- `daily_word_goal` (integer): The user's daily word count goal (100, 200, 500, or 1000). Null if not set.

### `daily_writing_stats`

Tracks daily writing statistics for each user.

- `id` (uuid, primary key): Unique identifier for the stat record.
- `user_id` (uuid, foreign key): References `profiles.id`. The user this stat belongs to.
- `date` (date): The date this stat is for (timezone-aware, stored as date only).
- `word_count` (integer): Total words written on this date (sum of all posts created/updated on this date).
- `goal_met` (boolean): Whether the user met their daily word goal on this date.
- `created_at` (timestamp with time zone): When this stat record was created.
- `updated_at` (timestamp with time zone): When this stat record was last updated.
- Unique constraint on (`user_id`, `date`) to ensure one stat per user per day.

### Functions & Triggers

- `handle_new_user()`: Function to insert a new row into `profiles` when a new user is created in `auth.users`.
- `on_auth_user_created`: Trigger that calls `handle_new_user()` after `INSERT` on `auth.users`.
- `update_daily_writing_stats()`: Function that updates or creates daily writing stats when a post is created or updated. Aggregates word counts by date and checks if goal is met.
- `on_post_created_or_updated`: Trigger that calls `update_daily_writing_stats()` after `INSERT` or `UPDATE` on `posts`.

### Migrations

- `add_bio_to_profiles`: Adds a `bio` text column to the `profiles` table.
- `add_banner_and_created_at_to_profiles`: Adds `banner_image_url` and `created_at` columns to the `profiles` table. The `created_at` field is backfilled from `auth.users.created_at` for existing profiles.
- `add_word_count_to_posts`: Adds a `word_count` integer column to the `posts` table. This column stores the calculated word count of the post body, which is computed when creating or updating posts.
- `add_daily_goals_and_stats`: Adds `daily_word_goal` column to `profiles` table and creates `daily_writing_stats` table with function and trigger to automatically track daily writing activity.

**Migration SQL for `add_daily_goals_and_stats`:**

```sql
-- Add daily_word_goal to profiles table
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS daily_word_goal INTEGER;

-- Create daily_writing_stats table
CREATE TABLE IF NOT EXISTS daily_writing_stats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  word_count INTEGER NOT NULL DEFAULT 0,
  goal_met BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, date)
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_daily_writing_stats_user_date ON daily_writing_stats(user_id, date DESC);

-- Function to update daily writing stats
CREATE OR REPLACE FUNCTION update_daily_writing_stats()
RETURNS TRIGGER AS $$
DECLARE
  stat_date DATE;
  total_words INTEGER;
  user_goal INTEGER;
BEGIN
  -- Get the date of the post (use created_at for new posts, updated_at for updates)
  stat_date := COALESCE(NEW.created_at::DATE, NOW()::DATE);
  
  -- Calculate total words written on this date by this user
  SELECT COALESCE(SUM(word_count), 0) INTO total_words
  FROM posts
  WHERE author_id = NEW.author_id
    AND (created_at::DATE = stat_date OR updated_at::DATE = stat_date);
  
  -- Get user's daily goal
  SELECT daily_word_goal INTO user_goal
  FROM profiles
  WHERE id = NEW.author_id;
  
  -- Insert or update the daily stat
  INSERT INTO daily_writing_stats (user_id, date, word_count, goal_met, updated_at)
  VALUES (
    NEW.author_id,
    stat_date,
    total_words,
    COALESCE(user_goal IS NOT NULL AND total_words >= user_goal, false),
    NOW()
  )
  ON CONFLICT (user_id, date)
  DO UPDATE SET
    word_count = EXCLUDED.word_count,
    goal_met = EXCLUDED.goal_met,
    updated_at = NOW();
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to update stats on post insert/update
DROP TRIGGER IF EXISTS on_post_created_or_updated ON posts;
CREATE TRIGGER on_post_created_or_updated
  AFTER INSERT OR UPDATE ON posts
  FOR EACH ROW
  EXECUTE FUNCTION update_daily_writing_stats();
```

## Features

### Authentication

- **Sign In:** Users can sign in using their email and password.
- **Sign Up:** New users can create an account.
- **Password Reset:** Users can request a password reset from the login page. They receive an email with a reset link that redirects to `/reset-password` where they can set a new password.
- **Supabase Auth:** Handles user sessions and security.

### Posts Management

- **View Posts:** The feed page (`/feed`) displays a list of all posts, ordered by creation date (newest first).
- **Post Detail:** Users can view the full content of a specific post, including the word count.
- **Create Post:** Authenticated users can create new posts. A live word counter is displayed while writing.
- **Edit Post:** Authors can edit their own posts. The word count is recalculated and updated automatically.
- **Delete Post:** Authors can delete their own posts.
- **Word Counter:** A real-time word counter is shown in the post creation/editing form, and the word count is displayed on the post detail page.
- **Landing Page:** A marketing landing page at `/` introduces Scribe and its features.

## Features

### Daily Writing Goals & Streaks

- **Daily Word Goals:** Users can set a daily word count goal (100, 200, 500, or 1000 words per day) in their settings.
- **Writing Streak:** Track consecutive days of meeting the daily word goal. Displayed in the header and progress dashboard.
- **Activity Graph:** GitHub-style contribution graph showing daily writing activity over time. Accessible from the progress dashboard.
- **Progress Tracking:** Visual representation of writing progress and statistics including current streak, total words written, and goal achievement rate.
- **Progress Dashboard:** Dedicated page (`/progress`) showing comprehensive writing statistics and activity visualization.

## Planned Features

### Post Privacy & Sharing

- **Privacy Settings:** Posts can be marked as public (shareable) or private.
- **Shareable Links:** Public posts can be shared with unique URLs.
- **Post Discovery:** Search and browse public posts from other writers.

### Enhanced Editor Features

- **Distraction-Free Mode:** Full-screen writing mode for focused writing sessions.
- **Auto-Save:** Automatic saving of drafts to prevent data loss.
- **Writing Statistics:** Track total words written, average words per day, longest streak, etc.

### Social Features

- **Follow Writers:** Follow favorite writers to see their latest posts.
- **Comments:** Comment on public posts (optional feature).
- **Collections:** Organize posts into collections or series.

### Analytics & Insights

- **Writing Analytics Dashboard:** Detailed statistics about writing habits, productivity trends, and goal achievement.
- **Export Data:** Export writing data for personal records.

### User Profiles

- **Profile Page:** Users can view profile pages that display a user's banner image, display name, bio, joined date, and all their posts. Accessible at `/profile/:id`.
- **Settings Page:** Authenticated users can edit their own display name and bio. Accessible at `/settings`.

### SEO & Meta Tags

- **Head Management:** Uses `@unhead/vue` for managing document head and meta tags. Initialized in `main.ts` using `createHead()` from `@unhead/vue/client`.
- **Dynamic Meta Tags:** Each page has dynamic title and description meta tags using `useHead()` composable from `@unhead/vue`.
- **Reactive Meta Tags:** For pages with dynamic content (post detail, profile), meta tags use computed refs that reactively update when data loads. `useHead()` must be called during component setup, not in watchers or async callbacks.
- **Open Graph Tags:** Social sharing support with Open Graph meta tags for better link previews on social media platforms.
- **Twitter Cards:** Twitter Card meta tags for enhanced Twitter link previews.
- **Page-Specific SEO:**
  - Landing page: Optimized for homepage discovery
  - Post detail pages: Dynamic meta tags based on post title and content (using computed refs)
  - Profile pages: Dynamic meta tags based on user display name and bio (using computed refs)
  - Feed page: Optimized for content discovery
- **Private Pages:** Login, signup, settings, and progress pages are marked with `noindex` to prevent search engine indexing.

### Authorization Policies (Inferred)

- **Public Access:** Anyone can view posts and profiles.
- **Authenticated Access:** Only logged-in users can create posts and access settings.
- **Owner Access:** Only the author of a post can update or delete it. Users can only edit their own profile settings.

## Project Structure

- `src/pages/`: Contains the main page views (LandingPage, HomePage/Feed, Login, SignUp, NewPost, PostDetail, EditPost, ProfilePage, SettingsPage, ResetPasswordPage, ProgressPage). Each page includes SEO meta tags using `useHead()` from `@unhead/vue`.
- `src/components/`: Reusable UI components (PostList, PostForm, AppHeader, StreakDisplay, ActivityGraph).
- `src/stores/`: Pinia stores for global state (Auth, Goals).
- `src/lib/`: Library configurations (Supabase client, word count utilities).
- `src/router/`: Vue Router configuration and navigation guards.
- `index.html`: Base HTML template with default SEO meta tags (title, description, Open Graph, Twitter Cards).

## Routes

- `/` - Landing page (marketing/homepage)
- `/feed` - Posts feed (list of all posts)
- `/login` - User login
- `/signup` - User registration
- `/posts/new` - Create new post (requires auth)
- `/posts/:id` - View post detail
- `/posts/:id/edit` - Edit post (requires auth, owner only)
- `/profile/:id` - User profile page
- `/settings` - User settings (requires auth)
- `/reset-password` - Password reset page
- `/progress` - Writing progress dashboard with streaks, goals, and activity graph (requires auth)
