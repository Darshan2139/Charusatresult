# Supabase Setup Guide

This app uses Supabase for authentication and data storage. Follow these steps to set up your Supabase project:

## 1. Create a Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Sign up or log in
3. Create a new project
4. Copy your **Project URL** and **Anon Key** from the project settings

## 2. Set Environment Variables

Create a `.env.local` file in the root directory with your Supabase credentials:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

## 3. Create Database Tables

Go to your Supabase dashboard and run the following SQL in the SQL Editor:

### Create Result Scrapes Table

```sql
create table result_scrapes (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  institute text not null,
  degree text not null,
  semester integer not null,
  exam text not null,
  student_id_start text not null,
  student_id_end text not null,
  include_diploma boolean default false,
  diploma_id_start text,
  diploma_id_end text,
  results_count integer not null,
  results_data jsonb not null,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Create index for faster queries
create index result_scrapes_user_id_idx on result_scrapes(user_id);
create index result_scrapes_created_at_idx on result_scrapes(created_at desc);

-- Enable Row Level Security (RLS)
alter table result_scrapes enable row level security;

-- Create RLS policy: users can only see their own results
create policy "Users can view their own results"
  on result_scrapes for select
  using (auth.uid() = user_id);

-- Create RLS policy: users can only insert their own results
create policy "Users can insert their own results"
  on result_scrapes for insert
  with check (auth.uid() = user_id);

-- Create RLS policy: users can only delete their own results
create policy "Users can delete their own results"
  on result_scrapes for delete
  using (auth.uid() = user_id);
```

## 4. Verify Setup

1. The app should now automatically handle user registration and login
2. Users can sign up with email/password
3. Authenticated users can scrape results and save them to the database
4. Previously saved results are displayed in the sidebar

## Features Enabled

- ✅ User authentication (signup/signin with email/password)
- ✅ Secure data storage in PostgreSQL
- ✅ Row-level security (users can only see their own data)
- ✅ Result persistence across sessions
- ✅ Save, view, and delete previous scrapes

## Troubleshooting

### "VITE_SUPABASE_URL is undefined"
- Make sure you've created `.env.local` with your Supabase credentials
- Restart the dev server after adding environment variables

### "Auth not working"
- Check that your Supabase anon key is correct
- Make sure your Supabase project has authentication enabled
- Check browser console for specific error messages

### "Can't save results"
- Verify the `result_scrapes` table was created correctly
- Check that Row Level Security policies are properly set
- Make sure the user is authenticated

## Security Notes

- All user data is protected by Row Level Security (RLS)
- Users can only access their own results
- Sensitive data is never exposed to the client
- Use Supabase's built-in authentication for email verification (optional)
