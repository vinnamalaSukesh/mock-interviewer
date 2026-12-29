import { FOCUS_LABELS } from '../data/mockData.js'
import { formatDate } from '../utils/stats.js'

const TICKS = [10, 5, 0]

/** Line chart of overall scores, one point per interview (oldest first). */
function ScoreTrend({ interviews }) {
  const slot = 100 / interviews.length
  const points = interviews.map((interview, i) => ({
    ...interview,
    x: slot * (i + 0.5),
    y: 100 - interview.overall_score * 10,
  }))

  return (
    <div className="flex gap-3 pt-2 pb-6">
      <div className="relative h-48 w-4 text-right text-xs text-gray-500 tabular-nums" aria-hidden="true">
        {TICKS.map((tick) => (
          <span key={tick} className="absolute right-0 -translate-y-1/2" style={{ top: `${100 - tick * 10}%` }}>
            {tick}
          </span>
        ))}
      </div>

      <div className="relative h-48 flex-1">
        {TICKS.map((tick) => (
          <div key={tick} className="absolute inset-x-0 border-t border-gray-200" style={{ top: `${100 - tick * 10}%` }} />
        ))}

        <svg className="absolute inset-0 size-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <polyline
            points={points.map((p) => `${p.x},${p.y}`).join(' ')}
            fill="none"
            stroke="#257de0"
            strokeWidth="2"
            strokeLinejoin="round"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        {points.map((p, i) => {
          const isLast = i === points.length - 1
          const tooltipSide = i === 0 ? 'left-0' : isLast ? 'right-0' : 'left-1/2 -translate-x-1/2'
          return (
            <div
              key={p.id}
              tabIndex={0}
              role="img"
              aria-label={`${formatDate(p.date)}, ${FOCUS_LABELS[p.focus]}: ${p.overall_score} out of 10`}
              className="group absolute inset-y-0 outline-none"
              style={{ left: `${p.x - slot / 2}%`, width: `${slot}%` }}
            >
              <div className="absolute inset-y-0 left-1/2 hidden w-px bg-gray-300 group-hover:block group-focus-visible:block" />
              <div
                className="absolute left-1/2 size-3 -translate-1/2 rounded-full bg-[#257de0] ring-2 ring-white"
                style={{ top: `${p.y}%` }}
              />
              {isLast && (
                <span
                  className="absolute left-1/2 -translate-x-1/2 text-sm font-semibold text-gray-900 group-hover:hidden group-focus-visible:hidden"
                  style={{ top: `calc(${p.y}% - 30px)` }}
                >
                  {p.overall_score}
                </span>
              )}
              <div
                className={`pointer-events-none absolute z-10 hidden rounded-lg bg-gray-900 px-3 py-2 text-xs whitespace-nowrap text-white group-hover:block group-focus-visible:block ${tooltipSide}`}
                style={p.y < 40 ? { top: `calc(${p.y}% + 14px)` } : { bottom: `calc(${100 - p.y}% + 14px)` }}
              >
                <p className="font-semibold">{p.overall_score} / 10</p>
                <p className="text-gray-300">{FOCUS_LABELS[p.focus]}, {formatDate(p.date)}</p>
              </div>
              {/* Every other date on phones, so labels don't collide. */}
              <span
                className={`absolute top-full left-1/2 mt-2 -translate-x-1/2 text-xs whitespace-nowrap text-gray-500 ${
                  (points.length - 1 - i) % 2 ? 'hidden sm:block' : ''
                }`}
              >
                {formatDate(p.date)}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default ScoreTrend
