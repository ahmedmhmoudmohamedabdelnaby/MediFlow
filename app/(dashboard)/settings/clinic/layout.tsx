import { requirePermission } from '@/app/actions/onboarding'

export default async function ClinicSettingsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  await requirePermission('settings.manage')
  return <>{children}</>
}
