export default function InvoicesLoading() {
  return (
    <div className="p-6 md:p-8 space-y-6 max-w-6xl mx-auto animate-pulse">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="h-8 w-40 bg-slate-200 rounded-md"></div>
          <div className="h-4 w-56 bg-slate-100 rounded-md"></div>
        </div>
        <div className="flex items-center gap-3">
          <div className="h-10 w-32 bg-slate-200 rounded-lg"></div>
          <div className="h-10 w-32 bg-slate-200 rounded-lg"></div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-100 p-4 rounded-xl shadow-sm lg:col-span-2">
          <div className="h-10 w-full bg-slate-100 rounded-lg"></div>
        </div>
        <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-xl shadow-sm h-24">
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden h-[40vh] p-6 space-y-4">
        <div className="h-10 bg-slate-100 rounded-md"></div>
        <div className="h-12 bg-slate-50 rounded-md"></div>
        <div className="h-12 bg-slate-50 rounded-md"></div>
        <div className="h-12 bg-slate-50 rounded-md"></div>
      </div>
    </div>
  )
}
