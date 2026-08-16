// ============================================================
// Kalam Spark Analytics — Canonical Event Taxonomy
// All event names MUST be defined here. Never use raw strings.
// ============================================================

export const EventCategory = {
  AUTH:         'auth',
  PRODUCT:      'product',
  ASSESSMENT:   'assessment',
  CAREER:       'career',
  ROADMAP:      'roadmap',
  LEARNING:     'learning',
  QUIZ:         'quiz',
  AI:           'ai',
  FILE_SPEAKER: 'file_speaker',
  OPPORTUNITY:  'opportunity',
  SUBSCRIPTION: 'subscription',
  PAYMENT:      'payment',
  FEEDBACK:     'feedback',
  TECHNICAL:    'technical',
  EXPERIMENT:   'experiment',
  SYSTEM:       'system',
} as const

export type EventCategoryType = typeof EventCategory[keyof typeof EventCategory]

export const AuthEvents = {
  USER_REGISTERED: 'user_registered',
  LOGIN_COMPLETED: 'login_completed',
  LOGOUT:          'logout',
  SESSION_STARTED: 'session_started',
  SESSION_EXPIRED: 'session_expired',
  PASSWORD_RESET:  'password_reset',
} as const

export const ProductEvents = {
  APP_OPENED:       'app_opened',
  DASHBOARD_VIEWED: 'dashboard_viewed',
  FEATURE_OPENED:   'feature_opened',
  FEATURE_USED:     'feature_used',
} as const

export const AssessmentEvents = {
  ASSESSMENT_STARTED:           'assessment_started',
  ASSESSMENT_QUESTION_ANSWERED: 'assessment_question_answered',
  ASSESSMENT_COMPLETED:         'assessment_completed',
  ASSESSMENT_ABANDONED:         'assessment_abandoned',
  ASSESSMENT_RESTARTED:         'assessment_restarted',
} as const

export const CareerEvents = {
  CAREER_VIEWED:                  'career_viewed',
  CAREER_SELECTED:                'career_selected',
  CAREER_RECOMMENDATION_VIEWED:   'career_recommendation_viewed',
  CAREER_RECOMMENDATION_ACCEPTED: 'career_recommendation_accepted',
  CAREER_RECOMMENDATION_REJECTED: 'career_recommendation_rejected',
  CAREER_CHANGED:                 'career_changed',
} as const

export const RoadmapEvents = {
  ROADMAP_GENERATED:      'roadmap_generated',
  ROADMAP_VIEWED:         'roadmap_viewed',
  ROADMAP_STARTED:        'roadmap_started',
  ROADMAP_TASK_STARTED:   'roadmap_task_started',
  ROADMAP_TASK_COMPLETED: 'roadmap_task_completed',
  ROADMAP_TASK_SKIPPED:   'roadmap_task_skipped',
  ROADMAP_TASK_OVERDUE:   'roadmap_task_overdue',
  ROADMAP_ADAPTED:        'roadmap_adapted',
  ROADMAP_RECALCULATED:   'roadmap_recalculated',
  ROADMAP_COMPLETED:      'roadmap_completed',
  ROADMAP_ABANDONED:      'roadmap_abandoned',
} as const

export const LearningEvents = {
  LEARNING_SESSION_STARTED:    'learning_session_started',
  LEARNING_SESSION_COMPLETED:  'learning_session_completed',
  LEARNING_RESOURCE_OPENED:    'learning_resource_opened',
  LEARNING_RESOURCE_COMPLETED: 'learning_resource_completed',
} as const

export const QuizEvents = {
  QUIZ_STARTED:           'quiz_started',
  QUIZ_QUESTION_ANSWERED: 'quiz_question_answered',
  QUIZ_COMPLETED:         'quiz_completed',
  QUIZ_PASSED:            'quiz_passed',
  QUIZ_FAILED:            'quiz_failed',
} as const

export const AIEvents = {
  AI_MENTOR_OPENED:        'ai_mentor_opened',
  AI_SESSION_STARTED:      'ai_session_started',
  AI_MESSAGE_SENT:         'ai_message_sent',
  AI_RESPONSE_RECEIVED:    'ai_response_received',
  AI_RESPONSE_RATED:       'ai_response_rated',
  AI_RESPONSE_HELPFUL:     'ai_response_helpful',
  AI_RESPONSE_NOT_HELPFUL: 'ai_response_not_helpful',
  AI_SESSION_COMPLETED:    'ai_session_completed',
} as const

export const FileSpeakerEvents = {
  FILE_UPLOADED:          'file_uploaded',
  FILE_PROCESSED:         'file_processed',
  FILE_SUMMARY_GENERATED: 'file_summary_generated',
  FILE_AUDIO_PLAYED:      'file_audio_played',
  FILE_CHAT_STARTED:      'file_chat_started',
} as const

export const OpportunityEvents = {
  OPPORTUNITY_VIEWED:  'opportunity_viewed',
  OPPORTUNITY_CLICKED: 'opportunity_clicked',
  OPPORTUNITY_SAVED:   'opportunity_saved',
  OPPORTUNITY_UNSAVED: 'opportunity_unsaved',
  OPPORTUNITY_APPLIED: 'opportunity_applied',
} as const

export const SubscriptionEvents = {
  PRICING_VIEWED:          'pricing_viewed',
  TRIAL_STARTED:           'trial_started',
  SUBSCRIPTION_STARTED:    'subscription_started',
  SUBSCRIPTION_UPGRADED:   'subscription_upgraded',
  SUBSCRIPTION_DOWNGRADED: 'subscription_downgraded',
  SUBSCRIPTION_CANCELLED:  'subscription_cancelled',
  SUBSCRIPTION_RENEWED:    'subscription_renewed',
} as const

export const PaymentEvents = {
  CHECKOUT_STARTED:  'checkout_started',
  PAYMENT_SUCCEEDED: 'payment_succeeded',
  PAYMENT_FAILED:    'payment_failed',
  REFUND_REQUESTED:  'refund_requested',
  REFUND_COMPLETED:  'refund_completed',
} as const

export const FeedbackEvents = {
  FEEDBACK_SUBMITTED:         'feedback_submitted',
  NPS_SUBMITTED:              'nps_submitted',
  FEATURE_FEEDBACK_SUBMITTED: 'feature_feedback_submitted',
  ROADMAP_FEEDBACK_SUBMITTED: 'roadmap_feedback_submitted',
  CAREER_FEEDBACK_SUBMITTED:  'career_feedback_submitted',
} as const

export const TechnicalEvents = {
  API_ERROR:           'api_error',
  FRONTEND_ERROR:      'frontend_error',
  AI_ERROR:            'ai_error',
  CRAWL_ERROR:         'crawl_error',
  SYNC_ERROR:          'sync_error',
  OFFLINE_SYNC_FAILED: 'offline_sync_failed',
} as const

export const ExperimentEvents = {
  EXPERIMENT_EXPOSED:   'experiment_exposed',
  EXPERIMENT_CONVERTED: 'experiment_converted',
} as const

export const SystemEvents = {
  ADMIN_LOGIN:                'admin_login',
  ADMIN_ACTION:               'admin_action',
  DATA_EXPORTED:              'data_exported',
  ANALYTICS_INGESTION_FAILED: 'analytics_ingestion_failed',
} as const

export type EventName =
  | typeof AuthEvents[keyof typeof AuthEvents]
  | typeof ProductEvents[keyof typeof ProductEvents]
  | typeof AssessmentEvents[keyof typeof AssessmentEvents]
  | typeof CareerEvents[keyof typeof CareerEvents]
  | typeof RoadmapEvents[keyof typeof RoadmapEvents]
  | typeof LearningEvents[keyof typeof LearningEvents]
  | typeof QuizEvents[keyof typeof QuizEvents]
  | typeof AIEvents[keyof typeof AIEvents]
  | typeof FileSpeakerEvents[keyof typeof FileSpeakerEvents]
  | typeof OpportunityEvents[keyof typeof OpportunityEvents]
  | typeof SubscriptionEvents[keyof typeof SubscriptionEvents]
  | typeof PaymentEvents[keyof typeof PaymentEvents]
  | typeof FeedbackEvents[keyof typeof FeedbackEvents]
  | typeof TechnicalEvents[keyof typeof TechnicalEvents]
  | typeof ExperimentEvents[keyof typeof ExperimentEvents]
  | typeof SystemEvents[keyof typeof SystemEvents]

export const EVENT_CATEGORY_MAP: Record<string, EventCategoryType> = {
  ...Object.fromEntries(Object.values(AuthEvents).map(e => [e, EventCategory.AUTH])),
  ...Object.fromEntries(Object.values(ProductEvents).map(e => [e, EventCategory.PRODUCT])),
  ...Object.fromEntries(Object.values(AssessmentEvents).map(e => [e, EventCategory.ASSESSMENT])),
  ...Object.fromEntries(Object.values(CareerEvents).map(e => [e, EventCategory.CAREER])),
  ...Object.fromEntries(Object.values(RoadmapEvents).map(e => [e, EventCategory.ROADMAP])),
  ...Object.fromEntries(Object.values(LearningEvents).map(e => [e, EventCategory.LEARNING])),
  ...Object.fromEntries(Object.values(QuizEvents).map(e => [e, EventCategory.QUIZ])),
  ...Object.fromEntries(Object.values(AIEvents).map(e => [e, EventCategory.AI])),
  ...Object.fromEntries(Object.values(FileSpeakerEvents).map(e => [e, EventCategory.FILE_SPEAKER])),
  ...Object.fromEntries(Object.values(OpportunityEvents).map(e => [e, EventCategory.OPPORTUNITY])),
  ...Object.fromEntries(Object.values(SubscriptionEvents).map(e => [e, EventCategory.SUBSCRIPTION])),
  ...Object.fromEntries(Object.values(PaymentEvents).map(e => [e, EventCategory.PAYMENT])),
  ...Object.fromEntries(Object.values(FeedbackEvents).map(e => [e, EventCategory.FEEDBACK])),
  ...Object.fromEntries(Object.values(TechnicalEvents).map(e => [e, EventCategory.TECHNICAL])),
  ...Object.fromEntries(Object.values(ExperimentEvents).map(e => [e, EventCategory.EXPERIMENT])),
  ...Object.fromEntries(Object.values(SystemEvents).map(e => [e, EventCategory.SYSTEM])),
}
