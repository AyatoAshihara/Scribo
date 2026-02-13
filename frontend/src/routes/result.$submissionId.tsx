import { useParams } from 'react-router-dom'

/**
 * Result Page
 * Displays results and feedback for a submission
 * Route params: submissionId
 */
export default function ResultPage() {
  const { submissionId } = useParams<{ submissionId: string }>()
  
  return (
    <div>
      <h1 className="text-accent">Results</h1>
      <p>Submission ID: {submissionId}</p>
    </div>
  )
}
