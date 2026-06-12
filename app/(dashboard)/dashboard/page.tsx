import React from 'react'
import { Calendar, Users, Receipt, TrendingDown, LayoutDashboard, Clock, CheckCircle } from 'lucide-react'
import { getDashboardStats } from '@/app/actions/dashboard'
import { getSessionUser } from '@/app/actions/onboarding'

export const dynamic = 'force-dynamic'

function AdminDashboard({ stats }: { stats: any }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-xl shadow-sm flex items-center justify-between transition-colors">
        <div>
          <p className="text-xs font-semibold text-slate-400 dark:text-slate-500">إجمالي المواعيد</p>
          <h4 className="text-2xl font-extrabold text-slate-800 dark:text-slate-100 mt-2">{stats?.appointmentsToday}</h4>
        </div>
        <div className="h-12 w-12 rounded-xl bg-blue-50 dark:bg-blue-500/10 text-blue-600 flex items-center justify-center">
          <Calendar className="w-6 h-6" />
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-xl shadow-sm flex items-center justify-between transition-colors">
        <div>
          <p className="text-xs font-semibold text-slate-400 dark:text-slate-500">إجمالي الإيرادات</p>
          <h4 className="text-2xl font-extrabold text-slate-800 dark:text-slate-100 mt-2">{stats?.monthRevenue} ج.م</h4>
        </div>
        <div className="h-12 w-12 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
          <Receipt className="w-6 h-6" />
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-xl shadow-sm flex items-center justify-between transition-colors">
        <div>
          <p className="text-xs font-semibold text-slate-400 dark:text-slate-500">المرضى المسجلين</p>
          <h4 className="text-2xl font-extrabold text-slate-800 dark:text-slate-100 mt-2">{stats?.newPatients}</h4>
        </div>
        <div className="h-12 w-12 rounded-xl bg-purple-50 dark:bg-purple-500/10 text-purple-600 flex items-center justify-center">
          <Users className="w-6 h-6" />
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-xl shadow-sm flex items-center justify-between transition-colors">
        <div>
          <p className="text-xs font-semibold text-slate-400 dark:text-slate-500">الأطباء النشطين</p>
          <h4 className="text-2xl font-extrabold text-slate-800 dark:text-slate-100 mt-2">12</h4>
        </div>
        <div className="h-12 w-12 rounded-xl bg-orange-50 dark:bg-orange-500/10 text-orange-600 flex items-center justify-center">
          <Activity className="w-6 h-6" />
        </div>
      </div>
    </div>
  )
}

function DoctorDashboard({ stats }: { stats: any }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-xl shadow-sm flex items-center justify-between transition-colors">
        <div>
          <p className="text-xs font-semibold text-slate-400 dark:text-slate-500">مواعيد اليوم</p>
          <h4 className="text-2xl font-extrabold text-slate-800 dark:text-slate-100 mt-2">{stats?.appointmentsToday}</h4>
        </div>
        <div className="h-12 w-12 rounded-xl bg-blue-50 dark:bg-blue-500/10 text-blue-600 flex items-center justify-center">
          <Calendar className="w-6 h-6" />
        </div>
      </div>
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-xl shadow-sm flex items-center justify-between transition-colors">
        <div>
          <p className="text-xs font-semibold text-slate-400 dark:text-slate-500">المرضى اليوم</p>
          <h4 className="text-2xl font-extrabold text-slate-800 dark:text-slate-100 mt-2">{stats?.appointmentsToday}</h4>
        </div>
        <div className="h-12 w-12 rounded-xl bg-purple-50 dark:bg-purple-500/10 text-purple-600 flex items-center justify-center">
          <Users className="w-6 h-6" />
        </div>
      </div>
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-xl shadow-sm flex items-center justify-between transition-colors">
        <div>
          <p className="text-xs font-semibold text-slate-400 dark:text-slate-500">الزيارات المكتملة</p>
          <h4 className="text-2xl font-extrabold text-slate-800 dark:text-slate-100 mt-2">0</h4>
        </div>
        <div className="h-12 w-12 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
          <CheckCircle className="w-6 h-6" />
        </div>
      </div>
    </div>
  )
}

function ReceptionDashboard({ stats }: { stats: any }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-xl shadow-sm flex items-center justify-between transition-colors">
        <div>
          <p className="text-xs font-semibold text-slate-400 dark:text-slate-500">جدول اليوم</p>
          <h4 className="text-2xl font-extrabold text-slate-800 dark:text-slate-100 mt-2">{stats?.appointmentsToday}</h4>
        </div>
        <div className="h-12 w-12 rounded-xl bg-blue-50 dark:bg-blue-500/10 text-blue-600 flex items-center justify-center">
          <Calendar className="w-6 h-6" />
        </div>
      </div>
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-xl shadow-sm flex items-center justify-between transition-colors">
        <div>
          <p className="text-xs font-semibold text-slate-400 dark:text-slate-500">مرضى في الانتظار</p>
          <h4 className="text-2xl font-extrabold text-slate-800 dark:text-slate-100 mt-2">0</h4>
        </div>
        <div className="h-12 w-12 rounded-xl bg-orange-50 dark:bg-orange-500/10 text-orange-600 flex items-center justify-center">
          <Clock className="w-6 h-6" />
        </div>
      </div>
    </div>
  )
}

function AccountantDashboard({ stats }: { stats: any }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-xl shadow-sm flex items-center justify-between transition-colors">
        <div>
          <p className="text-xs font-semibold text-slate-400 dark:text-slate-500">إيرادات اليوم</p>
          <h4 className="text-2xl font-extrabold text-slate-800 dark:text-slate-100 mt-2">{stats?.monthRevenue} ج.م</h4>
        </div>
        <div className="h-12 w-12 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
          <Receipt className="w-6 h-6" />
        </div>
      </div>
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-xl shadow-sm flex items-center justify-between transition-colors">
        <div>
          <p className="text-xs font-semibold text-slate-400 dark:text-slate-500">فواتير مدفوعة</p>
          <h4 className="text-2xl font-extrabold text-slate-800 dark:text-slate-100 mt-2">0</h4>
        </div>
        <div className="h-12 w-12 rounded-xl bg-blue-50 dark:bg-blue-500/10 text-blue-600 flex items-center justify-center">
          <CheckCircle className="w-6 h-6" />
        </div>
      </div>
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-xl shadow-sm flex items-center justify-between transition-colors">
        <div>
          <p className="text-xs font-semibold text-slate-400 dark:text-slate-500">فواتير معلقة</p>
          <h4 className="text-2xl font-extrabold text-slate-800 dark:text-slate-100 mt-2">0</h4>
        </div>
        <div className="h-12 w-12 rounded-xl bg-orange-50 dark:bg-orange-500/10 text-orange-600 flex items-center justify-center">
          <Clock className="w-6 h-6" />
        </div>
      </div>
    </div>
  )
}

import { Activity } from 'lucide-react'

export default async function DashboardPage() {
  const { data: stats, error } = await getDashboardStats()
  const user = await getSessionUser()

  if (error) {
    return (
      <div className="p-6 md:p-8">
        <div className="bg-red-50 text-red-600 p-4 rounded-lg text-sm font-medium">{error}</div>
      </div>
    )
  }

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800 dark:text-slate-100 flex items-center">
            <LayoutDashboard className="w-6 h-6 ml-2 text-emerald-primary" />
            لوحة التحكم
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">مرحباً بك في مساحة عملك المخصصة.</p>
        </div>
      </div>

      {user?.role === 'admin' && <AdminDashboard stats={stats} />}
      {user?.role === 'doctor' && <DoctorDashboard stats={stats} />}
      {user?.role === 'reception' && <ReceptionDashboard stats={stats} />}
      {user?.role === 'accountant' && <AccountantDashboard stats={stats} />}
      
    </div>
  )
}
