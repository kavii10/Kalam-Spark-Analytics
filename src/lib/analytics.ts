import { supabase, isSupabaseConfigured } from './supabase'
import { EVENT_CATEGORY_MAP } from './eventTypes'
import type { EventName } from './eventTypes'

interface TrackEventPayload {
  event_name: EventName
  event_category: string
  event_properties?: Record<string, unknown>
  user_id?: string
  anonymous_id?: string
  session_id?: string
  platform?: string
  device_type?: string
  app_version?: string
}

const BATCH_SIZE = 10
const RETRY_ATTEMPTS = 3
const RETRY_DELAY_MS = 1000
const OFFLINE_QUEUE_KEY = 'ks_analytics_queue'

let eventBuffer: TrackEventPayload[] = []
let flushTimer: ReturnType<typeof setTimeout> | null = null
let sessionId: string = generateSessionId()

function generateSessionId(): string {
  return `sess_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`
}

function getAnonymousId(): string {
  const key = 'ks_anonymous_id'
  let id = localStorage.getItem(key)
  if (!id) {
    id = `anon_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`
    localStorage.setItem(key, id)
  }
  return id
}

function loadOfflineQueue(): TrackEventPayload[] {
  try {
    const raw = localStorage.getItem(OFFLINE_QUEUE_KEY)
    return raw ? (JSON.parse(raw) as TrackEventPayload[]) : []
  } catch {
    return []
  }
}

function saveOfflineQueue(queue: TrackEventPayload[]): void {
  try {
    localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(queue.slice(-100)))
  } catch {
    // Storage full — silently fail
  }
}

function getPlatform(): string {
  if (typeof window === 'undefined') return 'server'
  const ua = navigator.userAgent
  if (/android/i.test(ua)) return 'android'
  if (/iphone|ipad|ipod/i.test(ua)) return 'ios'
  return 'web'
}

function getDeviceType(): string {
  if (typeof window === 'undefined') return 'unknown'
  const width = window.innerWidth
  if (width < 768) return 'mobile'
  if (width < 1024) return 'tablet'
  return 'desktop'
}

async function sendEvents(events: TrackEventPayload[], attempt = 1): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return

  try {
    const rows = events.map(e => ({
      event_name: e.event_name,
      event_category: e.event_category,
      event_properties: (e.event_properties ?? {}) as Record<string, unknown>,
      user_id: e.user_id ?? null,
      anonymous_id: e.anonymous_id ?? getAnonymousId(),
      session_id: e.session_id ?? sessionId,
      platform: e.platform ?? getPlatform(),
      device_type: e.device_type ?? getDeviceType(),
      app_version: (import.meta.env as Record<string, string>).VITE_APP_VERSION ?? '1.0.0',
    }))

    const { error } = await supabase.from('analytics_events').insert(rows as any)

    if (error) throw error

    // Drain offline queue on success
    const offline = loadOfflineQueue()
    if (offline.length > 0) {
      saveOfflineQueue([])
      void sendEvents(offline)
    }
  } catch {
    if (attempt < RETRY_ATTEMPTS) {
      await new Promise(resolve => setTimeout(resolve, RETRY_DELAY_MS * attempt))
      return sendEvents(events, attempt + 1)
    }
    const queue = loadOfflineQueue()
    saveOfflineQueue([...queue, ...events])
    console.warn('[KS Analytics] Events queued offline — will retry when connection resumes.')
  }
}

function scheduleFlush(): void {
  if (flushTimer) clearTimeout(flushTimer)
  flushTimer = setTimeout(flush, 2000)
}

export function flush(): void {
  if (eventBuffer.length === 0) return
  const batch = eventBuffer.splice(0, BATCH_SIZE)
  void sendEvents(batch)
  if (eventBuffer.length > 0) scheduleFlush()
}

if (typeof window !== 'undefined') {
  window.addEventListener('beforeunload', flush)
  window.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flush()
  })
}

/**
 * Track an analytics event.
 * @example track('assessment_started', { assessment_version: 'v2' })
 */
export function track(
  eventName: EventName,
  properties?: Record<string, unknown>,
  options?: { userId?: string }
): void {
  if (!isSupabaseConfigured) return

  const category = EVENT_CATEGORY_MAP[eventName] ?? 'unknown'

  eventBuffer.push({
    event_name: eventName,
    event_category: category,
    event_properties: properties ?? {},
    user_id: options?.userId,
    session_id: sessionId,
  })

  if (eventBuffer.length >= BATCH_SIZE) {
    flush()
  } else {
    scheduleFlush()
  }
}

export function resetSession(): void {
  flush()
  sessionId = generateSessionId()
}

export { sessionId, getAnonymousId }
