'use client'
import { useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { toast } from 'sonner'
import {
  Globe2, LayoutDashboard, Database, Settings, LogOut, Bell,
  ChevronDown, Menu, X, Activity, Cpu, HardDrive, Users,
  ChevronRight, Search, HelpCircle
} from 'lucide-react'

const NAV = [
  { label: 'Overview', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Crawler', href: '/dashboard/crawler', icon: Globe2, badge: 'New' },
  { label: 'Crawled Data', href: '/dashboard/data', icon: Database },
  { label: 'Settings', href: '/dashboard/settings', icon: Settings },
]

const STATS = [
  { label: 'URLs Crawled', value: '128,452', icon: Globe2, color: 'text-brand-600', bg: 'bg-brand-50' },
  { label: 'Active Jobs', value: '3', icon: Activity, color: 'text-emerald-600', bg: 'bg-emerald-50' },
  { label: 'Storage Used', value: '4.2 GB', icon: HardDrive, color: 'text-amber-600', bg: 'bg-amber-50' },
  { label: 'Team Members', value: '8', icon: Users, color: 'text-violet-600', bg: 'bg-violet-50' },
]

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const handleLogout = () => {
    toast.success('Logged out successfully')
    setTimeout(() => router.push('/login'), 800)
  }

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-black/30 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed top-0 left-0 h-full z-50 w-64 bg-white border-r border-slate-100 flex flex-col transition-transform duration-300 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 lg:static lg:z-auto
      `}>
        {/* Logo */}
        <div className="flex items-center gap-3 px-5 py-5 border-b border-slate-100">
          <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center flex-shrink-0">
            <Globe2 className="w-4 h-4 text-white" />
          </div>
          <div>
            <p className="font-bold text-slate-900 text-sm leading-tight">CrawlFlow</p>
            <p className="text-[10px] text-slate-400 font-medium tracking-wide uppercase">Enterprise</p>
          </div>
          <button className="ml-auto lg:hidden text-slate-400" onClick={() => setSidebarOpen(false)}>
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search */}
        <div className="px-4 py-3">
          <div className="flex items-center gap-2 px-3 py-2 bg-slate-50 rounded-lg border border-slate-100">
            <Search className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-slate-400 text-xs">Quick search...</span>
            <kbd className="ml-auto text-[9px] bg-white border border-slate-200 rounded px-1 py-0.5 text-slate-400 font-mono">⌘K</kbd>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-2 space-y-0.5 overflow-y-auto">
          <p className="px-3 py-2 text-[10px] font-semibold text-slate-400 uppercase tracking-widest">Main</p>
          {NAV.map(({ label, href, icon: Icon, badge }) => {
            const active = pathname === href || (href !== '/dashboard' && pathname.startsWith(href))
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 group
                  ${active
                    ? 'bg-brand-600 text-white shadow-sm shadow-brand-200'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
              >
                <Icon className={`w-4 h-4 flex-shrink-0 ${active ? 'text-white' : 'text-slate-400 group-hover:text-slate-600'}`} />
                <span className="flex-1">{label}</span>
                {badge && (
                  <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full
                    ${active ? 'bg-white/20 text-white' : 'bg-brand-100 text-brand-600'}`}>
                    {badge}
                  </span>
                )}
                {active && <ChevronRight className="w-3 h-3 text-white/70" />}
              </Link>
            )
          })}

          <div className="pt-4">
            <p className="px-3 py-2 text-[10px] font-semibold text-slate-400 uppercase tracking-widest">System</p>
            <div className="space-y-1">
              {/* System health mini widget */}
              <div className="mx-1 p-3 bg-slate-50 rounded-xl border border-slate-100">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-slate-600">System Health</span>
                  <span className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                    <span className="text-[10px] text-emerald-600 font-medium">Online</span>
                  </span>
                </div>
                <div className="space-y-1.5">
                  {[
                    { label: 'CPU', pct: 42, color: 'bg-brand-500' },
                    { label: 'Memory', pct: 67, color: 'bg-amber-500' },
                    { label: 'Storage', pct: 28, color: 'bg-emerald-500' },
                  ].map(({ label, pct, color }) => (
                    <div key={label} className="flex items-center gap-2">
                      <span className="text-[10px] text-slate-500 w-12">{label}</span>
                      <div className="flex-1 h-1 bg-slate-200 rounded-full overflow-hidden">
                        <div className={`h-full ${color} rounded-full`} style={{ width: `${pct}%` }} />
                      </div>
                      <span className="text-[10px] text-slate-500 w-6 text-right">{pct}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </nav>

        {/* User */}
        <div className="p-3 border-t border-slate-100">
          <div className="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-50 cursor-pointer group transition-colors">
            <div className="w-8 h-8 bg-gradient-to-br from-brand-500 to-indigo-600 rounded-lg flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
              AD
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-slate-900 truncate">Admin User</p>
              <p className="text-[11px] text-slate-400 truncate">admin@crawlflow.io</p>
            </div>
            <button onClick={handleLogout} className="text-slate-400 hover:text-red-500 transition-colors p-1">
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="bg-white border-b border-slate-100 px-6 py-4 flex items-center gap-4">
          <button className="lg:hidden text-slate-600" onClick={() => setSidebarOpen(true)}>
            <Menu className="w-5 h-5" />
          </button>

          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-sm">
            <span className="text-slate-400">CrawlFlow</span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
            <span className="font-medium text-slate-900">
              {NAV.find(n => n.href !== '/dashboard' && pathname.startsWith(n.href))?.label || 'Overview'}
            </span>
          </div>

          <div className="ml-auto flex items-center gap-3">
            <button className="relative p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-brand-500 rounded-full" />
            </button>
            <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
              <HelpCircle className="w-4 h-4" />
            </button>
            <div className="h-6 w-px bg-slate-200" />
            <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 rounded-lg border border-slate-100 cursor-pointer hover:bg-slate-100 transition-colors">
              <div className="w-5 h-5 bg-gradient-to-br from-brand-500 to-indigo-600 rounded flex items-center justify-center text-white text-[9px] font-bold">AD</div>
              <span className="text-xs font-medium text-slate-700">Admin</span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  )
}
