'use client'

import React, { useState, useEffect } from 'react'
import { Users, Shield, Trash2, KeyRound, AlertCircle, Plus, X } from 'lucide-react'
import { toast } from 'sonner'
import { getTeamMembers, updateTeamMemberRole, removeTeamMember, addTeamMember } from '@/app/actions/team'
import { ConfirmModal } from '@/components/ui/ConfirmModal'

export default function TeamSettingsPage() {
  const [members, setMembers] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Delete Modal State
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const [userToDelete, setUserToDelete] = useState<any>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  // Add Member Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [isAdding, setIsAdding] = useState(false)
  const [newMember, setNewMember] = useState({
    name: '',
    email: '',
    password: '',
    role: 'reception' as 'doctor' | 'reception' | 'accountant' | 'admin',
    specialty: ''
  })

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

  async function handleAddMember(e: React.FormEvent) {
    e.preventDefault()
    if (!newMember.name || !newMember.email || !newMember.password) {
      toast.error('يرجى ملء الاسم والبريد الإلكتروني وكلمة المرور')
      return
    }

    setIsAdding(true)
    const res = await addTeamMember({
      name: newMember.name,
      email: newMember.email,
      role: newMember.role,
      password: newMember.password,
      specialty: newMember.role === 'doctor' ? newMember.specialty : undefined
    })
    setIsAdding(false)

    if (res.error) {
      toast.error('فشل إضافة العضو: ' + res.error)
    } else {
      toast.success('تم إضافة عضو الفريق بنجاح وبإمكانه تسجيل الدخول الآن!')
      setIsAddModalOpen(false)
      setNewMember({
        name: '',
        email: '',
        password: '',
        role: 'reception',
        specialty: ''
      })
      loadTeam()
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
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center justify-center bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-4 rounded-xl transition-all shadow-sm text-sm"
        >
          <Plus className="w-4 h-4 ml-1.5" />
          إضافة عضو جديد
        </button>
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

      {/* Add Member Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full border border-slate-100 dark:border-slate-800 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-800">
              <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center">
                <Plus className="w-5 h-5 ml-2 text-emerald-600" />
                إضافة عضو جديد للفريق
              </h2>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddMember} className="p-6 space-y-4 text-right">
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">الاسم الكامل</label>
                <input
                  type="text"
                  required
                  placeholder="مثال: د. أحمد محمد"
                  value={newMember.name}
                  onChange={(e) => setNewMember(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-emerald-600 text-slate-800 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">البريد الإلكتروني</label>
                <input
                  type="email"
                  required
                  placeholder="name@clinic.com"
                  value={newMember.email}
                  onChange={(e) => setNewMember(prev => ({ ...prev, email: e.target.value }))}
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-emerald-600 text-slate-800 dark:text-slate-100 text-left"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">كلمة المرور المؤقتة</label>
                <input
                  type="password"
                  required
                  placeholder="كلمة مرور للدخول الأول"
                  value={newMember.password}
                  onChange={(e) => setNewMember(prev => ({ ...prev, password: e.target.value }))}
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-emerald-600 text-slate-800 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">الصلاحية (الدور)</label>
                <select
                  value={newMember.role}
                  onChange={(e) => setNewMember(prev => ({ ...prev, role: e.target.value as any }))}
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-emerald-600 text-slate-800 dark:text-slate-100"
                >
                  <option value="reception">استقبال (Reception)</option>
                  <option value="doctor">طبيب (Doctor)</option>
                  <option value="accountant">محاسب (Accountant)</option>
                  <option value="admin">مدير (Admin)</option>
                </select>
              </div>

              {newMember.role === 'doctor' && (
                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">التخصص</label>
                  <input
                    type="text"
                    required
                    placeholder="مثال: أسنان، أطفال، عظام"
                    value={newMember.specialty}
                    onChange={(e) => setNewMember(prev => ({ ...prev, specialty: e.target.value }))}
                    className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-emerald-600 text-slate-800 dark:text-slate-100"
                  />
                </div>
              )}

              <div className="flex gap-3 justify-end pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 text-sm font-semibold text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={isAdding}
                  className="px-4 py-2 text-sm font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl disabled:opacity-50 transition-all flex items-center"
                >
                  {isAdding ? 'جاري الإضافة...' : 'إضافة العضو'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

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
