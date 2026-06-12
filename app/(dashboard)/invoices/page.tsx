import React from 'react'
import Link from 'next/link'
import { Receipt, Plus, Search, Filter, BarChart3, CheckCircle, Clock } from 'lucide-react'
import { getInvoices } from '@/app/actions/invoices'

export const dynamic = 'force-dynamic'

import { requirePermission } from '@/app/actions/onboarding'

export default async function InvoicesPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  await requirePermission('invoice.view')
  const resolvedSearchParams = await searchParams
  const status = typeof resolvedSearchParams.status === 'string' ? resolvedSearchParams.status : undefined
  
  const { data: invoices, count, error } = await getInvoices({ status })

  const totalAmount = invoices?.reduce((sum, inv) => sum + Number(inv.amount), 0) || 0

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-6xl mx-auto">
      
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800">الفواتير المالية</h1>
          <p className="text-sm text-slate-500 mt-1">تتبع إيرادات العيادة وحالة الدفع.</p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/invoices/report"
            className="inline-flex items-center justify-center px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold rounded-lg transition-colors cursor-pointer"
          >
            <BarChart3 className="w-4 h-4 ml-1.5" />
            التقرير الشهري
          </Link>
          <Link
            href="/invoices/new"
            className="inline-flex items-center justify-center px-4 py-2.5 bg-emerald-primary hover:bg-emerald-600 text-white text-sm font-semibold rounded-lg transition-colors shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4 ml-1.5" />
            إنشاء فاتورة
          </Link>
        </div>
      </div>

      {/* Control panel & Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-100 p-4 rounded-xl shadow-sm flex items-center justify-between lg:col-span-2">
          <div className="flex items-center space-x-2 space-x-reverse overflow-x-auto w-full">
            <Link
              href="/invoices"
              className={`px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap transition-colors ${!status ? 'bg-slate-100 text-slate-800' : 'text-slate-500 hover:bg-slate-50'}`}
            >
              الكل
            </Link>
            <Link
              href="/invoices?status=paid"
              className={`px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap transition-colors ${status === 'paid' ? 'bg-emerald-50 text-emerald-700' : 'text-slate-500 hover:bg-slate-50'}`}
            >
              مدفوع
            </Link>
            <Link
              href="/invoices?status=pending"
              className={`px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap transition-colors ${status === 'pending' ? 'bg-orange-50 text-orange-700' : 'text-slate-500 hover:bg-slate-50'}`}
            >
              معلق
            </Link>
          </div>
        </div>
        <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-xl shadow-sm flex flex-col justify-center items-center">
          <p className="text-xs font-bold text-emerald-800 mb-1">إجمالي الفواتير المعروضة</p>
          <h3 className="text-xl font-extrabold text-emerald-900">{totalAmount} ج.م</h3>
        </div>
      </div>

      {error ? (
        <div className="bg-red-50 text-red-600 p-4 rounded-lg text-sm font-medium">{error}</div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden min-h-[40vh]">
          {invoices && invoices.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-right">
                <thead className="bg-slate-50 border-b border-slate-100">
                  <tr>
                    <th className="px-6 py-3 text-xs font-semibold text-slate-500">رقم الفاتورة</th>
                    <th className="px-6 py-3 text-xs font-semibold text-slate-500">المريض</th>
                    <th className="px-6 py-3 text-xs font-semibold text-slate-500">التاريخ</th>
                    <th className="px-6 py-3 text-xs font-semibold text-slate-500">المبلغ</th>
                    <th className="px-6 py-3 text-xs font-semibold text-slate-500">الحالة</th>
                    <th className="px-6 py-3 text-xs font-semibold text-slate-500 text-left">إجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {invoices.map((inv) => (
                    <tr key={inv.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 text-xs font-mono text-slate-500">
                        #{inv.id.split('-')[0]}
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm font-bold text-slate-800">{inv.patients?.name || 'مريض محذوف'}</p>
                        <p className="text-xs text-slate-500 mt-0.5">{inv.patients?.phone}</p>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600">
                        {new Date(inv.created_at).toLocaleDateString('ar-EG')}
                      </td>
                      <td className="px-6 py-4 text-sm font-extrabold text-slate-800">
                        {inv.amount} ج.م
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold ${
                          inv.status === 'paid' ? 'bg-emerald-100 text-emerald-700' :
                          inv.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                          'bg-orange-100 text-orange-700'
                        }`}>
                          {inv.status === 'paid' && <CheckCircle className="w-3 h-3 ml-1" />}
                          {inv.status === 'pending' && <Clock className="w-3 h-3 ml-1" />}
                          {inv.status === 'paid' ? 'مدفوع' :
                           inv.status === 'cancelled' ? 'ملغي' : 'معلق'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-left">
                        {/* We could add a mark as paid button here or view details */}
                        <span className="text-xs text-slate-400">لا يوجد</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-12 text-center flex flex-col items-center">
              <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                <Receipt className="w-8 h-8 text-slate-300" />
              </div>
              <h3 className="text-lg font-bold text-slate-800 mb-1">لا توجد فواتير</h3>
              <p className="text-sm text-slate-500 max-w-sm">لم يتم العثور على أي فواتير مطابقة لخيارات الفلترة.</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
