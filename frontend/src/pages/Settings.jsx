
import { useState, useRef } from 'react'

import {
  Building2,
  Database,
  BrainCircuit,
  SlidersHorizontal,
  ShieldCheck,
  ExternalLink,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Circle,
  Loader2,
  Info,
} from 'lucide-react'

import { api } from '../services/api'

const IS_PUBLIC_DEMO = import.meta.env.PROD

const services = [
  {
    id: 'dashboard',
    name: 'Dashboard API',
    description: 'Product metrics and priority rankings',
    check: () => api.getDashboard(),
  },
  {
    id: 'feedback',
    name: 'Feedback API',
    description: 'Customer feedback retrieval',
    check: () => api.getFeedback(),
  },
  {
    id: IS_PUBLIC_DEMO ? 'analytics' : 'logs',
    name: IS_PUBLIC_DEMO ? 'Dashboard Analytics API' : 'Processing Logs API',
    description: IS_PUBLIC_DEMO ? 'Snapshot analytics retrieval' : 'Pipeline error monitoring',
    check: () => IS_PUBLIC_DEMO ? api.getDashboardAnalytics() : api.getProcessingLogs(),
  },
]

function Section({ title, description, icon: Icon, children }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white">

      <div className="flex items-start gap-3 border-b border-slate-100 p-5">

        <div className="rounded-lg bg-indigo-50 p-2.5 text-indigo-600">
          <Icon size={20} />
        </div>

        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            {title}
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            {description}
          </p>
        </div>

      </div>

      <div className="p-5">
        {children}
      </div>

    </section>
  )
}

function SettingRow({ label, value, description }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 py-3">

      <div>
        <p className="text-sm text-slate-700">
          {label}
        </p>

        {description && (
          <p className="mt-1 text-xs text-slate-400">
            {description}
          </p>
        )}
      </div>

      <span className="text-sm font-medium text-slate-800">
        {value}
      </span>

    </div>
  )
}

function ConnectionStatus({ result }) {
  if (result?.status === 'checking') {
    return (
      <span className="flex items-center gap-1.5 text-xs text-indigo-600">
        <Loader2 size={14} className="animate-spin" />
        Checking
      </span>
    )
  }

  if (result?.status === 'connected') {
    return (
      <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-600">
        <CheckCircle2 size={14} />
        Connected
      </span>
    )
  }

  if (result?.status === 'error') {
    return (
      <span className="flex items-center gap-1.5 text-xs font-medium text-red-600">
        <AlertCircle size={14} />
        Unavailable
      </span>
    )
  }

  return (
    <span className="flex items-center gap-1.5 text-xs text-slate-400">
      <Circle size={12} />
      Not checked
    </span>
  )
}

export default function Settings() {
  const [connections, setConnections] = useState({})
  const [checking, setChecking] = useState(false)
  const [lastChecked, setLastChecked] = useState(null)

  const busyRef = useRef(false)

  async function checkConnectivity() {
    if (busyRef.current) return

    busyRef.current = true
    setChecking(true)

    setConnections(
      Object.fromEntries(
        services.map(service => [
          service.id,
          { status: 'checking' },
        ])
      )
    )

    try {
      await Promise.all(
        services.map(async service => {
          const start = performance.now()

          try {
            const result = await service.check()
            if (IS_PUBLIC_DEMO && result.demo_mode !== true) {
              throw new Error('Expected a public demo snapshot response.')
            }

            setConnections(previous => ({
              ...previous,
              [service.id]: {
                status: 'connected',
                latency: Math.round(
                  performance.now() - start
                ),
              },
            }))

          } catch (error) {
            setConnections(previous => ({
              ...previous,
              [service.id]: {
                status: 'error',
                message: error.message,
              },
            }))
          }
        })
      )

      setLastChecked(new Date().toISOString())

    } finally {
      busyRef.current = false
      setChecking(false)
    }
  }

  return (
    <div className="space-y-6">

      {/* Page header */}

      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Settings
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          View workspace information, system connectivity
          and product intelligence configuration.
        </p>
      </div>

      {/* Environment information */}

      <div className="flex items-start gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4">

        <Info
          size={18}
          className="shrink-0 text-slate-500"
        />

        <p className="text-xs leading-relaxed text-slate-600">
          {IS_PUBLIC_DEMO
            ? 'This public demo uses a read-only synthetic feedback snapshot. Live AI processing and database writes are available only in the local workspace.'
            : 'This workspace runs in local development mode. Configuration values are managed through backend workflows and database settings.'}
        </p>

      </div>

      <div className="grid items-start gap-6 xl:grid-cols-2">

        {/* Workspace */}

        <Section
          title="Workspace information"
          description="General information about your workspace."
          icon={Building2}
        >

          <div className="divide-y divide-slate-100">

            <SettingRow
              label="Workspace name"
              value="SignalStack AI"
            />

            <SettingRow
              label="Environment"
              value={IS_PUBLIC_DEMO ? "Public demo · Read-only" : "Local development"}
            />

            <SettingRow
              label="Workspace creator"
              value="Prashant Sharma"
            />

            <SettingRow
              label="Application version"
              value="v0.1"
            />

            <SettingRow
              label="Workspace type"
              value={IS_PUBLIC_DEMO ? "Synthetic feedback snapshot" : "Live workspace"}
            />

          </div>

        </Section>

        {/* System connectivity */}

        <Section
          title="System connectivity"
          description={IS_PUBLIC_DEMO ? "Verify access to public snapshot APIs." : "Verify access to backend services."}
          icon={Database}
        >

          <div className="divide-y divide-slate-100">

            {services.map(service => (
              <div key={service.id} className="py-3">

                <div className="flex flex-wrap items-center justify-between gap-3">

                  <div>
                    <p className="text-sm font-medium text-slate-700">
                      {service.name}
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      {service.description}
                    </p>
                  </div>

                  <ConnectionStatus
                    result={connections[service.id]}
                  />

                </div>

                {connections[service.id]?.status === 'connected' && (
                  <p className="mt-2 text-xs text-slate-400">
                    Response time: {connections[service.id].latency} ms
                  </p>
                )}

                {connections[service.id]?.message && (
                  <p className="mt-2 break-words text-xs text-red-600">
                    {connections[service.id].message}
                  </p>
                )}

              </div>
            ))}

          </div>

          <button
            onClick={checkConnectivity}
            disabled={checking}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-sm font-medium text-indigo-700 hover:bg-indigo-100 disabled:opacity-50"
          >

            <RefreshCw
              size={16}
              className={checking ? 'animate-spin' : ''}
            />

            {checking
              ? 'Checking connectivity...'
              : 'Check connectivity'}

          </button>

          {lastChecked && (
            <p className="mt-3 text-center text-xs text-slate-400">
              Last checked: {
                new Date(lastChecked).toLocaleString('en-IN')
              }
            </p>
          )}

          <p className="mt-3 text-xs leading-relaxed text-slate-400">
            {IS_PUBLIC_DEMO
              ? 'These checks verify snapshot delivery only, not live backend health or AI availability.'
              : 'These checks verify read-only API access. They do not verify Gemini quota or execute AI processing.'}
          </p>

        </Section>

        {/* AI configuration */}

        <Section
          title="AI configuration"
          description={IS_PUBLIC_DEMO ? "Local pipeline configuration reference; live AI is disabled here." : "Configured intelligence pipeline parameters."}
          icon={BrainCircuit}
        >

          <div className="divide-y divide-slate-100">

            <SettingRow
              label="AI provider"
              value="Google Gemini"
            />

            <SettingRow
              label="Classification model"
              value="Gemini 3 Flash Preview"
            />

            <SettingRow
              label="Classification batch size"
              value="5 records"
            />

            <SettingRow
              label="Embedding dimensions"
              value="768"
            />

            <SettingRow
              label="Retrieval similarity threshold"
              value="0.80"
            />

            <SettingRow
              label="Maximum retrieved evidence"
              value="5 records"
            />

            <SettingRow
              label="Bulk import limit"
              value="20 records"
            />

          </div>

          <div className="mt-4 rounded-lg bg-slate-50 p-3 text-xs leading-relaxed text-slate-500">
            Configuration reference only. These values are not
            dynamically retrieved from backend workflows.
          </div>

        </Section>

        {/* Prioritization */}

        <Section
          title="Prioritization configuration"
          description="Understand how product issues are ranked."
          icon={SlidersHorizontal}
        >

          <div className="space-y-5">

            {[
              {
                name: 'Severity',
                weight: 50,
                color: 'bg-indigo-600',
                description: 'Average severity of reported feedback.',
              },
              {
                name: 'Feedback frequency',
                weight: 30,
                color: 'bg-indigo-400',
                description: 'Relative frequency across ranked clusters.',
              },
              {
                name: 'Negative sentiment',
                weight: 20,
                color: 'bg-indigo-300',
                description: 'Proportion of negative feedback.',
              },
            ].map(item => (
              <div key={item.name}>

                <div className="flex justify-between text-sm">

                  <span className="font-medium text-slate-700">
                    {item.name}
                  </span>

                  <span className="font-semibold text-slate-800">
                    {item.weight}%
                  </span>

                </div>

                <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">

                  <div
                    className={`h-full rounded-full ${item.color}`}
                    style={{ width: `${item.weight}%` }}
                  />

                </div>

                <p className="mt-2 text-xs text-slate-400">
                  {item.description}
                </p>

              </div>
            ))}

          </div>

          <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50 p-3">

            <p className="text-xs font-medium text-slate-700">
              Deterministic scoring
            </p>

            <p className="mt-2 text-xs leading-relaxed text-slate-500">
              Priority scores are calculated using predefined
              weights rather than generated by an LLM.
              Praise and Other records are excluded from prioritization.
            </p>

          </div>

        </Section>

      </div>

      {/* Data and security */}

      <Section
        title="Data and security"
        description="Architecture and environment-specific access boundaries."
        icon={ShieldCheck}
      >

        <div className="grid gap-4 sm:grid-cols-2">

          {[
            ['Database', 'Supabase PostgreSQL'],
            ['Vector storage', 'pgvector'],
            ['Workflow orchestration', 'n8n'],
            ['Frontend API access', IS_PUBLIC_DEMO ? 'Vercel snapshot API' : 'Local Vite proxy'],
            ['API authentication', IS_PUBLIC_DEMO ? 'Public read-only snapshot' : 'Webhook header authentication'],
            ['Credential storage', 'Server-side credentials and environment variables'],
            ['Live AI processing', IS_PUBLIC_DEMO ? 'Disabled in public demo' : 'Available locally'],
            ['Frontend stack', 'React · Vite · Tailwind CSS'],
          ].map(([label, value]) => (
            <div
              key={label}
              className="rounded-lg border border-slate-200 p-4"
            >

              <p className="text-xs text-slate-500">
                {label}
              </p>

              <p className="mt-2 text-sm font-medium text-slate-800">
                {value}
              </p>

            </div>
          ))}

        </div>

        <div className="mt-4 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-700">

          <AlertCircle size={16} className="shrink-0" />

          {IS_PUBLIC_DEMO
            ? 'Public endpoints serve synthetic snapshots only. Live backend credentials and write operations are not exposed through this demo.'
            : 'Local webhooks use header authentication. End-user authentication and production access controls are still required before exposing the live backend publicly.'}

        </div>

      </Section>

      {/* About */}

      <Section
        title="About SignalStack AI"
        description="Built for evidence-backed product decisions."
        icon={Info}
      >

        <p className="max-w-3xl text-sm leading-relaxed text-slate-600">
          SignalStack AI transforms unstructured customer feedback
          into actionable product intelligence through automated
          classification, semantic clustering, deterministic
          prioritization and evidence-grounded AI assistance.
        </p>

        <a
          href="https://github.com/PrashantSharmaIt/signalstack-ai"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >

          GitHub repository
          <ExternalLink size={16} />

        </a>

      </Section>

    </div>
  )
}
