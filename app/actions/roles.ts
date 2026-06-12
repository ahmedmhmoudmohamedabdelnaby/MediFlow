'use server'

import { createClient } from '@/lib/supabase/server'
import { getSessionUser, hasPermission } from '@/app/actions/onboarding'
import { logAudit } from '@/app/actions/audit'
import { revalidatePath } from 'next/cache'

export async function getRolesAndPermissions() {
  const supabase = await createClient()
  const user = await getSessionUser()

  if (!user || !hasPermission(user, 'role.manage')) {
    return { error: 'غير مصرح لك بعرض الصلاحيات' }
  }

  const { data: roles, error: rolesError } = await supabase.from('roles').select('*')
  const { data: permissions, error: permError } = await supabase.from('permissions').select('*')
  const { data: rolePermissions, error: mappingError } = await supabase.from('role_permissions').select('*')

  if (rolesError || permError || mappingError) {
    return { error: 'حدث خطأ أثناء جلب الصلاحيات' }
  }

  // Map permissions to roles
  const rolesWithPermissions = roles.map(role => {
    const rolePermIds = rolePermissions
      .filter(rp => rp.role_id === role.id)
      .map(rp => rp.permission_id)
    return {
      ...role,
      permissions: permissions.filter(p => rolePermIds.includes(p.id))
    }
  })

  return { roles: rolesWithPermissions, allPermissions: permissions, error: null }
}

export async function assignPermissions(roleId: string, permissionIds: string[]) {
  const supabase = await createClient()
  const user = await getSessionUser()

  if (!user || !hasPermission(user, 'role.manage')) {
    return { error: 'غير مصرح لك بتعديل الصلاحيات' }
  }

  // Check if role is admin (we shouldn't restrict admin permissions)
  const { data: role } = await supabase.from('roles').select('name').eq('id', roleId).single()
  if (role?.name === 'admin') {
    return { error: 'لا يمكن تعديل صلاحيات المدير' }
  }

  // Clear existing mapping
  const { error: deleteError } = await supabase
    .from('role_permissions')
    .delete()
    .eq('role_id', roleId)

  if (deleteError) {
    return { error: 'حدث خطأ أثناء مسح الصلاحيات القديمة' }
  }

  // Insert new mappings
  if (permissionIds.length > 0) {
    const newMappings = permissionIds.map(permId => ({
      role_id: roleId,
      permission_id: permId
    }))
    
    const { error: insertError } = await supabase
      .from('role_permissions')
      .insert(newMappings)

    if (insertError) {
      return { error: 'حدث خطأ أثناء إضافة الصلاحيات الجديدة' }
    }
  }

  await logAudit({
    action: 'UPDATE',
    resource_type: 'ROLE_PERMISSIONS',
    resource_id: roleId,
    status: 'SUCCESS',
    new_data: { permissionIds }
  })

  revalidatePath('/settings/roles')
  return { error: null }
}
