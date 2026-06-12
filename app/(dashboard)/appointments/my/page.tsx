'use client'

import React, { useState, useEffect } from 'react'
import { Calendar, User, Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react'
import { getDoctorAppointments, updateAppointmentStatus } from '@/app/actions/appointments'

export default function MyAppointmentsPage() {
  const [appointments, setAppointments] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0])
  const [error, setError] = useState<string | null>(null)

  // Dummy doctor ID for MVP (in a real app, we get this from the session if the user is a doctor)
  // For MVP, we'll just hardcode or fetch the first doctor from mock clinic
  const [doctorId, setDoctorId] = useState<string>('')

  useEffect(() => {
    if (typeof document !== 'undefined') {
      const matches = document.cookie.match(/mediflow_mock_clinic_data=([^;]+)/)
      if (matches) {
        try {
          const data = JSON.parse(decodeURIComponent(matches[1]))
          if (data.doctors && data.doctors.length > 0) {
            setDoctorId(`mock-doc-0`) // or fetch real doc ID
          }
        } catch {}
      }
    }
  }, [])

  useEffect(() => {
    if (doctorId) {
      loadAppointments()
    } else {
      setIsLoading(false)
    }
  }, [doctorId, selectedDate])

  async function loadAppointments() {
    setIsLoading(true)
    setError(null)
    const res = await getDoctorAppointments(doctorId, selectedDate)
    if (res.error) setError(res.error)
    else setAppointments(res.data || [])
    setIsLoading(false)
  }

  async function handleStatusChange(id: string, status: string) {
    const res = await updateAppointmentStatus(id, status)
    if (!res.error) {
      // update local state
      setAppointments(prev => prev.map(a => a.id === id ? { ...a, status } : a))
    }
  }

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800">مواعيدي</h1>
          <p className="text-sm text-slate-500 mt-1">إدارة مواعيد جلساتك مع المرضى لليوم.</p>
        </div>
        
        <div className="flex items-center bg-white border border-slate-200 rounded-lg shadow-sm px-3 py-2">
          <Calendar className="w-4 h-4 text-emerald-primary ml-2" />
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="bg-transparent text-sm font-semibold text-slate-800 focus:outline-none"
          />
        </div>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-lg text-sm">{error}</div>
      )}

      <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden min-h-[50vh]">
        <div className="bg-slate-50 border-b border-slate-100 px-6 py-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-800 flex items-center">
            <Clock className="w-5 h-5 text-emerald-primary ml-2" />
            جدول مواعيد ({appointments.length})
          </h2>
        </div>

        {isLoading ? (
          <div className="p-8 space-y-4 animate-pulse">
            <div className="h-20 bg-slate-100 rounded-lg"></div>
            <div className="h-20 bg-slate-100 rounded-lg"></div>
          </div>
        ) : appointments.length > 0 ? (
          <div className="divide-y divide-slate-100">
            {appointments.map((apt) => (
              <div key={apt.id} className="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50 transition-colors">
                <div className="flex items-center space-x-4 space-x-reverse">
                  <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0">
                    <User className="w-6 h-6 text-emerald-primary" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800">{apt.patients?.name || 'مريض غير معروف'}</h3>
                    <p className="text-xs text-slate-500 mt-1" dir="ltr">{apt.patients?.phone}</p>
                    {apt.notes && <p className="text-xs text-slate-400 mt-1 line-clamp-1 border-r-2 border-slate-200 pr-2">{apt.notes}</p>}
                  </div>
                </div>
                
                <div className="flex items-center justify-between sm:justify-end gap-6 sm:w-1/2">
                  <div className="flex flex-col items-center bg-slate-50 px-4 py-2 rounded-lg border border-slate-200">
                    <span className="text-xs text-slate-500 font-bold mb-1">الوقت</span>
                    <span className="text-lg font-extrabold text-slate-800">{apt.start_time.slice(0,5)}</span>
                  </div>
                  
                  <div className="flex flex-col gap-2 w-32">
                    {apt.status === 'waiting' ? (
                      <>
                        <button
                          onClick={() => handleStatusChange(apt.id, 'completed')}
                          className="flex items-center justify-center px-3 py-1.5 bg-emerald-100 hover:bg-emerald-200 text-emerald-700 text-xs font-bold rounded-md transition-colors w-full"
                        >
                          <CheckCircle className="w-3.5 h-3.5 ml-1.5" />
                          اكتملت
                        </button>
                        <button
                          onClick={() => handleStatusChange(apt.id, 'cancelled')}
                          className="flex items-center justify-center px-3 py-1.5 bg-red-100 hover:bg-red-200 text-red-700 text-xs font-bold rounded-md transition-colors w-full"
                        >
                          <XCircle className="w-3.5 h-3.5 ml-1.5" />
                          إلغاء
                        </button>
                      </>
                    ) : (
                      <span className={`text-center px-3 py-1.5 rounded-md text-xs font-bold ${
                        apt.status === 'completed' ? 'bg-emerald-100 text-emerald-700' :
                        apt.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                        'bg-blue-100 text-blue-700'
                      }`}>
                        {apt.status === 'completed' ? 'مكتمل' :
                         apt.status === 'cancelled' ? 'ملغي' : 'مؤكد'}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-12 text-center flex flex-col items-center">
            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
              <Calendar className="w-8 h-8 text-slate-300" />
            </div>
            <h3 className="text-lg font-bold text-slate-800 mb-1">لا توجد مواعيد</h3>
            <p className="text-sm text-slate-500">ليس لديك أي مواعيد مبرمجة في هذا اليوم.</p>
          </div>
        )}
      </div>
    </div>
  )
}
