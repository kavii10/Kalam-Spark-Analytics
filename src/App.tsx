import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AuthProvider } from '@/context/AuthContext'
import { FilterProvider } from '@/context/FilterContext'
import { AppLayout } from '@/components/Layout/AppLayout'
import { ProtectedRoute } from '@/components/ProtectedRoute'

// Pages
import LoginPage           from '@/pages/Login'
import OverviewPage        from '@/pages/Overview'
import UsersPage           from '@/pages/Users'
import GrowthPage          from '@/pages/Growth'
import RetentionPage       from '@/pages/Retention'
import AIIntelligencePage  from '@/pages/AIIntelligence'
import TechnicalHealthPage from '@/pages/TechnicalHealth'
import Crawl4AIHealthPage  from '@/pages/Crawl4AIHealth'
import AlertsPage          from '@/pages/Alerts'
import ExperimentsPage     from '@/pages/Experiments'
import FeedbackPage        from '@/pages/Feedback'
import AuditLogsPage       from '@/pages/AuditLogs'
import AskKalamAnalytics   from '@/pages/AskKalamAnalytics'
import AssessmentsPage     from '@/pages/Assessments'
import CareersPage         from '@/pages/Careers'
import RoadmapsPage        from '@/pages/Roadmaps'
import LearningPage        from '@/pages/Learning'
import OpportunitiesPage   from '@/pages/Opportunities'
import OutcomesPage        from '@/pages/Outcomes'
import RevenuePage         from '@/pages/Revenue'
import SubscriptionsPage   from '@/pages/Subscriptions'
import SettingsPage        from '@/pages/Settings'
import UnauthorizedPage    from '@/pages/Unauthorized'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 5 * 60 * 1000,
      refetchOnWindowFocus: false,
    },
  },
})

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <FilterProvider>
          <BrowserRouter>
            <Routes>
              {/* Public */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/unauthorized" element={<UnauthorizedPage />} />

              {/* Protected — any admin role */}
              <Route element={<ProtectedRoute requiredRole="support" />}>
                <Route element={<AppLayout />}>
                  <Route index element={<OverviewPage />} />
                  <Route path="users"         element={<UsersPage />} />
                  <Route path="growth"        element={<GrowthPage />} />
                  <Route path="assessments"   element={<AssessmentsPage />} />
                  <Route path="careers"       element={<CareersPage />} />
                  <Route path="roadmaps"      element={<RoadmapsPage />} />
                  <Route path="learning"      element={<LearningPage />} />
                  <Route path="ai"            element={<AIIntelligencePage />} />
                  <Route path="opportunities" element={<OpportunitiesPage />} />
                  <Route path="outcomes"      element={<OutcomesPage />} />
                  <Route path="revenue"       element={<RevenuePage />} />
                  <Route path="subscriptions" element={<SubscriptionsPage />} />
                  <Route path="retention"     element={<RetentionPage />} />
                  <Route path="experiments"   element={<ExperimentsPage />} />
                  <Route path="technical"     element={<TechnicalHealthPage />} />
                  <Route path="crawl"         element={<Crawl4AIHealthPage />} />
                  <Route path="alerts"        element={<AlertsPage />} />
                  <Route path="feedback"      element={<FeedbackPage />} />
                  <Route path="ask"           element={<AskKalamAnalytics />} />
                  <Route path="settings"      element={<SettingsPage />} />

                  {/* Admin only */}
                  <Route element={<ProtectedRoute requiredRole="admin" />}>
                    <Route path="audit" element={<AuditLogsPage />} />
                  </Route>
                </Route>
              </Route>

              {/* Catch-all */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </FilterProvider>
      </AuthProvider>
    </QueryClientProvider>
  )
}
