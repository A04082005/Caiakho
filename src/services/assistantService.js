export async function sendAssistantMessage(message, receipt = null) {
  const headers = {}
  let body

  if (receipt) {
    body = new FormData()
    body.append('message', message)
    body.append('receipt', receipt)
  } else {
    headers['Content-Type'] = 'application/json'
    body = JSON.stringify({ message })
  }

  const response = await fetch('/api/assistant', {
    method: 'POST',
    headers,
    body,
  })

  if (!response.ok) {
    throw new Error('The assistant service is unavailable right now.')
  }

  const result = await response.json()
  if (typeof result.reply !== 'string' || !result.reply.trim()) {
    throw new Error('The assistant returned an empty reply.')
  }

  return result.reply.trim()
}
