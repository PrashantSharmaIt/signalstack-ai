
import { useEffect, useState } from 'react'
import {
  RefreshCw, AlertCircle, ArrowUpRight,
  ListFilter, X, Info,
} from 'lucide-react'
import { api } from '../services/api'

function getPriority(score) {
  if (score >= 80) {
    return {
      label: 'High',
      style: 'bg-red-50 text-red-700',
    }
  }

  if (score >= 60) {
    return {
      label: 'Medium',
      style: 'bg-amber-50 text-amber-700',
    }
  }

  return {
    label: 'Low',
    style: 'bg-slate-100 text-slate-600',
  }
}

function ScoreBar({ label, value, maximum, description }) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <span className="text-sm font-medium text-slate-700">
          {label}
        </span>
        <span className="text-sm font-semibold text-slate-900">
          {value.toFixed(2)} / {maximum}
        </span>
      </div>

      <div className="h-2 rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-indigo-500"
          style={{
            width: `${Math.min(100, value / maximum * 100)}%`,
          }}
        />
      </div>

      <p className="mt-2 text-xs text-slate-500">
        {description}
      </p>
    </div>
  )
}

function PriorityDetail({ issue, maxFrequency, onClose }) {
  const severity = Number(issue.average_severity)
  const frequency = Number(issue.feedback_count)
  const negativeRatio = Number(issue.negative_ratio)

  const severityScore = severity / 5 * 50
  const frequencyScore = maxFrequency
    ? frequency / maxFrequency * 30
    : 0
  const sentimentScore = negativeRatio * 20

  const priority = getPriority(Number(issue.priority_score))

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="absolute inset-0 bg-slate-900/25"
        onClick={onClose}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Priority score breakdown"
        className="relative flex h-full w-full max-w-xl flex-col bg-white shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-slate-200 p-6">
          <div>
            <p className="text-xs text-slate-500">
              Decision intelligence
            </p>
            <h2 className="mt-1 text-lg font-semibold">
              Priority breakdown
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
            {issue.cluster_name}
          </h3>

          <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-indigo-700">
                Overall priority score
              </p>

              <span className={`rounded-md px-2 py-1 text-xs font-medium ${priority.style}`}>
                {priority.label} priority
              </span>
            </div>

            <div className="mt-3 text-4xl font-semibold text-indigo-700">
              {Number(issue.priority_score).toFixed(2)}
              <span className="text-lg text-indigo-400"> / 100</span>
            </div>
          </div>

          <section className="space-y-6">
            <h3 className="font-semibold text-slate-900">
              How this score was calculated
            </h3>

            <ScoreBar
              label="Severity contribution"
              value={severityScore}
              maximum={50}
              description={`Average severity ${severity.toFixed(2)}/5 × 50 points`}
            />

            <ScoreBar
              label="Frequency contribution"
              value={frequencyScore}
              maximum={30}
              description={`${frequency} reports / ${maxFrequency} highest report count × 30 points`}
            />

            <ScoreBar
              label="Negative sentiment contribution"
              value={sentimentScore}
              maximum={20}
              description={`${(negativeRatio * 100).toFixed(0)}% negative feedback × 20 points`}
            />
          </section>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <div className="mb-2 flex items-center gap-2">
              <Info size={16} className="text-slate-500" />
              <h4 className="text-sm font-semibold text-slate-700">
                Decision guidance
              </h4>
            </div>

            <p className="text-sm leading-relaxed text-slate-600">
              This score helps identify issues worth investigating.
              It does not replace product judgment, engineering
              effort estimation or business impact assessment.
              Validate the problem before committing roadmap resources.
            </p>
          </div>

          <div className="border-t border-slate-200 pt-4">
            <p className="text-xs text-slate-500">Cluster ID</p>
            <p className="mt-1 break-all font-mono text-xs text-slate-600">
              {issue.cluster_id}
            </p>
          </div>
        </div>
      </aside>
    </div>
  )
}

export default function Prioritization() {
  const [priorities, setPriorities] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('all')
  const [selected, setSelected] = useState(null)

  async function loadPriorities() {
    setLoading(true)
    setError('')

    try {
      const result = await api.getDashboard()
      setPriorities(result.priorities || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadPriorities()
  }, [])

  useEffect(() => {
    function handleKey(event) {
      if (event.key === 'Escape') setSelected(null)
    }

    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [])

  const ranked = [...priorities]
    .sort((a, b) =>
      Number(b.priority_score) - Number(a.priority_score) ||
      a.cluster_id.localeCompare(b.cluster_id)
    )
    .map((issue, index) => ({
      ...issue,
      rank: index + 1,
    }))

  const maxFrequency = Math.max(
    0,
    ...ranked.map(issue => Number(issue.feedback_count))
  )

  const filtered = ranked.filter(issue =>
    filter === 'all' ||
    getPriority(Number(issue.priority_score)).label.toLowerCase() === filter
  )

  const highCount = ranked.filter(
    issue => Number(issue.priority_score) >= 80
  ).length

  const mediumCount = ranked.filter(
    issue =>
      Number(issue.priority_score) >= 60 &&
      Number(issue.priority_score) < 80
  ).length

  const lowCount = ranked.length - highCount - mediumCount

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Prioritization
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Rank product issues using transparent, evidence-based scoring.
          </p>
        </div>

        <button
          onClick={loadPriorities}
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
          {
            label: 'Ranked issues',
            value: ranked.length,
            color: 'text-slate-900',
          },
          {
            label: 'High priority',
            value: highCount,
            color: 'text-red-600',
          },
          {
            label: 'Medium priority',
            value: mediumCount,
            color: 'text-amber-600',
          },
          {
            label: 'Low priority',
            value: lowCount,
            color: 'text-slate-600',
          },
        ].map(item => (
          <div
            key={item.label}
            className="rounded-xl border border-slate-200 bg-white p-5"
          >
            <p className="text-xs font-medium text-slate-500">
              {item.label}
            </p>

            <p className={`mt-3 text-3xl font-semibold ${item.color}`}>
              {loading && !ranked.length ? '—' : item.value}
            </p>
          </div>
        ))}
      </div>

      {/* Scoring model */}
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="mb-5">
          <h2 className="font-semibold text-slate-900">
            Prioritization framework
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Deterministic scoring based on three customer feedback signals.
          </p>
        </div>

        <div className="flex h-3 overflow-hidden rounded-full">
          <div className="w-1/2 bg-indigo-600" />
          <div className="w-[30%] bg-indigo-400" />
          <div className="w-1/5 bg-indigo-200" />
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            {
              label: 'Severity',
              weight: '50%',
              color: 'bg-indigo-600',
              description: 'How serious is the reported problem?',
            },
            {
              label: 'Frequency',
              weight: '30%',
              color: 'bg-indigo-400',
              description: 'How often is this issue reported?',
            },
            {
              label: 'Negative sentiment',
              weight: '20%',
              color: 'bg-indigo-200',
              description: 'What proportion of reports are negative?',
            },
          ].map(item => (
            <div key={item.label}>
              <div className="flex items-center gap-2">
                <span className={`h-2.5 w-2.5 rounded-full ${item.color}`} />
                <span className="text-sm font-medium text-slate-700">
                  {item.label}
                </span>
                <span className="text-sm font-semibold text-slate-900">
                  {item.weight}
                </span>
              </div>

              <p className="mt-1 text-xs text-slate-500">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {error && (
        <div role="alert" className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* Rankings */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-5">
          <div>
            <h2 className="font-semibold text-slate-900">
              Ranked product issues
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Select an issue to understand its score.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <ListFilter size={16} className="text-slate-400" />

            <select
              value={filter}
              onChange={e => setFilter(e.target.value)}
              aria-label="Filter priority level"
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600"
            >
              <option value="all">All priorities</option>
              <option value="high">High priority</option>
              <option value="medium">Medium priority</option>
              <option value="low">Low priority</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] text-left text-sm">
            <thead className="bg-slate-50 text-xs text-slate-500">
              <tr>
                {[
                  'Rank', 'Product issue', 'Reports',
                  'Avg. severity', 'Negative',
                  'Score', 'Priority', '',
                ].map((heading, index) => (
                  <th key={index} className="px-4 py-3 font-medium">
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filtered.map(issue => {
                const score = Number(issue.priority_score)
                const priority = getPriority(score)

                return (
                  <tr
                    key={issue.cluster_id}
                    onClick={() => setSelected(issue)}
                    className="cursor-pointer hover:bg-slate-50"
                  >
                    <td className="px-4 py-5 text-slate-400">
                      {String(issue.rank).padStart(2, '0')}
                    </td>

                    <td className="max-w-md px-4 py-5">
                      <button
                        onClick={e => {
                          e.stopPropagation()
                          setSelected(issue)
                        }}
                        className="text-left font-medium leading-relaxed text-slate-800"
                      >
                        {issue.cluster_name}
                      </button>
                    </td>

                    <td className="px-4 py-5 text-slate-600">
                      {issue.feedback_count}
                    </td>

                    <td className="whitespace-nowrap px-4 py-5 text-slate-600">
                      {Number(issue.average_severity).toFixed(1)} / 5
                    </td>

                    <td className="px-4 py-5 text-slate-600">
                      {(Number(issue.negative_ratio) * 100).toFixed(0)}%
                    </td>

                    <td className="px-4 py-5">
                      <div className="w-20">
                        <p className="mb-1.5 font-semibold text-indigo-600">
                          {score.toFixed(2)}
                        </p>
                        <div className="h-1.5 rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-indigo-500"
                            style={{ width: `${score}%` }}
                          />
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-5">
                      <span className={`rounded-md px-2.5 py-1 text-xs font-medium ${priority.style}`}>
                        {priority.label}
                      </span>
                    </td>

                    <td className="px-4 py-5 text-slate-400">
                      <ArrowUpRight size={16} />
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {loading && !ranked.length && (
          <div className="space-y-3 p-5">
            {[1, 2, 3].map(i => (
              <div
                key={i}
                className="h-16 animate-pulse rounded-lg bg-slate-100"
              />
            ))}
          </div>
        )}

        {!loading && !error && !filtered.length && (
          <div className="py-16 text-center text-sm text-slate-500">
            No matching priority issues.
          </div>
        )}

        <div className="border-t border-slate-200 px-5 py-3 text-xs text-slate-500">
          Showing {filtered.length} of {ranked.length} returned issues
        </div>
      </section>

      <div className="flex items-start gap-2 text-xs leading-relaxed text-slate-500">
        <Info size={15} className="mt-0.5 shrink-0" />
        <p>
          Scores are relative to current feedback frequency.
          Praise is excluded from issue scoring.
          Rankings are decision-support signals, not automatic
          roadmap commitments.
        </p>
      </div>

      {selected && (
        <PriorityDetail
          issue={selected}
          maxFrequency={maxFrequency}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  )
}
