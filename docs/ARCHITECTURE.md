# Kalam Spark Analytics — Architecture Overview

## System Architecture

```mermaid
graph TD
    KS["Kalam Spark Application"] -->|Analytics SDK| SE["Supabase Ingestion Table (analytics_events)"]
    CR["Crawl4AI Workers"] -->|Crawl Logs| CH["Crawl Health Table (crawl_health)"]
    AI["AI Services"] -->|Token / Cost Logs| AM["AI Usage Table (ai_usage_metrics)"]

    SE --> RLS["Row Level Security (RLS) & Triggers"]
    CH --> RLS
    AM --> RLS

    RLS --> DM["Aggregated View (daily_metrics)"]
    RLS --> AC["Alert Engine (alert_configurations)"]

    DM --> IC["Kalam Spark Intelligence Console (React App)"]
    AC --> IC
```

## Security & Compliance Architecture
- **Isolated Sibling Project**: Built in a dedicated directory (`kalam-spark-analytics`) keeping original Kalam Spark code untouched.
- **Zero Frontend Secret Exposure**: Uses Supabase publishable keys. Admin functions rely on PostgreSQL RLS + `auth.uid()` checks against `admin_roles`.
- **Offline Buffering**: Offline events persist securely in local storage and flush on network reconnect.
- **Audit Logging**: Every sensitive admin query and export is recorded in `admin_audit_logs`.
