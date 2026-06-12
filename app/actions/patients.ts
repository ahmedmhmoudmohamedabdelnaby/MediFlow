'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

import { getSessionUser, hasPermission } from '@/app/actions/onboarding'
import { logAudit } from '@/app/actions/audit'

export async function getPatients(filters?: { search?: string; doctorId?: string }) {
  const supabase = await createClient()
  const user = await getSessionUser()

  if (!user || !hasPermission(user, 'patient.view')) {
    return { data: [], count: 0, error: 'غير مصرح لك بعرض المرضى' }
  }

  // If user is a doctor, restrict to their patients.
  // For MVP, if they are a doctor, we can enforce filter by doctorId or just join appointments
  let selectQuery = '*'
  if (user.role === 'doctor' && user.doctor_id) {
    selectQuery = '*, appointments!inner(doctor_id)'
  }

  let query = supabase
    .from('patients')
    .select(selectQuery, { count: 'exact' })
    .order('created_at', { ascending: false })

  if (user.role === 'doctor' && user.doctor_id) {
    query = query.eq('appointments.doctor_id', user.doctor_id)
  }

  if (filters?.search) {
    query = query.or(`name.ilike.%${filters.search}%,phone.ilike.%${filters.search}%`)
  }

  // Doctor filter could mean patients who had an appointment with this doctor.
  // We'll skip complex doctor join for MVP unless explicitly needed, or do it if needed.

  const { data, error, count } = await query

  if (error) {
    console.error('Error fetching patients:', error)
    return { data: [], count: 0, error: error.message }
  }

  return { data, count, error: null }
}

import { getSessionUser } from '@/app/actions/onboarding'

export async function createPatient(data: {
  name: string
  phone: string
  dob?: string
  gender?: string
  chronic?: string
  allergies?: string
  blood_type?: string
}) {
  const supabase = await createClient()
  const user = await getSessionUser()

  if (!user || !user.app_metadata?.clinic_id || !hasPermission(user, 'patient.create')) {
    return { error: 'غير مصرح لك بإضافة مريض' }
  }

  // Make sure we only pass valid fields.
  const { error } = await supabase
    .from('patients')
    .insert([{
      clinic_id: user.app_metadata.clinic_id,
      name: data.name,
      phone: data.phone,
      dob: data.dob || null,
      gender: data.gender || null,
      chronic: data.chronic || null,
      allergies: data.allergies || null,
      blood_type: data.blood_type || null
    }])

  if (error) {
    console.error('Error creating patient:', error)
    return { error: error.message }
  }

  revalidatePath('/patients')
  return { error: null }
}

export async function updatePatient(id: string, data: Partial<{
  name: string
  phone: string
  dob: string
  gender: string
  chronic: string
  allergies: string
  blood_type: string
}>) {
  const supabase = await createClient()
  const user = await getSessionUser()

  if (!user || !hasPermission(user, 'patient.edit')) {
    return { error: 'غير مصرح لك بتعديل بيانات المرضى' }
  }

  const { error } = await supabase
    .from('patients')
    .update(data)
    .eq('id', id)

  if (error) {
    console.error('Error updating patient:', error)
    return { error: error.message }
  }

  revalidatePath('/patients')
  revalidatePath(`/patients/${id}`)
  return { error: null }
}

export async function getPatientById(id: string) {
  const supabase = await createClient()
  const user = await getSessionUser()

  if (!user || !hasPermission(user, 'patient.view')) {
    return { data: null, error: 'غير مصرح لك' }
  }

  const { data, error } = await supabase
    .from('patients')
    .select(`
      *,
      appointments(*),
      invoices(*)
    `)
    .eq('id', id)
    .single()

  if (error) {
    console.error('Error fetching patient details:', error)
    return { data: null, error: error.message }
  }

  return { data, error: null }
}
