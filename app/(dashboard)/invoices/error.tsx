'use client'

import { AlertCircle, RefreshCcw } from 'lucide-react'

export default function InvoicesError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <div className="p-6 md:p-8 flex flex-col items-center justify-center min-h-[60vh] text-center">
      <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mb-4">
        <AlertCircle className="w-8 h-8 text-red-500" />
      </div>
      <h2 className="text-xl font-bold text-slate-800 mb-2">حدث خطأ ما!</h2>
      <p className="text-sm text-slate-500 max-w-md mb-6">
        لم نتمكن من تحميل بيانات الفواتير. الرجاء المحاولة مرة أخرى أو الاتصال بالدعم الفني إذا استمرت المشكلة.
      </p>
      <button
        onClick={() => reset()}
        className="inline-flex items-center justify-center px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold rounded-lg transition-colors shadow-sm"
      >
        <RefreshCcw className="w-4 h-4 ml-2" />
        إعادة المحاولة
      </button>
    </div>
  )
}
