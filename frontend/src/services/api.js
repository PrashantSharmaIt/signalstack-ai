
const API_BASE = '/api'

async function request(endpoint, options = {}) {
  let response

  try {
    response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    })
  } catch {
    const error = new Error(
      'Unable to connect to SignalStack backend. Make sure n8n is running.'
    )

    error.code = 'NETWORK_ERROR'
    throw error
  }

  const data = await response.json().catch(() => null)

  if (!response.ok || !data || data.success === false) {
    const error = new Error(
      data?.error ||
      data?.message ||
      `Request failed (${response.status})`
    )

    error.status = response.status
    error.code = data?.error_code || 'REQUEST_FAILED'
    error.data = data

    throw error
  }

  return data
}

export const api = {

  // Overview dashboard
  getDashboard: () =>
    request('/product-dashboard'),

  // Dashboard analytics
  getDashboardAnalytics: () =>
    request('/dashboard-analytics'),

  // Feedback inbox
  getFeedback: () =>
    request('/feedback-inbox'),

  // Manual feedback submission
  submitFeedback: (feedback) =>
    request('/feedback-ingestion', {
      method: 'POST',
      body: JSON.stringify(feedback),
    }),

  // Bulk CSV import
  importFeedback: (feedback) =>
    request('/bulk-feedback-ingestion', {
      method: 'POST',
      body: JSON.stringify({ feedback }),
    }),

  // AI Copilot
  askCopilot: (question) =>
    request('/product-copilot', {
      method: 'POST',
      body: JSON.stringify({ question }),
    }),

  // Processing logs
  getProcessingLogs: () =>
    request('/processing-logs'),

}
