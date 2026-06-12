import { requirePermission } from '@/app/actions/onboarding'
import { getAuditLogs } from '@/app/actions/audit'
import { Shield, Activity, User, AlertCircle } from 'lucide-react'
import { format } from 'date-fns'
import { ar } from 'date-fns/locale'

export const dynamic = 'force-dynamic'

export default async function AuditLogsPage() {
  await requirePermission('settings.manage')
  const { data: logs, error } = await getAuditLogs()

  if (error) {
    return (
      <div className="p-8">
        <div className="bg-red-50 text-red-500 p-4 rounded-xl flex items-center space-x-2 space-x-reverse">
          <AlertCircle className="h-5 w-5" />
          <p>{error}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 md:p-10 space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-3">
            <Shield className="h-8 w-8 text-emerald-primary" />
            سجل النشاطات (Audit Logs)
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2">
            مراقبة جميع العمليات والتغييرات في النظام.
          </p>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-right">
            <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-600 dark:text-slate-300">
              <tr>
                <th className="px-6 py-4 font-semibold">التاريخ والوقت</th>
                <th className="px-6 py-4 font-semibold">المستخدم</th>
                <th className="px-6 py-4 font-semibold">العملية</th>
                <th className="px-6 py-4 font-semibold">المورد</th>
                <th className="px-6 py-4 font-semibold">النتيجة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {logs?.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                    لا يوجد سجلات حتى الآن
                  </td>
                </tr>
              ) : (
                logs?.map((log: any) => (
                  <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="px-6 py-4 text-slate-600 dark:text-slate-400">
                      {format(new Date(log.created_at), 'PPpp', { locale: ar })}
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-900 dark:text-slate-200 flex items-center gap-2">
                      <User className="h-4 w-4 text-slate-400" />
                      {log.users?.name || 'مجهول'}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold
                        ${log.action === 'CREATE' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300' :
                          log.action === 'UPDATE' ? 'bg-blue-100 text-blue-800 dark:bg-blue-500/20 dark:text-blue-300' :
                          log.action === 'DELETE' ? 'bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-300' :
                          log.action === 'ACCESS_DENIED' ? 'bg-orange-100 text-orange-800 dark:bg-orange-500/20 dark:text-orange-300' :
                          'bg-slate-100 text-slate-800 dark:bg-slate-700 dark:text-slate-300'}`}>
                        {log.action}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-600 dark:text-slate-400 font-mono text-xs">
                      {log.resource_type} {log.resource_id ? `(${log.resource_id.substring(0, 8)}...)` : ''}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium
                        ${log.status === 'SUCCESS' ? 'text-emerald-600 bg-emerald-50 dark:bg-emerald-500/10 dark:text-emerald-400' :
                          'text-red-600 bg-red-50 dark:bg-red-500/10 dark:text-red-400'}`}>
                        {log.status === 'SUCCESS' ? 'نجاح' : 'مرفوض'}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
