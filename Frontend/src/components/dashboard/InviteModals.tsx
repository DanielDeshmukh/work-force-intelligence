import { useLocation, useNavigate } from 'react-router-dom'
import type { InviteReady } from '../../context/DashboardContext'
import { AddRoleModal } from '../modals/AddRoleModal'
import { InviteApplicantModal } from '../modals/InviteApplicantModal'
import { InviteReadyModal } from '../modals/InviteReadyModal'

type InviteModalsProps = {
  basePath:
    | '/dashboard'
    | '/applicants'
    | '/workspace/roles'
    | '/workspace/applicants'
  inviteReady: InviteReady | null
  setInviteReady: (v: InviteReady | null) => void
}

export function InviteModals({
  basePath,
  inviteReady,
  setInviteReady,
}: InviteModalsProps) {
  const navigate = useNavigate()
  const { pathname } = useLocation()

  const showRole = pathname.endsWith('/roles/add')
  const showInviteReady = inviteReady !== null
  const showInvite =
    (pathname.endsWith('/invite') || pathname.endsWith('/applicants/add')) &&
    !showInviteReady

  function close() {
    setInviteReady(null)
    navigate(basePath, { replace: true })
  }

  return (
    <>
      {showRole ? <AddRoleModal onClose={close} /> : null}
      {showInvite ? (
        <InviteApplicantModal
          onClose={close}
          onCreated={(ready) => setInviteReady(ready)}
        />
      ) : null}
      {showInviteReady && inviteReady ? (
        <InviteReadyModal ready={inviteReady} onClose={close} />
      ) : null}
    </>
  )
}