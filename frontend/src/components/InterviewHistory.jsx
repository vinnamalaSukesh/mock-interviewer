import { FOCUS_LABELS } from '../data/mockData.js'
import { formatDate } from '../utils/stats.js'

function FeedbackList({ title, items }) {
  return (
    <div>
      <h3 className="font-medium text-gray-900">{title}</h3>
      <ul className="mt-1 list-disc space-y-1 pl-5">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  )
}

/** Past interviews, newest first. Each row expands to show its feedback. */
function InterviewHistory({ interviews }) {
  return (
    <div className="divide-y divide-gray-200">
      {interviews.toReversed().map((interview) => (
        <details key={interview.id} className="group">
          <summary className="flex cursor-pointer list-none items-center gap-4 py-3 hover:bg-gray-50 [&::-webkit-details-marker]:hidden">
            <span className="w-14 shrink-0 text-sm text-gray-500">{formatDate(interview.date)}</span>
            <span className="flex-1 font-medium text-gray-900">{FOCUS_LABELS[interview.focus]}</span>
            <span className="hidden text-sm text-gray-500 sm:block">{interview.duration_min} min</span>
            <span className="w-14 text-right text-sm font-semibold text-gray-900 tabular-nums">
              {interview.overall_score} / 10
            </span>
            <svg
              viewBox="0 0 20 20"
              className="size-4 shrink-0 text-gray-400 transition-transform group-open:rotate-180"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path d="m5 8 5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </summary>

          <div className="space-y-4 pb-5 text-sm text-gray-600">
            <p>{interview.summary}</p>
            <div className="grid gap-4 sm:grid-cols-2">
              <FeedbackList title="Strengths" items={interview.strengths} />
              <FeedbackList title="To improve" items={interview.improvements} />
            </div>
            <div>
              <h3 className="font-medium text-gray-900">Questions</h3>
              <ul className="mt-2 space-y-3">
                {interview.questions.map((q) => (
                  <li key={q.question} className="flex justify-between gap-4 rounded-lg bg-gray-50 p-3">
                    <div>
                      <p className="text-gray-900">{q.question}</p>
                      <p className="mt-1">{q.feedback}</p>
                    </div>
                    <span className="shrink-0 font-medium text-gray-900 tabular-nums">{q.score} / 10</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </details>
      ))}
    </div>
  )
}

export default InterviewHistory
