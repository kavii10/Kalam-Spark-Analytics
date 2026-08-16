# Kalam Spark Analytics — Canonical Event Taxonomy

All analytics events tracked in Kalam Spark must strictly use canonical names defined in `src/lib/eventTypes.ts`.

---

## Event Categories & Names

### 1. Auth Events (`auth`)
- `user_registered` — New user sign up
- `login_completed` — User login successful
- `logout` — User explicit logout
- `session_started` — New session initiated
- `session_expired` — Session expired due to inactivity
- `password_reset` — Password reset requested or completed

### 2. Product Events (`product`)
- `app_opened` — Application launched
- `dashboard_viewed` — Main dashboard loaded
- `feature_opened` — Feature screen opened
- `feature_used` — Feature action performed

### 3. Assessment Events (`assessment`)
- `assessment_started` — Assessment flow initiated
- `assessment_question_answered` — Single question answered
- `assessment_completed` — Assessment completed
- `assessment_abandoned` — Assessment exited before completion
- `assessment_restarted` — Assessment reset by user

### 4. Career Events (`career`)
- `career_viewed` — Career path detail viewed
- `career_selected` — Primary career path chosen
- `career_recommendation_viewed` — Recommendation surfaced
- `career_recommendation_accepted` — Recommendation accepted
- `career_recommendation_rejected` — Recommendation rejected
- `career_changed` — Primary career path changed

### 5. Roadmap Events (`roadmap`)
- `roadmap_generated` — New roadmap created
- `roadmap_viewed` — Roadmap detail viewed
- `roadmap_started` — Roadmap first task started
- `roadmap_task_started` — Individual task started
- `roadmap_task_completed` — Task completed
- `roadmap_task_skipped` — Task skipped
- `roadmap_task_overdue` — Task past target deadline
- `roadmap_adapted` — Adaptive engine recalculated roadmap
- `roadmap_completed` — Entire roadmap completed
- `roadmap_abandoned` — Roadmap abandoned

### 6. AI Events (`ai`)
- `ai_mentor_opened` — AI Mentor drawer opened
- `ai_session_started` — New AI conversation started
- `ai_message_sent` — User query sent to AI
- `ai_response_received` — AI response rendered
- `ai_response_rated` — User rated response
- `ai_response_helpful` — Thumbs up feedback
- `ai_response_not_helpful` — Thumbs down feedback
- `ai_session_completed` — AI conversation ended

### 7. Opportunity Events (`opportunity`)
- `opportunity_viewed` — Job/internship detail viewed
- `opportunity_clicked` — External link clicked
- `opportunity_saved` — Saved to bookmarks
- `opportunity_applied` — Application tracked

### 8. Subscription Events (`subscription`)
- `pricing_viewed` — Pricing page viewed
- `trial_started` — Free trial initiated
- `subscription_started` — Paid subscription created
- `subscription_upgraded` — Plan upgraded
- `subscription_downgraded` — Plan downgraded
- `subscription_cancelled` — Plan cancelled
- `subscription_renewed` — Recurring billing succeeded

### 9. Technical & Error Events (`technical`)
- `api_error` — REST/GraphQL endpoint error
- `frontend_error` — React error boundary exception
- `ai_error` — AI model/provider exception
- `crawl_error` — Crawl4AI job failure
- `sync_error` — Offline sync failure
