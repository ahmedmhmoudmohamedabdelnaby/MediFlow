'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { createClient as createServerSupabase } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { isPlaceholderConfig } from '@/lib/supabase/is-placeholder'
import crypto from 'crypto'

export type DoctorInput = {
  name: string
  specialty: string
  workingHours: {
    [day: string]: { start: string; end: string }[]
  }
}

export type OnboardingData = {
  clinicName: string
  clinicPhone: string
  clinicEmail: string
  doctors: DoctorInput[]
}

// Check if logged in (mock or real)
export function hasPermission(user: any, permission: string) {
  if (!user || !user.permissions) return false
  if (user.role === 'admin') return true
  return user.permissions.includes(permission)
}

export async function requirePermission(permission: string) {
  const user = await getSessionUser()
  if (!user) {
    redirect('/login')
  }
  if (!hasPermission(user, permission)) {
    const { logAudit } = await import('@/app/actions/audit')
    await logAudit({
      action: 'ACCESS_DENIED',
      resource_type: permission,
      status: 'DENIED'
    })
    redirect('/dashboard?error=unauthorized')
  }
  return user
}

export async function getSessionUser() {
  const cookieStore = await cookies()
  if (isPlaceholderConfig()) {
    const mockSession = cookieStore.get('mediflow_mock_session')
    if (mockSession?.value) {
      try {
        return JSON.parse(mockSession.value)
      } catch {
        return null
      }
    }
    return null
  }

  const supabase = await createServerSupabase()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  let dbUser = null
  try {
    const { data } = await supabase
      .from('users')
      .select('role, doctor_id, clinic_id')
      .eq('id', user.id)
      .single()
    dbUser = data
  } catch (err) {
    console.error('Error fetching user RBAC data:', err)
  }

  const basePermissions: Record<string, string[]> = {
    'admin': ['patient.view', 'patient.create', 'patient.edit', 'patient.delete', 'appointment.view', 'appointment.create', 'appointment.edit', 'appointment.cancel', 'invoice.view', 'invoice.create', 'invoice.edit', 'invoice.pay', 'invoice.report.view', 'settings.manage', 'team.manage', 'role.manage', 'emr.view', 'emr.edit', 'prescription.create', 'prescription.view'],
    'doctor': ['patient.view', 'emr.view', 'emr.edit', 'prescription.create', 'prescription.view', 'appointment.view'],
    'reception': ['patient.view', 'patient.create', 'patient.edit', 'appointment.view', 'appointment.create', 'appointment.edit', 'appointment.cancel', 'invoice.create'],
    'accountant': ['invoice.view', 'invoice.pay', 'invoice.report.view']
  }

  const role = dbUser?.role || 'admin'
  const permissions = basePermissions[role] || []

  return {
    id: user.id,
    email: user.email,
    name: user.user_metadata?.name || user.email?.split('@')[0] || 'مستخدم',
    app_metadata: user.app_metadata,
    role,
    doctor_id: dbUser?.doctor_id,
    clinic_id: dbUser?.clinic_id || user.app_metadata?.clinic_id,
    permissions
  }
}

export async function signUpUser(prevState: any, formData: FormData) {
  const email = formData.get('email') as string
  const password = formData.get('password') as string
  const name = formData.get('name') as string

  if (!email || !password || !name) {
    return { error: 'يرجى ملء جميع الحقول المطلوبة' }
  }

  let shouldRedirect = false

  if (isPlaceholderConfig()) {
    // Mock Signup
    const mockUser = {
      id: 'mock-user-' + Math.random().toString(36).substr(2, 9),
      email,
      name,
      app_metadata: { clinic_id: null },
    }
    const cookieStore = await cookies()
    cookieStore.set('mediflow_mock_session', JSON.stringify(mockUser), {
      path: '/',
      maxAge: 60 * 60 * 24, // 1 day
    })
    shouldRedirect = true
  } else {
    try {
      const supabase = await createServerSupabase()
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { name },
        },
      })

      if (error) {
        return { error: error.message }
      }
      shouldRedirect = true
    } catch (err: any) {
      return { error: err.message || 'حدث خطأ أثناء التسجيل' }
    }
  }

  if (shouldRedirect) {
    redirect('/setup')
  }
}

export async function loginUser(prevState: any, formData: FormData) {
  const email = formData.get('email') as string
  const password = formData.get('password') as string

  if (!email || !password) {
    return { error: 'يرجى إدخال البريد الإلكتروني وكلمة المرور' }
  }

  let shouldRedirect = false
  let redirectTarget = '/setup'

  if (isPlaceholderConfig()) {
    // Mock Login
    const cookieStore = await cookies()
    const mockSession = cookieStore.get('mediflow_mock_session')
    let clinicId = null
    let name = 'مدير العيادة'

    if (mockSession?.value) {
      try {
        const u = JSON.parse(mockSession.value)
        clinicId = u.app_metadata?.clinic_id
        name = u.name || name
      } catch {}
    }

    const mockUser = {
      id: 'mock-user-login',
      email,
      name,
      app_metadata: { clinic_id: clinicId },
    }

    cookieStore.set('mediflow_mock_session', JSON.stringify(mockUser), {
      path: '/',
      maxAge: 60 * 60 * 24,
    })

    shouldRedirect = true
    redirectTarget = clinicId ? '/appointments' : '/setup'
  } else {
    try {
      const supabase = await createServerSupabase()
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) {
        return { error: error.message }
      }

      shouldRedirect = true
      redirectTarget = data.user?.app_metadata?.clinic_id ? '/appointments' : '/setup'
    } catch (err: any) {
      return { error: err.message || 'حدث خطأ أثناء تسجيل الدخول' }
    }
  }

  if (shouldRedirect) {
    redirect(redirectTarget)
  }
}

export async function logoutUser() {
  const cookieStore = await cookies()
  if (isPlaceholderConfig()) {
    cookieStore.delete('mediflow_mock_session')
    cookieStore.delete('mediflow_mock_clinic_data')
  } else {
    const supabase = await createServerSupabase()
    await supabase.auth.signOut()
  }
  redirect('/login')
}

export async function completeOnboarding(data: OnboardingData) {
  const user = await getSessionUser()
  if (!user) {
    return { error: 'غير مصرح لك بالوصول، يرجى تسجيل الدخول أولاً' }
  }

  let shouldRedirect = false

  if (isPlaceholderConfig()) {
    // Mock Onboarding Save
    const clinicId = 'mock-clinic-' + Math.random().toString(36).substr(2, 9)
    const cookieStore = await cookies()
    
    // Update session
    const updatedUser = {
      ...user,
      app_metadata: {
        ...user.app_metadata,
        clinic_id: clinicId,
      },
    }
    cookieStore.set('mediflow_mock_session', JSON.stringify(updatedUser), {
      path: '/',
      maxAge: 60 * 60 * 24,
    })

    // Store mock clinic database in cookies
    cookieStore.set('mediflow_mock_clinic_data', JSON.stringify({
      id: clinicId,
      ...data,
    }), {
      path: '/',
      maxAge: 60 * 60 * 24 * 30, // 30 days
    })

    shouldRedirect = true
  } else {
    try {
      const adminSupabase = createAdminClient()

      // 1. Create Clinic
      const { data: clinic, error: clinicErr } = await adminSupabase
        .from('clinics')
        .insert({
          name: data.clinicName,
          phone: data.clinicPhone,
          email: data.clinicEmail,
        })
        .select()
        .single()

      if (clinicErr) throw clinicErr

      // 2. Set user metadata in Auth (so RLS works in future sessions)
      const { error: authErr } = await adminSupabase.auth.admin.updateUserById(
        user.id,
        { app_metadata: { clinic_id: clinic.id } }
      )

      if (authErr) throw authErr

      // 3. Create Public User Record
      const { error: userErr } = await adminSupabase
        .from('users')
        .insert({
          id: user.id,
          clinic_id: clinic.id,
          role: 'admin',
          name: user.name || 'مدير العيادة',
          email: user.email,
        })

      if (userErr) throw userErr

      // 4. Create Doctors
      for (const doc of data.doctors) {
        const doctorUuid = crypto.randomUUID()

        const { error: docUserErr } = await adminSupabase
          .from('users')
          .insert({
            id: doctorUuid,
            clinic_id: clinic.id,
            role: 'doctor',
            name: doc.name,
            email: `${doctorUuid}@mediflow.placeholder.com`, // dummy email
          })

        if (docUserErr) throw docUserErr

        const { error: docErr } = await adminSupabase
          .from('doctors')
          .insert({
            clinic_id: clinic.id,
            user_id: doctorUuid,
            specialty: doc.specialty,
            working_hours: doc.workingHours,
          })

        if (docErr) throw docErr
      }

      shouldRedirect = true
    } catch (err: any) {
      return { error: err.message || 'حدث خطأ أثناء حفظ الإعدادات' }
    }
  }

  if (shouldRedirect) {
    if (!isPlaceholderConfig()) {
      try {
        fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/slots/generate`, {
          method: 'POST',
        }).catch(() => {})
      } catch (e) {
        console.error('Failed to trigger slots generation background task:', e)
      }
    }
    return { success: true, redirectTarget: '/appointments' }
  }
}
