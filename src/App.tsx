import { HashRouter, Route, Routes } from 'react-router-dom'
import { Shell } from './components/Shell'
import { HomePage } from './pages/HomePage'
import { LearnPage, LearningPathPage } from './pages/LearnPages'
import { MapPage, NodePage, NotFound } from './pages/MapPages'
import { TeardownPage } from './pages/TeardownPage'
import { OpportunityDetailPage, OpportunityListPage } from './pages/OpportunityPages'
import { CompanyPage, WorkspacePage, ComparePage, MethodologyPage } from './pages/SupportPages'

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Shell />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/learn" element={<LearnPage />} />
          <Route path="/learn/:pathId" element={<LearningPathPage />} />
          <Route path="/map" element={<MapPage />} />
          <Route path="/map/:nodeId" element={<NodePage />} />
          <Route path="/teardown" element={<TeardownPage />} />
          <Route path="/opportunities" element={<OpportunityListPage />} />
          <Route path="/opportunities/:id" element={<OpportunityDetailPage />} />
          <Route path="/company/:id" element={<CompanyPage />} />
          <Route path="/workspace" element={<WorkspacePage />} />
          <Route path="/compare" element={<ComparePage />} />
          <Route path="/methodology" element={<MethodologyPage />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </HashRouter>
  )
}
