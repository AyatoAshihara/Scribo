import { useParams } from 'react-router-dom'

/**
 * Problem Detail Page
 * Displays a specific problem and allows users to solve it
 * Route params: examType, problemId
 */
export default function ProblemDetailPage() {
  const { examType, problemId } = useParams<{ examType: string; problemId: string }>()
  
  return (
    <div>
      <h1 className="text-accent">Problem Detail</h1>
      <p>Exam Type: {examType}</p>
      <p>Problem ID: {problemId}</p>
    </div>
  )
}
