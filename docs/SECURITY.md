# Kalam Spark Analytics — Security Policy

## 1. Credentials Management
- **Never expose Supabase Service Role keys** in client-side code, git repositories, or `.env` files committed to version control.
- Publishable keys (`sb_publishable_...`) are safe for public distribution because table access is governed by PostgreSQL Row Level Security (RLS).

## 2. Role-Based Access Control (RBAC)
- Admin privileges (`founder`, `admin`, `analyst`, `support`) are defined in the `admin_roles` table in PostgreSQL.
- RLS policies use the custom SQL function `is_analytics_authorized()` to evaluate `auth.uid()`.
- Client-side role checks (e.g. `AuthContext.canAccess`) are strictly for UI rendering — security enforcement happens at the database layer.

## 3. PII & Privacy
- IP addresses are SHA-256 hashed (`ip_hash`) before storage. Plaintext IP addresses are never saved.
- User data search and export actions are logged to `admin_audit_logs`.
