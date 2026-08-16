# Kalam Spark Analytics — Integration Guide

This guide explains how to integrate the **Kalam Spark Analytics SDK** into the main **Kalam Spark** application without modifying its architectural layout.

---

## 1. Installation

Copy the SDK files from `kalam-spark-analytics` into the Kalam Spark application (or install via private npm package):

- `src/lib/analytics.ts`
- `src/lib/eventTypes.ts`

Ensure `@supabase/supabase-js` is installed in Kalam Spark.

---

## 2. Environment Variables

Add the following environment variables to Kalam Spark's `.env.local`:

```bash
VITE_SUPABASE_URL=https://fxtoqfskfexznbajwjaj.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_5sjgu-jmyeegoayBWv81eA_64UCihhV
```

---

## 3. Basic Tracking

Import `track` and canonical event names from `eventTypes.ts`:

```typescript
import { track, AuthEvents, AssessmentEvents, RoadmapEvents, AIEvents } from './lib/analytics'

// User login
track(AuthEvents.LOGIN_COMPLETED, { method: 'email' }, { userId: user.id })

// Assessment started
track(AssessmentEvents.ASSESSMENT_STARTED, { assessment_type: 'career_clarity' })

// Roadmap task completed
track(RoadmapEvents.ROADMAP_TASK_COMPLETED, {
  roadmap_id: 'rm_123',
  task_id: 'task_456',
  duration_seconds: 120
})

// AI response received
track(AIEvents.AI_RESPONSE_RECEIVED, {
  feature: 'ai_mentor',
  latency_ms: 1250,
  provider: 'openai',
  model: 'gpt-4o-mini'
})
```

---

## 4. Automatic Session & Offline Ingestion

The Analytics SDK automatically handles:
- **Session generation** (`sess_...`)
- **Anonymous ID persistence** in `localStorage`
- **Batching**: Events flush automatically every 10 events or 2 seconds
- **Offline queue**: If network fails, events buffer in `localStorage` and auto-flush on reconnect
- **Unload safety**: Flushes remaining buffer on `beforeunload` and `visibilitychange`

---

## 5. Security Principles

1. **Frontend RLS**: All events are inserted using the `sb_publishable_...` key. Users cannot read other users' analytics events.
2. **Server-side Validation**: Founder roles are checked via `auth.uid()` against the `admin_roles` PostgreSQL table. Frontend role declarations are ignored for security.
3. **No Sensitive PII**: IP addresses are hashed (`ip_hash`) and never stored in plain text.
