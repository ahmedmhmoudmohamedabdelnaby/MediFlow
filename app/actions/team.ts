'use server'

import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { getSessionUser, hasPermission } from '@/app/actions/onboarding'
import { revalidatePath } from 'next/cache'

export async function getTeamMembers() {
  const supabase = await createClient()
  const user = await getSessionUser()

  if (!user || !user.app_metadata?.clinic_id) {
    return { error: 'غير مصرح لك بالوصول، يرجى تسجيل الدخول' }
  }

  if (!hasPermission(user, 'team.manage')) {
    return { error: 'غير مصرح لك باستعراض بيانات الفريق' }
  }

  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('clinic_id', user.app_metadata.clinic_id)
    .order('created_at', { ascending: true })

  if (error) {
    return { data: [], error: error.message }
  }

  return { data, error: null }
}

export async function updateTeamMemberRole(userId: string, newRole: string) {
  const supabase = await createClient()
  const user = await getSessionUser()

  if (!user || !user.app_metadata?.clinic_id || !hasPermission(user, 'role.manage')) {
    return { error: 'غير مصرح لك بتعديل الصلاحيات' }
  }
  
  // Note: Only admins should be able to do this. MVP: Assuming RLS or simple UI covers it.
  const { error } = await supabase
    .from('users')
    .update({ role: newRole })
    .eq('id', userId)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/settings/team')
  return { error: null }
}

export async function removeTeamMember(userId: string) {
  const user = await getSessionUser()
  if (!user || !user.app_metadata?.clinic_id || !hasPermission(user, 'team.manage')) {
    return { error: 'غير مصرح لك بحذف أعضاء الفريق' }
  }

  const adminSupabase = createAdminClient()
  
  // In a real app, we delete from auth.users which cascades to public.users.
  // We use admin client because public users table delete might not cascade auth delete depending on schema setup.
  const { error } = await adminSupabase.auth.admin.deleteUser(userId)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/settings/team')
  return { error: null }
}

export async function addTeamMember(data: {
  name: string
  email: string
  role: 'doctor' | 'reception' | 'accountant' | 'admin'
  password?: string
  specialty?: string
}) {
  const user = await getSessionUser()
  if (!user || !user.app_metadata?.clinic_id) {
    return { error: 'غير مصرح لك بالوصول، يرجى تسجيل الدخول أولاً' }
  }

  if (!hasPermission(user, 'team.manage')) {
    return { error: 'غير مصرح لك بإضافة أعضاء للفريق' }
  }

  const clinicId = user.app_metadata.clinic_id
  const adminSupabase = createAdminClient()
  const password = data.password || '12345678' // default simple password if not provided

  try {
    // 1. Create User in Auth
    const { data: authUser, error: authErr } = await adminSupabase.auth.admin.createUser({
      email: data.email,
      password: password,
      email_confirm: true, // Auto-confirm so they can login immediately
      user_metadata: { name: data.name },
      app_metadata: { clinic_id: clinicId }
    })

    if (authErr) {
      throw authErr
    }

    if (!authUser.user) {
      throw new Error('فشل إنشاء حساب المستخدم')
    }

    // 2. Create Public User Record
    const { error: userErr } = await adminSupabase
      .from('users')
      .insert({
        id: authUser.user.id,
        clinic_id: clinicId,
        role: data.role,
        name: data.name,
        email: data.email,
      })

    if (userErr) {
      // Rollback Auth user if public user insert fails
      await adminSupabase.auth.admin.deleteUser(authUser.user.id)
      throw userErr
    }

    // 3. If doctor, create Doctor Record
    if (data.role === 'doctor') {
      const { error: docErr } = await adminSupabase
        .from('doctors')
        .insert({
          clinic_id: clinicId,
          user_id: authUser.user.id,
          specialty: data.specialty || 'عمومي',
          working_hours: {
            saturday: [{ start: '09:00', end: '17:00' }],
            sunday: [{ start: '09:00', end: '17:00' }],
            monday: [{ start: '09:00', end: '17:00' }],
            tuesday: [{ start: '09:00', end: '17:00' }],
            wednesday: [{ start: '09:00', end: '17:00' }],
            thursday: [{ start: '09:00', end: '17:00' }],
            friday: []
          }
        })

      if (docErr) {
        // Rollback public user and auth user if doctor insert fails
        await adminSupabase.from('users').delete().eq('id', authUser.user.id)
        await adminSupabase.auth.admin.deleteUser(authUser.user.id)
        throw docErr
      }
    }

    revalidatePath('/settings/team')
    return { error: null }
  } catch (err: any) {
    console.error('Error adding team member:', err)
    return { error: err.message || 'حدث خطأ أثناء إضافة عضو الفريق' }
  }
}

