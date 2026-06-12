'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { ArrowRight, BarChart3, TrendingUp, Calendar, AlertCircle } from 'lucide-react'
import { getMonthlyReport } from '@/app/actions/invoices'

export default function InvoicesReportPage() {
  // default to current month YYYY-MM
  const [selectedMonth, setSelectedMonth] = useState<string>(() => {
    const d = new Date()
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
  })
  
  const [reportData, setReportData] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function loadReport() {
      setIsLoading(true)
      setError(null)
      const res = await getMonthlyReport(selectedMonth)
      if (res.error) setError(res.error)
      else setReportData(res.data)
      setIsLoading(false)
    }
    loadReport()
  }, [selectedMonth])

  // simple calculate height for chart bar
  const maxVal = reportData ? Math.max(reportData.paidRevenue, reportData.pendingRevenue) || 1 : 1
  const paidHeight = reportData ? `${(reportData.paidRevenue / maxVal) * 100}%` : '0%'
  const pendingHeight = reportData ? `${(reportData.pendingRevenue / maxVal) * 100}%` : '0%'

  return (
    <div className="p-6 md:p-8 max-w-5xl mx-auto space-y-6">
      
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-4 space-x-reverse">
          <Link
            href="/invoices"
            className="p-2 rounded-full hover:bg-slate-100 text-slate-500 transition-colors"
          >
            <ArrowRight className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-800">التقرير الشهري</h1>
            <p className="text-sm text-slate-500 mt-1">تحليل مفصل للإيرادات وحالة الفواتير.</p>
          </div>
        </div>
        <div className="flex items-center bg-white border border-slate-200 rounded-lg shadow-sm px-3 py-2">
          <Calendar className="w-4 h-4 text-emerald-primary ml-2" />
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="bg-transparent text-sm font-semibold text-slate-800 focus:outline-none"
          />
        </div>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-lg text-sm font-medium flex items-center">
          <AlertCircle className="w-4 h-4 ml-2 flex-shrink-0" />
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 animate-pulse">
          {[1,2,3,4].map(i => (
            <div key={i} className="h-32 bg-slate-200 rounded-xl"></div>
          ))}
        </div>
      ) : reportData ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="bg-white border border-slate-100 p-5 rounded-xl shadow-sm">
              <p className="text-xs font-bold text-slate-500">إجمالي الإيرادات</p>
              <h4 className="text-2xl font-extrabold text-slate-800 mt-2">{reportData.totalRevenue} ج.م</h4>
            </div>
            <div className="bg-white border border-slate-100 p-5 rounded-xl shadow-sm">
              <p className="text-xs font-bold text-emerald-600">الإيرادات المحصلة (مدفوعة)</p>
              <h4 className="text-2xl font-extrabold text-emerald-700 mt-2">{reportData.paidRevenue} ج.م</h4>
            </div>
            <div className="bg-white border border-slate-100 p-5 rounded-xl shadow-sm">
              <p className="text-xs font-bold text-orange-600">مبالغ معلقة</p>
              <h4 className="text-2xl font-extrabold text-orange-700 mt-2">{reportData.pendingRevenue} ج.م</h4>
            </div>
            <div className="bg-white border border-slate-100 p-5 rounded-xl shadow-sm">
              <p className="text-xs font-bold text-slate-500">عدد الفواتير الكلي</p>
              <h4 className="text-2xl font-extrabold text-slate-800 mt-2">{reportData.invoiceCount} فاتورة</h4>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="bg-white border border-slate-100 p-6 rounded-xl shadow-sm lg:col-span-2">
              <h3 className="text-lg font-bold text-slate-800 flex items-center mb-6">
                <BarChart3 className="w-5 h-5 ml-2 text-emerald-primary" />
                مقارنة الإيرادات
              </h3>
              
              <div className="h-64 flex items-end justify-center gap-12 sm:gap-24 relative pt-10">
                {/* Y-axis lines (decorative) */}
                <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
                  <div className="border-b border-slate-100 w-full h-0"></div>
                  <div className="border-b border-slate-100 w-full h-0"></div>
                  <div className="border-b border-slate-100 w-full h-0"></div>
                  <div className="border-b border-slate-100 w-full h-0"></div>
                  <div className="border-b border-slate-700 w-full h-0 z-10"></div>
                </div>

                <div className="flex flex-col items-center z-10 w-24">
                  <span className="text-xs font-bold text-emerald-700 mb-2">{reportData.paidRevenue} ج.م</span>
                  <div 
                    className="w-16 bg-emerald-primary rounded-t-md transition-all duration-1000 shadow-sm"
                    style={{ height: paidHeight }}
                  ></div>
                  <span className="text-sm font-semibold text-slate-600 mt-3">محصلة</span>
                </div>

                <div className="flex flex-col items-center z-10 w-24">
                  <span className="text-xs font-bold text-orange-700 mb-2">{reportData.pendingRevenue} ج.م</span>
                  <div 
                    className="w-16 bg-orange-400 rounded-t-md transition-all duration-1000 shadow-sm"
                    style={{ height: pendingHeight }}
                  ></div>
                  <span className="text-sm font-semibold text-slate-600 mt-3">معلقة</span>
                </div>
              </div>
            </div>

            <div className="bg-white border border-slate-100 p-6 rounded-xl shadow-sm">
              <h3 className="text-lg font-bold text-slate-800 flex items-center mb-6">
                <TrendingUp className="w-5 h-5 ml-2 text-emerald-primary" />
                نسب التحصيل
              </h3>
              
              <div className="space-y-6">
                <div>
                  <div className="flex justify-between text-sm font-bold mb-2">
                    <span className="text-emerald-700">الفواتير المدفوعة</span>
                    <span>{reportData.paidCount}</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2.5">
                    <div 
                      className="bg-emerald-primary h-2.5 rounded-full" 
                      style={{ width: `${reportData.invoiceCount > 0 ? (reportData.paidCount / reportData.invoiceCount) * 100 : 0}%` }}
                    ></div>
                  </div>
                </div>
                
                <div>
                  <div className="flex justify-between text-sm font-bold mb-2">
                    <span className="text-orange-700">الفواتير المعلقة</span>
                    <span>{reportData.pendingCount}</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2.5">
                    <div 
                      className="bg-orange-400 h-2.5 rounded-full" 
                      style={{ width: `${reportData.invoiceCount > 0 ? (reportData.pendingCount / reportData.invoiceCount) * 100 : 0}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      ) : null}

    </div>
  )
}
