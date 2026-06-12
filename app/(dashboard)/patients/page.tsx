import React from 'react'
import Link from 'next/link'
import { Plus, Search, User, Users } from 'lucide-react'
import { getPatients } from '@/app/actions/patients'

export const dynamic = 'force-dynamic'

import { requirePermission } from '@/app/actions/onboarding'

export default async function PatientsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  await requirePermission('patient.view')
  const resolvedSearchParams = await searchParams
  const search = typeof resolvedSearchParams.search === 'string' ? resolvedSearchParams.search : undefined
  
  const { data: patients, count, error } = await getPatients({ search })

  return (
    <div className="p-6 md:p-8 space-y-6">
      
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800">المرضى</h1>
          <p className="text-sm text-slate-500 mt-1">إدارة بيانات وملفات المرضى ({count || 0})</p>
        </div>
        <Link
          href="/patients/new"
          className="inline-flex items-center justify-center px-4 py-2.5 bg-emerald-primary hover:bg-emerald-600 text-white text-sm font-semibold rounded-lg transition-colors shadow-sm cursor-pointer"
        >
          <Plus className="w-4 h-4 ml-1.5" />
          إضافة مريض
        </Link>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex items-center">
        <form className="flex-1 flex items-center relative" action="/patients">
          <input
            type="text"
            name="search"
            defaultValue={search}
            placeholder="البحث بالاسم أو رقم الهاتف..."
            className="w-full pr-10 pl-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-primary focus:border-transparent transition-all"
          />
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-slate-400">
            <Search className="w-5 h-5" />
          </div>
          <button type="submit" className="sr-only">Search</button>
        </form>
      </div>

      {error ? (
        <div className="bg-red-50 text-red-600 p-4 rounded-lg text-sm font-medium">{error}</div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
          {patients && patients.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-right">
                <thead className="bg-slate-50 border-b border-slate-100">
                  <tr>
                    <th className="px-6 py-3 text-xs font-semibold text-slate-500">الاسم</th>
                    <th className="px-6 py-3 text-xs font-semibold text-slate-500">رقم الهاتف</th>
                    <th className="px-6 py-3 text-xs font-semibold text-slate-500">تاريخ الإضافة</th>
                    <th className="px-6 py-3 text-xs font-semibold text-slate-500 text-left">إجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {patients.map((patient) => (
                    <tr key={patient.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <div className="w-8 h-8 rounded-full bg-emerald-light flex items-center justify-center flex-shrink-0 ml-3">
                            <User className="w-4 h-4 text-emerald-primary" />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-slate-800">{patient.name}</p>
                            {patient.gender && (
                              <p className="text-xs text-slate-500">{patient.gender === 'male' ? 'ذكر' : patient.gender === 'female' ? 'أنثى' : patient.gender}</p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600 font-medium" dir="ltr">
                        {patient.phone}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-500">
                        {new Date(patient.created_at).toLocaleDateString('ar-EG')}
                      </td>
                      <td className="px-6 py-4 text-left">
                        <Link
                          href={`/patients/${patient.id}`}
                          className="inline-flex items-center text-xs font-medium text-emerald-primary hover:text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-md transition-colors"
                        >
                          عرض الملف
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-12 text-center flex flex-col items-center">
              <div className="w-16 h-16 bg-emerald-light rounded-full flex items-center justify-center mb-4">
                <Users className="w-8 h-8 text-emerald-primary" />
              </div>
              <h3 className="text-lg font-bold text-slate-800 mb-1">لا يوجد مرضى</h3>
              <p className="text-sm text-slate-500 max-w-sm">لم يتم إضافة أي مرضى بعد، أو لا توجد نتائج للبحث.</p>
              <Link
                href="/patients/new"
                className="mt-6 inline-flex items-center justify-center px-4 py-2 bg-emerald-primary hover:bg-emerald-600 text-white text-sm font-semibold rounded-lg transition-colors shadow-sm"
              >
                <Plus className="w-4 h-4 ml-1.5" />
                إضافة مريض
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
