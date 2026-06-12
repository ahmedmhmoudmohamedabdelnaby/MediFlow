import React from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowRight, User, Phone, Calendar, Activity, Receipt, Clock, MapPin, HeartPulse, Droplets } from 'lucide-react'
import { getPatientById } from '@/app/actions/patients'

export const dynamic = 'force-dynamic'

export default async function PatientProfilePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const { data: patient, error } = await getPatientById(id)

  if (error || !patient) {
    notFound()
  }

  // Calculate age
  let age = null
  if (patient.dob) {
    const diff = Date.now() - new Date(patient.dob).getTime()
    age = Math.abs(new Date(diff).getUTCFullYear() - 1970)
  }

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-6xl mx-auto">
      
      {/* Header section */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4 space-x-reverse">
          <Link
            href="/patients"
            className="p-2 rounded-full hover:bg-slate-100 text-slate-500 transition-colors"
          >
            <ArrowRight className="w-5 h-5" />
          </Link>
          <div className="flex items-center space-x-3 space-x-reverse">
            <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0">
              <User className="w-6 h-6 text-emerald-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-slate-800">{patient.name}</h1>
              <p className="text-sm text-slate-500 mt-0.5">تاريخ الإضافة: {new Date(patient.created_at).toLocaleDateString('ar-EG')}</p>
            </div>
          </div>
        </div>
        <Link
          href={`/patients/${patient.id}/edit`} // Edit functionality can be added later
          className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold rounded-lg transition-colors"
        >
          تعديل البيانات
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Basic Info Card */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-6 space-y-4 h-fit">
          <h2 className="text-lg font-bold text-slate-800 border-b border-slate-100 pb-3 flex items-center">
            <User className="w-5 h-5 text-emerald-primary ml-2" />
            المعلومات الشخصية
          </h2>
          <div className="space-y-4">
            <div className="flex items-start">
              <Phone className="w-5 h-5 text-slate-400 ml-3 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-xs text-slate-500 font-medium">رقم الهاتف</p>
                <p className="text-sm font-bold text-slate-800 mt-0.5" dir="ltr">{patient.phone}</p>
              </div>
            </div>
            <div className="flex items-start">
              <Calendar className="w-5 h-5 text-slate-400 ml-3 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-xs text-slate-500 font-medium">العمر / تاريخ الميلاد</p>
                <p className="text-sm font-bold text-slate-800 mt-0.5">
                  {age !== null ? `${age} سنة ` : 'غير محدد '}
                  {patient.dob && <span className="text-slate-500 font-normal">({new Date(patient.dob).toLocaleDateString('ar-EG')})</span>}
                </p>
              </div>
            </div>
            <div className="flex items-start">
              <Users className="w-5 h-5 text-slate-400 ml-3 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-xs text-slate-500 font-medium">الجنس</p>
                <p className="text-sm font-bold text-slate-800 mt-0.5">
                  {patient.gender === 'male' ? 'ذكر' : patient.gender === 'female' ? 'أنثى' : (patient.gender || 'غير محدد')}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Medical History */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-6 space-y-4 lg:col-span-2 h-fit">
          <h2 className="text-lg font-bold text-slate-800 border-b border-slate-100 pb-3 flex items-center">
            <Activity className="w-5 h-5 text-emerald-primary ml-2" />
            التاريخ المرضي
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="flex items-start bg-slate-50 p-4 rounded-lg">
              <Droplets className="w-5 h-5 text-red-500 ml-3 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-xs text-slate-500 font-medium mb-1">فصيلة الدم</p>
                <p className="text-sm font-bold text-slate-800" dir="ltr">{patient.blood_type || 'غير محدد'}</p>
              </div>
            </div>
            <div className="flex items-start bg-slate-50 p-4 rounded-lg">
              <HeartPulse className="w-5 h-5 text-emerald-500 ml-3 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-xs text-slate-500 font-medium mb-1">أمراض مزمنة</p>
                <p className="text-sm font-bold text-slate-800">{patient.chronic || 'لا يوجد'}</p>
              </div>
            </div>
            <div className="flex items-start bg-slate-50 p-4 rounded-lg sm:col-span-2">
              <AlertCircle className="w-5 h-5 text-orange-500 ml-3 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-xs text-slate-500 font-medium mb-1">حساسية</p>
                <p className="text-sm font-bold text-slate-800">{patient.allergies || 'لا يوجد'}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Appointments History */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden lg:col-span-2">
          <div className="bg-slate-50 border-b border-slate-100 px-6 py-4 flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-800 flex items-center">
              <Clock className="w-5 h-5 text-emerald-primary ml-2" />
              سجل الزيارات
            </h2>
            <Link href="/appointments" className="text-xs font-semibold text-emerald-primary hover:text-emerald-700">
              حجز موعد جديد
            </Link>
          </div>
          <div className="p-0">
            {patient.appointments && patient.appointments.length > 0 ? (
              <div className="divide-y divide-slate-100">
                {patient.appointments.map((apt: any) => (
                  <div key={apt.id} className="p-4 px-6 flex items-center justify-between hover:bg-slate-50 transition-colors">
                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-slate-800">{new Date(apt.date).toLocaleDateString('ar-EG')}</span>
                      <span className="text-xs text-slate-500 mt-1">الساعة {apt.start_time.slice(0,5)}</span>
                    </div>
                    <div>
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                        apt.status === 'completed' ? 'bg-emerald-100 text-emerald-700' :
                        apt.status === 'confirmed' ? 'bg-blue-100 text-blue-700' :
                        apt.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                        'bg-orange-100 text-orange-700'
                      }`}>
                        {apt.status === 'completed' ? 'مكتمل' :
                         apt.status === 'confirmed' ? 'مؤكد' :
                         apt.status === 'cancelled' ? 'ملغي' : 'في الانتظار'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center">
                <p className="text-sm text-slate-500">لا توجد زيارات سابقة.</p>
              </div>
            )}
          </div>
        </div>

        {/* Invoices History */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="bg-slate-50 border-b border-slate-100 px-6 py-4 flex items-center">
            <Receipt className="w-5 h-5 text-emerald-primary ml-2" />
            <h2 className="text-lg font-bold text-slate-800">سجل الفواتير</h2>
          </div>
          <div className="p-0">
            {patient.invoices && patient.invoices.length > 0 ? (
              <div className="divide-y divide-slate-100">
                {patient.invoices.map((inv: any) => (
                  <div key={inv.id} className="p-4 px-6 flex items-center justify-between hover:bg-slate-50 transition-colors">
                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-slate-800">{inv.amount} ج.م</span>
                      <span className="text-xs text-slate-500 mt-1">{new Date(inv.created_at).toLocaleDateString('ar-EG')}</span>
                    </div>
                    <div>
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                        inv.status === 'paid' ? 'bg-emerald-100 text-emerald-700' :
                        inv.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                        'bg-orange-100 text-orange-700'
                      }`}>
                        {inv.status === 'paid' ? 'مدفوع' :
                         inv.status === 'cancelled' ? 'ملغي' : 'معلق'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center">
                <p className="text-sm text-slate-500">لا توجد فواتير.</p>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  )
}

function Users(props: any) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
  )
}

function AlertCircle(props: any) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
  )
}
