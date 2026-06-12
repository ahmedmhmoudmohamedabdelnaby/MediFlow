'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowRight, Save, User, Activity, AlertCircle } from 'lucide-react'
import { createPatient } from '@/app/actions/patients'

export default function NewPatientPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    const formData = new FormData(e.currentTarget)
    
    const res = await createPatient({
      name: formData.get('name') as string,
      phone: formData.get('phone') as string,
      dob: formData.get('dob') as string || undefined,
      gender: formData.get('gender') as string || undefined,
      chronic: formData.get('chronic') as string || undefined,
      allergies: formData.get('allergies') as string || undefined,
      blood_type: formData.get('blood_type') as string || undefined,
    })

    setIsLoading(false)

    if (res.error) {
      setError(res.error)
    } else {
      router.push('/patients')
    }
  }

  return (
    <div className="p-6 md:p-8 max-w-4xl mx-auto space-y-6">
      
      {/* Header section */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4 space-x-reverse">
          <Link
            href="/patients"
            className="p-2 rounded-full hover:bg-slate-100 text-slate-500 transition-colors"
          >
            <ArrowRight className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-800">إضافة مريض جديد</h1>
            <p className="text-sm text-slate-500 mt-1">أدخل بيانات المريض الأساسية وتاريخه المرضي.</p>
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-lg text-sm font-medium flex items-center">
          <AlertCircle className="w-4 h-4 ml-2 flex-shrink-0" />
          {error}
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* Basic Info */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="bg-slate-50 border-b border-slate-100 px-6 py-4 flex items-center">
            <User className="w-5 h-5 text-emerald-primary ml-2" />
            <h2 className="text-lg font-bold text-slate-800">البيانات الأساسية</h2>
          </div>
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label htmlFor="name" className="block text-sm font-semibold text-slate-700">الاسم الكامل <span className="text-red-500">*</span></label>
              <input
                type="text"
                id="name"
                name="name"
                required
                placeholder="مثال: أحمد محمد"
                className="w-full px-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-primary focus:border-transparent transition-all"
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="phone" className="block text-sm font-semibold text-slate-700">رقم الهاتف <span className="text-red-500">*</span></label>
              <input
                type="tel"
                id="phone"
                name="phone"
                required
                placeholder="01xxxxxxxxx"
                dir="ltr"
                className="w-full px-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-primary focus:border-transparent transition-all text-right"
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="dob" className="block text-sm font-semibold text-slate-700">تاريخ الميلاد</label>
              <input
                type="date"
                id="dob"
                name="dob"
                className="w-full px-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-primary focus:border-transparent transition-all"
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="gender" className="block text-sm font-semibold text-slate-700">الجنس</label>
              <select
                id="gender"
                name="gender"
                className="w-full px-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-primary focus:border-transparent transition-all bg-white"
              >
                <option value="">اختر...</option>
                <option value="male">ذكر</option>
                <option value="female">أنثى</option>
              </select>
            </div>
          </div>
        </div>

        {/* Medical History */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="bg-slate-50 border-b border-slate-100 px-6 py-4 flex items-center">
            <Activity className="w-5 h-5 text-emerald-primary ml-2" />
            <h2 className="text-lg font-bold text-slate-800">التاريخ المرضي</h2>
          </div>
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label htmlFor="blood_type" className="block text-sm font-semibold text-slate-700">فصيلة الدم</label>
              <select
                id="blood_type"
                name="blood_type"
                className="w-full px-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-primary focus:border-transparent transition-all bg-white"
                dir="ltr"
              >
                <option value="">Select...</option>
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB-</option>
                <option value="O+">O+</option>
                <option value="O-">O-</option>
              </select>
            </div>
            <div className="space-y-2 md:col-span-2">
              <label htmlFor="chronic" className="block text-sm font-semibold text-slate-700">أمراض مزمنة (إن وجدت)</label>
              <textarea
                id="chronic"
                name="chronic"
                rows={2}
                placeholder="مثال: سكري، ضغط الدم..."
                className="w-full px-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-primary focus:border-transparent transition-all"
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <label htmlFor="allergies" className="block text-sm font-semibold text-slate-700">حساسية (إن وجدت)</label>
              <textarea
                id="allergies"
                name="allergies"
                rows={2}
                placeholder="مثال: بنسيلين، أطعمة معينة..."
                className="w-full px-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-primary focus:border-transparent transition-all"
              />
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3">
          <Link
            href="/patients"
            className="px-6 py-2.5 border border-slate-200 text-slate-600 font-semibold rounded-lg hover:bg-slate-50 transition-colors text-sm"
          >
            إلغاء
          </Link>
          <button
            type="submit"
            disabled={isLoading}
            className="px-6 py-2.5 bg-emerald-primary hover:bg-emerald-600 text-white font-semibold rounded-lg transition-colors shadow-sm text-sm flex items-center justify-center disabled:opacity-70 disabled:cursor-not-allowed min-w-[120px]"
          >
            {isLoading ? (
              <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
            ) : (
              <>
                <Save className="w-4 h-4 ml-2" />
                حفظ البيانات
              </>
            )}
          </button>
        </div>

      </form>
    </div>
  )
}
