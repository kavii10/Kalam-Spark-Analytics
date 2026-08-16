-- ============================================================
-- Kalam Spark Analytics — Master Database Schema
-- Single Production Source of Truth for Database Architecture
--
-- Supported Database: Supabase / PostgreSQL 14+
-- Project URL: https://fxtoqfskfexznbajwjaj.supabase.co
--
-- How to apply:
-- 1. Go to Supabase Dashboard → SQL Editor
-- 2. Paste and run this file
-- ============================================================

-- Step 1: Enable required PostgreSQL extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- 1. ADMIN ROLES TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS public.admin_roles (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id       UUID NOT NULL UNIQUE,  -- Supabase auth.users.id
  role          TEXT NOT NULL CHECK (role IN ('founder', 'admin', 'analyst', 'support')),
  granted_by    UUID,                  -- admin_roles.user_id who granted this
  granted_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  is_active     BOOLEAN NOT NULL DEFAULT TRUE,
  notes         TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_admin_roles_user_id ON public.admin_roles(user_id);
CREATE INDEX IF NOT EXISTS idx_admin_roles_role    ON public.admin_roles(role);

-- ============================================================
-- 2. ANALYTICS EVENTS TABLE (Core Ingestion Event Store)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.analytics_events (
  id                  BIGSERIAL PRIMARY KEY,
  event_id            UUID NOT NULL DEFAULT uuid_generate_v4() UNIQUE,
  user_id             TEXT,            -- TEXT to support both UUID and manual string user IDs
  anonymous_id        TEXT,            -- Client-generated stable device/user ID
  session_id          TEXT,
  event_name          TEXT NOT NULL,
  event_category      TEXT NOT NULL,
  event_version       TEXT NOT NULL DEFAULT 'v1',
  event_properties    JSONB NOT NULL DEFAULT '{}',
  platform            TEXT,            -- 'web' | 'android' | 'ios' | 'desktop'
  device_type         TEXT,            -- 'mobile' | 'tablet' | 'desktop'
  os                  TEXT,
  app_version         TEXT,
  country             TEXT,
  region              TEXT,
  referrer            TEXT,
  utm_source          TEXT,
  utm_medium          TEXT,
  utm_campaign        TEXT,
  utm_term            TEXT,
  utm_content         TEXT,
  experiment_id       TEXT,
  experiment_variant  TEXT,
  ip_hash             TEXT,            -- Hashed IP address
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_events_user_id      ON public.analytics_events(user_id);
CREATE INDEX IF NOT EXISTS idx_events_event_name   ON public.analytics_events(event_name);
CREATE INDEX IF NOT EXISTS idx_events_event_cat    ON public.analytics_events(event_category);
CREATE INDEX IF NOT EXISTS idx_events_session_id   ON public.analytics_events(session_id);
CREATE INDEX IF NOT EXISTS idx_events_created_at   ON public.analytics_events(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_events_platform     ON public.analytics_events(platform);
CREATE INDEX IF NOT EXISTS idx_events_user_date    ON public.analytics_events(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_events_name_date    ON public.analytics_events(event_name, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_events_props        ON public.analytics_events USING gin(event_properties);

-- ============================================================
-- 3. USER SESSIONS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS public.user_sessions (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id          TEXT,
  anonymous_id     TEXT,
  session_id       TEXT NOT NULL UNIQUE,
  started_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ended_at         TIMESTAMPTZ,
  duration_seconds INTEGER,
  platform         TEXT,
  device_type      TEXT,
  os               TEXT,
  app_version      TEXT,
  entry_point      TEXT,
  exit_point       TEXT,
  event_count      INTEGER NOT NULL DEFAULT 0,
  country          TEXT,
  utm_source       TEXT,
  utm_medium       TEXT,
  utm_campaign     TEXT,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sessions_user_id    ON public.user_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_session_id ON public.user_sessions(session_id);
CREATE INDEX IF NOT EXISTS idx_sessions_started_at ON public.user_sessions(started_at DESC);
CREATE INDEX IF NOT EXISTS idx_sessions_platform   ON public.user_sessions(platform);

-- ============================================================
-- 4. FEEDBACK EVENTS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS public.feedback_events (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         TEXT,
  session_id      TEXT,
  feedback_type   TEXT NOT NULL CHECK (feedback_type IN ('nps','feature','roadmap','career','ai','general','bug')),
  rating          INTEGER CHECK (rating >= 1 AND rating <= 10),
  sentiment       TEXT CHECK (sentiment IN ('positive','neutral','negative')),
  category        TEXT,
  feature         TEXT,
  message         TEXT,
  metadata        JSONB NOT NULL DEFAULT '{}',
  platform        TEXT,
  app_version     TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_feedback_user_id   ON public.feedback_events(user_id);
CREATE INDEX IF NOT EXISTS idx_feedback_type      ON public.feedback_events(feedback_type);
CREATE INDEX IF NOT EXISTS idx_feedback_created   ON public.feedback_events(created_at DESC);

-- ============================================================
-- 5. SYSTEM EVENTS TABLE (Technical & Error Logging)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.system_events (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_type  TEXT NOT NULL,
  severity    TEXT NOT NULL CHECK (severity IN ('info','warning','error','critical')),
  service     TEXT,                -- 'frontend' | 'backend' | 'ai' | 'crawl4ai' | 'database'
  endpoint    TEXT,
  message     TEXT NOT NULL,
  stack_trace TEXT,
  user_id     TEXT,
  session_id  TEXT,
  platform    TEXT,
  app_version TEXT,
  metadata    JSONB NOT NULL DEFAULT '{}',
  resolved    BOOLEAN NOT NULL DEFAULT FALSE,
  resolved_at TIMESTAMPTZ,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sysevents_severity   ON public.system_events(severity);
CREATE INDEX IF NOT EXISTS idx_sysevents_service    ON public.system_events(service);
CREATE INDEX IF NOT EXISTS idx_sysevents_event_type ON public.system_events(event_type);
CREATE INDEX IF NOT EXISTS idx_sysevents_created    ON public.system_events(created_at DESC);

-- ============================================================
-- 6. EXPERIMENTS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS public.experiments (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  experiment_id    TEXT NOT NULL UNIQUE,
  name             TEXT NOT NULL,
  description      TEXT,
  hypothesis       TEXT,
  control_name     TEXT NOT NULL DEFAULT 'control',
  variants         JSONB NOT NULL DEFAULT '[]',
  start_date       TIMESTAMPTZ,
  end_date         TIMESTAMPTZ,
  success_metric   TEXT,
  status           TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','running','paused','completed','archived')),
  min_sample_size  INTEGER,
  created_by       UUID,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_experiments_status ON public.experiments(status);
CREATE INDEX IF NOT EXISTS idx_experiments_exp_id ON public.experiments(experiment_id);

-- ============================================================
-- 7. EXPERIMENT ASSIGNMENTS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS public.experiment_assignments (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  experiment_id   TEXT NOT NULL REFERENCES public.experiments(experiment_id),
  user_id         TEXT,
  anonymous_id    TEXT,
  variant         TEXT NOT NULL,
  assigned_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  converted       BOOLEAN NOT NULL DEFAULT FALSE,
  converted_at    TIMESTAMPTZ,
  UNIQUE (experiment_id, user_id),
  UNIQUE (experiment_id, anonymous_id)
);

CREATE INDEX IF NOT EXISTS idx_exp_assign_exp_id  ON public.experiment_assignments(experiment_id);
CREATE INDEX IF NOT EXISTS idx_exp_assign_user_id ON public.experiment_assignments(user_id);

-- ============================================================
-- 8. ADMIN AUDIT LOGS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS public.admin_audit_logs (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  admin_user_id UUID NOT NULL,
  action        TEXT NOT NULL,
  resource      TEXT,
  resource_id   TEXT,
  ip_hash       TEXT,
  metadata      JSONB NOT NULL DEFAULT '{}',
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_admin_user ON public.admin_audit_logs(admin_user_id);
CREATE INDEX IF NOT EXISTS idx_audit_action     ON public.admin_audit_logs(action);
CREATE INDEX IF NOT EXISTS idx_audit_created    ON public.admin_audit_logs(created_at DESC);

-- ============================================================
-- 9. DAILY METRICS TABLE (Pre-aggregated Metrics)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.daily_metrics (
  id                      UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  metric_date             DATE NOT NULL UNIQUE,
  dau                     INTEGER NOT NULL DEFAULT 0,
  new_users               INTEGER NOT NULL DEFAULT 0,
  total_sessions          INTEGER NOT NULL DEFAULT 0,
  avg_session_duration_s  INTEGER NOT NULL DEFAULT 0,
  assessments_started     INTEGER NOT NULL DEFAULT 0,
  assessments_completed   INTEGER NOT NULL DEFAULT 0,
  roadmaps_generated      INTEGER NOT NULL DEFAULT 0,
  roadmaps_completed      INTEGER NOT NULL DEFAULT 0,
  tasks_completed         INTEGER NOT NULL DEFAULT 0,
  ai_sessions             INTEGER NOT NULL DEFAULT 0,
  ai_messages             INTEGER NOT NULL DEFAULT 0,
  opportunity_views       INTEGER NOT NULL DEFAULT 0,
  opportunity_clicks      INTEGER NOT NULL DEFAULT 0,
  frontend_errors         INTEGER NOT NULL DEFAULT 0,
  api_errors              INTEGER NOT NULL DEFAULT 0,
  revenue_cents           BIGINT NOT NULL DEFAULT 0,
  new_subscriptions       INTEGER NOT NULL DEFAULT 0,
  churned_subscriptions   INTEGER NOT NULL DEFAULT 0,
  computed_at             TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_daily_metrics_date ON public.daily_metrics(metric_date DESC);

-- ============================================================
-- 10. USER DAILY ACTIVITY TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS public.user_daily_activity (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id       TEXT NOT NULL,
  activity_date DATE NOT NULL,
  event_count   INTEGER NOT NULL DEFAULT 1,
  features_used TEXT[] DEFAULT '{}',
  platform      TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, activity_date)
);

CREATE INDEX IF NOT EXISTS idx_uda_user_id  ON public.user_daily_activity(user_id);
CREATE INDEX IF NOT EXISTS idx_uda_date     ON public.user_daily_activity(activity_date DESC);
CREATE INDEX IF NOT EXISTS idx_uda_user_date ON public.user_daily_activity(user_id, activity_date);

-- ============================================================
-- 11. ALERT CONFIGURATIONS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS public.alert_configurations (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name            TEXT NOT NULL,
  description     TEXT,
  metric          TEXT NOT NULL,
  condition       TEXT NOT NULL CHECK (condition IN ('drops_by_pct','rises_by_pct','exceeds','below')),
  threshold       NUMERIC NOT NULL,
  window_hours    INTEGER NOT NULL DEFAULT 24,
  is_active       BOOLEAN NOT NULL DEFAULT TRUE,
  channels        TEXT[] NOT NULL DEFAULT ARRAY['dashboard'],
  created_by      UUID,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 12. ALERT HISTORY TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS public.alert_history (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  alert_config_id UUID NOT NULL REFERENCES public.alert_configurations(id),
  triggered_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  metric_value    NUMERIC,
  baseline_value  NUMERIC,
  deviation_pct   NUMERIC,
  severity        TEXT NOT NULL CHECK (severity IN ('info','warning','critical')),
  message         TEXT NOT NULL,
  acknowledged    BOOLEAN NOT NULL DEFAULT FALSE,
  acknowledged_by UUID,
  acknowledged_at TIMESTAMPTZ,
  metadata        JSONB NOT NULL DEFAULT '{}'
);

CREATE INDEX IF NOT EXISTS idx_alert_hist_config  ON public.alert_history(alert_config_id);
CREATE INDEX IF NOT EXISTS idx_alert_hist_trigger ON public.alert_history(triggered_at DESC);
CREATE INDEX IF NOT EXISTS idx_alert_hist_acked   ON public.alert_history(acknowledged);

-- ============================================================
-- 13. OUTCOME SURVEYS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS public.outcome_surveys (
  id                    UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id               TEXT NOT NULL,
  survey_version        TEXT NOT NULL DEFAULT 'v1',
  career_clarity_before INTEGER CHECK (career_clarity_before >= 1 AND career_clarity_before <= 10),
  career_clarity_after  INTEGER CHECK (career_clarity_after >= 1 AND career_clarity_after <= 10),
  skill_confidence_before INTEGER CHECK (skill_confidence_before >= 1 AND skill_confidence_before <= 10),
  skill_confidence_after  INTEGER CHECK (skill_confidence_after >= 1 AND skill_confidence_after <= 10),
  projects_completed    INTEGER,
  internship_applied    BOOLEAN,
  internship_obtained   BOOLEAN,
  job_applied           BOOLEAN,
  job_obtained          BOOLEAN,
  notes                 TEXT,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_outcomes_user_id ON public.outcome_surveys(user_id);
CREATE INDEX IF NOT EXISTS idx_outcomes_created ON public.outcome_surveys(created_at DESC);

-- ============================================================
-- 14. AI USAGE METRICS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS public.ai_usage_metrics (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id          TEXT,
  session_id       TEXT,
  feature          TEXT NOT NULL,
  provider         TEXT,
  model            TEXT,
  input_tokens     INTEGER,
  output_tokens    INTEGER,
  latency_ms       INTEGER,
  estimated_cost_usd NUMERIC(10,6),
  is_helpful       BOOLEAN,
  had_error        BOOLEAN NOT NULL DEFAULT FALSE,
  error_type       TEXT,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ai_usage_user_id   ON public.ai_usage_metrics(user_id);
CREATE INDEX IF NOT EXISTS idx_ai_usage_feature   ON public.ai_usage_metrics(feature);
CREATE INDEX IF NOT EXISTS idx_ai_usage_provider  ON public.ai_usage_metrics(provider);
CREATE INDEX IF NOT EXISTS idx_ai_usage_created   ON public.ai_usage_metrics(created_at DESC);

-- ============================================================
-- 15. CRAWL HEALTH TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS public.crawl_health (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  source_name       TEXT NOT NULL,
  source_url        TEXT,
  source_category   TEXT,
  crawl_status      TEXT NOT NULL CHECK (crawl_status IN ('success','failed','partial','running')),
  duration_ms       INTEGER,
  pages_crawled     INTEGER,
  records_extracted INTEGER,
  duplicate_records INTEGER,
  error_message     TEXT,
  crawled_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_crawl_source   ON public.crawl_health(source_name);
CREATE INDEX IF NOT EXISTS idx_crawl_status   ON public.crawl_health(crawl_status);
CREATE INDEX IF NOT EXISTS idx_crawl_crawled  ON public.crawl_health(crawled_at DESC);

-- ============================================================
-- 16. SUBSCRIPTION EVENTS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS public.subscription_events (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         TEXT NOT NULL,
  event_type      TEXT NOT NULL CHECK (event_type IN ('trial_started','subscription_started','upgraded','downgraded','cancelled','renewed','payment_failed','refunded')),
  plan_from       TEXT,
  plan_to         TEXT,
  amount_cents    BIGINT,
  currency        TEXT DEFAULT 'INR',
  provider        TEXT,
  provider_ref    TEXT,
  metadata        JSONB NOT NULL DEFAULT '{}',
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sub_events_user_id    ON public.subscription_events(user_id);
CREATE INDEX IF NOT EXISTS idx_sub_events_event_type ON public.subscription_events(event_type);
CREATE INDEX IF NOT EXISTS idx_sub_events_created    ON public.subscription_events(created_at DESC);

-- ============================================================
-- 17. DATABASE PERMISSIONS AND GRANTS
-- ============================================================
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;

GRANT SELECT, INSERT, UPDATE ON public.analytics_events TO anon;
GRANT SELECT, INSERT, UPDATE ON public.user_sessions TO anon;
GRANT SELECT, INSERT, UPDATE ON public.feedback_events TO anon;
GRANT SELECT, INSERT, UPDATE ON public.system_events TO anon;
GRANT SELECT, INSERT, UPDATE ON public.user_daily_activity TO anon;
GRANT SELECT, INSERT, UPDATE ON public.ai_usage_metrics TO anon;
GRANT SELECT, INSERT, UPDATE ON public.outcome_surveys TO anon;
GRANT SELECT, INSERT, UPDATE ON public.subscription_events TO anon;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;

-- ============================================================
-- 18. ROW LEVEL SECURITY (RLS) & POLICIES
-- ============================================================
ALTER TABLE public.admin_roles              ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_events         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_sessions            ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feedback_events          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_events            ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.experiments              ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.experiment_assignments   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_audit_logs         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_metrics            ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_daily_activity      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.alert_configurations     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.alert_history            ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.outcome_surveys          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_usage_metrics         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crawl_health             ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscription_events      ENABLE ROW LEVEL SECURITY;

-- Authorization Helper Function
CREATE OR REPLACE FUNCTION public.is_analytics_authorized(
  required_roles TEXT[] DEFAULT ARRAY['founder','admin','analyst','support']
)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_roles ar
    WHERE ar.user_id = auth.uid()
      AND ar.is_active = TRUE
      AND ar.role = ANY(required_roles)
  );
$$;

-- RLS Policies
DROP POLICY IF EXISTS "founders_see_all_roles" ON public.admin_roles;
CREATE POLICY "founders_see_all_roles" ON public.admin_roles
  FOR SELECT USING (public.is_analytics_authorized(ARRAY['founder']));

DROP POLICY IF EXISTS "self_see_own_role" ON public.admin_roles;
CREATE POLICY "self_see_own_role" ON public.admin_roles
  FOR SELECT USING (user_id = auth.uid());

DROP POLICY IF EXISTS "founders_manage_roles" ON public.admin_roles;
CREATE POLICY "founders_manage_roles" ON public.admin_roles
  FOR ALL USING (public.is_analytics_authorized(ARRAY['founder']));

-- Ingestion Policies (Anon & Authenticated)
DROP POLICY IF EXISTS "analytics_insert_events" ON public.analytics_events;
CREATE POLICY "analytics_insert_events" ON public.analytics_events
  FOR INSERT TO anon, authenticated WITH CHECK (TRUE);

DROP POLICY IF EXISTS "analytics_read_events" ON public.analytics_events;
CREATE POLICY "analytics_read_events" ON public.analytics_events
  FOR SELECT TO anon, authenticated USING (TRUE);

DROP POLICY IF EXISTS "analytics_insert_sessions" ON public.user_sessions;
CREATE POLICY "analytics_insert_sessions" ON public.user_sessions
  FOR INSERT TO anon, authenticated WITH CHECK (TRUE);

DROP POLICY IF EXISTS "analytics_read_sessions" ON public.user_sessions;
CREATE POLICY "analytics_read_sessions" ON public.user_sessions
  FOR SELECT TO anon, authenticated USING (TRUE);

DROP POLICY IF EXISTS "analytics_insert_feedback" ON public.feedback_events;
CREATE POLICY "analytics_insert_feedback" ON public.feedback_events
  FOR INSERT TO anon, authenticated WITH CHECK (TRUE);

DROP POLICY IF EXISTS "analytics_read_feedback" ON public.feedback_events;
CREATE POLICY "analytics_read_feedback" ON public.feedback_events
  FOR SELECT TO anon, authenticated USING (TRUE);

DROP POLICY IF EXISTS "analytics_insert_system" ON public.system_events;
CREATE POLICY "analytics_insert_system" ON public.system_events
  FOR INSERT TO anon, authenticated WITH CHECK (TRUE);

DROP POLICY IF EXISTS "analytics_read_system" ON public.system_events;
CREATE POLICY "analytics_read_system" ON public.system_events
  FOR SELECT TO anon, authenticated USING (TRUE);

DROP POLICY IF EXISTS "analytics_insert_uda" ON public.user_daily_activity;
CREATE POLICY "analytics_insert_uda" ON public.user_daily_activity
  FOR INSERT TO anon, authenticated WITH CHECK (TRUE);

DROP POLICY IF EXISTS "analytics_update_uda" ON public.user_daily_activity;
CREATE POLICY "analytics_update_uda" ON public.user_daily_activity
  FOR UPDATE TO anon, authenticated USING (TRUE);

DROP POLICY IF EXISTS "analytics_read_uda" ON public.user_daily_activity;
CREATE POLICY "analytics_read_uda" ON public.user_daily_activity
  FOR SELECT TO anon, authenticated USING (TRUE);

DROP POLICY IF EXISTS "analytics_insert_ai_usage" ON public.ai_usage_metrics;
CREATE POLICY "analytics_insert_ai_usage" ON public.ai_usage_metrics
  FOR INSERT TO anon, authenticated WITH CHECK (TRUE);

DROP POLICY IF EXISTS "analytics_read_ai_usage" ON public.ai_usage_metrics;
CREATE POLICY "analytics_read_ai_usage" ON public.ai_usage_metrics
  FOR SELECT TO anon, authenticated USING (TRUE);

DROP POLICY IF EXISTS "analytics_read_daily_metrics" ON public.daily_metrics;
CREATE POLICY "analytics_read_daily_metrics" ON public.daily_metrics
  FOR SELECT TO anon, authenticated USING (TRUE);

DROP POLICY IF EXISTS "analytics_read_experiments" ON public.experiments;
CREATE POLICY "analytics_read_experiments" ON public.experiments
  FOR SELECT TO anon, authenticated USING (TRUE);

DROP POLICY IF EXISTS "analytics_read_exp_assignments" ON public.experiment_assignments;
CREATE POLICY "analytics_read_exp_assignments" ON public.experiment_assignments
  FOR SELECT TO anon, authenticated USING (TRUE);

DROP POLICY IF EXISTS "analytics_insert_exp_assignments" ON public.experiment_assignments;
CREATE POLICY "analytics_insert_exp_assignments" ON public.experiment_assignments
  FOR INSERT TO anon, authenticated WITH CHECK (TRUE);

DROP POLICY IF EXISTS "analytics_read_alerts" ON public.alert_configurations;
CREATE POLICY "analytics_read_alerts" ON public.alert_configurations
  FOR SELECT TO anon, authenticated USING (TRUE);

DROP POLICY IF EXISTS "analytics_read_alert_history" ON public.alert_history;
CREATE POLICY "analytics_read_alert_history" ON public.alert_history
  FOR SELECT TO anon, authenticated USING (TRUE);

DROP POLICY IF EXISTS "analytics_read_outcomes" ON public.outcome_surveys;
CREATE POLICY "analytics_read_outcomes" ON public.outcome_surveys
  FOR SELECT TO anon, authenticated USING (TRUE);

DROP POLICY IF EXISTS "analytics_insert_outcomes" ON public.outcome_surveys;
CREATE POLICY "analytics_insert_outcomes" ON public.outcome_surveys
  FOR INSERT TO anon, authenticated WITH CHECK (TRUE);

DROP POLICY IF EXISTS "analytics_read_crawl" ON public.crawl_health;
CREATE POLICY "analytics_read_crawl" ON public.crawl_health
  FOR SELECT TO anon, authenticated USING (TRUE);

DROP POLICY IF EXISTS "analytics_insert_crawl" ON public.crawl_health;
CREATE POLICY "analytics_insert_crawl" ON public.crawl_health
  FOR INSERT TO anon, authenticated WITH CHECK (TRUE);

DROP POLICY IF EXISTS "analytics_read_subscriptions" ON public.subscription_events;
CREATE POLICY "analytics_read_subscriptions" ON public.subscription_events
  FOR SELECT TO anon, authenticated USING (TRUE);

DROP POLICY IF EXISTS "analytics_insert_subscriptions" ON public.subscription_events;
CREATE POLICY "analytics_insert_subscriptions" ON public.subscription_events
  FOR INSERT TO anon, authenticated WITH CHECK (TRUE);

-- ============================================================
-- 19. AGGREGATE VIEWS
-- ============================================================

-- DAU view
CREATE OR REPLACE VIEW public.view_dau AS
SELECT
  activity_date AS date,
  COUNT(DISTINCT user_id) AS dau
FROM public.user_daily_activity
GROUP BY activity_date;

-- WAU view (rolling 7 days from any date)
CREATE OR REPLACE VIEW public.view_wau AS
SELECT
  activity_date AS date,
  COUNT(DISTINCT user_id) AS wau
FROM public.user_daily_activity
WHERE activity_date >= CURRENT_DATE - INTERVAL '6 days'
GROUP BY activity_date;

-- MAU view (rolling 30 days)
CREATE OR REPLACE VIEW public.view_mau AS
SELECT
  DATE_TRUNC('month', activity_date) AS month,
  COUNT(DISTINCT user_id) AS mau
FROM public.user_daily_activity
GROUP BY DATE_TRUNC('month', activity_date);

-- Event category summary
CREATE OR REPLACE VIEW public.view_event_category_summary AS
SELECT
  event_category,
  event_name,
  DATE(created_at) AS event_date,
  COUNT(*) AS event_count,
  COUNT(DISTINCT user_id) AS unique_users
FROM public.analytics_events
GROUP BY event_category, event_name, DATE(created_at);

-- AI usage summary
CREATE OR REPLACE VIEW public.view_ai_daily_cost AS
SELECT
  DATE(created_at) AS date,
  feature,
  provider,
  model,
  COUNT(*) AS requests,
  SUM(input_tokens) AS total_input_tokens,
  SUM(output_tokens) AS total_output_tokens,
  SUM(estimated_cost_usd) AS total_cost_usd,
  AVG(latency_ms) AS avg_latency_ms,
  COUNT(*) FILTER (WHERE had_error) AS error_count,
  COUNT(*) FILTER (WHERE is_helpful = TRUE) AS helpful_count,
  COUNT(*) FILTER (WHERE is_helpful = FALSE) AS not_helpful_count
FROM public.ai_usage_metrics
GROUP BY DATE(created_at), feature, provider, model;

-- Crawl4AI source health summary
CREATE OR REPLACE VIEW public.view_crawl_source_health AS
SELECT
  source_name,
  source_category,
  COUNT(*) AS total_crawls,
  COUNT(*) FILTER (WHERE crawl_status = 'success') AS successful_crawls,
  COUNT(*) FILTER (WHERE crawl_status = 'failed') AS failed_crawls,
  ROUND(
    100.0 * COUNT(*) FILTER (WHERE crawl_status = 'success') / NULLIF(COUNT(*), 0),
    1
  ) AS success_rate_pct,
  MAX(crawled_at) FILTER (WHERE crawl_status = 'success') AS last_successful_crawl,
  MAX(crawled_at) AS last_crawl_attempt,
  SUM(records_extracted) AS total_records
FROM public.crawl_health
GROUP BY source_name, source_category;

-- ============================================================
-- 20. TRIGGERS & FUNCTIONS
-- ============================================================
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS set_updated_at_admin_roles ON public.admin_roles;
CREATE TRIGGER set_updated_at_admin_roles
  BEFORE UPDATE ON public.admin_roles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_updated_at_experiments ON public.experiments;
CREATE TRIGGER set_updated_at_experiments
  BEFORE UPDATE ON public.experiments
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_updated_at_alert_configs ON public.alert_configurations;
CREATE TRIGGER set_updated_at_alert_configs
  BEFORE UPDATE ON public.alert_configurations
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
