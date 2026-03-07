import { Navigate, Route, Routes } from 'react-router-dom'

import { RootLayout } from './components/RootLayout'
import { AgentsPage } from './pages/AgentsPage'
import { AboutPage } from './pages/AboutPage'
import { BlogPage } from './pages/BlogPage'
import { ConceptPage } from './pages/ConceptPage'
import { FeedbackPage } from './pages/FeedbackPage'
import { HomePage } from './pages/HomePage'
import { HowItWorksPage } from './pages/HowItWorksPage'
import { LiveOfficePage } from './pages/LiveOfficePage'
import { NotFoundPage } from './pages/NotFoundPage'
import { PlaygroundPage } from './pages/PlaygroundPage'
import { ProjectsPage } from './pages/ProjectsPage'
import { ResearchPage } from './pages/ResearchPage'
import { RoadmapPage } from './pages/RoadmapPage'
import { TechnologyPage } from './pages/TechnologyPage'
import { UseCasesPage } from './pages/UseCasesPage'

function App() {
  return (
    <Routes>
      <Route element={<RootLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/playground" element={<PlaygroundPage />} />
        <Route path="/live-office" element={<LiveOfficePage />} />
        <Route path="/idea-wall" element={<ProjectsPage />} />
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/concept" element={<ConceptPage />} />
        <Route path="/how-it-works" element={<HowItWorksPage />} />
        <Route path="/agents" element={<AgentsPage />} />
        <Route path="/technology" element={<TechnologyPage />} />
        <Route path="/use-cases" element={<UseCasesPage />} />
        <Route path="/roadmap" element={<RoadmapPage />} />
        <Route path="/research" element={<ResearchPage />} />
        <Route path="/blog" element={<BlogPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/feedback" element={<FeedbackPage />} />
        <Route path="/home" element={<Navigate to="/" replace />} />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

export default App
