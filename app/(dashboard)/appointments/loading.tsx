export default function AppointmentsLoading() {
  return (
    <div className="p-6 md:p-8 space-y-6 animate-pulse">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="h-8 w-40 bg-slate-200 rounded-md"></div>
          <div className="h-4 w-56 bg-slate-100 rounded-md"></div>
        </div>
        <div className="h-10 w-48 bg-slate-200 rounded-lg"></div>
      </div>

      <div className="bg-white rounded-xl border border-slate-100 shadow-sm h-[70vh] flex flex-col">
        <div className="h-16 border-b border-slate-100 bg-slate-50 flex items-center justify-between px-4">
          <div className="h-8 w-8 bg-slate-200 rounded-lg"></div>
          <div className="h-6 w-48 bg-slate-200 rounded-md"></div>
          <div className="h-8 w-8 bg-slate-200 rounded-lg"></div>
        </div>
        <div className="flex-1 flex p-4 gap-4">
          <div className="flex-1 bg-slate-100 rounded-lg"></div>
          <div className="flex-1 bg-slate-100 rounded-lg"></div>
          <div className="flex-1 bg-slate-100 rounded-lg"></div>
          <div className="flex-1 bg-slate-100 rounded-lg"></div>
          <div className="flex-1 bg-slate-100 rounded-lg"></div>
          <div className="flex-1 bg-slate-100 rounded-lg"></div>
          <div className="flex-1 bg-slate-100 rounded-lg"></div>
        </div>
      </div>
    </div>
  )
}
