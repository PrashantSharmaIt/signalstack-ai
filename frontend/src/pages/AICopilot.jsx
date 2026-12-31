
import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'

import {
  Sparkles,
  Send,
  MessageSquare,
  Layers3,
  BarChart3,
  ListFilter,
  ArrowUpRight,
  AlertCircle,
  FileText,
  ChevronDown,
  Plus,
  Loader2,
  ShieldCheck,
  User,
  Copy,
  Check,
  History,
  Trash2,
  ArrowLeft,
} from 'lucide-react'

import { api } from '../services/api'

import {
  getConversations,
  getConversation,
  saveConversation,
  deleteConversation,
  createConversation,
} from '../utils/chatStorage'

const IS_PUBLIC_DEMO = import.meta.env.PROD

const suggestions = [
  {
    icon: ListFilter,
    title: 'Prioritize product issues',
    question: 'What are the top 3 product issues we should prioritize?',
  },
  {
    icon: BarChart3,
    title: 'Understand customer sentiment',
    question: 'Give me an overall product feedback overview.',
  },
  {
    icon: Layers3,
    title: 'Investigate recurring problems',
    question: 'Why are users unable to reset their passwords?',
  },
  {
    icon: MessageSquare,
    title: 'Explore customer pain points',
    question: 'Why is the application crashing when users upload documents?',
  },
]

const demoSuggestions = [...suggestions, {
  icon: ShieldCheck,
  title: 'Explore evidence guardrails',
  question: 'What feedback do we have from Japan?',
}]

// Public examples are deterministic, not live AI or vector retrieval.
async function getDemoAnswer(question) {
  const index = demoSuggestions.findIndex(item =>
    item.question.toLowerCase() === question.trim().toLowerCase()
  )
  const base = {
    success: true, status: 'answered', question,
    route: 'semantic', data_source: 'demo_snapshot',
    demo_mode: true, metrics: null, priorities: [],
    key_insights: [], recommendations: [], citations: [],
    sources: [], evidence_count: 0,
  }
  if (index === 4) return {
    ...base, status: 'insufficient_evidence',
    answer: 'This example demonstrates the refusal behavior: the demo dataset does not establish any feedback from Japan. No geographic conclusion can be supported.',
  }
  if (index < 0) return {
    ...base, status: 'demo_question_unavailable',
    answer: 'This public demo supports the five sample questions only. Start a new conversation to select an example. Arbitrary questions require the local AI backend.',
  }
  if (index === 0 || index === 1) {
    const dashboard = await api.getDashboard()
    if (index === 0) return {
      ...base, route: 'priority',
      priorities: dashboard.priorities.slice(0, 3),
      answer: 'These are the three highest-ranked issues in the saved demo snapshot, based on severity, frequency and negative sentiment.',
    }
    const m = dashboard.metrics
    return { ...base, route: 'metrics', metrics: m,
      answer: `The snapshot contains ${m.total_feedback} feedback records, of which ${m.processed_feedback} are processed. ${m.negative_feedback} are negative, ${m.positive_feedback} positive and ${m.neutral_feedback} neutral. These are feedback records, not unique customers.`,
    }
  }
  const inbox = await api.getFeedback()
  const password = index === 2
  const rows = inbox.feedback.filter(row => row.status === 'processed' &&
    (password ? /password reset|reset my password|forgot password/i : /pdf/i).test(row.raw_feedback))
  const sources = rows.map(row => ({ ...row, feedback_id: row.id, feedback: row.raw_feedback }))
  const ids = sources.map(row => row.feedback_id)
  if (!ids.length) return { ...base, status: 'insufficient_evidence', answer: 'No matching example records are available in this snapshot.' }
  const insight = password
    ? 'Feedback describes missing password recovery emails and a malfunctioning recovery flow.'
    : 'Feedback describes application crashes during PDF uploads.'
  return {
    ...base, sources, citations: ids, evidence_count: ids.length,
    answer: `${insight} The underlying technical root cause is not established by these reports.`,
    key_insights: [{ insight, feedback_ids: ids }],
    recommendations: [{
      action: password ? 'Investigate password recovery and email delivery' : 'Reproduce PDF upload crashes and inspect error logs',
      reason: 'The reported symptoms warrant investigation; the root cause still needs validation.',
      feedback_ids: ids,
    }],
  }
}

// Track active requests across Copilot route changes.
const pendingRequests = new Set()
const memoryConversations = new Map()

function readConversations() {
  const records = new Map(
    getConversations().map(item => [item.id, item])
  )

  memoryConversations.forEach((item, id) => {
    records.set(id, item)
  })

  return [...records.values()].sort(
    (a, b) =>
      new Date(b.updated_at) - new Date(a.updated_at)
  )
}

function notifyConversationUpdate() {
  window.dispatchEvent(
    new Event('signalstack-chat-update')
  )
}

function persistConversation(conversation) {
  memoryConversations.set(
    conversation.id,
    conversation
  )

  let saved = true

  try {
    saveConversation(conversation)
  } catch {
    saved = false
  }

  notifyConversationUpdate()
  return saved
}

// Supporting feedback source
function SourceCard({ source, index }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">

      <div className="mb-2 flex items-center gap-2">
        <FileText size={15} className="text-indigo-600" />

        <span className="text-xs font-semibold text-indigo-600">
          Source {index + 1}
        </span>

        <span className="ml-auto rounded bg-slate-100 px-2 py-1 text-xs capitalize text-slate-600">
          {source.category || 'Feedback'}
        </span>
      </div>

      <p className="text-sm leading-relaxed text-slate-700">
        {source.feedback || source.raw_feedback}
      </p>

      <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-500">

        {source.product_area && (
          <span>{source.product_area}</span>
        )}

        {source.sentiment && (
          <span className="capitalize">
            {source.sentiment}
          </span>
        )}

        {source.severity != null && (
          <span>Severity {source.severity}/5</span>
        )}

        {source.similarity != null && (
          <span>
            Similarity {Number(source.similarity).toFixed(3)}
          </span>
        )}

      </div>

      <p className="mt-3 break-all font-mono text-[10px] text-slate-400">
        {source.feedback_id}
      </p>

    </div>
  )
}

// Clickable citations
function CitationLinks({ ids, sources, onSelect }) {
  return (
    <span className="ml-1 inline-flex flex-wrap gap-1">

      {(ids || []).map(id => {
        const index = sources.findIndex(
          source => source.feedback_id === id
        )

        if (index < 0) return null

        return (
          <button
            type="button"
            key={id}
            onClick={() => onSelect(index)}
            title={`View source ${index + 1}`}
            className="rounded bg-indigo-50 px-1.5 py-0.5 text-[11px] font-medium text-indigo-600 hover:bg-indigo-100"
          >
            [{index + 1}]
          </button>
        )
      })}

    </span>
  )
}

// Structured Copilot response
function CopilotAnswer({ result }) {
  const [showSources, setShowSources] = useState(true)
  const [activeSource, setActiveSource] = useState(null)
  const [copied, setCopied] = useState(false)
  const [copyError, setCopyError] = useState(false)

  const sources = result.sources || []
  const insights = result.key_insights || []
  const recommendations = result.recommendations || []
  const priorities = result.priorities || []

  const routeLabels = {
    semantic: 'Feedback intelligence',
    priority: 'Priority analysis',
    metrics: 'Workspace analytics',
  }

  function selectSource(index) {
    setShowSources(true)
    setActiveSource(index)
  }

  async function copyAnswer() {
    setCopyError(false)

    try {
      const text = [
        result.answer,

        ...insights.map(
          item => `Insight: ${item.insight}`
        ),

        ...recommendations.map(
          item =>
            `Recommendation: ${item.action}\nReason: ${item.reason}`
        ),

        ...sources.map(
          (source, index) =>
            `Source ${index + 1}: ${source.feedback || source.raw_feedback}\nID: ${source.feedback_id}`
        ),

      ].filter(Boolean).join('\n\n')

      await navigator.clipboard.writeText(text)
      setCopied(true)

    } catch {
      setCopyError(true)
    }
  }

  return (
    <div className="min-w-0 flex-1 space-y-4">

      <div className="flex flex-wrap items-center gap-2">

        <span className="text-sm font-semibold text-slate-900">
          SignalStack AI
        </span>

        <span className="rounded-md bg-indigo-50 px-2 py-1 text-[11px] font-medium text-indigo-600">
          {routeLabels[result.route] || 'Product intelligence'}
          {result.demo_mode && ' · Demo example'}
        </span>

      </div>

      {/* Insufficient evidence */}
      {result.status === 'insufficient_evidence' && (
        <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs font-medium text-amber-700">

          <ShieldCheck size={16} />

          Insufficient evidence — answer restricted

        </div>
      )}

      {/* Main answer */}
      <p className="whitespace-pre-wrap break-words text-sm leading-7 text-slate-700">
        {result.answer}
      </p>

      {/* Global metrics */}
      {result.metrics && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">

          {[
            ['Total feedback', result.metrics.total_feedback],
            ['Processed', result.metrics.processed_feedback],
            ['Issue clusters', result.metrics.total_clusters],
            ['Negative feedback', result.metrics.negative_feedback],
            ['Positive feedback', result.metrics.positive_feedback],
            ['Average severity', result.metrics.average_severity],
          ].map(([label, value]) => (
            <div
              key={label}
              className="rounded-lg border border-slate-200 bg-white p-3"
            >

              <p className="text-xs text-slate-500">
                {label}
              </p>

              <p className="mt-2 text-xl font-semibold text-slate-900">
                {value ?? '—'}
              </p>

            </div>
          ))}

        </div>
      )}

      {/* Priority rankings */}
      {priorities.length > 0 && (
        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">

          <div className="border-b border-slate-200 bg-slate-50 px-4 py-3 text-xs font-semibold text-slate-600">
            Ranked product issues
          </div>

          <div className="divide-y divide-slate-100">

            {priorities.map((issue, index) => (
              <div
                key={issue.cluster_id}
                className="flex items-start gap-3 p-4"
              >

                <span className="text-xs text-slate-400">
                  {String(index + 1).padStart(2, '0')}
                </span>

                <div className="min-w-0 flex-1">

                  <p className="text-sm font-medium text-slate-800">
                    {issue.cluster_name}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    {issue.feedback_count} reports
                  </p>

                </div>

                <span className="text-sm font-semibold text-indigo-600">
                  {Number(issue.priority_score).toFixed(2)}
                </span>

              </div>
            ))}

          </div>
        </div>
      )}

      {/* Key insights */}
      {insights.length > 0 && (
        <section>

          <h3 className="mb-3 text-sm font-semibold text-slate-900">
            Key insights
          </h3>

          <div className="space-y-3">

            {insights.map((item, index) => (
              <div
                key={index}
                className="flex items-start gap-3"
              >

                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />

                <p className="text-sm leading-relaxed text-slate-700">

                  {item.insight}

                  <CitationLinks
                    ids={item.feedback_ids}
                    sources={sources}
                    onSelect={selectSource}
                  />

                </p>

              </div>
            ))}

          </div>
        </section>
      )}

      {/* Recommended actions */}
      {recommendations.length > 0 && (
        <section>

          <h3 className="mb-3 text-sm font-semibold text-slate-900">
            Recommended actions
          </h3>

          <div className="space-y-3">

            {recommendations.map((item, index) => (
              <div
                key={index}
                className="rounded-lg border border-slate-200 bg-white p-4"
              >

                <div className="flex items-start gap-2">

                  <ArrowUpRight
                    size={16}
                    className="mt-0.5 shrink-0 text-indigo-600"
                  />

                  <div>

                    <p className="text-sm font-medium text-slate-800">
                      {item.action}
                    </p>

                    <p className="mt-2 text-xs leading-relaxed text-slate-500">

                      {item.reason}

                      <CitationLinks
                        ids={item.feedback_ids}
                        sources={sources}
                        onSelect={selectSource}
                      />

                    </p>

                  </div>

                </div>
              </div>
            ))}

          </div>
        </section>
      )}

      {/* Selected citation */}
      {activeSource !== null && sources[activeSource] && (
        <section className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-3">

          <div className="mb-3 flex items-center justify-between">

            <p className="text-xs font-semibold text-indigo-700">
              Selected citation
            </p>

            <button
              onClick={() => setActiveSource(null)}
              className="text-xs text-indigo-600 hover:underline"
            >
              Close
            </button>

          </div>

          <SourceCard
            source={sources[activeSource]}
            index={activeSource}
          />

        </section>
      )}

      {/* Supporting evidence */}
      {sources.length > 0 && (
        <section className="border-t border-slate-200 pt-4">

          <button
            onClick={() => setShowSources(value => !value)}
            aria-expanded={showSources}
            className="flex w-full items-center gap-2 text-left"
          >

            <FileText
              size={16}
              className="text-slate-500"
            />

            <span className="text-sm font-semibold text-slate-700">
              Supporting evidence ({sources.length})
            </span>

            <ChevronDown
              size={16}
              className={`ml-auto text-slate-400 ${
                showSources ? 'rotate-180' : ''
              }`}
            />

          </button>

          {showSources && (
            <div className="mt-3 space-y-3">

              {sources.map((source, index) => (
                <SourceCard
                  key={source.feedback_id}
                  source={source}
                  index={index}
                />
              ))}

            </div>
          )}

        </section>
      )}

      {/* Transparency footer */}
      <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400">

        <ShieldCheck size={13} />

        <span>
          {result.demo_mode
            ? 'Saved snapshot · No live AI or vector retrieval'
            : result.route === 'semantic'
            ? `${result.evidence_count ?? 0} retrieved feedback records`
            : `Data source: ${result.data_source || 'Workspace data'}`}
        </span>

        <span>·</span>

        <span>
          Verify insights before making product decisions.
        </span>

      </div>

      {/* Copy answer */}
      <button
        onClick={copyAnswer}
        className="flex items-center gap-1.5 rounded-md px-2 py-1.5 text-xs text-slate-500 hover:bg-slate-100"
      >

        {copied
          ? <Check size={14} />
          : <Copy size={14} />
        }

        {copied ? 'Copied' : 'Copy answer'}

      </button>

      {copyError && (
        <p className="text-xs text-red-600">
          Clipboard unavailable. Please copy the text manually.
        </p>
      )}

    </div>
  )
}

// Main AI Copilot page
export default function AICopilot() {
  const navigate = useNavigate()
  const { conversationId } = useParams()

  const [question, setQuestion] = useState('')
  const [conversations, setConversations] = useState(
    readConversations
  )

  const [storageError, setStorageError] = useState('')

  const chatRef = useRef(null)
  const inputRef = useRef(null)

  const conversation = conversations.find(
    item => item.id === conversationId
  )

  const messages = conversation?.messages || []

  const loading = conversationId
    ? pendingRequests.has(conversationId)
    : pendingRequests.size > 0

  const anyRequestPending = pendingRequests.size > 0

  // Synchronize conversations across route changes.
  useEffect(() => {
    function syncConversations() {
      setConversations(readConversations())
    }

    window.addEventListener(
      'signalstack-chat-update',
      syncConversations
    )

    window.addEventListener(
      'storage',
      syncConversations
    )

    syncConversations()

    return () => {
      window.removeEventListener(
        'signalstack-chat-update',
        syncConversations
      )

      window.removeEventListener(
        'storage',
        syncConversations
      )
    }
  }, [])

  // Scroll only the chat area.
  useEffect(() => {
    const container = chatRef.current

    if (!container) return

    container.scrollTo({
      top: messages.length
        ? container.scrollHeight
        : 0,
      behavior: 'instant',
    })
  }, [conversationId, messages.length, loading])

  useEffect(() => {
    setQuestion('')
  }, [conversationId])

  // Handle missing or deleted conversation URLs.
  useEffect(() => {
    if (
      conversationId &&
      !conversation &&
      !getConversation(conversationId) &&
      !memoryConversations.has(conversationId)
    ) {
      navigate('/copilot', { replace: true })
    }
  }, [conversationId, conversation, navigate])

  async function askQuestion(value) {
    const text = value.trim()

    if (
      text.length < 5 ||
      text.length > 1000 ||
      pendingRequests.size > 0
    ) {
      return
    }

    setQuestion('')
    setStorageError('')

    const current =
      conversation ||
      getConversation(conversationId) ||
      createConversation(text)

    pendingRequests.add(current.id)

    const updated = {
      ...current,

      messages: [
        ...current.messages,
        {
          id: crypto.randomUUID(),
          role: 'user',
          content: text,
        },
      ],

      updated_at: new Date().toISOString(),
    }

    if (!persistConversation(updated)) {
      setStorageError(
        'Browser storage unavailable. Chat history may not survive a refresh.'
      )
    }

    if (
      !conversationId ||
      conversationId !== current.id
    ) {
      navigate(`/copilot/chat/${current.id}`)
    }

    try {
      const result = IS_PUBLIC_DEMO
        ? await getDemoAnswer(text)
        : await api.askCopilot(text)

      const completed = {
        ...updated,

        messages: [
          ...updated.messages,
          {
            id: crypto.randomUUID(),
            role: 'assistant',
            result,
          },
        ],

        updated_at: new Date().toISOString(),
      }

      if (!persistConversation(completed)) {
        setStorageError(
          'Unable to save this response to browser storage.'
        )
      }

    } catch (err) {

      const failed = {
        ...updated,

        messages: [
          ...updated.messages,
          {
            id: crypto.randomUUID(),
            role: 'error',
            content: err.message,
            question: text,
          },
        ],

        updated_at: new Date().toISOString(),
      }

      persistConversation(failed)

    } finally {

      pendingRequests.delete(current.id)
      notifyConversationUpdate()

    }
  }

  function newConversation() {
    setQuestion('')
    navigate('/copilot')

    inputRef.current?.focus({
      preventScroll: true,
    })
  }

  function openConversation(id) {
    navigate(`/copilot/chat/${id}`)
  }

  function removeConversation(id) {
    if (pendingRequests.has(id)) return

    const confirmed = window.confirm(
      'Delete this conversation? This cannot be undone.'
    )

    if (!confirmed) return

    try {
      deleteConversation(id)
      memoryConversations.delete(id)

      notifyConversationUpdate()
      setStorageError('')

      if (conversationId === id) {
        navigate('/copilot', { replace: true })
      }

    } catch {

      setStorageError(
        'Unable to delete conversation from browser storage.'
      )

    }
  }

  const interruptedRequest =
    !loading &&
    messages.length > 0 &&
    messages[messages.length - 1].role === 'user'

  return (
    <div className="flex min-w-0 flex-col gap-5">

      {/* Page header */}
      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            AI Copilot
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Turn customer feedback into evidence-backed product decisions.
          </p>

        </div>

        <button
          onClick={newConversation}
          className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >

          <Plus size={16} />

          New conversation

        </button>

      </div>

      {/* Storage warning */}
      {storageError && (
        <div
          role="alert"
          className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-700"
        >
          {storageError}
        </div>
      )}

      {/* Conversation navigation */}
      {conversationId && (
        <div className="flex items-center justify-between gap-3">

          <button
            onClick={() => navigate('/copilot')}
            className="flex items-center gap-2 text-xs font-medium text-slate-500 hover:text-indigo-600"
          >

            <ArrowLeft size={15} />

            All conversations

          </button>

          <button
            onClick={() => removeConversation(conversationId)}
            disabled={loading}
            className="flex items-center gap-1.5 rounded-md px-2 py-1.5 text-xs text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
          >

            <Trash2 size={14} />

            Delete conversation

          </button>

        </div>
      )}

      {/* Chat workspace */}
      <section className="flex h-[calc(100dvh-205px)] min-h-[480px] flex-col overflow-hidden rounded-xl border border-slate-200 bg-white">

        {/* Workspace header */}
        <div className="flex shrink-0 items-center gap-3 border-b border-slate-200 px-5 py-4">

          <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600">
            <Sparkles size={18} />
          </div>

          <div className="min-w-0">

            <p className="truncate text-sm font-semibold text-slate-800">
              {conversation?.title || 'Product Intelligence Assistant'}
            </p>

            <p className="mt-0.5 text-xs text-slate-500">
              Grounded in workspace feedback and product metrics
            </p>

          </div>

        </div>

        {/* Scrollable chat content */}
        <div
          ref={chatRef}
          className="min-h-0 flex-1 overflow-y-auto p-6"
        >

          {/* Copilot home */}
          {!conversationId && (
            <div className="mx-auto max-w-2xl space-y-7 py-6">

              <div>

                <div className="mb-5 w-fit rounded-xl bg-indigo-50 p-3 text-indigo-600">
                  <Sparkles size={25} />
                </div>

                <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
                  What would you like to understand?
                </h2>

                <p className="mt-3 max-w-lg text-sm leading-relaxed text-slate-500">
                  Investigate customer pain points, explore feedback trends
                  and identify the product issues that deserve attention.
                </p>

              </div>

              {/* Suggested questions */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                {(IS_PUBLIC_DEMO ? demoSuggestions : suggestions).map(item => (
                  <button
                    key={item.title}
                    onClick={() => askQuestion(item.question)}
                    disabled={anyRequestPending}
                    className="rounded-xl border border-slate-200 p-4 text-left hover:border-indigo-300 hover:bg-slate-50 disabled:opacity-50"
                  >

                    <item.icon
                      size={18}
                      className="mb-3 text-indigo-600"
                    />

                    <p className="text-sm font-semibold text-slate-800">
                      {item.title}
                    </p>

                    <p className="mt-2 text-xs leading-relaxed text-slate-500">
                      {item.question}
                    </p>

                  </button>
                ))}

              </div>

              <div className="flex items-center gap-2 text-xs text-slate-500">

                <ShieldCheck
                  size={15}
                  className="shrink-0 text-indigo-600"
                />

                {IS_PUBLIC_DEMO ? 'Choose a sample question to explore saved evidence and example guardrails. No live AI is used.' : 'Answers are restricted when supporting evidence is insufficient.'}

              </div>

              {/* Recent conversations */}
              {conversations.length > 0 && (
                <section className="border-t border-slate-200 pt-5">

                  <div className="mb-3 flex items-center gap-2">

                    <History
                      size={17}
                      className="text-slate-500"
                    />

                    <h2 className="text-sm font-semibold text-slate-800">
                      Recent conversations
                    </h2>

                    <span className="ml-auto text-xs text-slate-400">
                      {conversations.length} conversations
                    </span>

                  </div>

                  <div className="divide-y divide-slate-100">

                    {conversations.map(item => (
                      <div
                        key={item.id}
                        className="flex items-center gap-3 rounded-lg px-2 py-3 hover:bg-slate-50"
                      >

                        <MessageSquare
                          size={16}
                          className="shrink-0 text-slate-400"
                        />

                        <button
                          onClick={() => openConversation(item.id)}
                          className="min-w-0 flex-1 text-left"
                        >

                          <p className="truncate text-sm font-medium text-slate-700">
                            {item.title}
                          </p>

                          <p className="mt-1 text-xs text-slate-400">
                            {pendingRequests.has(item.id)
                              ? 'Processing...'
                              : new Date(item.updated_at).toLocaleString()
                            }
                          </p>

                        </button>

                        <button
                          onClick={() => removeConversation(item.id)}
                          disabled={pendingRequests.has(item.id)}
                          title="Delete conversation"
                          aria-label={`Delete ${item.title}`}
                          className="rounded-md p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-40"
                        >

                          <Trash2 size={15} />

                        </button>

                      </div>
                    ))}

                  </div>

                </section>
              )}

            </div>
          )}

          {/* Conversation messages */}
          {conversationId && (
            <div className="mx-auto max-w-3xl space-y-7">

              {messages.map(message => (
                <div key={message.id}>

                  {/* User message */}
                  {message.role === 'user' && (
                    <div className="flex items-start justify-end gap-3">

                      <div className="max-w-[85%] whitespace-pre-wrap break-words rounded-xl bg-slate-100 px-4 py-3 text-sm leading-relaxed text-slate-800">
                        {message.content}
                      </div>

                      <div className="shrink-0 rounded-lg bg-slate-200 p-2 text-slate-600">
                        <User size={16} />
                      </div>

                    </div>
                  )}

                  {/* Assistant response */}
                  {message.role === 'assistant' && (
                    <div className="flex items-start gap-3">

                      <div className="shrink-0 rounded-lg bg-indigo-50 p-2 text-indigo-600">
                        <Sparkles size={17} />
                      </div>

                      <CopilotAnswer result={message.result} />

                    </div>
                  )}

                  {/* Request error */}
                  {message.role === 'error' && (
                    <div
                      role="alert"
                      className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                    >

                      <AlertCircle
                        size={18}
                        className="shrink-0"
                      />

                      <div>

                        <p className="font-medium">
                          Unable to complete this request
                        </p>

                        <p className="mt-1 text-xs leading-relaxed">
                          {message.content}
                        </p>

                        <button
                          disabled={anyRequestPending}
                          onClick={() => askQuestion(message.question)}
                          className="mt-3 rounded-md border border-red-200 bg-white px-3 py-1.5 text-xs font-medium hover:bg-red-100 disabled:opacity-50"
                        >
                          Retry
                        </button>

                      </div>

                    </div>
                  )}

                </div>
              ))}

              {/* Interrupted request recovery */}
              {interruptedRequest && (
                <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700">

                  <p>
                    The previous request did not finish.
                  </p>

                  <button
                    disabled={anyRequestPending}
                    onClick={() =>
                      askQuestion(
                        messages[messages.length - 1].content
                      )
                    }
                    className="mt-3 rounded-md border border-amber-200 bg-white px-3 py-1.5 text-xs font-medium disabled:opacity-50"
                  >
                    Retry question
                  </button>

                </div>
              )}

              {/* Loading state */}
              {loading && (
                <div
                  role="status"
                  className="flex items-center gap-3 text-sm text-slate-500"
                >

                  <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600">

                    <Loader2
                      size={17}
                      className="animate-spin"
                    />

                  </div>

                  {IS_PUBLIC_DEMO ? 'Loading demo example...' : 'Analyzing workspace data...'}

                </div>
              )}

            </div>
          )}

        </div>

        {/* Fixed question composer */}
        <div className="shrink-0 border-t border-slate-200 bg-white p-4">

          <form
            onSubmit={event => {
              event.preventDefault()
              askQuestion(question)
            }}
            className="mx-auto max-w-3xl"
          >

            {anyRequestPending && !loading && (
              <p className="mb-2 text-xs text-slate-500">
                Another conversation is currently processing.
              </p>
            )}

            <div className="flex items-end gap-3 rounded-xl border border-slate-300 p-3 focus-within:border-indigo-400">

              <textarea
                ref={inputRef}
                value={question}
                onChange={event =>
                  setQuestion(event.target.value)
                }
                onKeyDown={event => {
                  if (
                    event.key === 'Enter' &&
                    !event.shiftKey &&
                    !event.nativeEvent.isComposing
                  ) {
                    event.preventDefault()
                    askQuestion(question)
                  }
                }}
                maxLength={1000}
                rows={2}
                placeholder={IS_PUBLIC_DEMO ? "Enter an exact sample question or choose one on the home screen..." : "Ask a question about your product feedback..."}
                aria-label="Ask AI Copilot"
                className="min-w-0 flex-1 resize-none bg-transparent text-sm leading-relaxed outline-none"
              />

              <button
                type="submit"
                disabled={
                  anyRequestPending ||
                  question.trim().length < 5
                }
                aria-label="Send question"
                className="rounded-lg bg-indigo-600 p-3 text-white hover:bg-indigo-700 disabled:opacity-40"
              >

                {loading
                  ? <Loader2 size={17} className="animate-spin" />
                  : <Send size={17} />
                }

              </button>

            </div>

            <div className="mt-2 flex flex-wrap justify-between gap-2 text-[11px] text-slate-400">

              <span>
                Enter to send · Shift + Enter for new line
              </span>

              <span>
                {question.length}/1000
              </span>

            </div>

            <p className="mt-2 text-center text-[11px] text-slate-400">
              {IS_PUBLIC_DEMO ? 'Sample questions only · Snapshot-based examples · History saved on this browser.' : 'Each question is analyzed independently. Conversations are saved on this browser.'}
            </p>

          </form>

        </div>

      </section>

    </div>
  )
}
