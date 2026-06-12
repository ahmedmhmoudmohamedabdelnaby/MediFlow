'use client'

import React, { useState, useEffect } from 'react'
import { Users, Shield, Trash2, KeyRound, AlertCircle } from 'lucide-react'
import { toast } from 'sonner'
import { getTeamMembers, updateTeamMemberRole, removeTeamMember } from '@/app/actions/team'
import { ConfirmModal } from '@/components/ui/ConfirmModal'

export default function TeamSettingsPage() {
  const [members, setMembers] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Modal State
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const [userToDelete, setUserToDelete] = useState<any>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  useEffect(() => {
    loadTeam()
  }, [])

  async function loadTeam() {
    setIsLoading(true)
    setError(null)
    const res = await getTeamMembers()
    if (res.error) setError(res.error)
    else setMembers(res.data || [])
    setIsLoading(false)
  }

  async function handleRoleChange(id: string, newRole: string) {
    const toastId = toast.loading('جاري تحديث الصلاحية...')
    const res = await updateTeamMemberRole(id, newRole)
    if (res.error) {
      toast.error('فشل التحديث: ' + res.error, { id: toastId })
    } else {
      toast.success('تم التحديث بنجاح', { id: toastId })
      setMembers(prev => prev.map(m => m.id === id ? { ...m, role: newRole } : m))
    }
  }

  function confirmDelete(user: any) {
    setUserToDelete(user)
    setIsDeleteModalOpen(true)
  }

  async function handleDelete() {
    if (!userToDelete) return
    setIsDeleting(true)
    const res = await removeTeamMember(userToDelete.id)
    setIsDeleting(false)
    
    if (res.error) {
      toast.error('فشل الحذف: ' + res.error)
    } else {
      toast.success('تم حذف المستخدم بنجاح')
      setIsDeleteModalOpen(false)
      setMembers(prev => prev.filter(m => m.id !== userToDelete.id))
      setUserToDelete(null)
    }
  }

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-5xl mx-auto">
      
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800 dark:text-slate-100 flex items-center">
            <Users className="w-6 h-6 ml-2 text-emerald-primary" />
            فريق العمل
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">إدارة المستخدمين وصلاحياتهم داخل النظام.</p>
        </div>
        {/* We can add a "Add User" button here later */}
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-lg text-sm font-medium flex items-center">
          <AlertCircle className="w-4 h-4 ml-2 flex-shrink-0" />
          {error}
        </div>
      )}

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden min-h-[40vh]">
        {isLoading ? (
          <div className="p-8 space-y-4 animate-pulse">
            <div className="h-16 bg-slate-100 dark:bg-slate-800 rounded-lg"></div>
            <div className="h-16 bg-slate-100 dark:bg-slate-800 rounded-lg"></div>
            <div className="h-16 bg-slate-100 dark:bg-slate-800 rounded-lg"></div>
          </div>
        ) : members.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-right">
              <thead className="bg-slate-50 dark:bg-slate-800 border-b border-slate-100 dark:border-slate-700">
                <tr>
                  <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400">الاسم والبريد</th>
                  <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400">تاريخ الإضافة</th>
                  <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400">الصلاحية (الدور)</th>
                  <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 text-left">إجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {members.map((member) => (
                  <tr key={member.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center flex-shrink-0 ml-3">
                          <UserIcon className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-800 dark:text-slate-100">{member.name}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{member.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">
                      {new Date(member.created_at).toLocaleDateString('ar-EG')}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1 w-fit">
                        <Shield className="w-3.5 h-3.5 ml-2 text-slate-400" />
                        <select
                          value={member.role}
                          onChange={(e) => handleRoleChange(member.id, e.target.value)}
                          className="bg-transparent text-xs font-semibold text-slate-700 dark:text-slate-300 focus:outline-none"
                        >
                          <option value="admin">مدير (Admin)</option>
                          <option value="doctor">طبيب (Doctor)</option>
                          <option value="reception">استقبال (Reception)</option>
                          <option value="accountant">محاسب (Accountant)</option>
                        </select>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-left">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => toast.info('ميزة إعادة تعيين كلمة المرور ستتوفر قريباً')}
                          className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-500/10 rounded-lg transition-colors"
                          title="إعادة تعيين كلمة المرور"
                        >
                          <KeyRound className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => confirmDelete(member)}
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-colors"
                          title="حذف المستخدم"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center">
            <p className="text-sm text-slate-500">لا يوجد أعضاء في الفريق حالياً.</p>
          </div>
        )}
      </div>

      <ConfirmModal
        isOpen={isDeleteModalOpen}
        title="تأكيد الحذف"
        description={`هل أنت متأكد أنك تريد حذف المستخدم (${userToDelete?.name})؟ لا يمكن التراجع عن هذا الإجراء.`}
        confirmText="نعم، احذف المستخدم"
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setIsDeleteModalOpen(false)}
      />

    </div>
  )
}

function UserIcon(props: any) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
  )
}
