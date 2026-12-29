import { useState } from 'react'
import Card from '../components/Card.jsx'
import FocusScores from '../components/FocusScores.jsx'
import InterviewHistory from '../components/InterviewHistory.jsx'
import ScoreTrend from '../components/ScoreTrend.jsx'
import StartInterview from '../components/StartInterview.jsx'
import { FOCUS_LABELS, mockInterviews } from '../data/mockData.js'
import { average, formatDate, formatScore, scoresByFocus } from '../utils/stats.js'

function StatTile({ label, value, note }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-gray-900">{value}</p>
      <p className="mt-1 text-sm text-gray-500">{note}</p>
    </div>
  )
}

function AreaTile({ label, area }) {
  if (!area) return <StatTile label={label} value="–" note="No data yet" />
  return <StatTile label={label} value={FOCUS_LABELS[area.focus]} note={`${formatScore(area.score)} average`} />
}

function Dashboard() {
  const [config, setConfig] = useState(null)

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <h1 className="text-2xl font-semibold text-gray-900">Dashboard</h1>
        <span className="mr-auto text-xs text-gray-500">Sample data</span>
        {/* TODO: open the interview screen with this config once it exists. */}
        <StartInterview onStart={setConfig} />
      </div>

      <p role="status" className="rounded-lg bg-blue-50 px-4 py-3 text-sm text-blue-900 empty:hidden">
        {config &&
          `Your ${config.type === 'hr' ? 'HR' : 'technical'} interview is set up, but the interview screen isn't built yet.`}
      </p>

      <Analysis interviews={mockInterviews} />
    </div>
  )
}

function Analysis({ interviews }) {
  if (!interviews.length) {
    return <p className="py-20 text-center text-gray-500">No interviews yet. Your results will appear here.</p>
  }

  const latest = interviews.at(-1)
  const focusScores = scoresByFocus(interviews)
  const weakest = focusScores[0]
  const strongest = focusScores.at(-1)
  const recentImprovements = interviews.slice(-3).reverse().flatMap((i) => i.improvements)

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatTile
          label="Average score"
          value={`${formatScore(average(interviews.map((i) => i.overall_score)))} / 10`}
          note={`Across ${interviews.length} ${interviews.length === 1 ? 'interview' : 'interviews'}`}
        />
        <StatTile
          label="Latest score"
          value={`${latest.overall_score} / 10`}
          note={`${FOCUS_LABELS[latest.focus]}, ${formatDate(latest.date)}`}
        />
        <AreaTile label="Strongest area" area={strongest} />
        <AreaTile label="Weakest area" area={weakest} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card title="Score over time" subtitle="Overall score per interview, out of 10" className="lg:col-span-2">
          <ScoreTrend interviews={interviews} />
        </Card>
        <Card title="Score by area" subtitle="Average out of 10, weakest first">
          <FocusScores scores={focusScores} />
        </Card>
      </div>

      <Card title="What to work on" subtitle="From your last 3 interviews">
        <ul className="list-disc space-y-2 pl-5 text-sm text-gray-700">
          {recentImprovements.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </Card>

      <Card title="Past interviews" subtitle="Select one to see its feedback">
        <InterviewHistory interviews={interviews} />
      </Card>
    </div>
  )
}

export default Dashboard
