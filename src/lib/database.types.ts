// Auto-generated type stubs for Kalam Spark Analytics database
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export interface Database {
  public: {
    Tables: {
      admin_roles: {
        Row: {
          id: string
          user_id: string
          role: 'founder' | 'admin' | 'analyst' | 'support'
          granted_by: string | null
          granted_at: string
          is_active: boolean
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          role: 'founder' | 'admin' | 'analyst' | 'support'
          granted_by?: string | null
          granted_at?: string
          is_active?: boolean
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: Partial<Database['public']['Tables']['admin_roles']['Insert']>
      }
      analytics_events: {
        Row: {
          id: number
          event_id: string
          user_id: string | null
          anonymous_id: string | null
          session_id: string | null
          event_name: string
          event_category: string
          event_version: string
          event_properties: Json
          platform: string | null
          device_type: string | null
          os: string | null
          app_version: string | null
          country: string | null
          region: string | null
          referrer: string | null
          utm_source: string | null
          utm_medium: string | null
          utm_campaign: string | null
          utm_term: string | null
          utm_content: string | null
          experiment_id: string | null
          experiment_variant: string | null
          ip_hash: string | null
          created_at: string
        }
        Insert: {
          id?: number
          event_id?: string
          user_id?: string | null
          anonymous_id?: string | null
          session_id?: string | null
          event_name: string
          event_category: string
          event_version?: string
          event_properties?: Json
          platform?: string | null
          device_type?: string | null
          os?: string | null
          app_version?: string | null
          country?: string | null
          region?: string | null
          referrer?: string | null
          utm_source?: string | null
          utm_medium?: string | null
          utm_campaign?: string | null
          utm_term?: string | null
          utm_content?: string | null
          experiment_id?: string | null
          experiment_variant?: string | null
          ip_hash?: string | null
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['analytics_events']['Insert']>
      }
      user_sessions: {
        Row: {
          id: string
          user_id: string | null
          anonymous_id: string | null
          session_id: string
          started_at: string
          ended_at: string | null
          duration_seconds: number | null
          platform: string | null
          device_type: string | null
          os: string | null
          app_version: string | null
          entry_point: string | null
          exit_point: string | null
          event_count: number
          country: string | null
          utm_source: string | null
          utm_medium: string | null
          utm_campaign: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id?: string | null
          anonymous_id?: string | null
          session_id: string
          started_at?: string
          ended_at?: string | null
          duration_seconds?: number | null
          platform?: string | null
          device_type?: string | null
          os?: string | null
          app_version?: string | null
          entry_point?: string | null
          exit_point?: string | null
          event_count?: number
          country?: string | null
          utm_source?: string | null
          utm_medium?: string | null
          utm_campaign?: string | null
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['user_sessions']['Insert']>
      }
      daily_metrics: {
        Row: {
          id: string
          metric_date: string
          dau: number
          new_users: number
          total_sessions: number
          avg_session_duration_s: number
          assessments_started: number
          assessments_completed: number
          roadmaps_generated: number
          roadmaps_completed: number
          tasks_completed: number
          ai_sessions: number
          ai_messages: number
          opportunity_views: number
          opportunity_clicks: number
          frontend_errors: number
          api_errors: number
          revenue_cents: number
          new_subscriptions: number
          churned_subscriptions: number
          computed_at: string
        }
        Insert: {
          id?: string
          metric_date: string
          dau?: number
          new_users?: number
          total_sessions?: number
          avg_session_duration_s?: number
          assessments_started?: number
          assessments_completed?: number
          roadmaps_generated?: number
          roadmaps_completed?: number
          tasks_completed?: number
          ai_sessions?: number
          ai_messages?: number
          opportunity_views?: number
          opportunity_clicks?: number
          frontend_errors?: number
          api_errors?: number
          revenue_cents?: number
          new_subscriptions?: number
          churned_subscriptions?: number
          computed_at?: string
        }
        Update: Partial<Database['public']['Tables']['daily_metrics']['Insert']>
      }
      feedback_events: {
        Row: {
          id: string
          user_id: string | null
          session_id: string | null
          feedback_type: string
          rating: number | null
          sentiment: string | null
          category: string | null
          feature: string | null
          message: string | null
          metadata: Json
          platform: string | null
          app_version: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id?: string | null
          session_id?: string | null
          feedback_type: string
          rating?: number | null
          sentiment?: string | null
          category?: string | null
          feature?: string | null
          message?: string | null
          metadata?: Json
          platform?: string | null
          app_version?: string | null
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['feedback_events']['Insert']>
      }
      system_events: {
        Row: {
          id: string
          event_type: string
          severity: 'info' | 'warning' | 'error' | 'critical'
          service: string | null
          endpoint: string | null
          message: string
          stack_trace: string | null
          user_id: string | null
          session_id: string | null
          platform: string | null
          app_version: string | null
          metadata: Json
          resolved: boolean
          resolved_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          event_type: string
          severity: 'info' | 'warning' | 'error' | 'critical'
          service?: string | null
          endpoint?: string | null
          message: string
          stack_trace?: string | null
          user_id?: string | null
          session_id?: string | null
          platform?: string | null
          app_version?: string | null
          metadata?: Json
          resolved?: boolean
          resolved_at?: string | null
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['system_events']['Insert']>
      }
      experiments: {
        Row: {
          id: string
          experiment_id: string
          name: string
          description: string | null
          hypothesis: string | null
          control_name: string
          variants: Json
          start_date: string | null
          end_date: string | null
          success_metric: string | null
          status: 'draft' | 'running' | 'paused' | 'completed' | 'archived'
          min_sample_size: number | null
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          experiment_id: string
          name: string
          description?: string | null
          hypothesis?: string | null
          control_name?: string
          variants?: Json
          start_date?: string | null
          end_date?: string | null
          success_metric?: string | null
          status?: 'draft' | 'running' | 'paused' | 'completed' | 'archived'
          min_sample_size?: number | null
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: Partial<Database['public']['Tables']['experiments']['Insert']>
      }
      experiment_assignments: {
        Row: {
          id: string
          experiment_id: string
          user_id: string | null
          anonymous_id: string | null
          variant: string
          assigned_at: string
          converted: boolean
          converted_at: string | null
        }
        Insert: {
          id?: string
          experiment_id: string
          user_id?: string | null
          anonymous_id?: string | null
          variant: string
          assigned_at?: string
          converted?: boolean
          converted_at?: string | null
        }
        Update: Partial<Database['public']['Tables']['experiment_assignments']['Insert']>
      }
      admin_audit_logs: {
        Row: {
          id: string
          admin_user_id: string
          action: string
          resource: string | null
          resource_id: string | null
          ip_hash: string | null
          metadata: Json
          created_at: string
        }
        Insert: {
          id?: string
          admin_user_id: string
          action: string
          resource?: string | null
          resource_id?: string | null
          ip_hash?: string | null
          metadata?: Json
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['admin_audit_logs']['Insert']>
      }
      user_daily_activity: {
        Row: {
          id: string
          user_id: string
          activity_date: string
          event_count: number
          features_used: string[] | null
          platform: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          activity_date: string
          event_count?: number
          features_used?: string[] | null
          platform?: string | null
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['user_daily_activity']['Insert']>
      }
      alert_configurations: {
        Row: {
          id: string
          name: string
          description: string | null
          metric: string
          condition: string
          threshold: number
          window_hours: number
          is_active: boolean
          channels: string[]
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          metric: string
          condition: string
          threshold: number
          window_hours?: number
          is_active?: boolean
          channels?: string[]
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: Partial<Database['public']['Tables']['alert_configurations']['Insert']>
      }
      alert_history: {
        Row: {
          id: string
          alert_config_id: string
          triggered_at: string
          metric_value: number | null
          baseline_value: number | null
          deviation_pct: number | null
          severity: 'info' | 'warning' | 'critical'
          message: string
          acknowledged: boolean
          acknowledged_by: string | null
          acknowledged_at: string | null
          metadata: Json
        }
        Insert: {
          id?: string
          alert_config_id: string
          triggered_at?: string
          metric_value?: number | null
          baseline_value?: number | null
          deviation_pct?: number | null
          severity: 'info' | 'warning' | 'critical'
          message: string
          acknowledged?: boolean
          acknowledged_by?: string | null
          acknowledged_at?: string | null
          metadata?: Json
        }
        Update: Partial<Database['public']['Tables']['alert_history']['Insert']>
      }
      ai_usage_metrics: {
        Row: {
          id: string
          user_id: string | null
          session_id: string | null
          feature: string
          provider: string | null
          model: string | null
          input_tokens: number | null
          output_tokens: number | null
          latency_ms: number | null
          estimated_cost_usd: number | null
          is_helpful: boolean | null
          had_error: boolean
          error_type: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id?: string | null
          session_id?: string | null
          feature: string
          provider?: string | null
          model?: string | null
          input_tokens?: number | null
          output_tokens?: number | null
          latency_ms?: number | null
          estimated_cost_usd?: number | null
          is_helpful?: boolean | null
          had_error?: boolean
          error_type?: string | null
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['ai_usage_metrics']['Insert']>
      }
      crawl_health: {
        Row: {
          id: string
          source_name: string
          source_url: string | null
          source_category: string | null
          crawl_status: 'success' | 'failed' | 'partial' | 'running'
          duration_ms: number | null
          pages_crawled: number | null
          records_extracted: number | null
          duplicate_records: number | null
          error_message: string | null
          crawled_at: string
        }
        Insert: {
          id?: string
          source_name: string
          source_url?: string | null
          source_category?: string | null
          crawl_status: 'success' | 'failed' | 'partial' | 'running'
          duration_ms?: number | null
          pages_crawled?: number | null
          records_extracted?: number | null
          duplicate_records?: number | null
          error_message?: string | null
          crawled_at?: string
        }
        Update: Partial<Database['public']['Tables']['crawl_health']['Insert']>
      }
      outcome_surveys: {
        Row: {
          id: string
          user_id: string
          survey_version: string
          career_clarity_before: number | null
          career_clarity_after: number | null
          skill_confidence_before: number | null
          skill_confidence_after: number | null
          projects_completed: number | null
          internship_applied: boolean | null
          internship_obtained: boolean | null
          job_applied: boolean | null
          job_obtained: boolean | null
          notes: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          survey_version?: string
          career_clarity_before?: number | null
          career_clarity_after?: number | null
          skill_confidence_before?: number | null
          skill_confidence_after?: number | null
          projects_completed?: number | null
          internship_applied?: boolean | null
          internship_obtained?: boolean | null
          job_applied?: boolean | null
          job_obtained?: boolean | null
          notes?: string | null
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['outcome_surveys']['Insert']>
      }
      subscription_events: {
        Row: {
          id: string
          user_id: string
          event_type: string
          plan_from: string | null
          plan_to: string | null
          amount_cents: number | null
          currency: string | null
          provider: string | null
          provider_ref: string | null
          metadata: Json
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          event_type: string
          plan_from?: string | null
          plan_to?: string | null
          amount_cents?: number | null
          currency?: string | null
          provider?: string | null
          provider_ref?: string | null
          metadata?: Json
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['subscription_events']['Insert']>
      }
    }
    Views: {
      view_dau: { Row: { date: string; dau: number } }
      view_mau: { Row: { month: string; mau: number } }
      view_ai_daily_cost: {
        Row: {
          date: string; feature: string; provider: string | null
          model: string | null; requests: number
          total_input_tokens: number | null; total_output_tokens: number | null
          total_cost_usd: number | null; avg_latency_ms: number | null
          error_count: number; helpful_count: number; not_helpful_count: number
        }
      }
      view_crawl_source_health: {
        Row: {
          source_name: string; source_category: string | null
          total_crawls: number; successful_crawls: number; failed_crawls: number
          success_rate_pct: number | null; last_successful_crawl: string | null
          last_crawl_attempt: string | null; total_records: number | null
        }
      }
    }
    Functions: {
      is_analytics_authorized: { Args: { required_roles?: string[] }; Returns: boolean }
    }
  }
}
