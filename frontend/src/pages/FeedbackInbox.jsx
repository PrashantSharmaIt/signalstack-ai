
import { useEffect, useState } from 'react'
import {
  Search, RefreshCw, Inbox, X,
  ArrowUpRight, AlertCircle, SlidersHorizontal,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { api } from '../services/api'

const badgeStyles = {
  negative: 'bg-red-50 text-red-700',
  positive: 'bg-emerald-50 text-emerald-700',
  neutral: 'bg-slate-100 text-slate-600',
  processed: 'bg-emerald-50 text-emerald-700',
  pending: 'bg-amber-50 text-amber-700',
  failed: 'bg-red-50 text-red-700',
}

function Badge({ value }) {
  if (!value) return <span className="text-slate-400">—</span>

  return (
    <span className={`inline-flex whitespace-nowrap rounded-md px-2 py-1 text-xs font-medium capitalize ${
      badgeStyles[value] || 'bg-slate-100 text-slate-700'
    }`}>
      {value}
    </span>
  )
}

function Filter({ value, onChange, label, options }) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-600 outline-none focus:border-indigo-400"
    >
      <option value="all">{label}</option>
      {options.map((option) => (
        <option key={option} value={option}>
          {option.charAt(0).toUpperCase() + option.slice(1)}
        </option>
      ))}
    </select>
  )
}

function Severity({ value }) {
  if (value == null) return <span className="text-slate-400">—</span>

  return (
    <div className="flex items-center gap-2">
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((level) => (
          <span
            key={level}
            className={`h-3.5 w-1.5 rounded-sm ${
              level <= value
                ? value >= 4
                  ? 'bg-red-500'
                  : value === 3
                    ? 'bg-amber-400'
                    : 'bg-slate-500'
                : 'bg-slate-200'
            }`}
          />
        ))}
      </div>
      <span className="text-xs text-slate-600">{value}/5</span>
    </div>
  )
}

function DetailField({ label, children }) {
  return (
    <div>
      <p className="mb-1.5 text-xs font-medium text-slate-500">
        {label}
      </p>
      <div className="text-sm text-slate-800">
        {children}
      </div>
    </div>
  )
}

function FeedbackDetail({ feedback, onClose }) {
  useEffect(() => {
    const handleKey = (event) => {
      if (event.key === 'Escape') onClose()
    }

    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onClose])

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="absolute inset-0 bg-slate-900/25"
        onClick={onClose}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Feedback details"
        className="relative flex h-full w-full max-w-lg flex-col bg-white shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
          <div>
            <p className="text-xs text-slate-500">Feedback record</p>
            <h2 className="mt-1 text-lg font-semibold text-slate-900">
              Feedback details
            </h2>
          </div>

          <button
            onClick={onClose}
            aria-label="Close details"
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-semibold text-slate-900">
                {feedback.customer_name}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {new Date(feedback.created_at).toLocaleString()}
              </p>
            </div>
            <Badge value={feedback.status} />
          </div>

          <DetailField label="Original feedback">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 leading-relaxed">
              {feedback.raw_feedback}
            </div>
          </DetailField>

          <div className="grid grid-cols-2 gap-5">
            <DetailField label="Source">
              <span className="capitalize">
                {feedback.source?.replaceAll('_', ' ')}
              </span>
            </DetailField>

            <DetailField label="Category">
              {feedback.category || 'Unclassified'}
            </DetailField>

            <DetailField label="Sentiment">
              <Badge value={feedback.sentiment} />
            </DetailField>

            <DetailField label="Severity">
              <Severity value={feedback.severity} />
            </DetailField>

            <DetailField label="Product area">
              {feedback.product_area || 'Not analyzed'}
            </DetailField>

            <DetailField label="Processed at">
              {feedback.processed_at
                ? new Date(feedback.processed_at).toLocaleString()
                : 'Not processed'}
            </DetailField>
          </div>

          <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-4">
            <h3 className="mb-2 text-sm font-semibold text-indigo-700">
              AI-generated insight
            </h3>

            <p className="text-sm leading-relaxed text-slate-700">
              {feedback.ai_summary ||
                'AI analysis is not available for this record.'}
            </p>
          </div>

          <DetailField label="Cleaned feedback">
            {feedback.cleaned_feedback || 'Not available'}
          </DetailField>

          <DetailField label="Feedback ID">
            <span className="break-all font-mono text-xs text-slate-500">
              {feedback.id}
            </span>
          </DetailField>

          <DetailField label="Assigned cluster ID">
            <span className="break-all font-mono text-xs text-slate-500">
              {feedback.cluster_id || 'Not assigned'}
            </span>
          </DetailField>
        </div>
      </aside>
    </div>
  )
}

export default function FeedbackInbox() {
  const [feedback, setFeedback] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [sentiment, setSentiment] = useState('all')
  const [status, setStatus] = useState('all')
  const [severity, setSeverity] = useState('all')
  const [selected, setSelected] = useState(null)

  async function loadFeedback() {
    setLoading(true)
    setError('')

    try {
      const result = await api.getFeedback()
      setFeedback(result.feedback || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadFeedback()
  }, [])

  const filtered = feedback.filter((item) => {
    const query = search.trim().toLowerCase()

    const searchable = [
      item.raw_feedback,
      item.customer_name,
      item.product_area,
      item.ai_summary,
      item.source,
    ].filter(Boolean).join(' ').toLowerCase()

    return (
      searchable.includes(query) &&
      (category === 'all' || item.category === category) &&
      (sentiment === 'all' || item.sentiment === sentiment) &&
      (status === 'all' || item.status === status) &&
      (severity === 'all' || String(item.severity) === severity)
    )
  })

  function resetFilters() {
    setSearch('')
    setCategory('all')
    setSentiment('all')
    setStatus('all')
    setSeverity('all')
  }

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Feedback inbox
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Explore customer feedback and AI-generated classifications.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={loadFeedback}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={15}
              className={loading ? 'animate-spin' : ''}
            />
            Refresh
          </button>

          <Link
            to="/import"
            className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
          >
            + Add feedback
          </Link>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[
          { label: 'Loaded feedback', value: feedback.length },
          {
            label: 'Processed',
            value: feedback.filter(f => f.status === 'processed').length,
          },
          {
            label: 'Pending',
            value: feedback.filter(f => f.status === 'pending').length,
          },
          {
            label: 'Failed',
            value: feedback.filter(f => f.status === 'failed').length,
          },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-slate-200 bg-white p-4"
          >
            <p className="text-xs font-medium text-slate-500">
              {item.label}
            </p>
            <p className="mt-2 text-2xl font-semibold text-slate-900">
              {loading && !feedback.length ? '—' : item.value}
            </p>
          </div>
        ))}
      </div>

      {error && (
        <div role="alert" className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        {/* Search and filters */}
        <div className="space-y-3 border-b border-slate-200 p-4">
          <div className="relative">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search feedback, customers or product areas..."
              aria-label="Search feedback"
              className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-indigo-400"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <SlidersHorizontal size={16} className="mr-1 text-slate-400" />

            <Filter
              label="All categories"
              value={category}
              onChange={setCategory}
              options={[
                'Bug', 'Feature Request', 'UX Issue',
                'Complaint', 'Praise', 'Other',
              ]}
            />

            <Filter
              label="All sentiments"
              value={sentiment}
              onChange={setSentiment}
              options={['positive', 'negative', 'neutral']}
            />

            <Filter
              label="All statuses"
              value={status}
              onChange={setStatus}
              options={['processed', 'pending', 'failed']}
            />

            <Filter
              label="All severities"
              value={severity}
              onChange={setSeverity}
              options={['1', '2', '3', '4', '5']}
            />

            <button
              onClick={resetFilters}
              className="px-2 text-xs font-medium text-indigo-600 hover:text-indigo-800"
            >
              Reset filters
            </button>
          </div>
        </div>

        {/* Feedback table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px] text-left text-sm">
            <thead className="bg-slate-50 text-xs text-slate-500">
              <tr>
                {[
                  'Customer feedback', 'Source', 'Category',
                  'Sentiment', 'Severity', 'Status', '',
                ].map((heading, index) => (
                  <th key={index} className="px-4 py-3 font-medium">
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filtered.map((item) => (
                <tr
                  key={item.id}
                  className="cursor-pointer hover:bg-slate-50"
                  onClick={() => setSelected(item)}
                >
                  <td className="max-w-sm px-4 py-4">
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        setSelected(item)
                      }}
                      className="text-left font-medium leading-relaxed text-slate-800"
                    >
                      {item.raw_feedback}
                    </button>
                    <p className="mt-1 text-xs text-slate-400">
                      {item.customer_name} · {
                        new Date(item.created_at).toLocaleDateString()
                      }
                    </p>
                  </td>

                  <td className="whitespace-nowrap px-4 py-4 text-xs capitalize text-slate-600">
                    {item.source?.replaceAll('_', ' ')}
                  </td>

                  <td className="px-4 py-4">
                    <Badge value={item.category} />
                  </td>

                  <td className="px-4 py-4">
                    <Badge value={item.sentiment} />
                  </td>

                  <td className="px-4 py-4">
                    <Severity value={item.severity} />
                  </td>

                  <td className="px-4 py-4">
                    <Badge value={item.status} />
                  </td>

                  <td className="px-4 py-4 text-slate-400">
                    <ArrowUpRight size={16} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {loading && !feedback.length && (
          <div className="space-y-3 p-5">
            {[1, 2, 3, 4].map(i => (
              <div
                key={i}
                className="h-14 animate-pulse rounded-lg bg-slate-100"
              />
            ))}
          </div>
        )}

        {!loading && !error && !filtered.length && (
          <div className="flex flex-col items-center py-16">
            <Inbox size={30} className="mb-3 text-slate-300" />
            <p className="font-medium text-slate-700">
              No matching feedback
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Try changing your search or filters.
            </p>
          </div>
        )}

        <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 text-xs text-slate-500">
          <span>
            Showing {filtered.length} of {feedback.length} loaded records
          </span>
          <span>Latest 100 records</span>
        </div>
      </section>

      {selected && (
        <FeedbackDetail
          feedback={selected}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  )
}
