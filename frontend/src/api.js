const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8000'

/** Calls the backend and returns its JSON. Throws an Error with a readable message. */
async function request(path, options) {
  let res
  try {
    res = await fetch(`${BASE_URL}${path}`, options)
  } catch {
    throw new Error("Can't reach the backend. Is it running?")
  }
  const data = await res.json().catch(() => null)
  if (!res.ok) {
    throw new Error(typeof data?.detail === 'string' ? data.detail : `Request failed (${res.status})`)
  }
  return data
}

function post(path, body, signal) {
  return request(path, {
    method: 'POST',
    signal,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

export const getProfile = () => request('/profile')

export const saveProfile = (profile) => post('/save-profile', profile)

/** Starts a new interview. Returns { message }, the interviewer's opening message. */
export const startInterview = (config, signal) => post('/start-interview', config, signal)
