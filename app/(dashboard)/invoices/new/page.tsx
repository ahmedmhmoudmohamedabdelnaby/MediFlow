'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowRight, Save, AlertCircle, Receipt, User } from 'lucide-react'
import { createInvoice } from '@/app/actions/invoices'
import { getPatients } from '@/app/actions/patients'

export default function NewInvoicePage() {
  const router = useRouter()
  const [patients, setPatients] = useState<any[]>([])
  const [isLoadingPatients, setIsLoadingPatients] = useState(true)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function loadData() {
      const pRes = await getPatients()
      if (pRes.data) setPatients(pRes.data)
      setIsLoadingPatients(false)
    }
    loadData()
  }, [])

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    const formData = new FormData(e.currentTarget)
    const amount = Number(formData.get('amount'))
    
    if (amount < 0) {
      setError('المبلغ لا يمكن أن يكون سالباً')
      setIsLoading(false)
      return
    }

    const res = await createInvoice({
      patient_id: formData.get('patient_id') as string,
      amount: amount,
      status: formData.get('status') as string,
    })

    setIsLoading(false)

    if (res.error) {
      setError(res.error)
    } else {
      router.push('/invoices')
    }
  }

  return (
    <div className="p-6 md:p-8 max-w-4xl mx-auto space-y-6">
      
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4 space-x-reverse">
          <Link
            href="/invoices"
            className="p-2 rounded-full hover:bg-slate-100 text-slate-500 transition-colors"
          >
            <ArrowRight className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-800">إنشاء فاتورة جديدة</h1>
            <p className="text-sm text-slate-500 mt-1">سجل دفوعات المرضى وتتبع حالة الفواتير.</p>
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-lg text-sm font-medium flex items-center">
          <AlertCircle className="w-4 h-4 ml-2 flex-shrink-0" />
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="bg-slate-50 border-b border-slate-100 px-6 py-4 flex items-center">
          <Receipt className="w-5 h-5 text-emerald-primary ml-2" />
          <h2 className="text-lg font-bold text-slate-800">تفاصيل الفاتورة</h2>
        </div>
        
        <div className="p-6 space-y-6">
          <div className="space-y-2">
            <label htmlFor="patient_id" className="block text-sm font-semibold text-slate-700">المريض <span className="text-red-500">*</span></label>
            <select
              id="patient_id"
              name="patient_id"
              required
              disabled={isLoadingPatients}
              className="w-full px-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-primary focus:border-transparent transition-all bg-white disabled:opacity-50"
            >
              <option value="">اختر مريضاً...</option>
              {patients.map(p => (
                <option key={p.id} value={p.id}>{p.name} ({p.phone})</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label htmlFor="amount" className="block text-sm font-semibold text-slate-700">المبلغ (ج.م) <span className="text-red-500">*</span></label>
              <input
                type="number"
                id="amount"
                name="amount"
                required
                min="0"
                step="0.01"
                placeholder="مثال: 500"
                className="w-full px-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-primary focus:border-transparent transition-all text-left"
                dir="ltr"
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="status" className="block text-sm font-semibold text-slate-700">حالة الدفع</label>
              <select
                id="status"
                name="status"
                className="w-full px-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-primary focus:border-transparent transition-all bg-white"
              >
                <option value="paid">مدفوع</option>
                <option value="pending">معلق</option>
              </select>
            </div>
          </div>
        </div>

        <div className="bg-slate-50 border-t border-slate-100 p-6 flex justify-end gap-3">
          <Link
            href="/invoices"
            className="px-6 py-2.5 border border-slate-200 text-slate-600 font-semibold rounded-lg hover:bg-slate-50 transition-colors text-sm"
          >
            إلغاء
          </Link>
          <button
            type="submit"
            disabled={isLoading || isLoadingPatients}
            className="px-6 py-2.5 bg-emerald-primary hover:bg-emerald-600 text-white font-semibold rounded-lg transition-colors shadow-sm text-sm flex items-center justify-center disabled:opacity-70 min-w-[120px]"
          >
            {isLoading ? (
              <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
            ) : (
              <>
                <Save className="w-4 h-4 ml-2" />
                حفظ وإنشاء
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
