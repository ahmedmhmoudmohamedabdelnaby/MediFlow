'use client'

import React, { useState, useEffect } from 'react'
import { Shield, ShieldAlert, Check, Save } from 'lucide-react'
import { getRolesAndPermissions, assignPermissions } from '@/app/actions/roles'
import { toast } from 'sonner'

export default function RolesSettingsPage() {
  const [roles, setRoles] = useState<any[]>([])
  const [allPermissions, setAllPermissions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedRole, setSelectedRole] = useState<any>(null)
  const [currentPermissions, setCurrentPermissions] = useState<Set<string>>(new Set())
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    async function loadData() {
      const { roles, allPermissions, error } = await getRolesAndPermissions()
      if (error) {
        toast.error(error)
      } else {
        setRoles(roles || [])
        setAllPermissions(allPermissions || [])
        if (roles && roles.length > 0) {
          handleSelectRole(roles[0])
        }
      }
      setLoading(false)
    }
    loadData()
  }, [])

  const handleSelectRole = (role: any) => {
    setSelectedRole(role)
    setCurrentPermissions(new Set(role.permissions.map((p: any) => p.id)))
  }

  const togglePermission = (permId: string) => {
    if (selectedRole?.name === 'admin') {
      toast.error('لا يمكن تعديل صلاحيات المدير')
      return
    }
    const newPerms = new Set(currentPermissions)
    if (newPerms.has(permId)) {
      newPerms.delete(permId)
    } else {
      newPerms.add(permId)
    }
    setCurrentPermissions(newPerms)
  }

  const handleSave = async () => {
    if (!selectedRole || selectedRole.name === 'admin') return
    
    setIsSaving(true)
    const { error } = await assignPermissions(selectedRole.id, Array.from(currentPermissions))
    
    if (error) {
      toast.error(error)
    } else {
      toast.success('تم تحديث الصلاحيات بنجاح')
      // Update local state
      setRoles(roles.map(r => {
        if (r.id === selectedRole.id) {
          return {
            ...r,
            permissions: allPermissions.filter(p => currentPermissions.has(p.id))
          }
        }
        return r
      }))
    }
    setIsSaving(false)
  }

  if (loading) {
    return <div className="p-8 text-center text-slate-500">جاري تحميل الصلاحيات...</div>
  }

  return (
    <div className="p-6 md:p-10 space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-3">
            <Shield className="h-8 w-8 text-emerald-primary" />
            الصلاحيات والأدوار (Roles & Permissions)
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2">
            إدارة صلاحيات وصول فريق العمل لصفحات النظام المختلفة.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Roles List */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden flex flex-col h-full">
          <div className="p-5 border-b border-slate-100 dark:border-slate-800">
            <h3 className="font-bold text-slate-800 dark:text-slate-100">الأدوار المتاحة</h3>
          </div>
          <div className="p-3 flex-1 flex flex-col gap-2">
            {roles.map(role => (
              <button
                key={role.id}
                onClick={() => handleSelectRole(role)}
                className={`flex items-center justify-between p-4 rounded-xl text-right transition-all ${
                  selectedRole?.id === role.id 
                    ? 'bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 shadow-sm' 
                    : 'hover:bg-slate-50 dark:hover:bg-slate-800/50 border border-transparent'
                }`}
              >
                <div>
                  <p className={`font-bold ${selectedRole?.id === role.id ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-700 dark:text-slate-200'}`}>
                    {role.description} ({role.name})
                  </p>
                  <p className="text-xs text-slate-500 mt-1">{role.permissions.length} صلاحية مسندة</p>
                </div>
                {selectedRole?.id === role.id && <ShieldAlert className="h-5 w-5 text-emerald-500" />}
              </button>
            ))}
          </div>
        </div>

        {/* Permissions Editor */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden flex flex-col h-full">
          {selectedRole ? (
            <>
              <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-800/50">
                <div>
                  <h3 className="font-bold text-slate-800 dark:text-slate-100 text-lg">تعديل صلاحيات {selectedRole.description}</h3>
                  {selectedRole.name === 'admin' && (
                    <p className="text-xs text-red-500 mt-1 font-medium">المدير يمتلك جميع الصلاحيات ولا يمكن تقييده.</p>
                  )}
                </div>
                {selectedRole.name !== 'admin' && (
                  <button
                    onClick={handleSave}
                    disabled={isSaving}
                    className="bg-emerald-primary hover:bg-emerald-hover text-white px-5 py-2.5 rounded-xl font-bold transition-all disabled:opacity-50 flex items-center gap-2 shadow-sm"
                  >
                    {isSaving ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <Save className="h-5 w-5" />
                    )}
                    حفظ التعديلات
                  </button>
                )}
              </div>
              
              <div className="p-5 overflow-y-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {allPermissions.map(perm => (
                    <label 
                      key={perm.id} 
                      className={`flex items-start gap-4 p-4 rounded-xl border transition-all cursor-pointer ${
                        currentPermissions.has(perm.id) 
                          ? 'border-emerald-200 bg-emerald-50/50 dark:border-emerald-500/20 dark:bg-emerald-500/5' 
                          : 'border-slate-100 dark:border-slate-800 hover:border-slate-200 dark:hover:border-slate-700'
                      }`}
                    >
                      <div className="relative flex items-center justify-center pt-0.5">
                        <input
                          type="checkbox"
                          className="peer sr-only"
                          checked={currentPermissions.has(perm.id)}
                          onChange={() => togglePermission(perm.id)}
                          disabled={selectedRole.name === 'admin'}
                        />
                        <div className="w-5 h-5 rounded border-2 border-slate-300 dark:border-slate-600 peer-checked:bg-emerald-primary peer-checked:border-emerald-primary transition-all flex items-center justify-center">
                          {currentPermissions.has(perm.id) && <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />}
                        </div>
                      </div>
                      <div className="flex-1">
                        <p className={`font-semibold text-sm ${currentPermissions.has(perm.id) ? 'text-slate-900 dark:text-white' : 'text-slate-700 dark:text-slate-300'}`}>
                          {perm.description}
                        </p>
                        <p className="text-xs text-slate-500 font-mono mt-1">{perm.name}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-12 text-slate-400">
              <Shield className="h-16 w-16 mb-4 text-slate-200 dark:text-slate-800" />
              <p>يرجى اختيار دور من القائمة لتعديل صلاحياته</p>
            </div>
          )}
        </div>

      </div>
    </div>
  )
}
