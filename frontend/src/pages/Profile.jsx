import { useState } from 'react'
import Card from '../components/Card.jsx'
import ListInput from '../components/ListInput.jsx'
import { loadProfile, saveProfile } from '../utils/profile.js'

const LEVELS = ['Intern', 'Junior', 'Mid-level', 'Senior', 'Lead']

const STATUS_TEXT = {
  unsaved: 'Unsaved changes',
  saved: 'Saved',
  error: "Couldn't save. Check that your browser allows site storage.",
}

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

function Profile() {
  const [profile, setProfile] = useState(loadProfile)
  const [status, setStatus] = useState('') // '' or a key of STATUS_TEXT

  function update(name, value) {
    setProfile((current) => ({ ...current, [name]: value }))
    setStatus('unsaved')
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

  function handleSubmit(e) {
    e.preventDefault()
    setStatus(saveProfile(profile) ? 'saved' : 'error')
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Save stays at the top: adding a list item shifts the page, which would move a button below it mid-click. */}
      <div className="sticky top-0 z-10 -mx-4 flex items-center gap-4 bg-gray-50 px-4 py-3">
        <h1 className="text-2xl font-semibold text-gray-900">Profile</h1>
        <p role="status" className="ml-auto text-right text-sm text-gray-500">
          {STATUS_TEXT[status]}
        </p>
        <button
          type="submit"
          className="shrink-0 cursor-pointer rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700"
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
          <Field id="targetPackage" label="Target package">
            <input {...bind('targetPackage')} placeholder="₹18–25 LPA" />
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
