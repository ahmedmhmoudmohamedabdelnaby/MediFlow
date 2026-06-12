'use client'

import React, { useState, useEffect } from 'react'
import { Settings, Save, AlertCircle, Building2 } from 'lucide-react'
import { toast } from 'sonner'
import { getClinicSettings, updateClinicSettings } from '@/app/actions/settings'

export default function ClinicSettingsPage() {
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    working_hours: '{}',
    holidays: '[]'
  })

  useEffect(() => {
    loadSettings()
  }, [])

  async function loadSettings() {
    setIsLoading(true)
    setError(null)
    const res = await getClinicSettings()
    if (res.error) {
      setError(res.error)
    } else if (res.data) {
      setFormData({
        name: res.data.name || '',
        phone: res.data.phone || '',
        email: res.data.email || '',
        working_hours: typeof res.data.working_hours === 'object' ? JSON.stringify(res.data.working_hours, null, 2) : '{}',
        holidays: typeof res.data.holidays === 'object' ? JSON.stringify(res.data.holidays, null, 2) : '[]'
      })
    }
    setIsLoading(false)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setIsSaving(true)
    
    // Parse JSON
    let parsedWorkingHours = {}
    let parsedHolidays = []
    
    try {
      parsedWorkingHours = JSON.parse(formData.working_hours)
    } catch {
      toast.error('صيغة مواعيد العمل غير صحيحة (يجب أن تكون JSON صالح)')
      setIsSaving(false)
      return
    }

    try {
      parsedHolidays = JSON.parse(formData.holidays)
    } catch {
      toast.error('صيغة الإجازات غير صحيحة (يجب أن تكون JSON صالح)')
      setIsSaving(false)
      return
    }

    const toastId = toast.loading('جاري حفظ الإعدادات...')
    const res = await updateClinicSettings({
      name: formData.name,
      phone: formData.phone,
      email: formData.email,
      working_hours: parsedWorkingHours,
      holidays: parsedHolidays
    })

    setIsSaving(false)

    if (res.error) {
      toast.error('فشل الحفظ: ' + res.error, { id: toastId })
    } else {
      toast.success('تم حفظ إعدادات العيادة بنجاح', { id: toastId })
    }
  }

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-4xl mx-auto">
      
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800 dark:text-slate-100 flex items-center">
            <Settings className="w-6 h-6 ml-2 text-emerald-primary" />
            إعدادات العيادة
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">تحديث البيانات الأساسية ومواعيد العمل.</p>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-lg text-sm font-medium flex items-center">
          <AlertCircle className="w-4 h-4 ml-2 flex-shrink-0" />
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 p-8 space-y-4 animate-pulse">
          <div className="h-10 bg-slate-100 dark:bg-slate-800 rounded-md"></div>
          <div className="h-10 bg-slate-100 dark:bg-slate-800 rounded-md"></div>
          <div className="h-24 bg-slate-100 dark:bg-slate-800 rounded-md"></div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800 px-6 py-4 flex items-center">
            <Building2 className="w-5 h-5 text-emerald-primary ml-2" />
            <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">تفاصيل العيادة</h2>
          </div>
          
          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">اسم العيادة <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full px-4 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-primary"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">الهاتف <span className="text-red-500">*</span></label>
                <input
                  type="tel"
                  required
                  dir="ltr"
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  className="w-full px-4 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-primary text-right"
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">البريد الإلكتروني</label>
                <input
                  type="email"
                  dir="ltr"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className="w-full px-4 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-primary text-right"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
              <div className="mb-4">
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 mb-1">مواعيد العمل والإجازات (JSON)</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">للمرحلة الحالية (MVP)، يتم إدخال المواعيد بصيغة JSON مباشرة.</p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">مواعيد العمل (Working Hours)</label>
                  <textarea
                    rows={6}
                    dir="ltr"
                    value={formData.working_hours}
                    onChange={(e) => setFormData({...formData, working_hours: e.target.value})}
                    className="w-full px-4 py-2 border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-300 rounded-lg text-xs font-mono focus:outline-none focus:ring-2 focus:ring-emerald-primary text-left"
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">عطلات رسمية (Holidays)</label>
                  <textarea
                    rows={6}
                    dir="ltr"
                    value={formData.holidays}
                    onChange={(e) => setFormData({...formData, holidays: e.target.value})}
                    className="w-full px-4 py-2 border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-300 rounded-lg text-xs font-mono focus:outline-none focus:ring-2 focus:ring-emerald-primary text-left"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 p-6 flex justify-end">
            <button
              type="submit"
              disabled={isSaving}
              className="px-6 py-2.5 bg-emerald-primary hover:bg-emerald-600 text-white font-semibold rounded-lg transition-colors shadow-sm text-sm flex items-center justify-center disabled:opacity-70 min-w-[120px]"
            >
              {isSaving ? (
                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
              ) : (
                <>
                  <Save className="w-4 h-4 ml-2" />
                  حفظ الإعدادات
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
