import { NextRequest, NextResponse } from 'next/server'
import { createClient as createServerSupabase } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { isPlaceholderConfig } from '@/lib/supabase/is-placeholder'
import { cookies } from 'next/headers'

// Helper to split a time range into 30-minute slots
function generateTimeSlots(startStr: string, endStr: string, intervalMinutes = 30) {
  const slots: { start: string; end: string }[] = []
  
  const [startH, startM] = startStr.split(':').map(Number)
  const [endH, endM] = endStr.split(':').map(Number)
  
  let currentMinutes = startH * 60 + startM
  const endMinutes = endH * 60 + endM
  
  while (currentMinutes + intervalMinutes <= endMinutes) {
    const nextMinutes = currentMinutes + intervalMinutes
    
    const formatTime = (totalMin: number) => {
      const h = Math.floor(totalMin / 60).toString().padStart(2, '0')
      const m = (totalMin % 60).toString().padStart(2, '0')
      return `${h}:${m}:00`
    }
    
    slots.push({
      start: formatTime(currentMinutes),
      end: formatTime(nextMinutes)
    })
    
    currentMinutes = nextMinutes
  }
  
  return slots
}

export async function POST(request: NextRequest) {
  if (isPlaceholderConfig()) {
    return NextResponse.json({
      success: true,
      message: 'Slots generated successfully in Mock Mode.',
      mock: true
    })
  }

  try {
    const body = await request.json().catch(() => ({}))
    const { doctorId } = body

    const supabase = await createServerSupabase()
    
    // Get current authenticated user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const clinicId = user.app_metadata?.clinic_id
    if (!clinicId) {
      return NextResponse.json({ error: 'User does not belong to a clinic' }, { status: 400 })
    }

    const adminSupabase = createAdminClient()

    // 1. Fetch doctors
    let query = adminSupabase
      .from('doctors')
      .select('id, working_hours')
      .eq('clinic_id', clinicId)

    if (doctorId) {
      query = query.eq('id', doctorId)
    }

    const { data: doctors, error: docsError } = await query
    if (docsError) {
      throw docsError
    }

    if (!doctors || doctors.length === 0) {
      return NextResponse.json({ success: true, message: 'No doctors found' })
    }

    // 2. Generate slots for next 30 days
    const today = new Date()
    const slotsToInsert: any[] = []

    for (const doc of doctors) {
      const workingHours = doc.working_hours as Record<string, { start: string; end: string }[]>
      if (!workingHours || Object.keys(workingHours).length === 0) {
        continue
      }

      // Loop for 30 days starting today
      for (let i = 0; i < 30; i++) {
        const currentDate = new Date(today)
        currentDate.setDate(today.getDate() + i)
        
        const dateString = currentDate.toISOString().split('T')[0]
        const dayOfWeek = currentDate.toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase()

        const activeRanges = workingHours[dayOfWeek]
        if (!activeRanges || activeRanges.length === 0) {
          continue
        }

        for (const range of activeRanges) {
          if (!range.start || !range.end) continue
          const timeSegments = generateTimeSlots(range.start, range.end, 30)

          for (const segment of timeSegments) {
            slotsToInsert.push({
              doctor_id: doc.id,
              clinic_id: clinicId,
              date: dateString,
              start_time: segment.start,
              end_time: segment.end,
              is_booked: false
            })
          }
        }
      }
    }

    if (slotsToInsert.length > 0) {
      // Clean future unbooked slots for these doctors to prevent stale schedules
      const doctorIds = doctors.map(d => d.id)
      const todayStr = today.toISOString().split('T')[0]

      const { error: deleteError } = await adminSupabase
        .from('available_slots')
        .delete()
        .in('doctor_id', doctorIds)
        .gte('date', todayStr)
        .eq('is_booked', false)

      if (deleteError) {
        throw deleteError
      }

      // Insert new slots
      // ON CONFLICT (doctor_id, date, start_time) DO NOTHING
      const { error: insertError } = await adminSupabase
        .from('available_slots')
        .insert(slotsToInsert)

      if (insertError) {
        throw insertError
      }
    }

    return NextResponse.json({
      success: true,
      message: `Generated available slots successfully. Total slots: ${slotsToInsert.length}`
    })
  } catch (err: any) {
    console.error('Error generating slots:', err)
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 })
  }
}
