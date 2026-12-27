
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom'

import AppLayout from './components/layout/AppLayout.jsx'

import Overview from './pages/Overview.jsx'
import FeedbackInbox from './pages/FeedbackInbox.jsx'
import IssueClusters from './pages/IssueClusters.jsx'
import Prioritization from './pages/Prioritization.jsx'
import AICopilot from './pages/AICopilot.jsx'
import ImportFeedback from './pages/ImportFeedback.jsx'
import ProcessingLogs from './pages/ProcessingLogs.jsx'
import Settings from './pages/Settings.jsx'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>

          <Route index element={<Overview />} />

          <Route path="/feedback" element={<FeedbackInbox />} />

          <Route path="/clusters" element={<IssueClusters />} />

          <Route path="/priorities" element={<Prioritization />} />

          <Route path="/copilot">
            <Route index element={<AICopilot />} />
            <Route
              path="chat/:conversationId"
              element={<AICopilot />}
            />
          </Route>

          <Route path="/import" element={<ImportFeedback />} />

          <Route path="/logs" element={<ProcessingLogs />} />

          <Route path="/settings" element={<Settings />} />

          <Route path="*" element={<Navigate to="/" replace />} />

        </Route>
      </Routes>
    </BrowserRouter>
  )
}
