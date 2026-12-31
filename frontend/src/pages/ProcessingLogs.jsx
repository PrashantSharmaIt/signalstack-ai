
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'

import {
  Activity,
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Clock3,
  RefreshCw,
  Search,
  ChevronRight,
  X,
  Loader2,
  FileText,
  FlaskConical,
  Info,
  Copy,
  Check,
  ArrowRight,
} from 'lucide-react'

import { api } from '../services/api'

const errorLabels = {
  AI_RATE_LIMIT: 'AI rate limit exceeded',
  AI_API_ERROR: 'AI service error',
  AI_VALIDATION_FAILED: 'AI output validation failed',
  EMBEDDING_VALIDATION_FAILED: 'Embedding validation failed',
}

function formatDate(value) {
  if (!value) return '—'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return '—'

  return date.toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

function isQATest(log) {
  return String(log.error_message || '')
    .startsWith('QA_TEST:')
}

function StatusBadge({ status }) {
  const styles = {
    pending: 'bg-amber-50 text-amber-700',
    failed: 'bg-red-50 text-red-700',
    processed: 'bg-emerald-50 text-emerald-700',
  }

  return (
    <span className={`inline-flex rounded-md px-2 py-1 text-[11px] font-medium capitalize ${
      styles[status] || 'bg-slate-100 text-slate-600'
    }`}>
      {status || 'Unknown'}
    </span>
  )
}

function StatCard({ label, value, icon: Icon, color, description }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">

      <div className="flex items-center justify-between gap-2">

        <p className="text-xs font-medium text-slate-500">
          {label}
        </p>

        <div className={`rounded-lg p-2 ${color}`}>
          <Icon size={17} />
        </div>

      </div>

      <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">
        {value ?? 0}
      </p>

      <p className="mt-2 text-xs text-slate-400">
        {description}
      </p>

    </div>
  )
}

function LogDetails({ log, onClose }) {
  const [copied, setCopied] = useState(false)
  const [copyError, setCopyError] = useState(false)

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    document.addEventListener('keydown', handleKeyDown)

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener(
        'keydown',
        handleKeyDown
      )

      document.body.style.overflow = previousOverflow
    }
  }, [onClose])

  async function copyDetails() {
    setCopyError(false)

    try {
      await navigator.clipboard.writeText(
        JSON.stringify(log, null, 2)
      )

      setCopied(true)

    } catch {
      setCopyError(true)
    }
  }

  const guidance = {
    AI_RATE_LIMIT:
      'Wait for the AI service quota to reset, then run the processing pipeline again for pending records.',

    AI_API_ERROR:
      'Inspect the corresponding n8n execution and verify AI service connectivity and configuration.',

    AI_VALIDATION_FAILED:
      'Inspect the model response and validation rules before attempting to process this record again.',

    EMBEDDING_VALIDATION_FAILED:
      'Verify the embedding model, expected vector dimensions and embedding validation logic.',
  }

  return (
    <div className="fixed inset-0 z-50">

      <button
        type="button"
        aria-label="Close log details"
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/30"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Processing log details"
        className="absolute right-0 top-0 flex h-full w-full max-w-[520px] flex-col border-l border-slate-200 bg-white shadow-xl"
      >

        <header className="flex items-start justify-between gap-4 border-b border-slate-200 p-6">

          <div>
            <p className="mb-2 text-xs font-medium text-slate-400">
              Processing log details
            </p>

            <h2 className="text-lg font-semibold text-slate-900">
              {errorLabels[log.error_type] || log.error_type}
            </h2>
          </div>

          <button
            autoFocus
            onClick={onClose}
            aria-label="Close details"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={20} />
          </button>

        </header>

        <div className="flex-1 space-y-6 overflow-y-auto p-6">

          <div className="flex flex-wrap items-center gap-2">

            <StatusBadge status={log.status} />

            <span className={`rounded-md px-2 py-1 text-[11px] font-medium ${
              log.resolved
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-slate-100 text-slate-600'
            }`}>
              {log.resolved ? 'Resolved' : 'Unresolved'}
            </span>

            {isQATest(log) && (
              <span className="inline-flex items-center gap-1 rounded-md bg-indigo-50 px-2 py-1 text-[11px] font-medium text-indigo-600">
                <FlaskConical size={12} />
                QA test
              </span>
            )}

          </div>

          {isQATest(log) && (
            <div className="flex items-start gap-2 rounded-lg border border-indigo-100 bg-indigo-50 p-3 text-xs leading-relaxed text-indigo-700">
              <FlaskConical size={16} className="shrink-0" />

              This log was generated during controlled quality
              assurance testing, not a normal customer incident.
            </div>
          )}

          <section>
            <h3 className="mb-3 text-sm font-semibold text-slate-800">
              Error message
            </h3>

            <div className="break-words rounded-lg border border-red-100 bg-red-50 p-4 text-sm leading-relaxed text-red-700">
              {log.error_message || 'No error message available.'}
            </div>
          </section>

          <section>
            <h3 className="mb-3 text-sm font-semibold text-slate-800">
              Event information
            </h3>

            <div className="divide-y divide-slate-100 rounded-lg border border-slate-200">

              {[
                ['Error type', log.error_type],
                ['Recorded at', formatDate(log.failed_at)],
                ['Recorded status', log.status],
                ['Resolution', log.resolved ? 'Resolved' : 'Unresolved'],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex flex-wrap justify-between gap-2 p-3 text-xs"
                >
                  <span className="text-slate-500">
                    {label}
                  </span>

                  <span className="font-medium text-slate-700">
                    {value || '—'}
                  </span>
                </div>
              ))}

            </div>
          </section>

          <section className="space-y-3">

            <h3 className="text-sm font-semibold text-slate-800">
              Record identifiers
            </h3>

            <div className="rounded-lg bg-slate-50 p-3">
              <p className="text-xs text-slate-500">
                Log ID
              </p>

              <p className="mt-2 break-all font-mono text-xs text-slate-700">
                {log.id}
              </p>
            </div>

            <div className="rounded-lg bg-slate-50 p-3">
              <p className="text-xs text-slate-500">
                Feedback ID
              </p>

              <p className="mt-2 break-all font-mono text-xs text-slate-700">
                {log.feedback_id || 'No associated feedback record'}
              </p>
            </div>

          </section>

          <section className="rounded-lg border border-slate-200 p-4">

            <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-800">
              <Info size={16} className="text-indigo-600" />
              Suggested next action
            </h3>

            <p className="mt-3 text-xs leading-relaxed text-slate-600">
              {guidance[log.error_type] ||
                'Review the corresponding processing workflow and execution details.'}
            </p>

          </section>

          <p className="text-xs leading-relaxed text-slate-400">
            This log represents a historical processing event.
            The associated feedback record may have a different
            current status.
          </p>

        </div>

        <footer className="space-y-3 border-t border-slate-200 p-5">

          <button
            onClick={copyDetails}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            {copied
              ? <Check size={16} />
              : <Copy size={16} />
            }

            {copied ? 'Copied' : 'Copy log details'}
          </button>

          {copyError && (
            <p className="text-xs text-red-600">
              Unable to access the clipboard.
            </p>
          )}

          <Link
            to="/feedback"
            onClick={onClose}
            className="flex items-center justify-center gap-2 text-sm font-medium text-indigo-600 hover:text-indigo-700"
          >
            Open Feedback Inbox
            <ArrowRight size={15} />
          </Link>

        </footer>

      </aside>

    </div>
  )
}

const IS_PUBLIC_DEMO = import.meta.env.PROD

function PublicLogsPreview() {
  const examples = [
    ['AI output validation', 'Controlled QA test', 'Invalid model output is rejected before saving classification results.'],
    ['Embedding validation', 'Controlled QA test', 'Vectors with incorrect dimensions are rejected before storage.'],
    ['AI rate limit', 'Runtime recovery test', 'Pending feedback can be processed again after the quota resets.'],
  ]
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Processing Logs</h1>
        <p className="mt-1 text-sm text-slate-500">Pipeline reliability and error handling.</p>
      </div>
      <div className="flex items-start gap-3 rounded-xl border border-indigo-100 bg-indigo-50/60 p-4 text-sm text-slate-700">
        <Info size={19} className="shrink-0 text-indigo-600" />
        <div><p className="font-semibold">Public demo — QA scenarios</p><p className="mt-1 text-xs leading-relaxed">Raw operational logs are not published. The scenarios below describe tested failure-handling behavior, not individual log records or live monitoring.</p></div>
      </div>
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <h2 className="border-b border-slate-200 p-5 text-sm font-semibold text-slate-900">Reliability test scenarios</h2>
        <div className="divide-y divide-slate-100">
          {examples.map(([title, origin, description]) => (
            <details key={title} className="p-5">
              <summary className="cursor-pointer text-sm font-medium text-slate-800">{title}<span className="ml-3 text-xs font-normal text-slate-500">{origin}</span></summary>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">{description}</p>
            </details>
          ))}
        </div>
      </section>
      <div className="flex flex-wrap gap-4 text-sm font-medium text-indigo-600">
        <Link to="/feedback">View feedback status</Link>
        <a href="https://github.com/PrashantSharmaIt/signalstack-ai/blob/main/docs/EVALUATION.md" target="_blank" rel="noopener noreferrer">View evaluation documentation</a>
      </div>
    </div>
  )
}

export default function ProcessingLogs() {
  return IS_PUBLIC_DEMO ? <PublicLogsPreview /> : <LiveProcessingLogs />
}

function LiveProcessingLogs() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [resolutionFilter, setResolutionFilter] = useState('all')
  const [originFilter, setOriginFilter] = useState('all')

  const [selectedLog, setSelectedLog] = useState(null)

  async function loadLogs() {
    setLoading(true)
    setError('')

    try {
      const result = await api.getProcessingLogs()
      setData(result)

    } catch (err) {
      setError(err.message)

    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadLogs()
  }, [])

  const logs = data?.logs || []
  const summary = data?.summary || {}

  const qaCount = logs.filter(isQATest).length

  const errorTypes = [
    ...new Set(
      logs.map(log => log.error_type).filter(Boolean)
    ),
  ]

  const filteredLogs = useMemo(() => {
    const query = search.trim().toLowerCase()

    return logs.filter(log => {

      const searchable = [
        log.id,
        log.feedback_id,
        log.error_type,
        log.error_message,
        errorLabels[log.error_type],
      ].filter(Boolean).join(' ').toLowerCase()

      if (query && !searchable.includes(query)) {
        return false
      }

      if (
        typeFilter !== 'all' &&
        log.error_type !== typeFilter
      ) return false

      if (
        statusFilter !== 'all' &&
        log.status !== statusFilter
      ) return false

      if (
        resolutionFilter === 'resolved' &&
        log.resolved !== true
      ) return false

      if (
        resolutionFilter === 'unresolved' &&
        log.resolved === true
      ) return false

      if (
        originFilter === 'qa' &&
        !isQATest(log)
      ) return false

      if (
        originFilter === 'runtime' &&
        isQATest(log)
      ) return false

      return true
    })
  }, [
    logs,
    search,
    typeFilter,
    statusFilter,
    resolutionFilter,
    originFilter,
  ])

  function resetFilters() {
    setSearch('')
    setTypeFilter('all')
    setStatusFilter('all')
    setResolutionFilter('all')
    setOriginFilter('all')
  }

  const hasFilters =
    search !== '' ||
    typeFilter !== 'all' ||
    statusFilter !== 'all' ||
    resolutionFilter !== 'all' ||
    originFilter !== 'all'

  const selectClass =
    'rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-700 outline-none focus:border-indigo-400'

  return (
    <div className="space-y-6">

      {/* Page header */}
      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Processing Logs
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Monitor processing failures, validation errors and pipeline reliability.
          </p>
        </div>

        <button
          onClick={loadLogs}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? 'animate-spin' : ''}
          />

          Refresh
        </button>

      </div>

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <AlertCircle size={18} />

          <span className="flex-1">
            {error}
            {data ? ' Showing last loaded data.' : ''}
          </span>

          <button
            onClick={loadLogs}
            className="rounded-md border border-red-200 bg-white px-3 py-1.5 text-xs font-medium"
          >
            Retry
          </button>
        </div>
      )}

      {loading && !data && (
        <div className="flex min-h-[300px] items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-500">
          <Loader2
            size={20}
            className="animate-spin text-indigo-600"
          />
          Loading processing logs...
        </div>
      )}

      {data && (
        <>

          {/* KPI cards */}
          <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">

            <StatCard
              label="Total logs"
              value={summary.total_logs}
              icon={Activity}
              color="bg-indigo-50 text-indigo-600"
              description="Latest retrieved events"
            />

            <StatCard
              label="Unresolved"
              value={summary.unresolved_logs}
              icon={AlertTriangle}
              color="bg-amber-50 text-amber-600"
              description="Events not marked resolved"
            />

            <StatCard
              label="Rate limit errors"
              value={summary.rate_limit_errors}
              icon={Clock3}
              color="bg-orange-50 text-orange-600"
              description="AI service quota events"
            />

            <StatCard
              label="Resolved"
              value={summary.resolved_logs}
              icon={CheckCircle2}
              color="bg-emerald-50 text-emerald-600"
              description="Events marked resolved"
            />

          </div>

          {/* QA transparency */}
          {qaCount > 0 && (
            <div className="flex items-start gap-3 rounded-xl border border-indigo-100 bg-indigo-50/60 p-4">

              <FlaskConical
                size={19}
                className="shrink-0 text-indigo-600"
              />

              <div>
                <p className="text-sm font-medium text-indigo-800">
                  {qaCount} controlled QA test {qaCount === 1 ? 'event' : 'events'} included
                </p>

                <p className="mt-1 text-xs leading-relaxed text-indigo-600">
                  These events were intentionally generated to test
                  validation and failure handling. Use the origin
                  filter to view runtime events separately.
                </p>
              </div>

            </div>
          )}

          {/* Logs table */}
          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">

            <div className="space-y-4 border-b border-slate-200 p-5">

              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Processing activity
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Search and inspect recorded processing events.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">

                <div className="flex min-w-[200px] flex-1 items-center gap-2 rounded-lg border border-slate-200 px-3 py-2.5">

                  <Search
                    size={16}
                    className="shrink-0 text-slate-400"
                  />

                  <input
                    value={search}
                    onChange={event =>
                      setSearch(event.target.value)
                    }
                    placeholder="Search logs..."
                    aria-label="Search processing logs"
                    className="min-w-0 flex-1 bg-transparent text-xs outline-none"
                  />

                  {search && (
                    <button
                      onClick={() => setSearch('')}
                      aria-label="Clear search"
                    >
                      <X size={14} className="text-slate-400" />
                    </button>
                  )}

                </div>

                <select
                  aria-label="Error type"
                  value={typeFilter}
                  onChange={event =>
                    setTypeFilter(event.target.value)
                  }
                  className={selectClass}
                >
                  <option value="all">All error types</option>

                  {errorTypes.map(type => (
                    <option key={type} value={type}>
                      {errorLabels[type] || type}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Recorded status"
                  value={statusFilter}
                  onChange={event =>
                    setStatusFilter(event.target.value)
                  }
                  className={selectClass}
                >
                  <option value="all">All statuses</option>
                  <option value="pending">Pending</option>
                  <option value="failed">Failed</option>
                </select>

                <select
                  aria-label="Resolution"
                  value={resolutionFilter}
                  onChange={event =>
                    setResolutionFilter(event.target.value)
                  }
                  className={selectClass}
                >
                  <option value="all">All resolutions</option>
                  <option value="unresolved">Unresolved</option>
                  <option value="resolved">Resolved</option>
                </select>

                <select
                  aria-label="Event origin"
                  value={originFilter}
                  onChange={event =>
                    setOriginFilter(event.target.value)
                  }
                  className={selectClass}
                >
                  <option value="all">All origins</option>
                  <option value="runtime">Runtime events</option>
                  <option value="qa">QA tests</option>
                </select>

                {hasFilters && (
                  <button
                    onClick={resetFilters}
                    className="text-xs font-medium text-indigo-600 hover:underline"
                  >
                    Reset filters
                  </button>
                )}

              </div>

            </div>

            {filteredLogs.length > 0 ? (

              <div className="overflow-x-auto">

                <table className="w-full min-w-[850px] text-left">

                  <thead className="bg-slate-50 text-xs text-slate-500">

                    <tr>
                      <th className="px-5 py-3 font-medium">
                        Error
                      </th>

                      <th className="px-4 py-3 font-medium">
                        Recorded status
                      </th>

                      <th className="px-4 py-3 font-medium">
                        Origin
                      </th>

                      <th className="px-4 py-3 font-medium">
                        Resolution
                      </th>

                      <th className="px-4 py-3 font-medium">
                        Recorded at
                      </th>

                      <th className="px-4 py-3" />
                    </tr>

                  </thead>

                  <tbody className="divide-y divide-slate-100">

                    {filteredLogs.map(log => (
                      <tr
                        key={log.id}
                        onClick={() => setSelectedLog(log)}
                        className="cursor-pointer hover:bg-slate-50"
                      >

                        <td className="max-w-[350px] px-5 py-4">

                          <div className="flex items-start gap-3">

                            <div className={`mt-0.5 rounded-lg p-2 ${
                              log.status === 'pending'
                                ? 'bg-amber-50 text-amber-600'
                                : 'bg-red-50 text-red-600'
                            }`}>
                              <AlertCircle size={16} />
                            </div>

                            <div className="min-w-0">

                              <p className="text-sm font-medium text-slate-800">
                                {errorLabels[log.error_type] || log.error_type}
                              </p>

                              <p className="mt-1 max-w-xs truncate text-xs text-slate-500">
                                {log.error_message}
                              </p>

                            </div>

                          </div>

                        </td>

                        <td className="px-4 py-4">
                          <StatusBadge status={log.status} />
                        </td>

                        <td className="px-4 py-4">

                          {isQATest(log) ? (
                            <span className="inline-flex items-center gap-1 rounded-md bg-indigo-50 px-2 py-1 text-[11px] font-medium text-indigo-600">
                              <FlaskConical size={12} />
                              QA test
                            </span>
                          ) : (
                            <span className="text-xs text-slate-600">
                              Runtime
                            </span>
                          )}

                        </td>

                        <td className="px-4 py-4">

                          <span className={`text-xs font-medium ${
                            log.resolved
                              ? 'text-emerald-600'
                              : 'text-slate-500'
                          }`}>
                            {log.resolved ? 'Resolved' : 'Unresolved'}
                          </span>

                        </td>

                        <td className="whitespace-nowrap px-4 py-4 text-xs text-slate-500">
                          {formatDate(log.failed_at)}
                        </td>

                        <td className="px-4 py-4">

                          <button
                            onClick={event => {
                              event.stopPropagation()
                              setSelectedLog(log)
                            }}
                            aria-label={`View log ${log.id}`}
                            className="rounded-md p-1 text-slate-400 hover:bg-slate-200"
                          >
                            <ChevronRight size={18} />
                          </button>

                        </td>

                      </tr>
                    ))}

                  </tbody>

                </table>

              </div>

            ) : (

              <div className="flex min-h-[260px] flex-col items-center justify-center p-8 text-center">

                <FileText
                  size={30}
                  className="mb-4 text-slate-300"
                />

                <h3 className="text-sm font-semibold text-slate-700">
                  {logs.length
                    ? 'No matching logs'
                    : 'No processing errors recorded'}
                </h3>

                <p className="mt-2 text-xs text-slate-500">
                  {logs.length
                    ? 'Try adjusting your search or filters.'
                    : 'Recorded processing errors will appear here.'}
                </p>

                {hasFilters && (
                  <button
                    onClick={resetFilters}
                    className="mt-4 text-xs font-medium text-indigo-600"
                  >
                    Reset filters
                  </button>
                )}

              </div>

            )}

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3 text-xs text-slate-500">

              <span>
                Showing {filteredLogs.length} of {logs.length} retrieved logs
              </span>

              <span>
                Latest 100 events
              </span>

            </div>

          </section>

          {/* Monitoring context */}
          <div className="grid gap-4 lg:grid-cols-2">

            <section className="rounded-xl border border-slate-200 bg-white p-5">

              <h2 className="text-sm font-semibold text-slate-900">
                Recorded error impact
              </h2>

              <div className="mt-4 space-y-3">

                <div className="flex items-center justify-between rounded-lg bg-slate-50 p-3">

                  <div className="flex items-center gap-2 text-xs text-slate-600">
                    <Clock3 size={16} className="text-amber-600" />
                    Feedback IDs with unresolved pending logs
                  </div>

                  <span className="text-sm font-semibold text-slate-800">
                    {summary.pending_records ?? 0}
                  </span>

                </div>

                <div className="flex items-center justify-between rounded-lg bg-slate-50 p-3">

                  <div className="flex items-center gap-2 text-xs text-slate-600">
                    <AlertCircle size={16} className="text-red-600" />
                    Feedback IDs with unresolved failed logs
                  </div>

                  <span className="text-sm font-semibold text-slate-800">
                    {summary.failed_records ?? 0}
                  </span>

                </div>

              </div>

              <p className="mt-3 text-xs leading-relaxed text-slate-400">
                Counts represent distinct feedback IDs in retrieved
                historical logs, not current feedback status.
              </p>

            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-5">

              <h2 className="text-sm font-semibold text-slate-900">
                Monitoring information
              </h2>

              <div className="mt-4 space-y-3 text-xs">

                <div className="flex justify-between gap-3">
                  <span className="text-slate-500">
                    Data source
                  </span>

                  <span className="font-medium text-slate-700">
                    Supabase error_logs
                  </span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-slate-500">
                    Monitoring mode
                  </span>

                  <span className="font-medium text-slate-700">
                    Read-only
                  </span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-slate-500">
                    Last retrieved
                  </span>

                  <span className="font-medium text-slate-700">
                    {formatDate(data.generated_at)}
                  </span>
                </div>

              </div>

              <Link
                to="/feedback"
                className="mt-5 inline-flex items-center gap-2 text-xs font-medium text-indigo-600"
              >
                Check current feedback status
                <ArrowRight size={14} />
              </Link>

            </section>

          </div>

        </>
      )}

      {selectedLog && (
        <LogDetails
          key={selectedLog.id}
          log={selectedLog}
          onClose={() => setSelectedLog(null)}
        />
      )}

    </div>
  )
}
