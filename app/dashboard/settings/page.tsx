'use client'
import { useState } from 'react'
import { toast } from 'sonner'
import { Save, Key, Bell, Shield, Globe2, Database, Sliders, User } from 'lucide-react'

function SettingSection({ title, desc, icon: Icon, children }: any) {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
      <div className="flex items-center gap-3 px-6 py-4 border-b border-slate-100">
        <div className="w-8 h-8 bg-brand-50 rounded-lg flex items-center justify-center">
          <Icon className="w-4 h-4 text-brand-600" />
        </div>
        <div>
          <p className="font-semibold text-slate-900 text-sm">{title}</p>
          <p className="text-xs text-slate-400">{desc}</p>
        </div>
      </div>
      <div className="p-6 space-y-5">{children}</div>
    </div>
  )
}

function Toggle({ label, desc, defaultOn = false }: { label: string; desc: string; defaultOn?: boolean }) {
  const [on, setOn] = useState(defaultOn)
  return (
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-slate-800">{label}</p>
        <p className="text-xs text-slate-400 mt-0.5">{desc}</p>
      </div>
      <button
        onClick={() => setOn(!on)}
        className={`relative w-11 h-6 rounded-full transition-colors duration-200 ${on ? 'bg-brand-600' : 'bg-slate-200'}`}
      >
        <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-transform duration-200 ${on ? 'translate-x-5' : ''}`} />
      </button>
    </div>
  )
}

function FieldRow({ label, desc, defaultVal, type = 'text' }: { label: string; desc: string; defaultVal: string; type?: string }) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-1">{label}</label>
      <p className="text-xs text-slate-400 mb-2">{desc}</p>
      <input
        type={type}
        defaultValue={defaultVal}
        className="w-full max-w-sm px-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-slate-50 text-slate-800 focus:outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100 focus:bg-white transition-all"
      />
    </div>
  )
}

export default function SettingsPage() {
  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Settings</h1>
          <p className="text-sm text-slate-500 mt-0.5">Manage your crawler configuration and preferences</p>
        </div>
        <button
          onClick={() => toast.success('Settings saved successfully')}
          className="flex items-center gap-2 px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold rounded-xl transition-colors"
        >
          <Save className="w-3.5 h-3.5" /> Save Changes
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <SettingSection title="Profile" desc="Your account details" icon={User}>
          <FieldRow label="Full name" desc="Your display name" defaultVal="Admin User" />
          <FieldRow label="Email address" desc="Login email" defaultVal="admin@crawlflow.io" type="email" />
          <div>
            <p className="text-sm font-medium text-slate-700 mb-1">Organization</p>
            <p className="text-xs text-slate-400 mb-2">Your workspace name</p>
            <input defaultValue="CrawlFlow Inc." className="w-full max-w-sm px-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-slate-50 text-slate-800 focus:outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100 focus:bg-white transition-all" />
          </div>
        </SettingSection>

        <SettingSection title="API Keys" desc="Manage your API access tokens" icon={Key}>
          <div>
            <p className="text-sm font-medium text-slate-700 mb-1">Active API Key</p>
            <p className="text-xs text-slate-400 mb-2">Use this key to authenticate API requests</p>
            <div className="flex gap-2">
              <input type="password" defaultValue="cf_live_sk_1234567890abcdef" className="flex-1 max-w-sm px-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-slate-50 text-slate-800 font-mono focus:outline-none transition-all" readOnly />
              <button onClick={() => toast.success('New key generated')} className="px-4 py-2.5 border border-slate-200 text-sm text-slate-600 rounded-xl hover:bg-slate-50 transition-colors font-medium">Regenerate</button>
            </div>
          </div>
          <div className="p-3 bg-amber-50 border border-amber-100 rounded-xl">
            <p className="text-xs text-amber-700 font-medium">Rate limit: 1,000 requests/min · Resets daily</p>
          </div>
        </SettingSection>

        <SettingSection title="Crawler Config" desc="Global crawl behavior settings" icon={Sliders}>
          <FieldRow label="Request timeout (seconds)" desc="Max wait time per URL" defaultVal="30" />
          <FieldRow label="Concurrent crawlers" desc="Number of parallel crawl workers" defaultVal="5" />
          <FieldRow label="Max depth" desc="Maximum link depth to follow" defaultVal="3" />
          <FieldRow label="User Agent" desc="HTTP user agent string" defaultVal="CrawlFlow/2.0 (+https://crawlflow.io)" />
        </SettingSection>

        <SettingSection title="Notifications" desc="Alert and webhook preferences" icon={Bell}>
          <Toggle label="Email on completion" desc="Get notified when a job finishes" defaultOn={true} />
          <Toggle label="Email on failure" desc="Alert on crawl errors" defaultOn={true} />
          <Toggle label="Slack notifications" desc="Send updates to Slack channel" />
          <Toggle label="Weekly digest" desc="Summary report every Monday" defaultOn={false} />
          <FieldRow label="Webhook URL" desc="POST to this URL on job events" defaultVal="" />
        </SettingSection>

        <SettingSection title="Data Storage" desc="Retention and export settings" icon={Database}>
          <div>
            <p className="text-sm font-medium text-slate-700 mb-2">Data retention period</p>
            <select className="w-full max-w-sm px-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-slate-50 text-slate-800 focus:outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100 transition-all">
              <option>30 days</option>
              <option>60 days</option>
              <option selected>90 days</option>
              <option>1 year</option>
              <option>Forever</option>
            </select>
          </div>
          <Toggle label="Auto-export to S3" desc="Automatically export completed crawls" />
          <Toggle label="Compress stored data" desc="Gzip compression for storage savings" defaultOn={true} />
        </SettingSection>

        <SettingSection title="Security" desc="Access control and compliance" icon={Shield}>
          <Toggle label="Two-factor authentication" desc="Require 2FA for all logins" />
          <Toggle label="IP allowlist" desc="Restrict access to specific IPs" />
          <Toggle label="Audit logging" desc="Log all user and system actions" defaultOn={true} />
          <div className="pt-2 border-t border-slate-100">
            <button onClick={() => toast.success('Sessions cleared')} className="px-4 py-2 text-sm text-red-600 border border-red-200 rounded-xl hover:bg-red-50 transition-colors font-medium">
              Revoke all sessions
            </button>
          </div>
        </SettingSection>
      </div>
    </div>
  )
}
