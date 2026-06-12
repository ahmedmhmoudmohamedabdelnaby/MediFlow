export default function PatientsLoading() {
  return (
    <div className="p-6 md:p-8 space-y-6 animate-pulse">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="h-8 w-32 bg-slate-200 rounded-md"></div>
          <div className="h-4 w-48 bg-slate-100 rounded-md"></div>
        </div>
        <div className="h-10 w-32 bg-slate-200 rounded-lg"></div>
      </div>

      <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
        <div className="h-10 w-full bg-slate-50 rounded-lg"></div>
      </div>

      <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden p-6 space-y-4">
        <div className="h-10 bg-slate-100 rounded-md"></div>
        <div className="h-12 bg-slate-50 rounded-md"></div>
        <div className="h-12 bg-slate-50 rounded-md"></div>
        <div className="h-12 bg-slate-50 rounded-md"></div>
      </div>
    </div>
  )
}
