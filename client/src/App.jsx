import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router'
import AuthProvider from './context/AuthProvider.jsx'
import { useAuth } from './context/auth.js'
import Dashboard from './pages/Dashboard.jsx'
import ForgotPassword from './pages/ForgotPassword.jsx'
import Login from './pages/Login.jsx'
import ResetPassword from './pages/ResetPassword.jsx'
import Signup from './pages/Signup.jsx'
import VerifyEmail from './pages/VerifyEmail.jsx'

function MembersOnly() {
  return useAuth().user ? <Outlet /> : <Navigate to="/login" replace />
}

function VisitorsOnly() {
  return useAuth().user ? <Navigate to="/" replace /> : <Outlet />
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<MembersOnly />}>
            <Route index element={<Dashboard />} />
          </Route>
          <Route element={<VisitorsOnly />}>
            <Route path="login" element={<Login />} />
            <Route path="signup" element={<Signup />} />
            <Route path="forgot-password" element={<ForgotPassword />} />
          </Route>
          <Route path="verify-email" element={<VerifyEmail />} />
          <Route path="reset-password" element={<ResetPassword />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
