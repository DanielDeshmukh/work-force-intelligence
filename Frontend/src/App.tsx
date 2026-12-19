import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { TooltipLayer } from './components/TooltipLayer'
import { GuestOnly } from './components/routing/GuestOnly'
import { RequireAuth } from './components/routing/RequireAuth'
import { DashboardLayout } from './components/dashboard/DashboardLayout'
import { isHrSigned } from './lib/hrSession'
import { LoginPage } from './pages/LoginPage'
import { RegisterPage } from './pages/RegisterPage'
import { ApplicantReportPage } from './pages/dashboard/ApplicantReportPage'
import { ApplicantsPage } from './pages/dashboard/ApplicantsPage'
import { DashboardHomePage } from './pages/dashboard/DashboardHomePage'
import { WorkspacePage } from './pages/dashboard/WorkspacePage'

function RootRedirect() {
  return <Navigate to={isHrSigned() ? '/dashboard' : '/login'} replace />
}

export default function App() {
  return (
    <BrowserRouter>
      <TooltipLayer />
      <Routes>
        <Route path="/" element={<RootRedirect />} />
        <Route element={<GuestOnly />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>
        <Route element={<RequireAuth />}>
          <Route element={<DashboardLayout />}>
            <Route path="/dashboard" element={<DashboardHomePage />} />
            <Route path="/dashboard/invite" element={<DashboardHomePage />} />
            <Route path="/dashboard/roles/add" element={<DashboardHomePage />} />
            <Route path="/applicants" element={<ApplicantsPage />} />
            <Route path="/applicants/invite" element={<ApplicantsPage />} />
            <Route path="/applicants/:id" element={<ApplicantReportPage />} />
            <Route path="/workspace/roles" element={<WorkspacePage />} />
            <Route path="/workspace/roles/add" element={<WorkspacePage />} />
            <Route path="/workspace/applicants" element={<WorkspacePage />} />
            <Route path="/workspace/applicants/add" element={<WorkspacePage />} />
          </Route>
        </Route>
        <Route path="*" element={<RootRedirect />} />
      </Routes>
    </BrowserRouter>
  )
}