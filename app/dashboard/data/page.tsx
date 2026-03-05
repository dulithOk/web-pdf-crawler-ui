'use client'
import { useState, useMemo } from 'react'
import { toast } from 'sonner'
import {
  Search, Filter, Download, RefreshCw, ExternalLink, Globe2, FileText,
  CheckCircle2, XCircle, Clock, ChevronDown, ChevronUp, MoreHorizontal,
  Eye, Trash2, Copy, ChevronLeft, ChevronRight
} from 'lucide-react'

interface DataRow {
  id: string
  url: string
  type: 'web' | 'pdf'
  status: 'completed' | 'failed' | 'pending'
  pages: number
  wordCount: number
  crawledAt: string
  domain: string
  size: string
}

const MOCK_DATA: DataRow[] = [
  { id: '1', url: 'https://docs.anthropic.com/overview', type: 'web', status: 'completed', pages: 24, wordCount: 12450, crawledAt: '2025-03-04 14:32', domain: 'docs.anthropic.com', size: '1.2 MB' },
  { id: '2', url: 'https://docs.anthropic.com/api-ref', type: 'web', status: 'completed', pages: 86, wordCount: 45200, crawledAt: '2025-03-04 14:28', domain: 'docs.anthropic.com', size: '4.8 MB' },
  { id: '3', url: 'https://openai.com/research/gpt4', type: 'web', status: 'completed', pages: 12, wordCount: 8900, crawledAt: '2025-03-04 13:55', domain: 'openai.com', size: '0.9 MB' },
  { id: '4', url: 'annual-report-2024.pdf', type: 'pdf', status: 'completed', pages: 48, wordCount: 32100, crawledAt: '2025-03-04 13:10', domain: 'local', size: '6.4 MB' },
  { id: '5', url: 'https://techcrunch.com/ai-news', type: 'web', status: 'failed', pages: 0, wordCount: 0, crawledAt: '2025-03-04 12:45', domain: 'techcrunch.com', size: '—' },
  { id: '6', url: 'https://arxiv.org/abs/2403.01234', type: 'web', status: 'completed', pages: 6, wordCount: 9800, crawledAt: '2025-03-04 12:20', domain: 'arxiv.org', size: '0.7 MB' },
  { id: '7', url: 'ml-whitepaper-q1.pdf', type: 'pdf', status: 'completed', pages: 32, wordCount: 22400, crawledAt: '2025-03-04 11:55', domain: 'local', size: '4.1 MB' },
  { id: '8', url: 'https://huggingface.co/docs', type: 'web', status: 'completed', pages: 142, wordCount: 87600, crawledAt: '2025-03-04 11:20', domain: 'huggingface.co', size: '11.2 MB' },
  { id: '9', url: 'https://github.com/anthropics/anthropic-sdk', type: 'web', status: 'completed', pages: 38, wordCount: 28900, crawledAt: '2025-03-04 10:45', domain: 'github.com', size: '2.8 MB' },
  { id: '10', url: 'https://papers.arxiv.org/category/cs.LG', type: 'web', status: 'pending', pages: 0, wordCount: 0, crawledAt: '2025-03-04 10:30', domain: 'arxiv.org', size: '—' },
  { id: '11', url: 'https://research.google/pubs/', type: 'web', status: 'completed', pages: 96, wordCount: 54320, crawledAt: '2025-03-04 09:50', domain: 'research.google', size: '7.3 MB' },
  { id: '12', url: 'technical-spec-v3.pdf', type: 'pdf', status: 'failed', pages: 0, wordCount: 0, crawledAt: '2025-03-04 09:15', domain: 'local', size: '—' },
]

const PAGE_SIZE = 8

export default function DataPage() {
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState<'all' | 'web' | 'pdf'>('all')
  const [statusFilter, setStatusFilter] = useState<'all' | 'completed' | 'failed' | 'pending'>('all')
  const [sortField, setSortField] = useState<'crawledAt' | 'pages' | 'wordCount'>('crawledAt')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc')
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState<Set<string>>(new Set())

  const filtered = useMemo(() => {
    let d = MOCK_DATA.filter(r => {
      if (search && !r.url.toLowerCase().includes(search.toLowerCase()) && !r.domain.toLowerCase().includes(search.toLowerCase())) return false
      if (typeFilter !== 'all' && r.type !== typeFilter) return false
      if (statusFilter !== 'all' && r.status !== statusFilter) return false
      return true
    })
    d.sort((a, b) => {
      let av = a[sortField], bv = b[sortField]
      if (sortDir === 'asc') return av > bv ? 1 : -1
      return av < bv ? 1 : -1
    })
    return d
  }, [search, typeFilter, statusFilter, sortField, sortDir])

  const pages = Math.ceil(filtered.length / PAGE_SIZE)
  const currentPage = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const toggleSort = (field: typeof sortField) => {
    if (sortField === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortField(field); setSortDir('desc') }
  }

  const toggleAll = () => {
    if (selected.size === currentPage.length) setSelected(new Set())
    else setSelected(new Set(currentPage.map(r => r.id)))
  }

  const SortIcon = ({ field }: { field: typeof sortField }) => (
    sortField === field
      ? sortDir === 'asc' ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />
      : <ChevronDown className="w-3 h-3 text-slate-300" />
  )

  const STATUS_CONFIG = {
    completed: { icon: CheckCircle2, cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    failed: { icon: XCircle, cls: 'bg-red-50 text-red-700 border-red-200' },
    pending: { icon: Clock, cls: 'bg-amber-50 text-amber-700 border-amber-200' },
  }

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Crawled Data</h1>
          <p className="text-sm text-slate-500 mt-0.5">Browse, search and export extracted content</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => toast.success('Data refreshed')}
            className="p-2.5 text-slate-500 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            onClick={() => selected.size > 0 ? toast.success(`Exporting ${selected.size} rows...`) : toast.info('Select rows to export')}
            className="flex items-center gap-2 px-4 py-2.5 bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold rounded-xl transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Export {selected.size > 0 ? `(${selected.size})` : ''}
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-100 p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1) }}
              placeholder="Search URLs or domains..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-slate-50 text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100 focus:bg-white transition-all"
            />
          </div>
          <div className="flex gap-2">
            {['all', 'web', 'pdf'].map(t => (
              <button key={t} onClick={() => { setTypeFilter(t as typeof typeFilter); setPage(1) }}
                className={`px-3.5 py-2 rounded-xl text-sm font-medium border transition-colors capitalize
                  ${typeFilter === t ? 'bg-brand-600 text-white border-brand-600' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
                {t === 'all' ? 'All Types' : t.toUpperCase()}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            {['all', 'completed', 'failed', 'pending'].map(s => (
              <button key={s} onClick={() => { setStatusFilter(s as typeof statusFilter); setPage(1) }}
                className={`px-3 py-2 rounded-xl text-xs font-medium border transition-colors capitalize
                  ${statusFilter === s ? 'bg-slate-800 text-white border-slate-800' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
                {s === 'all' ? 'All Status' : s}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-50">
          <p className="text-xs text-slate-400">{filtered.length} results · {MOCK_DATA.filter(r => r.status === 'completed').length} completed, {MOCK_DATA.filter(r => r.status === 'failed').length} failed</p>
          {selected.size > 0 && (
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500">{selected.size} selected</span>
              <button onClick={() => { setSelected(new Set()); toast.info('Selection cleared') }} className="text-xs text-slate-400 hover:text-slate-600">Clear</button>
            </div>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50">
                <th className="w-10 px-4 py-3.5">
                  <input type="checkbox" checked={selected.size === currentPage.length && currentPage.length > 0}
                    onChange={toggleAll} className="rounded border-slate-300 accent-brand-600 w-3.5 h-3.5" />
                </th>
                <th className="px-4 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Source</th>
                <th className="px-4 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                <th className="px-4 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider cursor-pointer select-none"
                  onClick={() => toggleSort('pages')}>
                  <div className="flex items-center gap-1">Pages <SortIcon field="pages" /></div>
                </th>
                <th className="px-4 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider cursor-pointer select-none"
                  onClick={() => toggleSort('wordCount')}>
                  <div className="flex items-center gap-1">Words <SortIcon field="wordCount" /></div>
                </th>
                <th className="px-4 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Size</th>
                <th className="px-4 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider cursor-pointer select-none"
                  onClick={() => toggleSort('crawledAt')}>
                  <div className="flex items-center gap-1">Crawled At <SortIcon field="crawledAt" /></div>
                </th>
                <th className="w-12 px-4 py-3.5" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {currentPage.map(row => {
                const s = STATUS_CONFIG[row.status]
                const StatusIcon = s.icon
                return (
                  <tr key={row.id} className={`hover:bg-slate-50/50 transition-colors ${selected.has(row.id) ? 'bg-brand-50/30' : ''}`}>
                    <td className="px-4 py-3.5">
                      <input type="checkbox" checked={selected.has(row.id)}
                        onChange={e => {
                          const ns = new Set(selected)
                          e.target.checked ? ns.add(row.id) : ns.delete(row.id)
                          setSelected(ns)
                        }}
                        className="rounded border-slate-300 accent-brand-600 w-3.5 h-3.5" />
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${row.type === 'pdf' ? 'bg-red-50' : 'bg-brand-50'}`}>
                          {row.type === 'pdf'
                            ? <FileText className="w-3.5 h-3.5 text-red-500" />
                            : <Globe2 className="w-3.5 h-3.5 text-brand-500" />
                          }
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-slate-800 truncate max-w-[260px]">{row.url}</p>
                          <p className="text-xs text-slate-400">{row.domain}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${s.cls}`}>
                        <StatusIcon className="w-3 h-3" />
                        {row.status.charAt(0).toUpperCase() + row.status.slice(1)}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-sm text-slate-700 font-medium">{row.pages > 0 ? row.pages : '—'}</td>
                    <td className="px-4 py-3.5 text-sm text-slate-700">{row.wordCount > 0 ? row.wordCount.toLocaleString() : '—'}</td>
                    <td className="px-4 py-3.5 text-sm text-slate-500">{row.size}</td>
                    <td className="px-4 py-3.5 text-xs text-slate-400 font-mono">{row.crawledAt}</td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-1">
                        <button onClick={() => toast.info(`Viewing: ${row.url}`)} className="p-1.5 text-slate-300 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-colors">
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => { navigator.clipboard?.writeText(row.url); toast.success('URL copied!') }} className="p-1.5 text-slate-300 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100">
          <p className="text-xs text-slate-500">
            Showing {Math.min((page - 1) * PAGE_SIZE + 1, filtered.length)}–{Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length} results
          </p>
          <div className="flex items-center gap-1">
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
              className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors">
              <ChevronLeft className="w-4 h-4" />
            </button>
            {Array.from({ length: pages }, (_, i) => (
              <button key={i} onClick={() => setPage(i + 1)}
                className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors
                  ${page === i + 1 ? 'bg-brand-600 text-white' : 'text-slate-500 hover:bg-slate-100'}`}>
                {i + 1}
              </button>
            ))}
            <button onClick={() => setPage(p => Math.min(pages, p + 1))} disabled={page === pages}
              className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
