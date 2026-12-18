import { BrowserRouter, Navigate, Route, Routes, useParams } from 'react-router-dom'
import { AgentLayout } from './components/agent/AgentLayout'
import { RequireHr } from './components/RequireHr'
import { HrAuthProvider } from './context/HrAuth'
import { AddRolePage } from './pages/AddRolePage'
import { ApplicantDetailPage } from './pages/ApplicantDetailPage'
import { ApplicantsPage } from './pages/ApplicantsPage'
import { CvPage } from './pages/CvPage'
import { DashboardPage } from './pages/DashboardPage'
import { InviteApplicantPage } from './pages/InviteApplicantPage'
import { WorkspacePage } from './pages/WorkspacePage'
import { ScreeningApp, ScreeningDemoRedirect } from './pages/screening/ScreeningApp'

export default function App() {
  return (
    <HrAuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Navigate to="/dashboard" replace />} />
          <Route path="/register" element={<Navigate to="/dashboard" replace />} />

          <Route path="/screening/demo" element={<ScreeningDemoRedirect />} />
          <Route path="/screening/:token/*" element={<ScreeningApp />} />

          <Route
            element={
              <RequireHr>
                <AgentLayout />
              </RequireHr>
            }
          >
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/dashboard/invite" element={<InviteApplicantPage />} />
            <Route path="/dashboard/roles/add" element={<AddRolePage />} />
            <Route path="/applicants" element={<ApplicantsPage />} />
            <Route path="/applicants/invite" element={<InviteApplicantPage />} />
            <Route path="/applicants/:id" element={<ApplicantDetailPage />} />
            <Route path="/workspace" element={<Navigate to="/workspace/applicants" replace />} />
            <Route path="/workspace/:tab" element={<WorkspacePage />} />
            <Route path="/workspace/:tab/add" element={<WorkspaceAddRoute />} />
            <Route path="/cv" element={<CvPage />} />
          </Route>

          <Route path="/employees" element={<Navigate to="/applicants" replace />} />
          <Route path="/employees/:id" element={<EmployeeAlias />} />

          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/index.html" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </HrAuthProvider>
  )
}

function WorkspaceAddRoute() {
  const { tab } = useParams()
  if (tab === 'roles') return <AddRolePage />
  return <InviteApplicantPage />
}

function EmployeeAlias() {
  const { id } = useParams()
  return <Navigate to={`/applicants/${id}`} replace />
}