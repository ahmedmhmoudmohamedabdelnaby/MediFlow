import { requirePermission } from '@/app/actions/onboarding'

export default async function RolesSettingsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  await requirePermission('role.manage')
  return <>{children}</>
}
