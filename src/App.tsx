import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import RequireAdmin from './components/RequireAdmin'
import RequireSession from './components/RequireSession'
import { AuthProvider } from './contexts/AuthProvider'
import { BackendProvider } from './contexts/BackendProvider'
import AuthenticatedLayout from './layouts/AuthenticatedLayout'
import BriefingsPage from './pages/BriefingsPage'
import ChatPage from './pages/ChatPage'
import LoginPage from './pages/LoginPage'
import UserManagementPage from './pages/UserManagementPage'
import './App.css'

function App() {
  return (
    <BrowserRouter>
      <BackendProvider>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route element={<RequireSession />}>
              <Route element={<AuthenticatedLayout />}>
                <Route path="/chat" element={<ChatPage />} />
                <Route path="/briefings" element={<BriefingsPage />} />
                <Route element={<RequireAdmin />}>
                  <Route path="/admin/users" element={<UserManagementPage />} />
                </Route>
              </Route>
            </Route>
            <Route path="/" element={<Navigate to="/chat" replace />} />
            <Route path="*" element={<Navigate to="/chat" replace />} />
          </Routes>
        </AuthProvider>
      </BackendProvider>
    </BrowserRouter>
  )
}

export default App
