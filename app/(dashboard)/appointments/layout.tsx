import { requirePermission } from '@/app/actions/onboarding'

export default async function AppointmentsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  await requirePermission('appointment.view')
  return <>{children}</>
}
