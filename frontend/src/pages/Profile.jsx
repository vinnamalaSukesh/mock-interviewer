import { useEffect, useState } from 'react'
import { getProfile, saveProfile } from '../api.js'
import Card from '../components/Card.jsx'
import ListInput from '../components/ListInput.jsx'

const LEVELS = ['Intern', 'Junior', 'Mid-level', 'Senior', 'Lead']

function Field({ id, label, hint, children }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-700">
        {label}
      </label>
      <div className="mt-1">{children}</div>
      {hint && <p className="mt-1 text-xs text-gray-500">{hint}</p>}
    </div>
  )
}

/** Loads the profile first, so the form can never save blanks over it. */
function Profile() {
  const [profile, setProfile] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    getProfile().then(setProfile, (e) => setError(e.message))
  }, [])

  if (profile) return <ProfileForm initialProfile={profile} />
  return (
    <p role="status" className="py-20 text-center text-gray-500">
      {error ? `Couldn't load your profile. ${error}` : 'Loading your profile…'}
    </p>
  )
}

function ProfileForm({ initialProfile }) {
  const [profile, setProfile] = useState(initialProfile)
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState('')

  function update(name, value) {
    setProfile((current) => ({ ...current, [name]: value }))
    setStatus('Unsaved changes')
  }

  // Props shared by the plain text and select inputs.
  const bind = (name) => ({
    id: name,
    value: profile[name],
    onChange: (e) => update(name, e.target.value),
    className: 'field',
  })

  // Props shared by the list inputs.
  const bindList = (name) => ({
    id: name,
    items: profile[name],
    onChange: (items) => update(name, items),
  })

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    setStatus('Saving…')
    try {
      await saveProfile(profile)
      // Leave "Unsaved changes" alone if something was edited while saving.
      setStatus((current) => (current === 'Saving…' ? 'Saved' : current))
    } catch (err) {
      setStatus(`Couldn't save. ${err.message}`)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Save stays at the top: adding a list item shifts the page, which would move a button below it mid-click. */}
      <div className="sticky top-0 z-10 -mx-4 flex items-center gap-4 bg-gray-50 px-4 py-3">
        <h1 className="text-2xl font-semibold text-gray-900">Profile</h1>
        <p role="status" className="ml-auto text-right text-sm text-gray-500">
          {status}
        </p>
        <button
          type="submit"
          disabled={saving}
          className="shrink-0 cursor-pointer rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700 disabled:cursor-default disabled:bg-gray-400"
        >
          Save
        </button>
      </div>
      <p className="text-sm text-gray-500">These details will shape the questions in your mock interviews.</p>

      <Card title="About you">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="name" label="Name">
            <input {...bind('name')} autoComplete="name" />
          </Field>
          <Field id="experience" label="Experience">
            <input {...bind('experience')} required placeholder="2 years as a backend developer" />
          </Field>
          <div className="sm:col-span-2">
            <Field id="stack" label="Main stack">
              <input {...bind('stack')} required placeholder="Python, FastAPI, MongoDB" />
            </Field>
          </div>
        </div>
      </Card>

      <Card title="What I'm preparing for">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="targetRole" label="Target roles">
            <input {...bind('targetRole')} required placeholder="Backend Engineer, Full-stack Engineer" />
          </Field>
          <Field id="level" label="Target level">
            <select {...bind('level')}>
              {LEVELS.map((level) => (
                <option key={level}>{level}</option>
              ))}
            </select>
          </Field>
          <Field id="targetCTC" label="Target package">
            <input {...bind('targetCTC')} placeholder="₹18–25 LPA" />
          </Field>
          <Field id="targetDate" label="Interviewing by">
            <input {...bind('targetDate')} placeholder="March 2027" />
          </Field>
          <div className="sm:col-span-2">
            <Field id="targetCompanies" label="Target companies" hint="Names or types of company.">
              <input {...bind('targetCompanies')} placeholder="Product startups, fintech" />
            </Field>
          </div>
        </div>
      </Card>

      <Card title="Skills and projects">
        <div className="space-y-5">
          <Field id="skills" label="Skills" hint="Press Enter to add. Separate several with commas.">
            <ListInput {...bindList('skills')} splitOnComma placeholder="Redis, Docker, REST APIs" />
          </Field>
          <Field id="weakAreas" label="Weak areas" hint="The interviewer spends extra time on these.">
            <ListInput {...bindList('weakAreas')} splitOnComma placeholder="System design, DSA" />
          </Field>
          <Field id="highlights" label="Work and projects" hint="Add one at a time. The interviewer asks about these by name.">
            <ListInput {...bindList('highlights')} placeholder="Built an order tracking API with FastAPI and Redis" />
          </Field>
        </div>
      </Card>

    </form>
  )
}

export default Profile
