import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom'
import './index.css'
import { AuthProvider, useAuth } from './AuthContext'
import Layout from './components/Layout'
import Landing from './pages/Landing'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Discover from './pages/Discover'
import Student from './pages/Student'
import Swaps from './pages/Swaps'
import Chat from './pages/Chat'
import Profile from './pages/Profile'

function Members() {
  const { user } = useAuth()
  return user ? <Outlet /> : <Navigate to="/login" replace />
}
function Guests() {
  const { user } = useAuth()
  return user ? <Navigate to="/discover" replace /> : <Outlet />
}
function App() {
  if (useAuth().loading) return <p className="grid min-h-dvh place-items-center text-soft">Loading...</p>
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Landing />} />
        <Route element={<Guests />}>
          <Route path="login" element={<Login />} />
          <Route path="signup" element={<Signup />} />
        </Route>
        <Route element={<Members />}>
          <Route path="discover" element={<Discover />} />
          <Route path="students/:id" element={<Student />} />
          <Route path="swaps" element={<Swaps />} />
          <Route path="swaps/:id" element={<Chat />} />
          <Route path="profile" element={<Profile />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)
