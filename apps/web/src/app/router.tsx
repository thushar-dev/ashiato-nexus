// Map public and role-specific paths to page components.
import { Navigate, Route, Routes } from 'react-router-dom';

import { LandingPage } from '@/features/public/LandingPage';
import { LoginPage } from '@/features/public/LoginPage';
import { UnauthorizedPage } from '@/features/public/UnauthorizedPage';
import { HelpPage } from '@/features/public/HelpPage';
import { PrivacyPage } from '@/features/public/PrivacyPage';

import { VisitorHomePage } from '@/features/visitor/pages/VisitorHomePage';
import { VisitorEventsPage } from '@/features/visitor/pages/VisitorEventsPage';
import { VisitorNextStepPage } from '@/features/visitor/pages/VisitorNextStepPage';
import { VisitorRegisterPage } from '@/features/visitor/pages/VisitorRegisterPage';
import { VisitorConfirmationPage } from '@/features/visitor/pages/VisitorConfirmationPage';
import { VisitorPassPage } from '@/features/visitor/pages/VisitorPassPage';
import { VisitorJourneyPage } from '@/features/visitor/pages/VisitorJourneyPage';
import { VisitorChecklistPage } from '@/features/visitor/pages/VisitorChecklistPage';
import { VisitorHistoryPage } from '@/features/visitor/pages/VisitorHistoryPage';
import { VisitorSettingsPage } from '@/features/visitor/pages/VisitorSettingsPage';

import { HostDashboardPage } from '@/features/host/pages/HostDashboardPage';
import { HostRequestsPage } from '@/features/host/pages/HostRequestsPage';
import { HostRequestDetailPage } from '@/features/host/pages/HostRequestDetailPage';
import { HostCalendarPage } from '@/features/host/pages/HostCalendarPage';
import { HostEventsPage } from '@/features/host/pages/HostEventsPage';
import { HostVisitorsPage } from '@/features/host/pages/HostVisitorsPage';
import { HostHistoryPage } from '@/features/host/pages/HostHistoryPage';
import { HostNotificationsPage } from '@/features/host/pages/HostNotificationsPage';

import { SecurityDashboardPage } from '@/features/security/pages/SecurityDashboardPage';
import { SecurityScanPage } from '@/features/security/pages/SecurityScanPage';
import { SecurityVerifyPage } from '@/features/security/pages/SecurityVerifyPage';
import { SecurityActiveVisitorsPage } from '@/features/security/pages/SecurityActiveVisitorsPage';
import { SecurityIncidentsPage } from '@/features/security/pages/SecurityIncidentsPage';
import { SecurityHistoryPage } from '@/features/security/pages/SecurityHistoryPage';

import { LabOverviewPage } from '@/features/laboratory/pages/LabOverviewPage';
import { LabEquipmentPage } from '@/features/laboratory/pages/LabEquipmentPage';
import { LabAssetDetailPage } from '@/features/laboratory/pages/LabAssetDetailPage';
import { LabCheckoutPage } from '@/features/laboratory/pages/LabCheckoutPage';
import { LabReturnsPage } from '@/features/laboratory/pages/LabReturnsPage';
import { LabInspectionPage } from '@/features/laboratory/pages/LabInspectionPage';
import { LabMaintenancePage } from '@/features/laboratory/pages/LabMaintenancePage';
import { LabChecklistsPage } from '@/features/laboratory/pages/LabChecklistsPage';
import { LabActivityPage } from '@/features/laboratory/pages/LabActivityPage';
import { LabCustodyPage } from '@/features/laboratory/pages/LabCustodyPage';

import { AdminOverviewPage } from '@/features/admin/pages/AdminOverviewPage';
import { AdminBriefingPage } from '@/features/admin/pages/AdminBriefingPage';
import { AdminCampusPage } from '@/features/admin/pages/AdminCampusPage';
import { AdminVisitorsPage } from '@/features/admin/pages/AdminVisitorsPage';
import { AdminAttendancePage } from '@/features/admin/pages/AdminAttendancePage';
import { AdminEventsPage } from '@/features/admin/pages/AdminEventsPage';
import { AdminApprovalsPage } from '@/features/admin/pages/AdminApprovalsPage';
import { AdminAssetsPage } from '@/features/admin/pages/AdminAssetsPage';
import { AdminLabsPage } from '@/features/admin/pages/AdminLabsPage';
import { AdminAlertsPage } from '@/features/admin/pages/AdminAlertsPage';
import { AdminCopilotPage } from '@/features/admin/pages/AdminCopilotPage';
import { AdminReportsPage } from '@/features/admin/pages/AdminReportsPage';
import { AdminPoliciesPage } from '@/features/admin/pages/AdminPoliciesPage';
import { AdminUsersPage } from '@/features/admin/pages/AdminUsersPage';
import { AdminAuditPage } from '@/features/admin/pages/AdminAuditPage';
import { AdminSettingsPage } from '@/features/admin/pages/AdminSettingsPage';

export function AppRouter() {
  return (
    <Routes>
      {/* Public / Shared (5) */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/unauthorized" element={<UnauthorizedPage />} />
      <Route path="/help" element={<HelpPage />} />
      <Route path="/privacy" element={<PrivacyPage />} />

      {/* Visitor Portal (8) */}
      <Route path="/visitor" element={<VisitorHomePage />} />
          <Route path="/visitor/events" element={<VisitorEventsPage />} />
          <Route path="/visitor/nextstep" element={<VisitorNextStepPage />} />
      <Route path="/visitor/register" element={<VisitorRegisterPage />} />
      <Route path="/visitor/confirmation/:id?" element={<VisitorConfirmationPage />} />
      <Route path="/visitor/pass/:id?" element={<VisitorPassPage />} />
      <Route path="/visitor/journey/:id?" element={<VisitorJourneyPage />} />
      <Route path="/visitor/checklist/:id?" element={<VisitorChecklistPage />} />
      <Route path="/visitor/history" element={<VisitorHistoryPage />} />
      <Route path="/visitor/settings" element={<VisitorSettingsPage />} />

      {/* Host / Faculty Portal (7) */}
      <Route path="/host" element={<HostDashboardPage />} />
      <Route path="/host/requests" element={<HostRequestsPage />} />
      <Route path="/host/requests/:id" element={<HostRequestDetailPage />} />
      <Route path="/host/calendar" element={<HostCalendarPage />} />
          <Route path="/host/events" element={<HostEventsPage />} />
      <Route path="/host/visitors" element={<HostVisitorsPage />} />
      <Route path="/host/history" element={<HostHistoryPage />} />
      <Route path="/host/notifications" element={<HostNotificationsPage />} />

      {/* Security Officer Portal (6) */}
      <Route path="/security" element={<SecurityDashboardPage />} />
      <Route path="/security/scan" element={<SecurityScanPage />} />
      <Route path="/security/verify/:token" element={<SecurityVerifyPage />} />
      <Route path="/security/active-visitors" element={<SecurityActiveVisitorsPage />} />
      <Route path="/security/incidents" element={<SecurityIncidentsPage />} />
      <Route path="/security/history" element={<SecurityHistoryPage />} />

      {/* Lab Manager Portal (9) */}
      <Route path="/lab" element={<LabOverviewPage />} />
      <Route path="/lab/equipment" element={<LabEquipmentPage />} />
      <Route path="/lab/equipment/:assetId" element={<LabAssetDetailPage />} />
      <Route path="/lab/checkout" element={<LabCheckoutPage />} />
      <Route path="/lab/returns" element={<LabReturnsPage />} />
      <Route path="/lab/inspections/:assetId" element={<LabInspectionPage />} />
      <Route path="/lab/maintenance" element={<LabMaintenancePage />} />
      <Route path="/lab/checklists" element={<LabChecklistsPage />} />
      <Route path="/lab/activity" element={<LabActivityPage />} />
          <Route path="/lab/custody" element={<LabCustodyPage />} />

      {/* Administrator Portal (14) */}
      <Route path="/admin" element={<AdminOverviewPage />} />
      <Route path="/admin/briefing" element={<AdminBriefingPage />} />
      <Route path="/admin/campus" element={<AdminCampusPage />} />
      <Route path="/admin/visitors" element={<AdminVisitorsPage />} />
          <Route path="/admin/attendance" element={<AdminAttendancePage />} />
          <Route path="/admin/events" element={<AdminEventsPage />} />
      <Route path="/admin/approvals" element={<AdminApprovalsPage />} />
      <Route path="/admin/assets" element={<AdminAssetsPage />} />
      <Route path="/admin/labs" element={<AdminLabsPage />} />
      <Route path="/admin/alerts" element={<AdminAlertsPage />} />
      <Route path="/admin/copilot" element={<AdminCopilotPage />} />
      <Route path="/admin/reports" element={<AdminReportsPage />} />
      <Route path="/admin/policies" element={<AdminPoliciesPage />} />
      <Route path="/admin/users" element={<AdminUsersPage />} />
      <Route path="/admin/audit" element={<AdminAuditPage />} />
      <Route path="/admin/settings" element={<AdminSettingsPage />} />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
