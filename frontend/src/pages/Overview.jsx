
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import Footer from '../components/layout/Footer'
import {
  MessageSquare,
  CheckCircle2,
  Clock,
  AlertCircle,
  Layers,
  RefreshCw,
  ArrowRight,
  Sparkles,
  TrendingUp,
  Loader2,
} from 'lucide-react'

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts'

import { api } from '../services/api'

const COLORS = [
  '#6366f1',
  '#818cf8',
  '#0ea5e9',
  '#f59e0b',
  '#94a3b8',
  '#14b8a6',
]

const CATEGORY_COLORS = {
  Bug: '#ef4444',
  'Feature Request': '#6366f1',
  'UX Issue': '#f59e0b',
  Complaint: '#f97316',
  Praise: '#10b981',
  Other: '#94a3b8',
}

const number = value => Number(value ?? 0)

const percent = (value, total) =>
  total > 0 ? (value / total) * 100 : 0

function formatDate(value) {
  if (!value) return '—'

  return new Date(value).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    timeZone: 'Asia/Kolkata',
  })
}

function dateKey(date) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date)
}

function buildActivity(rows, days) {
  const lookup = new Map(
    rows.map(row => [row.activity_date, row])
  )

  return Array.from({ length: days }, (_, index) => {
    const date = new Date()

    date.setTime(
      date.getTime() -
      (days - 1 - index) * 86400000
    )

    const key = dateKey(date)
    const row = lookup.get(key)

    return {
      date: key,
      label: formatDate(`${key}T12:00:00+05:30`),
      total: number(row?.total_feedback),
      processed: number(row?.processed_feedback),
      pending: number(row?.pending_feedback),
      failed: number(row?.failed_feedback),
    }
  })
}

function Panel({
  title,
  description,
  action,
  children,
  className = '',
}) {
  return (
    <section
      className={`min-w-0 rounded-xl border border-slate-200 bg-white ${className}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            {title}
          </h2>

          {description && (
            <p className="mt-1 text-xs text-slate-500">
              {description}
            </p>
          )}
        </div>

        {action}
      </div>

      <div className="p-5">
        {children}
      </div>
    </section>
  )
}

function ViewAll({ to, children = 'View all' }) {
  return (
    <Link
      to={to}
      className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 hover:text-indigo-800"
    >
      {children}
      <ArrowRight size={14} />
    </Link>
  )
}

function Empty({ message = 'No data available yet.' }) {
  return (
    <div className="flex min-h-32 items-center justify-center rounded-lg border border-dashed border-slate-200 p-6 text-center text-sm text-slate-400">
      {message}
    </div>
  )
}

function MetricCard({
  title,
  value,
  description,
  icon: Icon,
  color,
}) {
  const styles = {
    indigo: 'bg-indigo-50 text-indigo-600',
    green: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-50 text-amber-600',
    red: 'bg-red-50 text-red-600',
    blue: 'bg-sky-50 text-sky-600',
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 transition-shadow hover:shadow-sm">

      <div className="flex items-center justify-between gap-2">

        <p className="text-xs font-medium text-slate-500">
          {title}
        </p>

        <div className={`rounded-lg p-2 ${styles[color]}`}>
          <Icon size={17} />
        </div>

      </div>

      <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">
        {value}
      </p>

      <p className="mt-2 text-xs text-slate-400">
        {description}
      </p>

    </div>
  )
}

function Distribution({
  rows,
  labelKey,
  valueKey = 'feedback_count',
  colorMap = {},
}) {
  const total = rows.reduce(
    (sum, row) => sum + number(row[valueKey]),
    0
  )

  if (!total) return <Empty />

  return (
    <div className="space-y-5">
      {rows.map((row, index) => {
        const value = number(row[valueKey])
        const share = percent(value, total)
        const label = row[labelKey]

        return (
          <div key={label}>

            <div className="mb-2 flex items-center justify-between gap-3">

              <span className="text-xs font-medium capitalize text-slate-700">
                {label}
              </span>

              <span className="text-xs tabular-nums text-slate-500">
                {value} · {share.toFixed(1)}%
              </span>

            </div>

            <div className="h-2 overflow-hidden rounded-full bg-slate-100">

              <div
                className="h-full rounded-full transition-all"
                style={{
                  width: `${share}%`,
                  backgroundColor:
                    colorMap[label] ||
                    COLORS[index % COLORS.length],
                }}
              />

            </div>

          </div>
        )
      })}
    </div>
  )
}

function Donut({ data, centerValue, centerLabel }) {
  const total = data.reduce(
    (sum, item) => sum + number(item.value),
    0
  )

  if (!total) return <Empty />

  return (
    <div>

      <div className="relative h-48">

        <ResponsiveContainer width="100%" height="100%">

          <PieChart>

            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius={61}
              outerRadius={83}
              paddingAngle={2}
              stroke="none"
            >
              {data.map(item => (
                <Cell
                  key={item.name}
                  fill={item.color}
                />
              ))}
            </Pie>

            <Tooltip
              contentStyle={{
                borderRadius: 8,
                border: '1px solid #e2e8f0',
                fontSize: 12,
              }}
            />

          </PieChart>

        </ResponsiveContainer>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">

          <p className="text-2xl font-semibold text-slate-900">
            {centerValue}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            {centerLabel}
          </p>

        </div>

      </div>

      <div className="mt-4 space-y-3">

        {data.map(item => (
          <div
            key={item.name}
            className="flex items-center justify-between text-xs"
          >

            <div className="flex items-center gap-2">

              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: item.color }}
              />

              <span className="text-slate-600">
                {item.name}
              </span>

            </div>

            <span className="font-medium tabular-nums text-slate-800">
              {item.value} · {
                percent(item.value, total).toFixed(1)
              }%
            </span>

          </div>
        ))}

      </div>

    </div>
  )
}

function StatusBadge({ value }) {
  const styles = {
    processed: 'bg-emerald-50 text-emerald-700',
    pending: 'bg-amber-50 text-amber-700',
    failed: 'bg-red-50 text-red-700',
    positive: 'bg-emerald-50 text-emerald-700',
    negative: 'bg-red-50 text-red-700',
    neutral: 'bg-slate-100 text-slate-600',
  }

  return (
    <span
      className={`inline-flex rounded-md px-2 py-1 text-[11px] font-medium capitalize ${
        styles[value] || 'bg-slate-100 text-slate-500'
      }`}
    >
      {value || 'Unclassified'}
    </span>
  )
}

function PriorityScore({ score }) {
  const value = number(score)

  const style =
    value >= 80
      ? 'bg-red-50 text-red-700'
      : value >= 60
        ? 'bg-amber-50 text-amber-700'
        : 'bg-slate-100 text-slate-600'

  return (
    <span
      className={`inline-flex min-w-12 justify-center rounded-md px-2 py-1.5 text-xs font-semibold tabular-nums ${style}`}
    >
      {value.toFixed(1)}
    </span>
  )
}

export default function Overview() {
  const [dashboard, setDashboard] = useState(null)
  const [analytics, setAnalytics] = useState(null)
  const [feedback, setFeedback] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')
  const [days, setDays] = useState(7)
  const [updatedAt, setUpdatedAt] = useState(null)

  async function loadData(refresh = false) {
    refresh ? setRefreshing(true) : setLoading(true)

    setError('')

    try {
      const [dashboardData, analyticsData, feedbackData] =
        await Promise.all([
          api.getDashboard(),
          api.getDashboardAnalytics(),
          api.getFeedback(),
        ])

      setDashboard(dashboardData)
      setAnalytics(analyticsData)
      setFeedback(feedbackData.feedback || [])
      setUpdatedAt(new Date())

    } catch (err) {
      setError(err.message)

    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">

        <Loader2
          size={28}
          className="animate-spin text-indigo-600"
        />

        <p className="text-sm text-slate-500">
          Loading product intelligence...
        </p>

      </div>
    )
  }

  if (!dashboard || !analytics) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">

        <AlertCircle
          size={28}
          className="mx-auto text-red-500"
        />

        <h2 className="mt-4 font-semibold text-slate-900">
          Unable to load dashboard
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          {error || 'Dashboard data is unavailable.'}
        </p>

        <button
          onClick={() => loadData()}
          className="mt-5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          Try again
        </button>

      </div>
    )
  }

  const metrics = dashboard.metrics || {}

  const total = number(metrics.total_feedback)
  const processed = number(metrics.processed_feedback)
  const pending = number(metrics.pending_feedback)
  const failed = number(metrics.failed_feedback)

  const processedShare = percent(processed, total)

  const priorities = dashboard.priorities || []
  const clusters = dashboard.clusters || []

  const recurring = clusters
    .filter(cluster => number(cluster.feedback_count) > 1)
    .sort(
      (a, b) =>
        number(b.feedback_count) -
        number(a.feedback_count)
    )

  const activity = buildActivity(
    analytics.daily_activity || [],
    days
  )

  const periodTotal = activity.reduce(
    (sum, row) => sum + row.total,
    0
  )

  const peakDay = activity.reduce(
    (peak, row) =>
      row.total > peak.total ? row : peak,
    activity[0]
  )

  const sentimentData = [
    {
      name: 'Positive',
      value: number(metrics.positive_feedback),
      color: '#10b981',
    },
    {
      name: 'Negative',
      value: number(metrics.negative_feedback),
      color: '#ef4444',
    },
    {
      name: 'Neutral',
      value: number(metrics.neutral_feedback),
      color: '#94a3b8',
    },
  ]

  const processingData = [
    {
      name: 'Processed',
      value: processed,
      color: '#10b981',
    },
    {
      name: 'Pending',
      value: pending,
      color: '#f59e0b',
    },
    {
      name: 'Failed',
      value: failed,
      color: '#ef4444',
    },
  ]

  const areas = analytics.product_area_breakdown || []
  const categories = analytics.category_breakdown || []
  const sources = analytics.source_breakdown || []

  return (
    <div className="space-y-7 pb-8">

      {/* Page header */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <div className="mb-2 flex items-center gap-2">

            <span className="h-2 w-2 rounded-full bg-emerald-500" />

            <span className="text-xs font-medium text-slate-500">
              Product intelligence workspace
            </span>

          </div>

          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Product Overview
          </h1>

          <p className="mt-1.5 text-sm text-slate-500">
            Understand customer feedback, identify product
            friction and decide what to build next.
          </p>

        </div>

        <div className="flex items-center gap-3">

          <button
            onClick={() => loadData(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >

            <RefreshCw
              size={15}
              className={refreshing ? 'animate-spin' : ''}
            />

            Refresh

          </button>

          <Link
            to="/import"
            className="rounded-lg bg-indigo-600 px-4 py-2.5 text-xs font-medium text-white hover:bg-indigo-700"
          >
            + Add feedback
          </Link>

        </div>

      </div>

      {error && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800">
          Refresh failed: {error}. Showing the last loaded data.
        </div>
      )}

      {/* KPI cards */}

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-5">

        <MetricCard
          title="Total feedback"
          value={total}
          description="All submitted records"
          icon={MessageSquare}
          color="indigo"
        />

        <MetricCard
          title="Processed feedback"
          value={processed}
          description={`${processedShare.toFixed(1)}% of all feedback`}
          icon={CheckCircle2}
          color="green"
        />

        <MetricCard
          title="Pending processing"
          value={pending}
          description="Awaiting AI analysis"
          icon={Clock}
          color="amber"
        />

        <MetricCard
          title="Failed records"
          value={failed}
          description="Requires investigation"
          icon={AlertCircle}
          color="red"
        />

        <MetricCard
          title="Feedback clusters"
          value={number(metrics.total_clusters)}
          description="Semantically grouped themes"
          icon={Layers}
          color="blue"
        />

      </div>

      {/* Activity timeline */}

      <Panel
        title="Feedback activity"
        description="Daily submissions and their current processing status · IST"
        action={
          <div className="flex rounded-lg border border-slate-200 bg-slate-50 p-1">

            {[7, 14, 30, 90].map(period => (
              <button
                key={period}
                onClick={() => setDays(period)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  days === period
                    ? 'bg-white text-indigo-600 shadow-sm'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {period}D
              </button>
            ))}

          </div>
        }
      >

        <div className="mb-6 grid grid-cols-3 gap-4">

          <div>
            <p className="text-xs text-slate-500">
              Period feedback
            </p>
            <p className="mt-1 text-2xl font-semibold text-slate-900">
              {periodTotal}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500">
              Daily average
            </p>
            <p className="mt-1 text-2xl font-semibold text-slate-900">
              {(periodTotal / days).toFixed(1)}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500">
              Peak daily volume
            </p>
            <p className="mt-1 text-2xl font-semibold text-slate-900">
              {peakDay?.total || 0}
            </p>
          </div>

        </div>

        <div className="h-72 w-full">

          <ResponsiveContainer width="100%" height="100%">

            <AreaChart
              data={activity}
              margin={{
                top: 10,
                right: 12,
                left: -20,
                bottom: 0,
              }}
            >

              <CartesianGrid
                stroke="#e2e8f0"
                strokeDasharray="3 3"
                vertical={false}
              />

              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: '#64748b' }}
                axisLine={false}
                tickLine={false}
                minTickGap={25}
              />

              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 11, fill: '#64748b' }}
                axisLine={false}
                tickLine={false}
              />

              <Tooltip
                contentStyle={{
                  borderRadius: 8,
                  border: '1px solid #e2e8f0',
                  fontSize: 12,
                }}
              />

              <Area
                type="linear"
                dataKey="total"
                name="Total feedback"
                stroke="#6366f1"
                fill="#eef2ff"
                strokeWidth={2.5}
                activeDot={{ r: 5 }}
              />

              <Area
                type="linear"
                dataKey="processed"
                name="Currently processed"
                stroke="#10b981"
                fill="transparent"
                strokeWidth={2}
              />

            </AreaChart>

          </ResponsiveContainer>

        </div>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-5 text-xs text-slate-500">

          <span className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-indigo-500" />
            Total feedback
          </span>

          <span className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
            Currently processed
          </span>

        </div>

      </Panel>

      {/* Sentiment and processing health */}

      <div className="grid gap-5 xl:grid-cols-3">

        <Panel
          title="Customer sentiment"
          description="Sentiment across processed feedback"
        >

          <Donut
            data={sentimentData}
            centerValue={processed}
            centerLabel="Processed records"
          />

        </Panel>

        <Panel
          title="Processing health"
          description="Current feedback pipeline status"
          action={<ViewAll to="/logs">Logs</ViewAll>}
        >

          <Donut
            data={processingData}
            centerValue={`${processedShare.toFixed(1)}%`}
            centerLabel="Processed share"
          />

        </Panel>

        <Panel
          title="Feedback categories"
          description="AI-classified feedback distribution"
        >

          <Distribution
            rows={categories}
            labelKey="category"
            colorMap={CATEGORY_COLORS}
          />

        </Panel>

      </div>

      {/* Top priorities */}

      <Panel
        title="Top priority issues"
        description="Ranked by severity, feedback frequency and negative sentiment"
        action={<ViewAll to="/priorities" />}
      >

        {priorities.length === 0 ? (
          <Empty message="No ranked product issues available." />
        ) : (

          <div className="overflow-x-auto">

            <table className="w-full min-w-[650px] text-left">

              <thead>

                <tr className="border-b border-slate-100 text-xs text-slate-500">

                  <th className="pb-3 pr-4 font-medium">Rank</th>
                  <th className="pb-3 pr-4 font-medium">Product issue</th>
                  <th className="pb-3 pr-4 font-medium">Feedback</th>
                  <th className="pb-3 pr-4 font-medium">Severity</th>
                  <th className="pb-3 pr-4 font-medium">Negative</th>
                  <th className="pb-3 text-right font-medium">Score</th>

                </tr>

              </thead>

              <tbody className="divide-y divide-slate-100">

                {priorities.slice(0, 5).map((item, index) => (

                  <tr
                    key={item.cluster_id}
                    className="transition-colors hover:bg-slate-50"
                  >

                    <td className="py-4 pr-4 text-xs text-slate-400">
                      {String(index + 1).padStart(2, '0')}
                    </td>

                    <td className="max-w-sm py-4 pr-5 text-sm font-medium leading-relaxed text-slate-800">
                      {item.cluster_name}
                    </td>

                    <td className="py-4 pr-4 text-sm text-slate-600">
                      {item.feedback_count}
                    </td>

                    <td className="py-4 pr-4 text-sm text-slate-600">
                      {number(item.average_severity).toFixed(1)}/5
                    </td>

                    <td className="py-4 pr-4 text-sm text-slate-600">
                      {(number(item.negative_ratio) * 100).toFixed(0)}%
                    </td>

                    <td className="py-4 text-right">
                      <PriorityScore score={item.priority_score} />
                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </Panel>

      {/* Product area and source analytics */}

      <div className="grid items-start gap-5 xl:grid-cols-3">

        <Panel
          title="Product area insights"
          description="Feedback volume and severity by classified product area"
          className="xl:col-span-2"
        >

          {areas.length === 0 ? (
            <Empty />
          ) : (

            <div className="overflow-x-auto">

              <table className="w-full min-w-[460px] text-left">

                <thead>

                  <tr className="border-b border-slate-100 text-xs text-slate-500">

                    <th className="pb-3 pr-3 font-medium">Product area</th>
                    <th className="pb-3 pr-3 font-medium">Feedback</th>
                    <th className="pb-3 pr-3 font-medium">Negative</th>
                    <th className="pb-3 text-right font-medium">Avg. severity</th>

                  </tr>

                </thead>

                <tbody className="divide-y divide-slate-100">

                  {areas.map(area => (

                    <tr
                      key={area.product_area}
                      className="hover:bg-slate-50"
                    >

                      <td className="py-3.5 pr-3 text-xs font-medium text-slate-700">
                        {area.product_area}
                      </td>

                      <td className="py-3.5 pr-3 text-xs text-slate-600">
                        {area.feedback_count}
                      </td>

                      <td className="py-3.5 pr-3 text-xs text-slate-600">
                        {area.negative_feedback}
                      </td>

                      <td className="py-3.5 text-right text-xs font-medium text-slate-700">
                        {area.average_severity == null
                          ? '—'
                          : `${number(area.average_severity).toFixed(1)}/5`}
                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          )}

          <p className="mt-4 text-[11px] leading-relaxed text-slate-400">
            Product areas reflect current AI-generated labels.
            Related labels may appear separately.
          </p>

        </Panel>

        <Panel
          title="Feedback sources"
          description="Where customer feedback originates"
        >

          <Distribution
            rows={sources}
            labelKey="source"
          />

        </Panel>

      </div>

      {/* Recurring themes */}

      <Panel
        title="Recurring feedback themes"
        description="Semantic clusters containing multiple feedback records"
        action={<ViewAll to="/clusters" />}
      >

        {recurring.length === 0 ? (

          <Empty message="No recurring feedback themes identified yet." />

        ) : (

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">

            {recurring.slice(0, 6).map(cluster => (

              <Link
                key={cluster.id}
                to="/clusters"
                className="rounded-lg border border-slate-200 p-4 transition-colors hover:border-indigo-200 hover:bg-indigo-50/30"
              >

                <div className="mb-3 flex items-center justify-between">

                  <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600">
                    <TrendingUp size={17} />
                  </div>

                  <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600">
                    {cluster.feedback_count} records
                  </span>

                </div>

                <h3 className="text-sm font-medium leading-relaxed text-slate-800">
                  {cluster.cluster_name}
                </h3>

                <p className="mt-3 text-xs text-slate-500">
                  Average severity: {
                    number(cluster.average_severity).toFixed(1)
                  }/5
                </p>

              </Link>

            ))}

          </div>

        )}

      </Panel>

      {/* Recent customer feedback */}

      <Panel
        title="Recent customer feedback"
        description="Latest submissions across all feedback sources"
        action={<ViewAll to="/feedback" />}
      >

        {feedback.length === 0 ? (

          <Empty message="No customer feedback submitted yet." />

        ) : (

          <div className="divide-y divide-slate-100">

            {feedback.slice(0, 6).map(item => (

              <div
                key={item.id}
                className="flex items-start gap-3 py-4 first:pt-0 last:pb-0"
              >

                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs font-semibold text-slate-600">

                  {(item.customer_name || 'Anonymous')
                    .trim()
                    .slice(0, 2)
                    .toUpperCase()}

                </div>

                <div className="min-w-0 flex-1">

                  <div className="flex flex-wrap items-center gap-2">

                    <span className="text-xs font-semibold text-slate-800">
                      {item.customer_name || 'Anonymous'}
                    </span>

                    <span className="text-xs capitalize text-slate-400">
                      · {item.source || 'Unknown source'}
                    </span>

                    <span className="text-xs text-slate-400">
                      · {formatDate(item.created_at)}
                    </span>

                  </div>

                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600">
                    {item.raw_feedback}
                  </p>

                  {item.product_area && (
                    <p className="mt-2 text-xs text-indigo-600">
                      {item.product_area}
                    </p>
                  )}

                </div>

                <div className="flex shrink-0 flex-col items-end gap-2">

                  <StatusBadge value={item.status} />

                  {item.sentiment && (
                    <StatusBadge value={item.sentiment} />
                  )}

                </div>

              </div>

            ))}

          </div>

        )}

      </Panel>

      {/* AI Copilot entry point */}

      <section className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-6">

        <div className="flex flex-wrap items-center justify-between gap-5">

          <div className="flex items-start gap-4">

            <div className="rounded-xl border border-indigo-100 bg-white p-3 text-indigo-600">
              <Sparkles size={23} />
            </div>

            <div>

              <h2 className="text-base font-semibold text-slate-900">
                Turn feedback into product decisions
              </h2>

              <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-slate-500">
                Explore customer pain points, investigate recurring
                issues and discover evidence-backed recommendations
                with your AI Copilot.
              </p>

            </div>

          </div>

          <Link
            to="/copilot"
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
          >

            Open AI Copilot
            <ArrowRight size={16} />

          </Link>

        </div>

        <div className="mt-5 flex flex-wrap gap-2">

          {[
            'What should we prioritize?',
            'What are customers struggling with?',
            'Explore feedback trends',
          ].map(question => (

            <Link
              key={question}
              to="/copilot"
              className="rounded-lg border border-indigo-100 bg-white px-3 py-2 text-xs text-indigo-700 hover:border-indigo-300"
            >
              {question}
            </Link>

          ))}

        </div>

      </section>

      {/* Data freshness */}

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">

        <span>
          Source: SignalStack feedback database
        </span>

        <span>
          Last refreshed: {
            updatedAt?.toLocaleString('en-IN', {
              timeZone: 'Asia/Kolkata',
            })
          } IST
               </span>

      </div>

      <Footer />

    </div>
  )
}
