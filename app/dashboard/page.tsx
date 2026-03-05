'use client'
import { Globe2, Activity, HardDrive, Users, TrendingUp, TrendingDown, ArrowRight, Clock, CheckCircle2, XCircle, AlertCircle } from 'lucide-react'
import Link from 'next/link'

const STATS = [
  { label: 'URLs Crawled', value: '128,452', change: '+12.4%', up: true, icon: Globe2, color: 'text-brand-600', bg: 'bg-brand-50', border: 'border-brand-100' },
  { label: 'Active Jobs', value: '3', change: '+2 today', up: true, icon: Activity, color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-100' },
  { label: 'Storage Used', value: '4.2 GB', change: '+340 MB', up: false, icon: HardDrive, color: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-100' },
  { label: 'Team Members', value: '8', change: 'Active now', up: true, icon: Users, color: 'text-violet-600', bg: 'bg-violet-50', border: 'border-violet-100' },
]

const RECENT = [
  { url: 'https://docs.anthropic.com', status: 'completed', pages: 342, time: '2m ago', duration: '4.2s' },
  { url: 'https://openai.com/research', status: 'completed', pages: 218, time: '15m ago', duration: '6.1s' },
  { url: 'https://arxiv.org/cs.AI', status: 'crawling', pages: 89, time: 'Now', duration: '—' },
  { url: 'annual-report-2024.pdf', status: 'completed', pages: 48, time: '1h ago', duration: '12.4s' },
  { url: 'https://techcrunch.com', status: 'failed', pages: 0, time: '2h ago', duration: '—' },
]

const STATUS_CONFIG = {
  completed: { label: 'Completed', color: 'text-emerald-700', bg: 'bg-emerald-50', border: 'border-emerald-200', icon: CheckCircle2 },
  crawling: { label: 'Crawling', color: 'text-brand-700', bg: 'bg-brand-50', border: 'border-brand-200', icon: Activity },
  failed: { label: 'Failed', color: 'text-red-700', bg: 'bg-red-50', border: 'border-red-200', icon: XCircle },
  pending: { label: 'Pending', color: 'text-amber-700', bg: 'bg-amber-50', border: 'border-amber-200', icon: AlertCircle },
}

export default function DashboardPage() {
  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Overview</h1>
        <p className="text-sm text-slate-500 mt-0.5">Welcome back, Admin. Here's what's happening.</p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {STATS.map(({ label, value, change, up, icon: Icon, color, bg, border }) => (
          <div key={label} className={`bg-white rounded-2xl border ${border} p-5 hover:shadow-md transition-shadow`}>
            <div className="flex items-start justify-between mb-4">
              <div className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center`}>
                <Icon className={`w-5 h-5 ${color}`} />
              </div>
              <div className={`flex items-center gap-1 text-xs font-medium ${up ? 'text-emerald-600' : 'text-amber-600'}`}>
                {up ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                {change}
              </div>
            </div>
            <p className="text-2xl font-bold text-slate-900">{value}</p>
            <p className="text-sm text-slate-500 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Main content grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Recent activity */}
        <div className="xl:col-span-2 bg-white rounded-2xl border border-slate-100 overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
            <div>
              <h2 className="font-semibold text-slate-900 text-sm">Recent Crawl Jobs</h2>
              <p className="text-xs text-slate-400 mt-0.5">Last 24 hours activity</p>
            </div>
            <Link href="/dashboard/data" className="flex items-center gap-1 text-xs text-brand-600 font-medium hover:text-brand-700 transition-colors">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="divide-y divide-slate-50">
            {RECENT.map((job, i) => {
              const s = STATUS_CONFIG[job.status as keyof typeof STATUS_CONFIG]
              const StatusIcon = s.icon
              return (
                <div key={i} className="flex items-center gap-4 px-6 py-3.5 hover:bg-slate-50/50 transition-colors">
                  <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Globe2 className="w-3.5 h-3.5 text-slate-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-800 truncate">{job.url}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{job.pages > 0 ? `${job.pages} pages` : 'No pages'} · {job.duration}</p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-[11px] font-medium border ${s.bg} ${s.color} ${s.border}`}>
                      <StatusIcon className="w-2.5 h-2.5" />
                      {s.label}
                    </span>
                    <span className="text-xs text-slate-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" />{job.time}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Quick actions + Chart */}
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-100 p-5">
            <h2 className="font-semibold text-slate-900 text-sm mb-4">Quick Actions</h2>
            <div className="space-y-2">
              {[
                { label: 'New Crawl Job', href: '/dashboard/crawler', color: 'bg-brand-600 hover:bg-brand-700 text-white', primary: true },
                { label: 'Upload PDF', href: '/dashboard/crawler', color: 'bg-slate-100 hover:bg-slate-200 text-slate-700', primary: false },
                { label: 'View Reports', href: '/dashboard/data', color: 'bg-slate-100 hover:bg-slate-200 text-slate-700', primary: false },
              ].map(({ label, href, color }) => (
                <Link key={label} href={href} className={`flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-medium ${color} transition-colors`}>
                  {label}
                  <ArrowRight className="w-3.5 h-3.5 opacity-60" />
                </Link>
              ))}
            </div>
          </div>

          {/* Mini stats */}
          <div className="bg-white rounded-2xl border border-slate-100 p-5">
            <h2 className="font-semibold text-slate-900 text-sm mb-4">Crawl Performance</h2>
            <div className="space-y-3">
              {[
                { label: 'Avg. crawl speed', value: '1,240 req/min', pct: 82 },
                { label: 'Success rate', value: '96.8%', pct: 97 },
                { label: 'Cache hit rate', value: '43.2%', pct: 43 },
              ].map(({ label, value, pct }) => (
                <div key={label}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-500">{label}</span>
                    <span className="font-medium text-slate-700">{value}</span>
                  </div>
                  <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-brand-500 rounded-full transition-all duration-1000" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
