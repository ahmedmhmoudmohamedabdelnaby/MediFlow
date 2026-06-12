'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { completeOnboarding, getSessionUser, logoutUser } from '@/app/actions/onboarding'
import { 
  Building, 
  Users, 
  Calendar, 
  ArrowLeft, 
  ArrowRight, 
  Plus, 
  Trash2, 
  Clock, 
  CheckCircle2,
  LogOut,
  Sparkles
} from 'lucide-react'

type WorkingHourRange = {
  start: string
  end: string
}

type DoctorState = {
  tempId: string
  name: string
  specialty: string
  workingHours: {
    [day: string]: WorkingHourRange[]
  }
}

const DAYS_OF_WEEK = [
  { key: 'saturday', label: 'السبت' },
  { key: 'sunday', label: 'الأحد' },
  { key: 'monday', label: 'الاثنين' },
  { key: 'tuesday', label: 'الثلاثاء' },
  { key: 'wednesday', label: 'الأربعاء' },
  { key: 'thursday', label: 'الخميس' },
  { key: 'friday', label: 'الجمعة' },
]

export default function SetupPage() {
  const router = useRouter()
  const [user, setUser] = useState<{ name: string; email: string } | null>(null)
  const [step, setStep] = useState(1)
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Step 1: Clinic Data
  const [clinicName, setClinicName] = useState('')
  const [clinicPhone, setClinicPhone] = useState('')
  const [clinicEmail, setClinicEmail] = useState('')

  // Step 2 & 3: Doctors list
  const [doctors, setDoctors] = useState<DoctorState[]>([])
  
  // Temp inputs for adding doctor
  const [newDocName, setNewDocName] = useState('')
  const [newDocSpecialty, setNewDocSpecialty] = useState('')

  useEffect(() => {
    async function loadUser() {
      const u = await getSessionUser()
      if (u) {
        setUser(u)
        setClinicEmail(u.email || '')
      }
    }
    loadUser()
  }, [])

  const handleAddDoctor = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newDocName || !newDocSpecialty) return

    const defaultWorkingHours: { [day: string]: WorkingHourRange[] } = {}
    // Default schedule: Sat to Thu works 9 AM - 5 PM
    DAYS_OF_WEEK.forEach(day => {
      if (day.key !== 'friday') {
        defaultWorkingHours[day.key] = [{ start: '09:00', end: '17:00' }]
      } else {
        defaultWorkingHours[day.key] = []
      }
    })

    const newDoc: DoctorState = {
      tempId: Math.random().toString(36).substring(2, 9),
      name: newDocName,
      specialty: newDocSpecialty,
      workingHours: defaultWorkingHours
    }

    setDoctors([...doctors, newDoc])
    setNewDocName('')
    setNewDocSpecialty('')
  }

  const handleRemoveDoctor = (tempId: string) => {
    setDoctors(doctors.filter(d => d.tempId !== tempId))
  }

  const handleToggleDay = (docId: string, dayKey: string) => {
    setDoctors(doctors.map(d => {
      if (d.tempId === docId) {
        const current = d.workingHours[dayKey] || []
        const updated = current.length > 0 
          ? [] 
          : [{ start: '09:00', end: '17:00' }]
        return {
          ...d,
          workingHours: {
            ...d.workingHours,
            [dayKey]: updated
          }
        }
      }
      return d
    }))
  }

  const handleTimeChange = (docId: string, dayKey: string, field: 'start' | 'end', value: string) => {
    setDoctors(doctors.map(d => {
      if (d.tempId === docId) {
        const current = d.workingHours[dayKey] || [{ start: '09:00', end: '17:00' }]
        const updated = current.map(range => ({
          ...range,
          [field]: value
        }))
        return {
          ...d,
          workingHours: {
            ...d.workingHours,
            [dayKey]: updated
          }
        }
      }
      return d
    }))
  }

  const handleNextStep = () => {
    setError(null)
    if (step === 1) {
      if (!clinicName || !clinicPhone) {
        setError('يرجى إدخال اسم العيادة ورقم الهاتف')
        return
      }
      setStep(2)
    } else if (step === 2) {
      if (doctors.length === 0) {
        setError('يرجى إضافة طبيب واحد على الأقل للمتابعة')
        return
      }
      setStep(3)
    }
  }

  const handlePrevStep = () => {
    setError(null)
    setStep(step - 1)
  }

  const handleFinish = async () => {
    setError(null)
    setIsSubmitting(true)

    const payload = {
      clinicName,
      clinicPhone,
      clinicEmail,
      doctors: doctors.map(d => ({
        name: d.name,
        specialty: d.specialty,
        workingHours: d.workingHours
      }))
    }

    try {
      const result = await completeOnboarding(payload)
      if (result?.error) {
        setError(result.error)
        setIsSubmitting(false)
      } else if (result?.success) {
        router.push(result.redirectTarget || '/appointments')
      }
    } catch (err: any) {
      setError(err.message || 'حدث خطأ غير متوقع')
      setIsSubmitting(false)
    }
  }

  const handleLogout = async () => {
    await logoutUser()
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Mini header */}
      <header className="bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-2 space-x-reverse">
          <Sparkles className="h-5 w-5 text-emerald-primary" />
          <span className="font-bold text-lg text-slate-900">إعداد MediFlow Pro</span>
        </div>
        <div className="flex items-center space-x-4 space-x-reverse">
          {user && (
            <span className="text-sm text-slate-600">
              مرحباً، <span className="font-semibold text-slate-800">{user.name}</span>
            </span>
          )}
          <button 
            onClick={handleLogout} 
            className="flex items-center text-xs text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg border border-red-200 transition-colors"
          >
            <LogOut className="h-3.5 w-3.5 ml-1" />
            تسجيل الخروج
          </button>
        </div>
      </header>

      {/* Main wizard container */}
      <main className="flex-1 max-w-4xl w-full mx-auto p-6 md:p-10">
        {/* Step Indicator */}
        <div className="flex items-center justify-between mb-8 max-w-xl mx-auto">
          {[
            { num: 1, label: 'بيانات العيادة', icon: Building },
            { num: 2, label: 'الأطباء والتخصصات', icon: Users },
            { num: 3, label: 'مواعيد العمل', icon: Calendar }
          ].map((s) => {
            const Icon = s.icon
            const isActive = step >= s.num
            const isCurrent = step === s.num
            return (
              <React.Fragment key={s.num}>
                <div className="flex flex-col items-center relative z-10">
                  <div className={`h-10 w-10 rounded-full flex items-center justify-center transition-all ${
                    isCurrent 
                      ? 'bg-emerald-primary text-white ring-4 ring-emerald-100 font-bold'
                      : isActive 
                        ? 'bg-emerald-primary text-white font-medium'
                        : 'bg-white text-slate-400 border border-slate-200 font-medium'
                  }`}>
                    {isActive && step > s.num ? (
                      <CheckCircle2 className="h-5 w-5" />
                    ) : (
                      <Icon className="h-5 w-5" />
                    )}
                  </div>
                  <span className={`text-xs mt-2 font-medium ${
                    isActive ? 'text-emerald-primary' : 'text-slate-500'
                  }`}>
                    {s.label}
                  </span>
                </div>
                {s.num < 3 && (
                  <div className={`flex-1 h-0.5 mx-2 transition-all ${
                    step > s.num ? 'bg-emerald-primary' : 'bg-slate-200'
                  }`} />
                )}
              </React.Fragment>
            )
          })}
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg text-center font-medium">
            {error}
          </div>
        )}

        {/* Card content */}
        <div className="bg-white border border-slate-100 shadow-sm rounded-xl p-6 md:p-8">
          
          {/* STEP 1: CLINIC DATA */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-bold text-slate-900 mb-1">بيانات عيادتك الأساسية</h3>
                <p className="text-sm text-slate-500">أدخل المعلومات الأساسية لعيادتك لبناء ملفك المخصص</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">اسم العيادة / المركز الطبي *</label>
                  <input
                    type="text"
                    required
                    value={clinicName}
                    onChange={(e) => setClinicName(e.target.value)}
                    placeholder="عيادة الشفاء التخصصية"
                    className="block w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-slate-900 focus:border-emerald-primary focus:ring-emerald-primary focus:outline-none sm:text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">رقم الهاتف للتواصل *</label>
                  <input
                    type="tel"
                    required
                    value={clinicPhone}
                    onChange={(e) => setClinicPhone(e.target.value)}
                    placeholder="01234567890"
                    className="block w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-slate-900 focus:border-emerald-primary focus:ring-emerald-primary focus:outline-none sm:text-sm"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-1">البريد الإلكتروني للعيادة</label>
                  <input
                    type="email"
                    value={clinicEmail}
                    onChange={(e) => setClinicEmail(e.target.value)}
                    placeholder="info@clinic.com"
                    className="block w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-slate-900 focus:border-emerald-primary focus:ring-emerald-primary focus:outline-none sm:text-sm"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: ADD DOCTORS */}
          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-bold text-slate-900 mb-1">إضافة أطباء العيادة</h3>
                <p className="text-sm text-slate-500">أضف الأطباء وتخصصاتهم لكي نتمكن من إدارة جداولهم ومواعيدهم</p>
              </div>

              {/* Add doctor form */}
              <form onSubmit={handleAddDoctor} className="bg-slate-50 border border-slate-200 rounded-lg p-4 grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">اسم الطبيب</label>
                  <input
                    type="text"
                    value={newDocName}
                    onChange={(e) => setNewDocName(e.target.value)}
                    placeholder="د. أحمد مصطفى"
                    className="block w-full rounded-lg bg-white border border-slate-300 px-3.5 py-2 text-slate-900 focus:border-emerald-primary focus:ring-emerald-primary focus:outline-none sm:text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">التخصص</label>
                  <input
                    type="text"
                    value={newDocSpecialty}
                    onChange={(e) => setNewDocSpecialty(e.target.value)}
                    placeholder="أطفال / عظام / باطنة"
                    className="block w-full rounded-lg bg-white border border-slate-300 px-3.5 py-2 text-slate-900 focus:border-emerald-primary focus:ring-emerald-primary focus:outline-none sm:text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full flex items-center justify-center py-2 px-4 rounded-lg bg-emerald-primary text-white text-sm font-medium hover:bg-emerald-hover cursor-pointer"
                >
                  <Plus className="h-4 w-4 ml-1.5" />
                  أضف للعيادة
                </button>
              </form>

              {/* Doctors list */}
              <div className="space-y-3">
                <h4 className="font-semibold text-slate-700">الأطباء المضافون ({doctors.length})</h4>
                {doctors.length === 0 ? (
                  <p className="text-sm text-slate-400 text-center py-6 border border-dashed border-slate-200 rounded-lg">
                    لا يوجد أطباء مضافون حالياً. يرجى إضافة طبيب واحد على الأقل.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg overflow-hidden">
                    {doctors.map((doc, idx) => (
                      <div key={doc.tempId} className="flex items-center justify-between p-4 bg-white hover:bg-slate-50">
                        <div>
                          <p className="font-bold text-slate-900">{doc.name}</p>
                          <p className="text-xs text-emerald-text font-medium">{doc.specialty}</p>
                        </div>
                        <button
                          onClick={() => handleRemoveDoctor(doc.tempId)}
                          className="p-2 text-slate-400 hover:text-red-600 rounded-lg hover:bg-slate-100 transition-colors"
                        >
                          <Trash2 className="h-4.5 w-4.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 3: WORKING HOURS */}
          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-bold text-slate-900 mb-1">ساعات عمل الأطباء</h3>
                <p className="text-sm text-slate-500">حدد أيام وساعات عمل كل دكتور لتوليد المواعيد والـ Slots تلقائياً لـ 30 يوماً مقبلاً</p>
              </div>

              <div className="space-y-6">
                {doctors.map((doc) => (
                  <div key={doc.tempId} className="border border-slate-200 rounded-xl p-5 space-y-4">
                    <div className="border-b border-slate-100 pb-3 flex items-center space-x-2 space-x-reverse">
                      <Clock className="h-5 w-5 text-emerald-primary" />
                      <div>
                        <h4 className="font-bold text-slate-900">{doc.name}</h4>
                        <p className="text-xs text-slate-500">جدول مواعيد عمل تخصص: {doc.specialty}</p>
                      </div>
                    </div>

                    <div className="space-y-3">
                      {DAYS_OF_WEEK.map((day) => {
                        const isWorking = (doc.workingHours[day.key] || []).length > 0
                        const workingRange = doc.workingHours[day.key]?.[0] || { start: '09:00', end: '17:00' }

                        return (
                          <div key={day.key} className="flex flex-col sm:flex-row sm:items-center justify-between p-3 rounded-lg border border-slate-100 bg-slate-50/50 space-y-2 sm:space-y-0">
                            <label className="flex items-center space-x-3 space-x-reverse cursor-pointer">
                              <input
                                type="checkbox"
                                checked={isWorking}
                                onChange={() => handleToggleDay(doc.tempId, day.key)}
                                className="h-4 w-4 rounded border-slate-300 text-emerald-primary focus:ring-emerald-primary"
                              />
                              <span className={`text-sm font-bold ${isWorking ? 'text-slate-800' : 'text-slate-400'}`}>
                                {day.label}
                              </span>
                            </label>

                            {isWorking ? (
                              <div className="flex items-center space-x-2 space-x-reverse text-sm">
                                <span>من:</span>
                                <input
                                  type="time"
                                  value={workingRange.start}
                                  onChange={(e) => handleTimeChange(doc.tempId, day.key, 'start', e.target.value)}
                                  className="rounded border border-slate-300 px-2 py-1 focus:ring-emerald-primary focus:border-emerald-primary"
                                />
                                <span>إلى:</span>
                                <input
                                  type="time"
                                  value={workingRange.end}
                                  onChange={(e) => handleTimeChange(doc.tempId, day.key, 'end', e.target.value)}
                                  className="rounded border border-slate-300 px-2 py-1 focus:ring-emerald-primary focus:border-emerald-primary"
                                />
                              </div>
                            ) : (
                              <span className="text-xs text-slate-400 font-medium">مغلق / إجازة</span>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="mt-8 border-t border-slate-100 pt-6 flex items-center justify-between">
            {step > 1 ? (
              <button
                type="button"
                onClick={handlePrevStep}
                disabled={isSubmitting}
                className="flex items-center px-5 py-2.5 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 cursor-pointer"
              >
                <ArrowRight className="h-4 w-4 ml-1.5" />
                السابق
              </button>
            ) : (
              <div />
            )}

            {step < 3 ? (
              <button
                type="button"
                onClick={handleNextStep}
                className="flex items-center px-5 py-2.5 border border-transparent rounded-lg text-sm font-medium text-white bg-emerald-primary hover:bg-emerald-hover cursor-pointer"
              >
                المتابعة
                <ArrowLeft className="h-4 w-4 mr-1.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinish}
                disabled={isSubmitting}
                className="flex items-center px-6 py-2.5 border border-transparent rounded-lg text-sm font-medium text-white bg-emerald-primary hover:bg-emerald-hover disabled:opacity-50 transition-all cursor-pointer"
              >
                {isSubmitting ? 'جاري حفظ الإعدادات...' : 'إنشاء وحفظ العيادة'}
                <CheckCircle2 className="h-4 w-4 mr-1.5" />
              </button>
            )}
          </div>

        </div>
      </main>
    </div>
  )
}
