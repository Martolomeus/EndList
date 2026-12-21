const BASE_URL = '/api'

async function request(path, options = {}) {
  const response = await fetch(BASE_URL + path, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`)
  }
  // 204 No Content (delete) has no body to parse
  return response.status === 204 ? null : response.json()
}

export const api = {
  list: () => request('/tasks'),
  create: (task) => request('/tasks', { method: 'POST', body: JSON.stringify(task) }),
  update: (id, task) => request(`/tasks/${id}`, { method: 'PUT', body: JSON.stringify(task) }),
  complete: (id) => request(`/tasks/${id}/complete`, { method: 'POST' }),
  uncomplete: (id) => request(`/tasks/${id}/uncomplete`, { method: 'POST' }),
  remove: (id) => request(`/tasks/${id}`, { method: 'DELETE' }),
}

export const labelApi = {
  list: () => request('/labels'),
  create: (label) => request('/labels', { method: 'POST', body: JSON.stringify(label) }),
  update: (id, label) => request(`/labels/${id}`, { method: 'PUT', body: JSON.stringify(label) }),
  remove: (id) => request(`/labels/${id}`, { method: 'DELETE' }),
}
