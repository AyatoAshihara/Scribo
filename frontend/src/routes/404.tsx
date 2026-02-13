import { useNavigate } from 'react-router-dom'

/**
 * Not Found Page
 * Displayed when user navigates to a route that doesn't exist
 */
export default function NotFoundPage() {
  const navigate = useNavigate()
  
  return (
    <div>
      <h1 className="text-accent">404 - Page Not Found</h1>
      <p>The page you're looking for doesn't exist</p>
      <button 
        onClick={() => navigate('/')}
        className="mt-4 px-4 py-2 bg-accent text-white rounded"
      >
        Go Back Home
      </button>
    </div>
  )
}
