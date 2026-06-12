'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

import { getSessionUser, hasPermission } from '@/app/actions/onboarding'

export async function getInvoices(filters?: { status?: string; doctorId?: string; startDate?: string; endDate?: string }) {
  const supabase = await createClient()
  const user = await getSessionUser()
  if (!user || !hasPermission(user, 'invoice.view')) {
    return { data: [], count: 0, error: 'غير مصرح لك بعرض الفواتير' }
  }

  let query = supabase
    .from('invoices')
    .select(`
      *,
      patients ( name, phone ),
      appointments ( doctor_id, doctors ( specialty, users ( name ) ) )
    `, { count: 'exact' })
    .order('created_at', { ascending: false })

  if (filters?.status) {
    query = query.eq('status', filters.status)
  }
  if (filters?.startDate) {
    query = query.gte('created_at', filters.startDate)
  }
  if (filters?.endDate) {
    query = query.lte('created_at', filters.endDate)
  }
  
  // Note: Filtering by doctorId when doctor is related through appointments is tricky in Supabase without a database view or RPC.
  // For MVP, we'll fetch and filter in JS if doctorId is provided, or rely on a simpler approach.

  const { data, count, error } = await query

  if (error) {
    console.error('Error fetching invoices:', error)
    return { data: [], count: 0, error: error.message }
  }

  let filteredData = data
  if (filters?.doctorId) {
    filteredData = data.filter(inv => inv.appointments?.doctor_id === filters.doctorId)
  }

  return { data: filteredData, count: filteredData?.length || 0, error: null }
}

import { getSessionUser } from '@/app/actions/onboarding'

export async function createInvoice(data: {
  patient_id: string
  appointment_id?: string
  amount: number
  status: string
}) {
  const supabase = await createClient()
  const user = await getSessionUser()

  if (!user || !user.app_metadata?.clinic_id || !hasPermission(user, 'invoice.create')) {
    return { error: 'غير مصرح لك بإنشاء الفواتير' }
  }

  const { error } = await supabase
    .from('invoices')
    .insert([{
      clinic_id: user.app_metadata.clinic_id,
      patient_id: data.patient_id,
      appointment_id: data.appointment_id || null,
      amount: data.amount,
      status: data.status,
    }])

  if (error) {
    console.error('Error creating invoice:', error)
    return { error: error.message }
  }

  revalidatePath('/invoices')
  if (data.patient_id) revalidatePath(`/patients/${data.patient_id}`)
  return { error: null }
}

export async function updateInvoiceStatus(id: string, status: string) {
  const supabase = await createClient()
  const user = await getSessionUser()

  if (!user || !hasPermission(user, 'invoice.pay')) {
    return { error: 'غير مصرح لك بتغيير حالة الدفع للفاتورة' }
  }

  const { error } = await supabase
    .from('invoices')
    .update({ status })
    .eq('id', id)

  if (error) {
    console.error('Error updating invoice status:', error)
    return { error: error.message }
  }

  revalidatePath('/invoices')
  return { error: null }
}

export async function getMonthlyReport(month: string) {
  // Month format YYYY-MM
  const supabase = await createClient()
  const user = await getSessionUser()
  
  if (!user || !hasPermission(user, 'invoice.report.view')) {
    return { data: null, error: 'غير مصرح لك بعرض التقارير المالية' }
  }

  const [yearStr, monthStr] = month.split('-')
  const lastDay = new Date(parseInt(yearStr, 10), parseInt(monthStr, 10), 0).getDate()
  
  const startDate = `${month}-01T00:00:00.000Z`
  const endDate = `${month}-${String(lastDay).padStart(2, '0')}T23:59:59.999Z`

  const { data, error } = await supabase
    .from('invoices')
    .select('*')
    .gte('created_at', startDate)
    .lte('created_at', endDate)

  if (error) {
    console.error('Error fetching monthly report:', error)
    return { data: null, error: error.message }
  }

  const totalRevenue = data.reduce((sum, inv) => sum + Number(inv.amount), 0)
  const paidRevenue = data.filter(inv => inv.status === 'paid').reduce((sum, inv) => sum + Number(inv.amount), 0)
  const pendingRevenue = totalRevenue - paidRevenue
  const invoiceCount = data.length
  
  const paidCount = data.filter(inv => inv.status === 'paid').length
  const pendingCount = data.filter(inv => inv.status === 'pending').length

  return {
    data: {
      totalRevenue,
      paidRevenue,
      pendingRevenue,
      invoiceCount,
      paidCount,
      pendingCount,
      invoices: data
    },
    error: null
  }
}
