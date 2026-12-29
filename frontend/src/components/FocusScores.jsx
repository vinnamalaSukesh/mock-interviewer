import { FOCUS_LABELS } from '../data/mockData.js'
import { formatScore } from '../utils/stats.js'

/** Horizontal bars of average score per focus area. */
function FocusScores({ scores }) {
  return (
    <ul className="space-y-3">
      {scores.map(({ focus, score, count }) => (
        <li key={focus} title={`${count} ${count === 1 ? 'interview' : 'interviews'}`}>
          <div className="flex justify-between text-sm">
            <span className="text-gray-700">{FOCUS_LABELS[focus]}</span>
            <span className="font-medium text-gray-900 tabular-nums">{formatScore(score)}</span>
          </div>
          <div className="mt-1 h-2 rounded-r bg-[#cce3fd]">
            <div className="h-full rounded-r bg-[#257de0]" style={{ width: `${score * 10}%` }} />
          </div>
        </li>
      ))}
    </ul>
  )
}

export default FocusScores
