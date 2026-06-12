'use server'

import { createClient } from '@/lib/supabase/server'
import { getSessionUser, hasPermission } from '@/app/actions/onboarding'
import { headers } from 'next/headers'

export async function logAudit(data: {
  action: 'LOGIN' | 'LOGOUT' | 'CREATE' | 'UPDATE' | 'DELETE' | 'ACCESS_DENIED'
  resource_type: string
  resource_id?: string
  status: 'SUCCESS' | 'DENIED' | 'ERROR'
  old_data?: any
  new_data?: any
}) {
  try {
    const supabase = await createClient()
    const user = await getSessionUser()

    if (!user || !user.app_metadata?.clinic_id) return

    const headersList = await headers()
    const ip_address = headersList.get('x-forwarded-for') || headersList.get('x-real-ip') || 'unknown'

    await supabase.from('audit_logs').insert({
      clinic_id: user.app_metadata.clinic_id,
      user_id: user.id,
      action: data.action,
      resource_type: data.resource_type,
      resource_id: data.resource_id,
      status: data.status,
      old_data: data.old_data || null,
      new_data: data.new_data || null,
      ip_address
    })
  } catch (error) {
    console.error('Audit log failed:', error)
  }
}

export async function getAuditLogs() {
  const supabase = await createClient()
  const user = await getSessionUser()

  if (!user || user.role !== 'admin') {
    return { data: [], error: 'غير مصرح لك بعرض السجلات' }
  }

  const { data, error } = await supabase
    .from('audit_logs')
    .select('*, users(name)')
    .order('created_at', { ascending: false })
    .limit(100)

  if (error) {
    return { data: [], error: error.message }
  }

  return { data, error: null }
}
