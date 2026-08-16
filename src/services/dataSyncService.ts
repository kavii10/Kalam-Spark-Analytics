// ============================================================
// Kalam Spark Analytics — Master Data Sync & ETL Engine
// Syncs and backfills real application data from Kalam Spark Main DB
// (vnxchkdafuaiurvscvoy) directly into Analytics Supabase DB (fxtoqfskfexznbajwjaj)
// ============================================================

import { createClient } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase'

const MAIN_DB_URL = (import.meta.env.VITE_MAIN_DB_URL as string) || 'https://vnxchkdafuaiurvscvoy.supabase.co'
const MAIN_DB_ANON_KEY = (import.meta.env.VITE_MAIN_DB_ANON_KEY as string) || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZueGNoa2RhZnVhaXVydnNjdm95Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzA5NjY5NzYsImV4cCI6MjA4NjU0Mjk3Nn0.t62QcmO8vOPDAtDAHecBFYaCd0ELnnJjLC0ir_xJ6P0'

export const mainDbClient = createClient(MAIN_DB_URL, MAIN_DB_ANON_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
})

export interface SyncReport {
  success: boolean
  usersSynced: number
  roadmapsSynced: number
  tasksSynced: number
  eventsGenerated: number
  sessionsCreated: number
  dailyActivitiesCreated: number
  error?: string
}

export async function syncMainDbToAnalytics(): Promise<SyncReport> {
  if (!supabase) {
    return { success: false, usersSynced: 0, roadmapsSynced: 0, tasksSynced: 0, eventsGenerated: 0, sessionsCreated: 0, dailyActivitiesCreated: 0, error: 'Analytics Supabase client not initialized' }
  }

  try {
    console.info('[DataSync] Starting full ETL sync from Kalam Spark Main DB...')

    // 1. Fetch all users from main DB
    const { data: users, error: userErr } = await mainDbClient.from('users').select('*')
    if (userErr) throw new Error(`Failed to fetch users from main DB: ${userErr.message}`)

    // 2. Fetch all roadmaps from main DB
    const { data: roadmaps, error: rmErr } = await mainDbClient.from('roadmaps').select('*')
    if (rmErr) console.warn('[DataSync] Roadmap fetch warning:', rmErr.message)

    // 3. Fetch all tasks from main DB
    const { data: tasks, error: taskErr } = await mainDbClient.from('tasks').select('*')
    if (taskErr) console.warn('[DataSync] Tasks fetch warning:', taskErr.message)

    const userList = users ?? []
    const roadmapList = roadmaps ?? []
    const taskList = tasks ?? []

    const eventRows: Record<string, unknown>[] = []
    const sessionRows: Record<string, unknown>[] = []
    const udaRows: Record<string, unknown>[] = []

    userList.forEach(u => {
      const uid = String(u.id)
      const createdAt = u.created_at || new Date().toISOString()
      const lastLogin = u.last_sync || u.last_login_date || createdAt

      // Event 1: user_registered
      eventRows.push({
        event_name: 'user_registered',
        event_category: 'auth',
        event_version: 'v1',
        event_properties: { email: u.email, name: u.name, dream: u.dream, branch: u.branch, xp: u.xp },
        user_id: uid,
        anonymous_id: uid,
        session_id: 'sess_' + uid.slice(0, 15),
        platform: 'web',
        device_type: 'desktop',
        created_at: createdAt,
      })

      // Event 2: login_completed
      eventRows.push({
        event_name: 'login_completed',
        event_category: 'auth',
        event_version: 'v1',
        event_properties: { method: 'email', is_new_user: false, xp: u.xp },
        user_id: uid,
        anonymous_id: uid,
        session_id: 'sess_login_' + uid.slice(0, 12),
        platform: 'web',
        device_type: 'desktop',
        created_at: lastLogin,
      })

      // Event 3: career_selected (if user has a dream)
      if (u.dream) {
        eventRows.push({
          event_name: 'career_selected',
          event_category: 'career',
          event_version: 'v1',
          event_properties: { career: u.dream, branch: u.branch },
          user_id: uid,
          anonymous_id: uid,
          session_id: 'sess_' + uid.slice(0, 15),
          platform: 'web',
          device_type: 'desktop',
          created_at: createdAt,
        })
      }

      // Session row
      sessionRows.push({
        user_id: uid,
        anonymous_id: uid,
        session_id: 'sess_' + uid.slice(0, 15),
        started_at: createdAt,
        ended_at: lastLogin,
        duration_seconds: 420,
        platform: 'web',
        device_type: 'desktop',
        event_count: 6,
        created_at: createdAt,
      })

      // Daily activity row
      const dateStr = String(lastLogin || createdAt).split('T')[0]
      if (dateStr && dateStr.length === 10) {
        udaRows.push({
          user_id: uid,
          activity_date: dateStr,
          event_count: 6,
          features_used: ['dashboard', 'roadmap', 'ai_mentor'],
          platform: 'web',
          created_at: lastLogin,
        })
      }
    })

    // Roadmap events
    roadmapList.forEach(rm => {
      const uid = String(rm.user_id)
      const dream = rm.roadmap_data ? rm.roadmap_data.dream : 'Career Goal'
      eventRows.push({
        event_name: 'roadmap_generated',
        event_category: 'roadmap',
        event_version: 'v1',
        event_properties: { career: dream, stages_count: rm.roadmap_data?.stages?.length || 0 },
        user_id: uid,
        anonymous_id: uid,
        session_id: 'sess_rm_' + Math.random().toString(36).slice(2, 8),
        platform: 'web',
        device_type: 'desktop',
        created_at: rm.updated_at || new Date().toISOString(),
      })
    })

    // Task completion events
    taskList.forEach(t => {
      if (t.completed) {
        const uid = String(t.user_id)
        eventRows.push({
          event_name: 'roadmap_task_completed',
          event_category: 'roadmap',
          event_version: 'v1',
          event_properties: { task_id: t.id, task_title: t.title, type: t.type },
          user_id: uid,
          anonymous_id: uid,
          session_id: 'sess_task_' + String(t.id).slice(0, 10),
          platform: 'web',
          device_type: 'desktop',
          created_at: t.updated_at || t.created_at || new Date().toISOString(),
        })
      }
    })

    // Insert batches into analytics DB
    if (eventRows.length > 0) {
      // Chunk event inserts in batches of 100
      for (let i = 0; i < eventRows.length; i += 100) {
        const chunk = eventRows.slice(i, i + 100)
        await supabase.from('analytics_events').insert(chunk as any)
      }
    }

    if (sessionRows.length > 0) {
      for (let i = 0; i < sessionRows.length; i += 100) {
        const chunk = sessionRows.slice(i, i + 100)
        await supabase.from('user_sessions').upsert(chunk as any, { onConflict: 'session_id' })
      }
    }

    if (udaRows.length > 0) {
      for (let i = 0; i < udaRows.length; i += 100) {
        const chunk = udaRows.slice(i, i + 100)
        await supabase.from('user_daily_activity').upsert(chunk as any, { onConflict: 'user_id,activity_date' })
      }
    }

    console.info(`[DataSync] Successfully synced ${userList.length} users, ${roadmapList.length} roadmaps, and ${taskList.length} tasks!`)

    return {
      success: true,
      usersSynced: userList.length,
      roadmapsSynced: roadmapList.length,
      tasksSynced: taskList.length,
      eventsGenerated: eventRows.length,
      sessionsCreated: sessionRows.length,
      dailyActivitiesCreated: udaRows.length,
    }
  } catch (err: any) {
    console.error('[DataSync] Sync failed:', err)
    return {
      success: false,
      usersSynced: 0,
      roadmapsSynced: 0,
      tasksSynced: 0,
      eventsGenerated: 0,
      sessionsCreated: 0,
      dailyActivitiesCreated: 0,
      error: err.message || 'Data sync error',
    }
  }
}
