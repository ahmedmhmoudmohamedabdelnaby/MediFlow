'use server'

import { createClient } from '@/lib/supabase/server'
import { getSessionUser } from '@/app/actions/onboarding'
import { revalidatePath } from 'next/cache'

export async function getClinicSettings() {
  const supabase = await createClient()
  const user = await getSessionUser()

  if (!user || !user.app_metadata?.clinic_id) {
    return { error: 'غير مصرح لك بالوصول، يرجى تسجيل الدخول' }
  }

  const { data, error } = await supabase
    .from('clinics')
    .select('*')
    .eq('id', user.app_metadata.clinic_id)
    .single()

  if (error) {
    return { data: null, error: error.message }
  }

  return { data, error: null }
}

export async function updateClinicSettings(data: {
  name: string
  phone: string
  email: string
  working_hours?: any
  holidays?: any
}) {
  const supabase = await createClient()
  const user = await getSessionUser()

  if (!user || !user.app_metadata?.clinic_id) {
    return { error: 'غير مصرح لك بالوصول، يرجى تسجيل الدخول' }
  }

  const { hasPermission } = await import('@/app/actions/onboarding')
  if (!hasPermission(user, 'settings.manage')) {
    return { error: 'غير مصرح لك بتعديل إعدادات العيادة' }
  }

  const { error } = await supabase
    .from('clinics')
    .update({
      name: data.name,
      phone: data.phone,
      email: data.email,
      working_hours: data.working_hours,
      holidays: data.holidays
    })
    .eq('id', user.app_metadata.clinic_id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/settings/clinic')
  return { error: null }
}
