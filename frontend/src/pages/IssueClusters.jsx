
import { useEffect, useState } from 'react'
import {
  Layers3, Search, RefreshCw, MessageSquare,
  ArrowUpRight, AlertCircle, X,
} from 'lucide-react'
import { api } from '../services/api'

function ClusterDetail({ cluster, feedback, loading, error, onClose }) {
  const records = feedback.filter(
    item => item.cluster_id === cluster.id
  )

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="absolute inset-0 bg-slate-900/25"
        onClick={onClose}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Cluster details"
        className="relative flex h-full w-full max-w-xl flex-col bg-white shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-slate-200 p-6">
          <div>
            <p className="text-xs text-slate-500">Semantic cluster</p>
            <h2 className="mt-1 text-lg font-semibold">
              Cluster details
            </h2>
          </div>
          <button
            onClick={onClose}
            aria-label="Close details"
            className="rounded-lg p-2 hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto p-6">
          <h3 className="text-lg font-semibold leading-relaxed text-slate-900">
            {cluster.cluster_name}
          </h3>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-lg border border-slate-200 p-4">
              <p className="text-xs text-slate-500">
                Feedback reports
              </p>
              <p className="mt-2 text-2xl font-semibold">
                {cluster.feedback_count}
              </p>
            </div>

            <div className="rounded-lg border border-slate-200 p-4">
              <p className="text-xs text-slate-500">
                Average severity
              </p>
              <p className="mt-2 text-2xl font-semibold">
                {Number(cluster.average_severity).toFixed(1)}
                <span className="text-sm text-slate-400"> / 5</span>
              </p>
            </div>
          </div>

          <div>
            <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
              Representative feedback
            </h4>
            <p className="rounded-lg bg-slate-50 p-4 text-sm leading-relaxed text-slate-700">
              {cluster.description || 'No description available.'}
            </p>
          </div>

          <div>
            <h4 className="mb-3 font-semibold text-slate-900">
              Supporting feedback
            </h4>

            <p className="mb-4 text-xs text-slate-500">
              {records.length} of {cluster.feedback_count} reports loaded
            </p>

            {loading && (
              <p className="text-sm text-slate-500">
                Loading supporting feedback...
              </p>
            )}

            {error && (
              <p className="text-sm text-red-600">{error}</p>
            )}

            <div className="space-y-3">
              {records.map(record => (
                <div
                  key={record.id}
                  className="rounded-lg border border-slate-200 p-4"
                >
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-slate-600">
                      {record.customer_name}
                    </span>
                    <span className="text-xs capitalize text-slate-400">
                      {record.source?.replaceAll('_', ' ')}
                    </span>
                  </div>

                  <p className="text-sm leading-relaxed text-slate-800">
                    {record.raw_feedback}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-2">
                    <span className="rounded bg-slate-100 px-2 py-1 text-xs text-slate-600">
                      {record.category || 'Unclassified'}
                    </span>
                    <span className="rounded bg-slate-100 px-2 py-1 text-xs capitalize text-slate-600">
                      {record.sentiment || 'Unknown'}
                    </span>
                    <span className="rounded bg-slate-100 px-2 py-1 text-xs text-slate-600">
                      Severity {record.severity ?? '—'}/5
                    </span>
                  </div>
                </div>
              ))}

              {!loading && !error && !records.length && (
                <p className="text-sm text-slate-500">
                  No supporting records in the loaded feedback.
                </p>
              )}
            </div>
          </div>

          <div className="border-t border-slate-200 pt-4">
            <p className="text-xs text-slate-500">Cluster ID</p>
            <p className="mt-1 break-all font-mono text-xs text-slate-600">
              {cluster.id}
            </p>
            <p className="mt-3 text-xs text-slate-500">
              Last updated: {new Date(cluster.updated_at).toLocaleString()}
            </p>
          </div>
        </div>
      </aside>
    </div>
  )
}

export default function IssueClusters() {
  const [clusters, setClusters] = useState([])
  const [feedback, setFeedback] = useState([])
  const [loading, setLoading] = useState(true)
  const [detailLoading, setDetailLoading] = useState(false)
  const [error, setError] = useState('')
  const [detailError, setDetailError] = useState('')
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('frequency')
  const [selected, setSelected] = useState(null)

  async function loadClusters() {
    setLoading(true)
    setError('')

    try {
      const result = await api.getDashboard()
      setClusters(result.clusters || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function openCluster(cluster) {
    setSelected(cluster)
    setFeedback([])
    setDetailLoading(true)
    setDetailError('')

    try {
      const result = await api.getFeedback()
      setFeedback(result.feedback || [])
    } catch (err) {
      setDetailError(err.message)
    } finally {
      setDetailLoading(false)
    }
  }

  useEffect(() => {
    loadClusters()
  }, [])

  useEffect(() => {
    function handleKey(event) {
      if (event.key === 'Escape') setSelected(null)
    }

    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [])

  const totalGrouped = clusters.reduce(
    (sum, cluster) => sum + Number(cluster.feedback_count), 0
  )

  const recurring = clusters.filter(
    cluster => Number(cluster.feedback_count) > 1
  ).length

  const highSeverity = clusters.filter(
    cluster => Number(cluster.average_severity) >= 4
  ).length

  const filtered = clusters
    .filter(cluster =>
      `${cluster.cluster_name} ${cluster.description || ''}`
        .toLowerCase()
        .includes(search.trim().toLowerCase())
    )
    .sort((a, b) => {
      if (sort === 'severity') {
        return Number(b.average_severity) -
          Number(a.average_severity)
      }

      if (sort === 'recent') {
        return new Date(b.updated_at) - new Date(a.updated_at)
      }

      return Number(b.feedback_count) - Number(a.feedback_count)
    })

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Issue clusters
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Discover recurring themes across semantically similar feedback.
          </p>
        </div>

        <button
          onClick={loadClusters}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw
            size={15}
            className={loading ? 'animate-spin' : ''}
          />
          Refresh
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {[
          { label: 'Total clusters', value: clusters.length },
          { label: 'Grouped feedback', value: totalGrouped },
          { label: 'Recurring themes', value: recurring },
          { label: 'High severity clusters', value: highSeverity },
        ].map(item => (
          <div
            key={item.label}
            className="rounded-xl border border-slate-200 bg-white p-5"
          >
            <p className="text-xs font-medium text-slate-500">
              {item.label}
            </p>
            <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">
              {loading && !clusters.length ? '—' : item.value}
            </p>
          </div>
        ))}
      </div>

      {/* Search and sorting */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-56 flex-1">
          <Search
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search issue clusters..."
            aria-label="Search issue clusters"
            className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-indigo-400"
          />
        </div>

        <select
          value={sort}
          onChange={e => setSort(e.target.value)}
          aria-label="Sort clusters"
          className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-600"
        >
          <option value="frequency">Most reported</option>
          <option value="severity">Highest severity</option>
          <option value="recent">Recently updated</option>
        </select>
      </div>

      {error && (
        <div role="alert" className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* Cluster cards */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-3">
        {filtered.map(cluster => {
          const severity = Number(cluster.average_severity)
          const count = Number(cluster.feedback_count)

          return (
            <button
              key={cluster.id}
              onClick={() => openCluster(cluster)}
              className="flex min-h-64 flex-col rounded-xl border border-slate-200 bg-white p-5 text-left transition-colors hover:border-indigo-300"
            >
              <div className="mb-4 flex items-center justify-between">
                <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600">
                  <Layers3 size={18} />
                </div>

                <span className={`rounded-md px-2 py-1 text-xs font-medium ${
                  count > 1
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'bg-slate-100 text-slate-600'
                }`}>
                  {count > 1 ? 'Recurring theme' : 'Single report'}
                </span>
              </div>

              <h3 className="font-semibold leading-relaxed text-slate-800">
                {cluster.cluster_name}
              </h3>

              <p className="mb-5 mt-2 line-clamp-2 text-xs leading-relaxed text-slate-500">
                {cluster.description}
              </p>

              <div className="mt-auto space-y-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 text-slate-600">
                    <MessageSquare size={14} />
                    {count} {count === 1 ? 'report' : 'reports'}
                  </span>

                  <span className="font-medium text-slate-600">
                    Severity {severity.toFixed(1)}/5
                  </span>
                </div>

                <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${
                      severity >= 4
                        ? 'bg-red-500'
                        : severity >= 3
                          ? 'bg-amber-400'
                          : 'bg-slate-400'
                    }`}
                    style={{
                      width: `${Math.min(100, severity / 5 * 100)}%`,
                    }}
                  />
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                  <span className="text-xs text-slate-400">
                    View supporting feedback
                  </span>
                  <ArrowUpRight size={15} className="text-indigo-600" />
                </div>
              </div>
            </button>
          )
        })}
      </div>

      {loading && !clusters.length && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {[1, 2, 3].map(i => (
            <div
              key={i}
              className="h-64 animate-pulse rounded-xl bg-slate-100"
            />
          ))}
        </div>
      )}

      {!loading && !error && !filtered.length && (
        <div className="flex flex-col items-center rounded-xl border border-dashed border-slate-200 bg-white py-16">
          <Layers3 size={32} className="mb-3 text-slate-300" />
          <p className="font-medium text-slate-700">
            No matching clusters
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Try another search or add more feedback.
          </p>
        </div>
      )}

      <p className="text-xs text-slate-500">
        Showing {filtered.length} of {clusters.length} clusters.
        Groups are generated using semantic similarity between feedback embeddings.
      </p>

      {selected && (
        <ClusterDetail
          cluster={selected}
          feedback={feedback}
          loading={detailLoading}
          error={detailError}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  )
}
