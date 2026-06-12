'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function getAvailableSlots(doctorId: string, date: string) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('available_slots')
    .select('*')
    .eq('doctor_id', doctorId)
    .eq('date', date)
    .order('start_time', { ascending: true })

  if (error) {
    console.error('Error fetching available slots:', error)
    return { data: [], error: error.message }
  }

  return { data, error: null }
}

export async function getDoctorAppointments(doctorId: string, date?: string) {
  const supabase = await createClient()

  let query = supabase
    .from('appointments')
    .select(`
      *,
      patients ( name, phone )
    `)
    .eq('doctor_id', doctorId)
    .order('start_time', { ascending: true })

  if (date) {
    query = query.eq('date', date)
  }

  const { data, error } = await query

  if (error) {
    console.error('Error fetching doctor appointments:', error)
    return { data: [], error: error.message }
  }

  return { data, error: null }
}

export async function createAppointment(data: {
  clinic_id: string
  doctor_id: string
  patient_id: string
  date: string
  start_time: string
  end_time: string
  notes?: string
}) {
  const supabase = await createClient()

  // Start transaction/RPC logic or just do sequentially for MVP
  // 1. Mark slot as booked
  const { error: slotError } = await supabase
    .from('available_slots')
    .update({ is_booked: true })
    .eq('doctor_id', data.doctor_id)
    .eq('date', data.date)
    .eq('start_time', data.start_time)
    // could also check is_booked = false

  if (slotError) {
    console.error('Error booking slot:', slotError)
    return { error: 'Slot is no longer available or could not be updated.' }
  }

  // 2. Create Appointment
  const { error } = await supabase
    .from('appointments')
    .insert([{
      clinic_id: data.clinic_id,
      doctor_id: data.doctor_id,
      patient_id: data.patient_id,
      date: data.date,
      start_time: data.start_time,
      end_time: data.end_time,
      status: 'waiting',
      notes: data.notes || null,
    }])

  if (error) {
    console.error('Error creating appointment:', error)
    // Rollback slot ideally, or keep simple for MVP
    await supabase.from('available_slots').update({ is_booked: false }).eq('doctor_id', data.doctor_id).eq('date', data.date).eq('start_time', data.start_time)
    return { error: error.message }
  }

  revalidatePath('/appointments')
  revalidatePath('/appointments/my')
  return { error: null }
}

export async function updateAppointmentStatus(id: string, status: string) {
  const supabase = await createClient()

  const { error } = await supabase
    .from('appointments')
    .update({ status })
    .eq('id', id)

  if (error) {
    console.error('Error updating appointment status:', error)
    return { error: error.message }
  }

  revalidatePath('/appointments')
  revalidatePath('/appointments/my')
  return { error: null }
}

export async function cancelAppointment(id: string) {
  const supabase = await createClient()

  // Get appointment details to free up slot
  const { data: appointment } = await supabase
    .from('appointments')
    .select('doctor_id, date, start_time')
    .eq('id', id)
    .single()

  const { error } = await supabase
    .from('appointments')
    .update({ status: 'cancelled' })
    .eq('id', id)

  if (error) {
    console.error('Error cancelling appointment:', error)
    return { error: error.message }
  }

  // Free slot
  if (appointment) {
    await supabase
      .from('available_slots')
      .update({ is_booked: false })
      .eq('doctor_id', appointment.doctor_id)
      .eq('date', appointment.date)
      .eq('start_time', appointment.start_time)
  }

  revalidatePath('/appointments')
  revalidatePath('/appointments/my')
  return { error: null }
}
