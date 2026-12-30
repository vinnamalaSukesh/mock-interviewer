/** The running interview. For now it only shows the opening message; answering comes with /chat. */
function Interview({ interview }) {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold text-gray-900">
          {interview.config.type === 'hr' ? 'HR interview' : 'Technical interview'}
        </h1>
        <a href="#/" className="shrink-0 rounded-lg px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100">
          Leave
        </a>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-5">
        <p className="text-sm font-medium text-gray-500">Interviewer</p>
        <p className="mt-1 whitespace-pre-line text-gray-900">{interview.message}</p>
      </div>

      <p className="text-sm text-gray-500">Answering isn't available yet.</p>
    </div>
  )
}

export default Interview
