'use client'

import React, { useActionState, startTransition } from 'react'
import Link from 'next/link'
import { signUpUser } from '@/app/actions/onboarding'
import { Activity, ShieldAlert, KeyRound, Mail, User } from 'lucide-react'

export default function RegisterPage() {
  const [state, formAction, isPending] = useActionState(signUpUser, null)

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    startTransition(() => {
      formAction(formData)
    })
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8 bg-white p-8 border border-slate-100 shadow-md rounded-xl">
        <div className="flex flex-col items-center">
          <div className="flex items-center justify-center h-12 w-12 rounded-lg bg-emerald-primary text-white mb-3">
            <Activity className="h-6 w-6" />
          </div>
          <h2 className="text-center text-3xl font-extrabold text-slate-900 tracking-tight">
            إنشاء حساب جديد
          </h2>
          <p className="mt-2 text-center text-sm text-slate-600">
            سجل عيادتك وابدأ إدارة مواعيدك بكل ذكاء
          </p>
        </div>

        {/* Mock Mode Alert */}
        <div className="p-3 bg-amber-50 border border-amber-200 text-amber-900 text-xs rounded-lg flex items-start space-x-2 space-x-reverse">
          <ShieldAlert className="h-4 w-4 text-amber-700 flex-shrink-0 mt-0.5" />
          <div>
            <span className="font-bold">وضع المحاكاة نشط:</span> التسجيل سيقوم بإنشاء جلسة محاكاة محلية مؤقتة دون الحاجة لـ supabase.
          </div>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {state?.error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg text-center font-medium">
              {state.error}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-slate-700 mb-1">
                الاسم بالكامل
              </label>
              <div className="relative">
                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  className="block w-full rounded-lg border border-slate-300 px-3 py-2.5 pl-10 text-slate-900 placeholder-slate-400 focus:border-emerald-primary focus:ring-emerald-primary focus:outline-none sm:text-sm"
                  placeholder="د. محمد أحمد"
                />
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <User className="h-4 w-4" />
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1">
                البريد الإلكتروني
              </label>
              <div className="relative">
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  className="block w-full rounded-lg border border-slate-300 px-3 py-2.5 pl-10 text-slate-900 placeholder-slate-400 focus:border-emerald-primary focus:ring-emerald-primary focus:outline-none sm:text-sm"
                  placeholder="name@clinic.com"
                />
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Mail className="h-4 w-4" />
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-1">
                كلمة المرور
              </label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  className="block w-full rounded-lg border border-slate-300 px-3 py-2.5 pl-10 text-slate-900 placeholder-slate-400 focus:border-emerald-primary focus:ring-emerald-primary focus:outline-none sm:text-sm"
                  placeholder="••••••••"
                />
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <KeyRound className="h-4 w-4" />
                </div>
              </div>
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={isPending}
              className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-emerald-primary hover:bg-emerald-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-primary disabled:opacity-50 transition-colors cursor-pointer"
            >
              {isPending ? 'جاري إنشاء الحساب...' : 'إنشاء حساب العيادة'}
            </button>
          </div>
        </form>

        <div className="text-center mt-4">
          <p className="text-sm text-slate-600">
            لديك حساب بالفعل؟{' '}
            <Link href="/login" className="font-medium text-emerald-text hover:underline">
              تسجيل الدخول
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
