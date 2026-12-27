
const STORAGE_KEY = 'signalstack_conversations_v1'

export function getConversations() {
  try {
    const data = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || '[]'
    )

    return Array.isArray(data) ? data : []
  } catch {
    return []
  }
}

export function getConversation(id) {
  return getConversations().find(
    conversation => conversation.id === id
  ) || null
}

export function saveConversation(conversation) {
  const conversations = getConversations()

  const updated = [
    conversation,
    ...conversations.filter(
      item => item.id !== conversation.id
    ),
  ]

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(updated)
  )

  return updated
}

export function deleteConversation(id) {
  const updated = getConversations().filter(
    conversation => conversation.id !== id
  )

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(updated)
  )

  return updated
}

export function createConversation(question) {
  const now = new Date().toISOString()

  return {
    id: crypto.randomUUID(),
    title: question.slice(0, 65),
    messages: [],
    created_at: now,
    updated_at: now,
  }
}
