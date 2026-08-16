# Analytics Setup Guide — Single Master Database Architecture

## ⚡ Step 1: Run Master Database SQL Script

The entire analytics database architecture (all 16 tables, indexes, security RLS policies, ingestion grants, and aggregate views) is consolidated into a **single production file**:

📄 **[database/schema.sql](file:///c:/Users/KAVIYARASU%20S/Downloads/kalam-spark-analytics/database/schema.sql)**

### How to apply:
1. Go to [Supabase Dashboard](https://supabase.com/dashboard/project/fxtoqfskfexznbajwjaj) → **SQL Editor**.
2. Open `kalam-spark-analytics/database/schema.sql`.
3. Copy all contents, paste into the SQL Editor, and click **Run**.

---

## ⚡ Step 2: Configure Supabase Credentials

1. Go to **Supabase Dashboard** → **Settings** (gear icon) → **API**.
2. Under **Project API keys**, copy the **anon public** key (starts with `eyJ...`).
3. Update `KALAM SPARK FINAL 2/frontend/.env`:
   ```env
   VITE_ANALYTICS_SUPABASE_ANON_KEY=eyJ...your_anon_key_here...
   VITE_ANALYTICS_PUBLISHABLE_KEY=eyJ...your_anon_key_here...
   ```
4. Update `kalam-spark-analytics/.env.local`:
   ```env
   VITE_SUPABASE_PUBLISHABLE_KEY=eyJ...your_anon_key_here...
   ```

---

## ⚡ Step 3: Verify Real-Time Data Flow

1. Perform actions in Kalam Spark (Log in, view roadmap, answer quiz, ask AI mentor).
2. Open **Supabase Dashboard** → **Table Editor** → **`analytics_events`**.
3. Real-time telemetry events will appear within seconds!
