import { requirePermission } from '@/app/actions/onboarding'

export default async function TeamSettingsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  await requirePermission('team.manage')
  return <>{children}</>
}
