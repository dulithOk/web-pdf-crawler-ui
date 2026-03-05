'use client'
import { useState, useRef, useEffect, useCallback } from 'react'
import { toast } from 'sonner'
import {
  Globe2, Link2, Upload, Plus, X, Play, Pause, RotateCcw,
  CheckCircle2, XCircle, Clock, Loader2, FileText, ChevronDown,
  ChevronUp, Trash2, ExternalLink, AlertCircle, Zap
} from 'lucide-react'

type CrawlMode = 'url' | 'multi' | 'domain' | 'pdf'
type JobStatus = 'pending' | 'crawling' | 'completed' | 'failed'

interface CrawlJob {
  id: string
  url: string
  status: JobStatus
  progress: number
  pagesFound: number
  pagesExtracted: number
  startedAt?: string
  duration?: string
  error?: string
}

const DOMAIN_URLS = [
  '/about', '/products', '/blog', '/contact', '/pricing', '/docs',
  '/api-reference', '/changelog', '/team', '/careers', '/terms',
  '/privacy', '/faq', '/support', '/integrations', '/security',
]

function generateId() { return Math.random().toString(36).slice(2, 9) }

function StatusBadge({ status }: { status: JobStatus }) {
  const config = {
    pending: { icon: Clock, label: 'Pending', cls: 'bg-slate-100 text-slate-600 border-slate-200' },
    crawling: { icon: Loader2, label: 'Crawling', cls: 'bg-brand-50 text-brand-700 border-brand-200' },
    completed: { icon: CheckCircle2, label: 'Completed', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    failed: { icon: XCircle, label: 'Failed', cls: 'bg-red-50 text-red-700 border-red-200' },
  }[status]
  const Icon = config.icon
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${config.cls}`}>
      <Icon className={`w-3 h-3 ${status === 'crawling' ? 'animate-spin' : ''}`} />
      {config.label}
    </span>
  )
}

function ProgressBar({ pct, active }: { pct: number; active: boolean }) {
  return (
    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
      <div
        className={`h-full rounded-full transition-all duration-500 ${active ? 'progress-active' : ''}
          ${pct === 100 ? 'bg-emerald-500' : 'bg-gradient-to-r from-brand-500 to-indigo-500'}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  )
}

function JobCard({ job, onRemove }: { job: CrawlJob; onRemove: (id: string) => void }) {
  const [expanded, setExpanded] = useState(false)
  return (
    <div className={`border rounded-2xl overflow-hidden transition-all duration-200
      ${job.status === 'crawling' ? 'border-brand-200 bg-brand-50/30 glow-brand' : 'border-slate-100 bg-white'}`}>
      <div className="flex items-center gap-4 p-4">
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0
          ${job.status === 'completed' ? 'bg-emerald-100' : job.status === 'failed' ? 'bg-red-100' : job.status === 'crawling' ? 'bg-brand-100' : 'bg-slate-100'}`}>
          {job.url.endsWith('.pdf')
            ? <FileText className={`w-4 h-4 ${job.status === 'completed' ? 'text-emerald-600' : 'text-slate-500'}`} />
            : <Globe2 className={`w-4 h-4 ${job.status === 'crawling' ? 'text-brand-600' : job.status === 'completed' ? 'text-emerald-600' : 'text-slate-500'}`} />
          }
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <p className="text-sm font-medium text-slate-800 truncate">{job.url}</p>
            <ExternalLink className="w-3 h-3 text-slate-300 flex-shrink-0" />
          </div>
          <div className="flex items-center gap-3">
            <ProgressBar pct={job.progress} active={job.status === 'crawling'} />
            <span className="text-xs text-slate-500 flex-shrink-0 font-medium w-8 text-right">{job.progress}%</span>
          </div>
        </div>
        <div className="flex items-center gap-3 flex-shrink-0">
          <StatusBadge status={job.status} />
          <button
            onClick={() => setExpanded(e => !e)}
            className="p-1 text-slate-300 hover:text-slate-600 transition-colors"
          >
            {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
          {(job.status === 'completed' || job.status === 'failed') && (
            <button onClick={() => onRemove(job.id)} className="p-1 text-slate-300 hover:text-red-500 transition-colors">
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {expanded && (
        <div className="px-4 pb-4 pt-1 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Pages Found', value: job.pagesFound },
            { label: 'Extracted', value: job.pagesExtracted },
            { label: 'Started', value: job.startedAt || '—' },
            { label: 'Duration', value: job.duration || '—' },
          ].map(({ label, value }) => (
            <div key={label} className="bg-slate-50 rounded-xl p-3">
              <p className="text-xs text-slate-400 mb-1">{label}</p>
              <p className="text-sm font-semibold text-slate-800">{value}</p>
            </div>
          ))}
          {job.error && (
            <div className="col-span-full bg-red-50 border border-red-100 rounded-xl p-3">
              <p className="text-xs text-red-600"><span className="font-semibold">Error:</span> {job.error}</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function PdfUploadZone({ onUpload }: { onUpload: (name: string) => void }) {
  const [dragging, setDragging] = useState(false)
  const [file, setFile] = useState<string | null>(null)
  const [progress, setProgress] = useState(0)
  const [processing, setProcessing] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleFile = useCallback(async (name: string) => {
    setFile(name)
    setProcessing(true)
    setProgress(0)
    for (let p = 0; p <= 100; p += Math.floor(Math.random() * 12) + 4) {
      await new Promise(r => setTimeout(r, 150 + Math.random() * 100))
      setProgress(Math.min(p, 100))
    }
    setProgress(100)
    setProcessing(false)
    toast.success(`PDF processed successfully: ${name}`, { description: `${Math.floor(Math.random() * 80) + 20} pages extracted` })
    onUpload(name)
  }, [onUpload])

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault(); setDragging(false)
    const f = e.dataTransfer.files[0]
    if (f?.type === 'application/pdf') handleFile(f.name)
    else toast.error('Please upload a PDF file')
  }

  return (
    <div className="space-y-4">
      <div
        onDragOver={e => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => !processing && inputRef.current?.click()}
        className={`relative border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all duration-200
          ${dragging ? 'border-brand-400 bg-brand-50' : 'border-slate-200 hover:border-brand-300 hover:bg-slate-50'}
          ${processing ? 'pointer-events-none' : ''}`}
      >
        <input ref={inputRef} type="file" accept=".pdf" className="hidden" onChange={e => {
          const f = e.target.files?.[0]
          if (f) handleFile(f.name)
        }} />
        <div className={`w-14 h-14 mx-auto rounded-2xl flex items-center justify-center mb-4 transition-colors
          ${dragging ? 'bg-brand-100' : 'bg-slate-100'}`}>
          <Upload className={`w-6 h-6 ${dragging ? 'text-brand-600' : 'text-slate-400'}`} />
        </div>
        <p className="font-semibold text-slate-700 mb-1">Drop PDF here or click to upload</p>
        <p className="text-sm text-slate-400">Supports PDF files up to 100MB</p>
        {dragging && (
          <div className="absolute inset-0 rounded-2xl bg-brand-500/5 border-2 border-brand-400 flex items-center justify-center">
            <p className="font-semibold text-brand-700">Release to upload</p>
          </div>
        )}
      </div>

      {file && (
        <div className="border border-slate-100 bg-white rounded-2xl p-4 space-y-3">
          <div className="flex items-center gap-3">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${progress === 100 ? 'bg-emerald-100' : 'bg-brand-100'}`}>
              <FileText className={`w-4 h-4 ${progress === 100 ? 'text-emerald-600' : 'text-brand-600'}`} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-slate-800 truncate">{file}</p>
              <p className="text-xs text-slate-400">{processing ? 'Processing...' : progress === 100 ? 'Completed' : 'Queued'}</p>
            </div>
            {processing && <Loader2 className="w-4 h-4 text-brand-500 animate-spin" />}
            {progress === 100 && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
          </div>
          <ProgressBar pct={progress} active={processing} />
          <div className="flex justify-between text-xs text-slate-400">
            <span>{processing ? 'Extracting text and metadata...' : 'Processing complete'}</span>
            <span className="font-medium">{progress}%</span>
          </div>
        </div>
      )}
    </div>
  )
}

export default function CrawlerPage() {
  const [mode, setMode] = useState<CrawlMode>('url')
  const [singleUrl, setSingleUrl] = useState('')
  const [multiUrls, setMultiUrls] = useState('')
  const [domain, setDomain] = useState('')
  const [jobs, setJobs] = useState<CrawlJob[]>([])
  const [extractedUrls, setExtractedUrls] = useState<string[]>([])
  const [extracting, setExtracting] = useState(false)

  const runJobSimulation = useCallback(async (jobId: string) => {
    const totalPages = Math.floor(Math.random() * 200) + 50
    const start = Date.now()
    setJobs(prev => prev.map(j => j.id === jobId
      ? { ...j, status: 'crawling', pagesFound: totalPages, startedAt: new Date().toLocaleTimeString() }
      : j))
    const steps = 20
    for (let i = 1; i <= steps; i++) {
      await new Promise(r => setTimeout(r, 100 + Math.random() * 200))
      const pct = Math.round((i / steps) * 100)
      const extracted = Math.round((i / steps) * totalPages)
      const shouldFail = Math.random() < 0.08 && i > 15
      setJobs(prev => prev.map(j => j.id === jobId
        ? shouldFail
          ? { ...j, status: 'failed', progress: pct, error: 'Connection timeout: Host unreachable after 3 retries' }
          : { ...j, progress: pct, pagesExtracted: extracted }
        : j))
      if (Math.random() < 0.08 && i > 15) break
    }
    const dur = ((Date.now() - start) / 1000).toFixed(1) + 's'
    setJobs(prev => prev.map(j => {
      if (j.id !== jobId) return j
      if (j.status === 'failed') return j
      toast.success(`Crawl completed: ${j.url}`, { description: `${j.pagesFound} pages extracted in ${dur}` })
      return { ...j, status: 'completed', progress: 100, pagesExtracted: j.pagesFound, duration: dur }
    }))
  }, [])

  const addAndStartJobs = useCallback(async (urls: string[]) => {
    const newJobs: CrawlJob[] = urls.map(url => ({
      id: generateId(), url, status: 'pending' as JobStatus,
      progress: 0, pagesFound: 0, pagesExtracted: 0,
    }))
    setJobs(prev => [...newJobs, ...prev])
    for (const job of newJobs) {
      await new Promise(r => setTimeout(r, 300))
      runJobSimulation(job.id)
    }
  }, [runJobSimulation])

  const handleUrlSubmit = () => {
    if (!singleUrl.trim()) { toast.error('Please enter a URL'); return }
    if (!singleUrl.startsWith('http')) { toast.error('URL must start with http:// or https://'); return }
    addAndStartJobs([singleUrl.trim()])
    setSingleUrl('')
    toast.info('Crawl job started!', { description: singleUrl })
  }

  const handleMultiSubmit = () => {
    const urls = multiUrls.split('\n').map(u => u.trim()).filter(u => u.startsWith('http'))
    if (!urls.length) { toast.error('Enter at least one valid URL (starting with http)'); return }
    addAndStartJobs(urls)
    setMultiUrls('')
    toast.info(`${urls.length} crawl jobs queued`, { description: 'Processing in parallel...' })
  }

  const handleDomainExtract = async () => {
    if (!domain.trim()) { toast.error('Please enter a domain name'); return }
    setExtracting(true)
    setExtractedUrls([])
    const base = domain.startsWith('http') ? domain : `https://${domain}`
    toast.info(`Scanning ${domain}...`, { description: 'Discovering all pages' })
    const count = Math.floor(Math.random() * 8) + 8
    const selected = DOMAIN_URLS.sort(() => 0.5 - Math.random()).slice(0, count)
    for (const path of selected) {
      await new Promise(r => setTimeout(r, 180 + Math.random() * 120))
      setExtractedUrls(prev => [...prev, base + path])
    }
    setExtracting(false)
    toast.success(`Found ${count} URLs in ${domain}`, { description: 'Ready to crawl' })
  }

  const handleDomainCrawl = () => {
    if (!extractedUrls.length) { toast.error('Extract URLs first'); return }
    addAndStartJobs(extractedUrls)
    setExtractedUrls([])
    setDomain('')
    toast.info(`Crawling ${extractedUrls.length} pages...`)
  }

  const removeJob = (id: string) => setJobs(prev => prev.filter(j => j.id !== id))
  const clearCompleted = () => setJobs(prev => prev.filter(j => j.status !== 'completed'))

  const counts = jobs.reduce((a, j) => ({ ...a, [j.status]: (a[j.status as keyof typeof a] || 0) + 1 }), { pending: 0, crawling: 0, completed: 0, failed: 0 })

  const MODES: { key: CrawlMode; label: string; icon: React.ElementType; desc: string }[] = [
    { key: 'url', label: 'Single URL', icon: Link2, desc: 'Crawl a single webpage' },
    { key: 'multi', label: 'Multiple URLs', icon: Globe2, desc: 'Batch crawl URLs' },
    { key: 'domain', label: 'Full Domain', icon: Zap, desc: 'Discover & crawl all pages' },
    { key: 'pdf', label: 'PDF Upload', icon: FileText, desc: 'Extract from PDF files' },
  ]

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Web Crawler</h1>
          <p className="text-sm text-slate-500 mt-0.5">Configure and launch crawl jobs across web sources and PDFs</p>
        </div>
        {jobs.some(j => j.status === 'completed') && (
          <button onClick={clearCompleted} className="flex items-center gap-2 px-4 py-2 text-sm text-slate-600 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors">
            <Trash2 className="w-3.5 h-3.5" />
            Clear completed
          </button>
        )}
      </div>

      {/* Mode selector */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {MODES.map(({ key, label, icon: Icon, desc }) => (
          <button
            key={key}
            onClick={() => setMode(key)}
            className={`p-4 rounded-2xl border text-left transition-all duration-200 hover:shadow-sm
              ${mode === key
                ? 'border-brand-300 bg-brand-50 shadow-sm shadow-brand-100'
                : 'border-slate-100 bg-white hover:border-slate-200'
              }`}
          >
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3 transition-colors
              ${mode === key ? 'bg-brand-600' : 'bg-slate-100'}`}>
              <Icon className={`w-4 h-4 ${mode === key ? 'text-white' : 'text-slate-500'}`} />
            </div>
            <p className={`text-sm font-semibold mb-0.5 ${mode === key ? 'text-brand-700' : 'text-slate-800'}`}>{label}</p>
            <p className="text-xs text-slate-400">{desc}</p>
          </button>
        ))}
      </div>

      {/* Input panel */}
      <div className="bg-white rounded-2xl border border-slate-100 p-6">
        {mode === 'url' && (
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Enter URL</label>
            <div className="flex gap-3">
              <input
                value={singleUrl}
                onChange={e => setSingleUrl(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleUrlSubmit()}
                placeholder="https://example.com/page"
                className="flex-1 px-4 py-3 rounded-xl border border-slate-200 text-sm bg-slate-50 text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100 focus:bg-white transition-all"
              />
              <button onClick={handleUrlSubmit} className="flex items-center gap-2 px-5 py-3 bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold rounded-xl transition-colors shadow-sm shadow-brand-200">
                <Play className="w-3.5 h-3.5" /> Start Crawl
              </button>
            </div>
          </div>
        )}

        {mode === 'multi' && (
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Enter Multiple URLs</label>
            <p className="text-xs text-slate-400 mb-3">One URL per line, each starting with http:// or https://</p>
            <textarea
              value={multiUrls}
              onChange={e => setMultiUrls(e.target.value)}
              rows={5}
              placeholder={`https://example.com\nhttps://docs.example.com\nhttps://blog.example.com`}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm bg-slate-50 text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100 focus:bg-white transition-all font-mono resize-none"
            />
            <div className="flex justify-between items-center mt-3">
              <p className="text-xs text-slate-400">{multiUrls.split('\n').filter(u => u.startsWith('http')).length} valid URLs detected</p>
              <button onClick={handleMultiSubmit} className="flex items-center gap-2 px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold rounded-xl transition-colors">
                <Play className="w-3.5 h-3.5" /> Crawl All
              </button>
            </div>
          </div>
        )}

        {mode === 'domain' && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Enter Domain</label>
              <div className="flex gap-3">
                <input
                  value={domain}
                  onChange={e => setDomain(e.target.value)}
                  placeholder="example.com or https://example.com"
                  className="flex-1 px-4 py-3 rounded-xl border border-slate-200 text-sm bg-slate-50 text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100 focus:bg-white transition-all"
                />
                <button
                  onClick={handleDomainExtract}
                  disabled={extracting}
                  className="flex items-center gap-2 px-5 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white text-sm font-semibold rounded-xl transition-colors"
                >
                  {extracting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Zap className="w-3.5 h-3.5" />}
                  {extracting ? 'Scanning...' : 'Extract URLs'}
                </button>
              </div>
            </div>

            {(extracting || extractedUrls.length > 0) && (
              <div className="border border-slate-100 rounded-xl overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 bg-slate-50 border-b border-slate-100">
                  <p className="text-sm font-medium text-slate-700">
                    Discovered URLs {extracting ? <span className="text-brand-600 text-xs ml-2">Scanning...</span> : <span className="text-slate-400 text-xs ml-2">({extractedUrls.length} found)</span>}
                  </p>
                  {extractedUrls.length > 0 && !extracting && (
                    <button onClick={handleDomainCrawl} className="flex items-center gap-1.5 px-4 py-1.5 bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold rounded-lg transition-colors">
                      <Play className="w-3 h-3" /> Crawl All
                    </button>
                  )}
                </div>
                <div className="max-h-48 overflow-y-auto divide-y divide-slate-50">
                  {extractedUrls.map((url, i) => (
                    <div key={i} className="flex items-center gap-3 px-4 py-2.5 hover:bg-slate-50 transition-colors">
                      <Globe2 className="w-3.5 h-3.5 text-brand-400 flex-shrink-0" />
                      <p className="text-xs text-slate-600 font-mono truncate">{url}</p>
                      <span className="ml-auto text-[10px] bg-emerald-50 text-emerald-600 border border-emerald-100 px-1.5 py-0.5 rounded-full font-medium flex-shrink-0">Found</span>
                    </div>
                  ))}
                  {extracting && (
                    <div className="flex items-center gap-3 px-4 py-3">
                      <Loader2 className="w-3.5 h-3.5 text-brand-500 animate-spin" />
                      <p className="text-xs text-slate-400">Discovering more pages...</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {mode === 'pdf' && (
          <PdfUploadZone onUpload={name => addAndStartJobs([name])} />
        )}
      </div>

      {/* Jobs list */}
      {jobs.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <h2 className="font-semibold text-slate-900 text-sm">Crawl Jobs</h2>
              <div className="flex items-center gap-2">
                {counts.crawling > 0 && <span className="text-xs bg-brand-100 text-brand-700 border border-brand-200 px-2 py-0.5 rounded-full font-medium">{counts.crawling} running</span>}
                {counts.pending > 0 && <span className="text-xs bg-slate-100 text-slate-600 border border-slate-200 px-2 py-0.5 rounded-full font-medium">{counts.pending} pending</span>}
                {counts.completed > 0 && <span className="text-xs bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full font-medium">{counts.completed} done</span>}
                {counts.failed > 0 && <span className="text-xs bg-red-50 text-red-700 border border-red-200 px-2 py-0.5 rounded-full font-medium">{counts.failed} failed</span>}
              </div>
            </div>
            <p className="text-xs text-slate-400">{jobs.length} total jobs</p>
          </div>
          <div className="space-y-2">
            {jobs.map(job => <JobCard key={job.id} job={job} onRemove={removeJob} />)}
          </div>
        </div>
      )}

      {jobs.length === 0 && (
        <div className="text-center py-16 bg-white rounded-2xl border border-slate-100">
          <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Globe2 className="w-7 h-7 text-slate-400" />
          </div>
          <p className="font-semibold text-slate-700 mb-1">No crawl jobs yet</p>
          <p className="text-sm text-slate-400">Configure a source above and start crawling</p>
        </div>
      )}
    </div>
  )
}
