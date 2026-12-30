import { useEffect, useRef, useState } from 'react'
import { startInterview } from '../api.js'

const ROUNDS = [
  { type: 'intro', label: 'Introduction' },
  { type: 'dsa', label: 'DSA' },
  { type: 'projects', label: 'My projects and skills' },
  { type: 'mcq', label: 'Technical MCQs' },
]

function Minutes({ label, value, onChange, disabled }) {
  return (
    <label className="flex shrink-0 items-center gap-2 text-sm text-gray-500">
      <span className="w-18">
        <input
          type="number"
          min="1"
          max="120"
          required
          aria-label={`${label} time in minutes`}
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          className="field disabled:bg-gray-100 disabled:text-gray-400"
        />
      </span>
      min
    </label>
  )
}

/** "Start interview" button and its setup popup. Calls onStarted({ config, message }) once the backend has started it. */
function StartInterview({ onStarted }) {
  const dialogRef = useRef(null)
  const requestRef = useRef(null) // AbortController of the running request
  const [starting, setStarting] = useState(false)
  const [error, setError] = useState('')
  const [type, setType] = useState('hr')
  const [hrMinutes, setHrMinutes] = useState(20)
  const [rounds, setRounds] = useState({
    intro: { enabled: true, minutes: 5 },
    dsa: { enabled: true, minutes: 30, level: 'medium' },
    projects: { enabled: true, minutes: 20 },
    mcq: { enabled: true, minutes: 15 },
  })

  const selected = ROUNDS.filter((r) => rounds[r.type].enabled)
  const total = selected.reduce((sum, r) => sum + Number(rounds[r.type].minutes), 0)
  const noRounds = type === 'technical' && selected.length === 0

  // Leaving the page cancels a start that's still loading.
  useEffect(() => () => requestRef.current?.abort(), [])

  function updateRound(roundType, changes) {
    setRounds((current) => ({ ...current, [roundType]: { ...current[roundType], ...changes } }))
  }

  // What the backend expects:
  //   { type: 'hr', duration_min }
  //   { type: 'technical', rounds: [{ type, duration_min, level? }] }   (level: DSA only)
  function buildConfig() {
    if (type === 'hr') return { type, duration_min: Number(hrMinutes) }
    return {
      type,
      rounds: selected.map((r) => {
        const { minutes, level } = rounds[r.type]
        return { type: r.type, duration_min: Number(minutes), ...(level && { level }) }
      }),
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const controller = new AbortController()
    requestRef.current = controller
    setStarting(true)
    setError('')
    try {
      const config = buildConfig()
      const { message } = await startInterview(config, controller.signal)
      if (!controller.signal.aborted) onStarted({ config, message })
    } catch (err) {
      if (!controller.signal.aborted) setError(err.message)
    } finally {
      // After a cancel, a newer request may already be running; leave its state alone.
      if (requestRef.current === controller) setStarting(false)
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => dialogRef.current.showModal()}
        className="cursor-pointer rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700"
      >
        Start interview
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby="setup-title"
        onClose={() => {
          // Runs for both Cancel and Esc.
          requestRef.current?.abort()
          setError('')
        }}
        className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-xl bg-white p-6 text-gray-900 backdrop:bg-gray-900/50"
      >
        <form onSubmit={handleSubmit}>
          <h2 id="setup-title" className="text-lg font-semibold">
            Set up your interview
          </h2>

          <fieldset disabled={starting} className="mt-4 space-y-3 disabled:opacity-60">
            <legend className="sr-only">Interview type</legend>

            <div className="flex min-h-16 items-center justify-between gap-4 rounded-lg border border-gray-200 px-4 py-3 has-[input[type=radio]:checked]:border-blue-600">
              <label className="flex flex-1 cursor-pointer items-center gap-3 font-medium">
                <input type="radio" name="type" className="size-4" checked={type === 'hr'} onChange={() => setType('hr')} />
                HR interview
              </label>
              {type === 'hr' && <Minutes label="HR interview" value={hrMinutes} onChange={setHrMinutes} />}
            </div>

            <div className="rounded-lg border border-gray-200 px-4 py-3 has-[input[type=radio]:checked]:border-blue-600">
              <div className="flex min-h-10 items-center justify-between gap-4">
                <label className="flex flex-1 cursor-pointer items-center gap-3 font-medium">
                  <input
                    type="radio"
                    name="type"
                    className="size-4"
                    checked={type === 'technical'}
                    onChange={() => setType('technical')}
                  />
                  Technical interview
                </label>
                {type === 'technical' && <span className="text-sm text-gray-500">{total} min total</span>}
              </div>

              {type === 'technical' && (
                <fieldset className="mt-2 space-y-3 border-t border-gray-200 pt-3">
                  <legend className="sr-only">Rounds</legend>
                  {ROUNDS.map((r) => {
                    const round = rounds[r.type]
                    return (
                      <div key={r.type}>
                        <div className="flex items-center justify-between gap-4">
                          <label className="flex flex-1 cursor-pointer items-center gap-3 text-sm">
                            <input
                              type="checkbox"
                              className="size-4 shrink-0"
                              checked={round.enabled}
                              onChange={(e) => updateRound(r.type, { enabled: e.target.checked })}
                            />
                            {r.label}
                          </label>
                          <Minutes
                            label={r.label}
                            value={round.minutes}
                            disabled={!round.enabled}
                            onChange={(minutes) => updateRound(r.type, { minutes })}
                          />
                        </div>
                        {r.type === 'dsa' && round.enabled && (
                          <div role="radiogroup" aria-label="DSA level" className="mt-2 ml-7 flex flex-wrap gap-4 text-sm text-gray-700">
                            {['easy', 'medium', 'hard'].map((level) => (
                              <label key={level} className="flex cursor-pointer items-center gap-2 capitalize">
                                <input
                                  type="radio"
                                  name="dsa-level"
                                  checked={round.level === level}
                                  onChange={() => updateRound('dsa', { level })}
                                />
                                {level}
                              </label>
                            ))}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </fieldset>
              )}
            </div>
          </fieldset>

          {error && (
            <p role="alert" className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">
              {error}
            </p>
          )}

          <div className="mt-6 flex items-center justify-end gap-3">
            <p role="status" className="mr-auto text-sm text-gray-500">
              {starting ? 'Preparing your interviewer…' : noRounds && 'Select at least one round.'}
            </p>
            <button
              type="button"
              onClick={() => dialogRef.current.close()}
              className="cursor-pointer rounded-lg px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={noRounds || starting}
              className="cursor-pointer rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700 disabled:cursor-not-allowed disabled:bg-gray-300"
            >
              Start
            </button>
          </div>
        </form>
      </dialog>
    </>
  )
}

export default StartInterview
