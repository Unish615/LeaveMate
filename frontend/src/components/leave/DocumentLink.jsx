import { useState } from 'react'
import { getRequestDocument } from '../../api/leaves'

export default function DocumentLink({ request }) {
  const [error, setError] = useState('')
  if (!request.document_filename) return <span className="table-subtext">—</span>

  async function download() {
    setError('')
    try {
      const blob = await getRequestDocument(request.request_id)
      const href = URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = href
      anchor.download = request.document_original_name || 'leave-document'
      anchor.click()
      window.setTimeout(() => URL.revokeObjectURL(href), 1000)
    } catch (downloadError) { setError(downloadError.message) }
  }

  return <><button type="button" className="text-action" onClick={download}>Download</button>{error && <small className="table-subtext">{error}</small>}</>
}
