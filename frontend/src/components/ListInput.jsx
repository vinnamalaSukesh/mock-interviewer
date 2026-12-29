import { useState } from 'react'

/** Edits a list of strings. Enter adds an item, and so does leaving the field. */
function ListInput({ id, items, onChange, placeholder, splitOnComma = false }) {
  const [draft, setDraft] = useState('')

  function addDraft() {
    const added = (splitOnComma ? draft.split(',') : [draft]).map((s) => s.trim()).filter(Boolean)
    if (added.length) onChange([...new Set([...items, ...added])])
    setDraft('')
  }

  return (
    <div>
      <input
        id={id}
        value={draft}
        placeholder={placeholder}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={addDraft}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
            e.preventDefault() // don't submit the form
            addDraft()
          }
        }}
        className="field"
      />
      {items.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-2">
          {items.map((item) => (
            <li key={item} className="flex items-center gap-1 rounded-2xl bg-gray-100 py-1 pr-1.5 pl-3 text-sm text-gray-700">
              <span className="min-w-0 wrap-anywhere">{item}</span>
              <button
                type="button"
                aria-label={`Remove ${item}`}
                onClick={() => onChange(items.filter((i) => i !== item))}
                className="size-5 shrink-0 cursor-pointer rounded-full leading-none text-gray-500 hover:bg-gray-200 hover:text-gray-900"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default ListInput
