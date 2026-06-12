'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useTheme } from 'next-themes'
import { getSessionUser, logoutUser } from '@/app/actions/onboarding'
import { 
  Calendar, 
  Users, 
  Receipt, 
  Settings, 
  LogOut, 
  Activity, 
  Menu, 
  X,
  Sparkles,
  LayoutDashboard,
  Moon,
  Sun,
  Shield
} from 'lucide-react'

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const [user, setUser] = useState<{ name: string; email: string; app_metadata?: any; role?: string; permissions?: string[] } | null>(null)
  const [clinicName, setClinicName] = useState('عيادتي')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    setMounted(true)
    async function loadSession() {
      const u = await getSessionUser()
      if (u) {
        setUser(u)
      }
      
      // Load clinic name from mock cookies or default
      if (typeof document !== 'undefined') {
        const matches = document.cookie.match(/mediflow_mock_clinic_data=([^;]+)/)
        if (matches) {
          try {
            const data = JSON.parse(decodeURIComponent(matches[1]))
            if (data.clinicName) {
              setClinicName(data.clinicName)
            }
          } catch {}
        }
      }
    }
    loadSession()
  }, [])

  const allNavItems = [
    { name: 'لوحة التحكم', href: '/dashboard', icon: LayoutDashboard, perm: null },
    { name: 'المواعيد', href: '/appointments', icon: Calendar, perm: 'appointment.view' },
    { name: 'المرضى', href: '/patients', icon: Users, perm: 'patient.view' },
    { name: 'الفواتير', href: '/invoices', icon: Receipt, perm: 'invoice.view' },
    { name: 'إعدادات الفريق', href: '/settings/team', icon: Users, perm: 'team.manage' },
    { name: 'إعدادات العيادة', href: '/settings/clinic', icon: Settings, perm: 'settings.manage' },
    { name: 'الصلاحيات والأدوار', href: '/settings/roles', icon: Shield, perm: 'role.manage' },
    { name: 'سجل النشاطات', href: '/settings/audit', icon: Activity, perm: 'settings.manage' },
  ]

  const navItems = allNavItems.filter(item => {
    if (!item.perm) return true // Dashboard is visible to all
    if (!user?.permissions) return false
    return user.permissions.includes(item.perm)
  })

  const handleLogout = async () => {
    await logoutUser()
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col md:flex-row transition-colors">
      
      {/* Sidebar for Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-white dark:bg-slate-900 border-l border-slate-100 dark:border-slate-800 flex-shrink-0 transition-colors">
        <div className="h-16 px-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2 space-x-reverse">
            <Activity className="h-5 w-5 text-emerald-primary" />
            <span className="font-extrabold text-slate-800 dark:text-slate-100 text-lg">MediFlow Pro</span>
          </div>
        </div>

        {/* Clinic Name Banner */}
        <div className="p-4 mx-4 my-3 bg-emerald-light dark:bg-emerald-500/10 rounded-lg border border-emerald-100 dark:border-emerald-500/20 flex items-center space-x-2 space-x-reverse">
          <Sparkles className="h-4 w-4 text-emerald-primary flex-shrink-0" />
          <span className="text-xs font-bold text-emerald-text dark:text-emerald-400 truncate">{clinicName}</span>
        </div>

        {/* Nav Links */}
        <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                  isActive 
                    ? 'bg-emerald-primary text-white shadow-sm' 
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                <Icon className={`h-4.5 w-4.5 ml-3 ${isActive ? 'text-white' : 'text-slate-500 dark:text-slate-400'}`} />
                {item.name}
              </Link>
            )
          })}
        </nav>

        {/* Footer info & Actions */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
          {mounted && (
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="w-full flex items-center justify-center px-3 py-2 text-xs font-medium text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4 ml-2" /> : <Moon className="h-4 w-4 ml-2" />}
              {theme === 'dark' ? 'الوضع النهاري' : 'الوضع الليلي'}
            </button>
          )}

          {user && (
            <div className="px-2 py-1">
              <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">{user.name}</p>
              <p className="text-[10px] text-slate-400 dark:text-slate-500 truncate">{user.email}</p>
            </div>
          )}
          <button
            onClick={handleLogout}
            className="w-full flex items-center px-3 py-2 text-xs font-medium text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 bg-red-50 dark:bg-red-500/10 hover:bg-red-100 dark:hover:bg-red-500/20 border border-red-100 dark:border-red-500/20 rounded-lg transition-colors cursor-pointer"
          >
            <LogOut className="h-4 w-4 ml-2" />
            تسجيل الخروج
          </button>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="md:hidden bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 px-6 py-4 flex items-center justify-between z-20">
        <div className="flex items-center space-x-2 space-x-reverse">
          <Activity className="h-5 w-5 text-emerald-primary" />
          <span className="font-extrabold text-slate-800 dark:text-slate-100 text-lg">MediFlow</span>
        </div>
        <div className="flex items-center gap-2">
          {mounted && (
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400"
            >
              {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
          )}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 p-4 space-y-4 absolute top-[61px] left-0 right-0 shadow-lg z-10 transition-all">
          <div className="p-3 bg-emerald-light dark:bg-emerald-500/10 rounded-lg border border-emerald-100 dark:border-emerald-500/20 text-xs font-bold text-emerald-text dark:text-emerald-400 text-center">
            {clinicName}
          </div>
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive = pathname === item.href
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center px-4 py-2.5 rounded-lg text-sm font-medium ${
                    isActive 
                      ? 'bg-emerald-primary text-white' 
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="h-4.5 w-4.5 ml-3" />
                  {item.name}
                </Link>
              )
            })}
          </nav>
          <div className="border-t border-slate-100 dark:border-slate-800 pt-3 flex items-center justify-between">
            {user && (
              <div className="text-right">
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200">{user.name}</p>
                <p className="text-[10px] text-slate-400 dark:text-slate-500">{user.email}</p>
              </div>
            )}
            <button
              onClick={handleLogout}
              className="flex items-center px-3 py-1.5 text-xs font-medium text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 bg-red-50 dark:bg-red-500/10 hover:bg-red-100 dark:hover:bg-red-500/20 border border-red-100 dark:border-red-500/20 rounded-lg cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5 ml-1.5" />
              خروج
            </button>
          </div>
        </div>
      )}

      {/* Page Content area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto max-h-screen">
        {children}
      </main>

    </div>
  )
}
