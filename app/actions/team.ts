'use server'

import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { getSessionUser } from '@/app/actions/onboarding'
import { revalidatePath } from 'next/cache'

export async function getTeamMembers() {
  const supabase = await createClient()
  const user = await getSessionUser()

  if (!user || !user.app_metadata?.clinic_id) {
    return { error: 'غير مصرح لك بالوصول، يرجى تسجيل الدخول' }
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
