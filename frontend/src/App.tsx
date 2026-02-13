import { QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { Routes, Route } from 'react-router-dom'
import { queryClient } from './lib/queryClient'

// Route components
import ProblemListPage from './routes/index'
import ProblemDetailPage from './routes/exam.$examType.$problemId'
import ResultPage from './routes/result.$submissionId'
import ModulesPage from './routes/modules'
import DesignsPage from './routes/designs'
import PlaygroundPage from './routes/playground'
import NotFoundPage from './routes/404'

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Routes>
        <Route path="/" element={<ProblemListPage />} />
        <Route path="/exam/:examType/:problemId" element={<ProblemDetailPage />} />
        <Route path="/result/:submissionId" element={<ResultPage />} />
        <Route path="/modules" element={<ModulesPage />} />
        <Route path="/designs" element={<DesignsPage />} />
        <Route path="/playground" element={<PlaygroundPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>

      {import.meta.env.DEV && (
        <ReactQueryDevtools initialIsOpen={false} />
      )}
    </QueryClientProvider>
  )
}

export default App
