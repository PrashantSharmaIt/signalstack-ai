
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Papa from 'papaparse'

import {
  MessageSquarePlus,
  FileSpreadsheet,
  UploadCloud,
  Download,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
  ArrowRight,
  FileText,
  Info,
  Send,
} from 'lucide-react'

import { api } from '../services/api'

const IS_PUBLIC_DEMO = import.meta.env.PROD

const MAX_RECORDS = 20
const MAX_FILE_SIZE = 1024 * 1024

const sources = [
  { value: 'manual', label: 'Manual entry' },
  { value: 'support', label: 'Support ticket' },
  { value: 'email', label: 'Email' },
  { value: 'survey', label: 'Survey' },
  { value: 'review', label: 'Customer review' },
  { value: 'csv', label: 'CSV import' },
  { value: 'other', label: 'Other' },
]

const emptyForm = {
  customer_name: '',
  source: 'manual',
  raw_feedback: '',
}

const inputClass =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100'

function Notice({ type = 'info', children }) {
  const styles = {
    success: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    error: 'border-red-200 bg-red-50 text-red-700',
    warning: 'border-amber-200 bg-amber-50 text-amber-700',
    info: 'border-slate-200 bg-slate-50 text-slate-600',
  }

  const Icon =
    type === 'success'
      ? CheckCircle2
      : type === 'info'
        ? Info
        : AlertCircle

  return (
    <div
      role={type === 'error' ? 'alert' : 'status'}
      className={`flex items-start gap-2 rounded-lg border p-3 text-xs leading-relaxed ${styles[type]}`}
    >
      <Icon size={16} className="mt-0.5 shrink-0" />
      <div className="min-w-0 flex-1">
        {children}
      </div>
    </div>
  )
}

function downloadTemplate() {
  const csv = Papa.unparse([
    {
      customer_name: 'Sample Customer 1',
      source: 'support',
      raw_feedback: 'The dashboard takes too long to load.',
    },
    {
      customer_name: 'Sample Customer 2',
      source: 'survey',
      raw_feedback: 'Please add an option to export reports.',
    },
  ])

  const blob = new Blob([csv], {
    type: 'text/csv;charset=utf-8;',
  })

  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')

  anchor.href = url
  anchor.download = 'signalstack-feedback-template.csv'

  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()

  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function validateRows(rows) {
  const seen = new Set()

  return rows.map((row, index) => {
    const record = {
      customer_name:
        String(row.customer_name ?? '').trim() ||
        'Anonymous',

      source:
        String(row.source ?? '').trim().toLowerCase() ||
        'csv',

      raw_feedback:
        String(row.raw_feedback ?? '')
          .trim()
          .replace(/\s+/g, ' '),
    }

    const errors = []

    if (record.customer_name.length > 150) {
      errors.push('Customer name exceeds 150 characters.')
    }

    if (
      !sources.some(
        source => source.value === record.source
      )
    ) {
      errors.push('Invalid feedback source.')
    }

    if (record.raw_feedback.length < 5) {
      errors.push('Feedback must contain at least 5 characters.')
    }

    if (record.raw_feedback.length > 5000) {
      errors.push('Feedback exceeds 5000 characters.')
    }

    const key = JSON.stringify([
      record.customer_name,
      record.source,
      record.raw_feedback,
    ])

    let status = 'valid'

    if (errors.length > 0) {
      status = 'invalid'
    } else if (seen.has(key)) {
      status = 'duplicate'
    } else {
      seen.add(key)
    }

    return {
      row: index + 1,
      record,
      errors,
      status,
    }
  })
}

function ImportSummary({ result }) {
  const items = [
    {
      label: 'Received',
      value: result.total_received,
      color: 'text-slate-900',
    },
    {
      label: 'Inserted',
      value: result.inserted_count,
      color: 'text-emerald-600',
    },
    {
      label: 'Duplicates',
      value: result.duplicate_count,
      color: 'text-amber-600',
    },
    {
      label: 'Invalid',
      value: result.invalid_count,
      color: 'text-red-600',
    },
  ]

  return (
    <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">

      <div className="flex items-center gap-2">
        <CheckCircle2
          size={18}
          className="text-emerald-600"
        />

        <h2 className="text-sm font-semibold text-slate-900">
          Import results
        </h2>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {items.map(item => (
          <div
            key={item.label}
            className="rounded-lg border border-slate-200 p-3"
          >
            <p className="text-xs text-slate-500">
              {item.label}
            </p>

            <p className={`mt-2 text-2xl font-semibold ${item.color}`}>
              {item.value ?? 0}
            </p>
          </div>
        ))}
      </div>

      <Notice type={result.inserted_count > 0 ? 'success' : 'info'}>
        {result.message || 'Import request completed.'}

        {result.inserted_count > 0 && (
          <p className="mt-1">
            New records are pending processing. AI analysis,
            embeddings and clustering run separately.
          </p>
        )}
      </Notice>

      {result.invalid_records?.length > 0 && (
        <div>
          <h3 className="mb-2 text-xs font-semibold text-slate-700">
            Invalid records
          </h3>

          <div className="space-y-2">
            {result.invalid_records.map((item, index) => (
              <div
                key={index}
                className="rounded-lg bg-red-50 p-3 text-xs text-red-700"
              >
                Record {item.row}: {
                  Array.isArray(item.errors)
                    ? item.errors.join(' ')
                    : String(item.errors || 'Invalid record')
                }
              </div>
            ))}
          </div>
        </div>
      )}

      {result.duplicate_count > 0 && (
        <div className="rounded-lg bg-slate-50 p-3 text-xs leading-relaxed text-slate-600">
          Duplicates within file: {
            result.batch_duplicate_count ?? 0
          }

          <p className="mt-1">
            Existing database duplicates: {
              result.database_duplicate_count ?? 0
            }
          </p>
        </div>
      )}

      <Link
        to="/feedback"
        className="inline-flex items-center gap-2 text-sm font-medium text-indigo-600 hover:text-indigo-700"
      >
        Open Feedback Inbox
        <ArrowRight size={15} />
      </Link>

    </section>
  )
}

export default function ImportFeedback() {
  const [form, setForm] = useState({ ...emptyForm })

  const [manualLoading, setManualLoading] = useState(false)
  const [manualResult, setManualResult] = useState(null)
  const [manualError, setManualError] = useState(null)

  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState([])
  const [csvError, setCsvError] = useState('')
  const [bulkError, setBulkError] = useState(null)
  const [bulkResult, setBulkResult] = useState(null)

  const [parsing, setParsing] = useState(false)
  const [importing, setImporting] = useState(false)
  const [dragging, setDragging] = useState(false)

  const fileInputRef = useRef(null)
  const busyRef = useRef(false)
  const parseVersion = useRef(0)

  const busy = manualLoading || importing

  const validCount = preview.filter(
    item => item.status === 'valid'
  ).length

  const invalidCount = preview.filter(
    item => item.status === 'invalid'
  ).length

  const duplicateCount = preview.filter(
    item => item.status === 'duplicate'
  ).length

  function updateForm(field, value) {
    setForm(previous => ({
      ...previous,
      [field]: value,
    }))

    setManualError(null)
    setManualResult(null)
  }

  async function submitManual(event) {
    event.preventDefault()

    if (IS_PUBLIC_DEMO || busyRef.current) return

    setManualError(null)
    setManualResult(null)

    const feedback = form.raw_feedback
      .trim()
      .replace(/\s+/g, ' ')

    if (feedback.length < 5) {
      setManualError({
        message: 'Feedback must contain at least 5 characters.',
      })

      return
    }

    busyRef.current = true
    setManualLoading(true)

    try {
      const result = await api.submitFeedback({
        customer_name:
          form.customer_name.trim() || 'Anonymous',

        source: form.source,

        raw_feedback: feedback,
      })

      setManualResult(result)
      setForm({ ...emptyForm })

    } catch (error) {
      setManualError({
        message: error.message,
        code: error.code,
        details: error.data?.validation_errors || [],
        feedback_id: error.data?.feedback_id,
      })

    } finally {
      busyRef.current = false
      setManualLoading(false)
    }
  }

  function clearFile() {
    if (busyRef.current) return

    parseVersion.current += 1

    setFile(null)
    setPreview([])
    setCsvError('')
    setBulkError(null)
    setBulkResult(null)
    setParsing(false)

    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  function handleFile(selectedFile) {
    if (!selectedFile || busyRef.current) return

    const version = ++parseVersion.current

    setFile(null)
    setPreview([])
    setCsvError('')
    setBulkError(null)
    setBulkResult(null)
    setParsing(false)

    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }

    if (!selectedFile.name.toLowerCase().endsWith('.csv')) {
      setCsvError('Please select a CSV file.')
      return
    }

    if (selectedFile.size > MAX_FILE_SIZE) {
      setCsvError('CSV file must be smaller than 1 MB.')
      return
    }

    setFile(selectedFile)
    setParsing(true)

    Papa.parse(selectedFile, {
      header: true,
      skipEmptyLines: 'greedy',

      transformHeader: header =>
        header.trim().replace(/^\uFEFF/, '').toLowerCase(),

      complete: results => {
        if (version !== parseVersion.current) return

        setParsing(false)

        const fields = results.meta.fields || []

        if (!fields.includes('raw_feedback')) {
          setCsvError(
            'Missing required column: raw_feedback.'
          )
          return
        }

        if (
          results.meta.renamedHeaders &&
          Object.keys(results.meta.renamedHeaders).length
        ) {
          setCsvError(
            'Duplicate column names found in CSV.'
          )
          return
        }

        if (results.errors.length > 0) {
          setCsvError(
            `CSV parsing error: ${results.errors[0].message}`
          )
          return
        }

        if (!results.data.length) {
          setCsvError('The CSV file contains no feedback records.')
          return
        }

        if (results.data.length > MAX_RECORDS) {
          setCsvError(
            `This file contains ${results.data.length} records. Maximum allowed per import is ${MAX_RECORDS}.`
          )
          return
        }

        setPreview(validateRows(results.data))
      },

      error: error => {
        if (version !== parseVersion.current) return

        setParsing(false)
        setCsvError(
          error.message || 'Unable to read CSV file.'
        )
      },
    })
  }

  async function submitBulk() {
    if (
      IS_PUBLIC_DEMO ||
      busyRef.current ||
      parsing ||
      !preview.length ||
      !validCount ||
      bulkResult
    ) return

    busyRef.current = true
    setImporting(true)
    setBulkError(null)

    try {
      // Send all previewed records so the backend
      // can independently validate and count them.
      const records = preview.map(item => item.record)

      const result = await api.importFeedback(records)

      setBulkResult(result)

    } catch (error) {
      setBulkError({
        message: error.message,
        details: error.data?.invalid_records || [],
      })

    } finally {
      busyRef.current = false
      setImporting(false)
    }
  }

  return (
    <div className="space-y-6">

      {/* Page header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Import Feedback
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Bring customer feedback into your product intelligence workspace.
          </p>
        </div>

        <Link
          to="/feedback"
          className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          View feedback
          <ArrowRight size={16} />
        </Link>
      </div>

      {IS_PUBLIC_DEMO && (
        <Notice>
          Public demo: try the form and CSV validation using synthetic data.
          Files are previewed locally in your browser; submissions are disabled.
        </Notice>
      )}

      <div className="grid items-start gap-6 xl:grid-cols-2">

        {/* Manual feedback */}
        <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-6">

          <div className="flex items-start gap-3">

            <div className="rounded-lg bg-indigo-50 p-2.5 text-indigo-600">
              <MessageSquarePlus size={21} />
            </div>

            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Manual feedback
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Capture individual customer feedback directly.
              </p>
            </div>

          </div>

          <form
            onSubmit={submitManual}
            className="space-y-5"
          >

            <div>
              <label
                htmlFor="customer-name"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Customer name
                <span className="ml-2 text-xs font-normal text-slate-400">
                  Optional
                </span>
              </label>

              <input
                id="customer-name"
                value={form.customer_name}
                onChange={event =>
                  updateForm('customer_name', event.target.value)
                }
                maxLength={150}
                disabled={busy}
                placeholder="e.g. Alex Morgan"
                className={inputClass}
              />

              <p className="mt-1.5 text-xs text-slate-400">
                Defaults to Anonymous when left empty.
              </p>
            </div>

            <div>
              <label
                htmlFor="feedback-source"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Feedback source
              </label>

              <select
                id="feedback-source"
                value={form.source}
                onChange={event =>
                  updateForm('source', event.target.value)
                }
                disabled={busy}
                className={inputClass}
              >
                {sources.map(source => (
                  <option
                    key={source.value}
                    value={source.value}
                  >
                    {source.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="raw-feedback"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Customer feedback
                <span className="ml-1 text-red-500">*</span>
              </label>

              <textarea
                id="raw-feedback"
                value={form.raw_feedback}
                onChange={event =>
                  updateForm('raw_feedback', event.target.value)
                }
                disabled={busy}
                rows={7}
                required
                minLength={5}
                maxLength={5000}
                placeholder="Describe the customer's experience, issue or feature request..."
                className={`${inputClass} resize-y`}
              />

              <div className="mt-1.5 flex justify-between text-xs text-slate-400">
                <span>Minimum 5 characters</span>
                <span>{form.raw_feedback.length}/5000</span>
              </div>
            </div>

            {manualError && (
              <Notice
                type={
                  manualError.code === 'DUPLICATE_FEEDBACK'
                    ? 'warning'
                    : 'error'
                }
              >
                <p className="font-medium">
                  {manualError.message}
                </p>

                {Array.isArray(manualError.details) &&
                  manualError.details.map((detail, index) => (
                    <p key={index} className="mt-1">
                      {typeof detail === 'string'
                        ? detail
                        : JSON.stringify(detail)}
                    </p>
                  ))}

                {manualError.feedback_id && (
                  <p className="mt-2 break-all font-mono text-[10px]">
                    Existing ID: {manualError.feedback_id}
                  </p>
                )}
              </Notice>
            )}

            {manualResult && (
              <Notice type="success">
                <p className="font-semibold">
                  Feedback submitted successfully.
                </p>

                <p className="mt-1">
                  Record saved. AI processing has been requested.
                </p>

                <p className="mt-2 break-all font-mono text-[10px]">
                  ID: {manualResult.feedback_id}
                </p>

                <Link
                  to="/feedback"
                  className="mt-2 inline-block font-medium underline"
                >
                  View feedback inbox
                </Link>
              </Notice>
            )}

            <button
              type="submit"
              disabled={
                IS_PUBLIC_DEMO ||
                busy ||
                form.raw_feedback.trim().length < 5
              }
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-3 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {manualLoading
                ? <Loader2 size={16} className="animate-spin" />
                : <Send size={16} />
              }

              {IS_PUBLIC_DEMO
                ? 'Submission disabled in demo'
                : manualLoading
                ? 'Submitting feedback...'
                : 'Submit feedback'
              }
            </button>

          </form>
        </section>

        {/* CSV import */}
        <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-6">

          <div className="flex items-start gap-3">

            <div className="rounded-lg bg-indigo-50 p-2.5 text-indigo-600">
              <FileSpreadsheet size={21} />
            </div>

            <div>
              <h2 className="text-base font-semibold text-slate-900">
                CSV import
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Upload multiple feedback records in one batch.
              </p>
            </div>

          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={event =>
              handleFile(event.target.files?.[0])
            }
          />

          <div
            onDragOver={event => {
              event.preventDefault()
              if (!busy) setDragging(true)
            }}

            onDragLeave={() => setDragging(false)}

            onDrop={event => {
              event.preventDefault()
              setDragging(false)

              if (!busy) {
                handleFile(event.dataTransfer.files?.[0])
              }
            }}

            className={`rounded-xl border-2 border-dashed p-8 text-center transition-colors ${
              dragging
                ? 'border-indigo-500 bg-indigo-50'
                : 'border-slate-300 bg-slate-50'
            }`}
          >

            <UploadCloud
              size={32}
              className="mx-auto mb-4 text-slate-400"
            />

            <p className="text-sm font-semibold text-slate-800">
              Drag and drop your CSV file
            </p>

            <p className="mt-2 text-xs text-slate-500">
              or select a file from your device
            </p>

            <button
              type="button"
              disabled={busy || parsing}
              onClick={() => fileInputRef.current?.click()}
              className="mt-4 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50"
            >
              Browse files
            </button>

            <p className="mt-4 text-xs text-slate-400">
              CSV only · Maximum 20 records · 1 MB limit
            </p>

          </div>

          {file && (
            <div className="flex items-center gap-3 rounded-lg border border-slate-200 p-3">

              <FileText
                size={21}
                className="shrink-0 text-indigo-600"
              />

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-slate-800">
                  {file.name}
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  {(file.size / 1024).toFixed(1)} KB
                  {preview.length > 0
                    ? ` · ${preview.length} records`
                    : ''}
                </p>
              </div>

              <button
                type="button"
                onClick={clearFile}
                disabled={busy}
                aria-label="Remove CSV file"
                className="rounded-md p-2 text-slate-400 hover:bg-slate-100 hover:text-red-600 disabled:opacity-50"
              >
                <X size={17} />
              </button>

            </div>
          )}

          {parsing && (
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Loader2 size={15} className="animate-spin" />
              Reading CSV file...
            </div>
          )}

          {csvError && (
            <Notice type="error">
              {csvError}
            </Notice>
          )}

          {preview.length > 0 && (
            <div className="grid grid-cols-3 gap-2">

              {[
                ['Valid', validCount, 'text-emerald-600'],
                ['Duplicates', duplicateCount, 'text-amber-600'],
                ['Invalid', invalidCount, 'text-red-600'],
              ].map(([label, value, color]) => (
                <div
                  key={label}
                  className="rounded-lg border border-slate-200 p-3"
                >
                  <p className="text-xs text-slate-500">
                    {label}
                  </p>

                  <p className={`mt-1 text-xl font-semibold ${color}`}>
                    {value}
                  </p>
                </div>
              ))}

            </div>
          )}

          {bulkError && (
            <Notice type="error">
              <p>{bulkError.message}</p>

              {bulkError.details.map((item, index) => (
                <p key={index} className="mt-1">
                  Record {item.row}: {
                    Array.isArray(item.errors)
                      ? item.errors.join(' ')
                      : String(item.errors || 'Invalid record')
                  }
                </p>
              ))}
            </Notice>
          )}

          <button
            type="button"
            onClick={submitBulk}
            disabled={
              IS_PUBLIC_DEMO ||
              busy ||
              parsing ||
              validCount === 0 ||
              !!bulkResult
            }
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-3 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {importing
              ? <Loader2 size={16} className="animate-spin" />
              : <UploadCloud size={16} />
            }

            {IS_PUBLIC_DEMO
              ? 'Import disabled in demo'
              : importing
              ? 'Importing feedback...'
              : bulkResult
                ? 'Import completed'
                : `Import feedback${validCount ? ` (${validCount} valid)` : ''}`
            }
          </button>

          <div className="border-t border-slate-200 pt-4">

            <button
              type="button"
              onClick={downloadTemplate}
              className="flex items-center gap-2 text-sm font-medium text-indigo-600 hover:text-indigo-700"
            >
              <Download size={16} />
              Download CSV template
            </button>

            <p className="mt-3 text-xs leading-relaxed text-slate-500">
              Required column: raw_feedback.
              Optional columns: customer_name and source.
              Missing sources default to csv.
            </p>

          </div>

        </section>

      </div>

      {/* CSV preview table */}
      {preview.length > 0 && (
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">

          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-5">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Import preview
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Review records before importing them into your workspace.
              </p>
            </div>

            <span className="text-xs text-slate-500">
              {preview.length} records
            </span>
          </div>

          <div className="overflow-x-auto">

            <table className="w-full min-w-[700px] text-left text-sm">

              <thead className="bg-slate-50 text-xs text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Record</th>
                  <th className="px-4 py-3 font-medium">Customer</th>
                  <th className="px-4 py-3 font-medium">Source</th>
                  <th className="px-4 py-3 font-medium">Feedback</th>
                  <th className="px-4 py-3 font-medium">Validation</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">

                {preview.map(item => (
                  <tr
                    key={item.row}
                    className="align-top hover:bg-slate-50"
                  >

                    <td className="px-4 py-4 text-xs text-slate-400">
                      {item.row}
                    </td>

                    <td className="max-w-[160px] break-words px-4 py-4 text-xs font-medium text-slate-700">
                      {item.record.customer_name}
                    </td>

                    <td className="px-4 py-4 text-xs capitalize text-slate-500">
                      {item.record.source}
                    </td>

                    <td className="max-w-sm break-words px-4 py-4 text-xs leading-relaxed text-slate-700">
                      {item.record.raw_feedback || '—'}
                    </td>

                    <td className="min-w-[140px] px-4 py-4">

                      <span className={`rounded-md px-2 py-1 text-[11px] font-medium ${
                        item.status === 'valid'
                          ? 'bg-emerald-50 text-emerald-700'
                          : item.status === 'duplicate'
                            ? 'bg-amber-50 text-amber-700'
                            : 'bg-red-50 text-red-700'
                      }`}>
                        {item.status === 'valid'
                          ? 'Valid'
                          : item.status === 'duplicate'
                            ? 'Duplicate in file'
                            : 'Invalid'}
                      </span>

                      {item.errors.length > 0 && (
                        <p className="mt-2 text-[11px] leading-relaxed text-red-600">
                          {item.errors.join(' ')}
                        </p>
                      )}

                    </td>

                  </tr>
                ))}

              </tbody>
            </table>

          </div>

          <div className="border-t border-slate-200 bg-slate-50 p-4 text-xs text-slate-500">
            Preview checks file-level validation and duplicates.
            {IS_PUBLIC_DEMO
              ? 'Database duplicate checks are unavailable in public demo.'
              : 'Existing database duplicates are detected during import.'}
          </div>

        </section>
      )}

      {/* Backend import results */}
      {bulkResult && (
        <ImportSummary result={bulkResult} />
      )}

      {/* Processing explanation */}
      <section className="rounded-xl border border-slate-200 bg-white p-5">

        <h2 className="text-sm font-semibold text-slate-900">
          What happens after submission?
        </h2>

        <p className="mt-1 text-xs text-slate-500">
          Accepted feedback enters the automated intelligence pipeline.
        </p>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">

          {[
            ['01', 'Validation', 'Check required fields and duplicates.'],
            ['02', 'AI analysis', 'Classify sentiment, category and severity.'],
            ['03', 'Clustering', 'Group semantically similar feedback.'],
            ['04', 'Prioritization', 'Update evidence-based priority rankings.'],
          ].map(([number, title, description]) => (
            <div
              key={number}
              className="rounded-lg border border-slate-200 p-4"
            >
              <span className="text-xs font-semibold text-indigo-600">
                {number}
              </span>

              <h3 className="mt-2 text-sm font-medium text-slate-800">
                {title}
              </h3>

              <p className="mt-2 text-xs leading-relaxed text-slate-500">
                {description}
              </p>
            </div>
          ))}

        </div>

        <div className="mt-4">
          <Notice>
            Processing is asynchronous. Records may remain pending
            if AI service limits are reached. Check Feedback Inbox
            for the latest processing status.
          </Notice>
        </div>

      </section>

    </div>
  )
}
