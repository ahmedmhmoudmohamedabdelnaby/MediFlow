'use server'

import { createClient } from '@/lib/supabase/server'
import { getSessionUser } from '@/app/actions/onboarding'

export async function getDashboardStats() {
  const supabase = await createClient()
  const user = await getSessionUser()

  if (!user || !user.app_metadata?.clinic_id) {
    return { error: 'غير مصرح لك بالوصول، يرجى تسجيل الدخول' }
  }

  const clinicId = user.app_metadata.clinic_id

  // 1. Appointments Today
  const today = new Date().toISOString().split('T')[0]
  const { count: appointmentsToday } = await supabase
    .from('appointments')
    .select('*', { count: 'exact', head: true })
    .eq('clinic_id', clinicId)
    .eq('date', today)

  // 2. Month Revenue
  const startOfMonth = new Date()
  startOfMonth.setDate(1)
  startOfMonth.setHours(0,0,0,0)
  
  const { data: invoices } = await supabase
    .from('invoices')
    .select('amount, status')
    .eq('clinic_id', clinicId)
    .gte('created_at', startOfMonth.toISOString())

  const monthRevenue = invoices?.reduce((sum, inv) => sum + Number(inv.amount), 0) || 0

  // 3. New Patients this month
  const { count: newPatients } = await supabase
    .from('patients')
    .select('*', { count: 'exact', head: true })
    .eq('clinic_id', clinicId)
    .gte('created_at', startOfMonth.toISOString())

  // 4. Cancellation Ratio (all time or month, let's do month)
  const { data: monthAppointments } = await supabase
    .from('appointments')
    .select('status')
    .eq('clinic_id', clinicId)
    .gte('created_at', startOfMonth.toISOString())

  let cancelRatio = 0
  if (monthAppointments && monthAppointments.length > 0) {
    const cancelledCount = monthAppointments.filter(a => a.status === 'cancelled').length
    cancelRatio = Math.round((cancelledCount / monthAppointments.length) * 100)
  }

  return {
    data: {
      appointmentsToday: appointmentsToday || 0,
      monthRevenue,
      newPatients: newPatients || 0,
      cancelRatio
    },
    error: null
  }
}
