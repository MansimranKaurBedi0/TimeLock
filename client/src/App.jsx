import { useContext } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { AuthContext } from './context/AuthContext.jsx'
import Capsule from './pages/Capsule.jsx'
import CreateCapsule from './pages/CreateCapsule.jsx'
import Dashboard from './pages/Dashboard.jsx'
import ForgotPassword from './pages/ForgotPassword.jsx'
import Login from './pages/Login.jsx'
import OpenWithCode from './pages/OpenWithCode.jsx'
import ResetPassword from './pages/ResetPassword.jsx'
import Signup from './pages/Signup.jsx'
import VerifyEmail from './pages/VerifyEmail.jsx'

const App = () => {
  const { user } = useContext(AuthContext)

  return (
    <BrowserRouter>
      <Routes>
        {/* only logged in users can see these pages */}
        <Route path="/" element={user ? <Dashboard /> : <Navigate to="/login" />} />
        <Route path="/create" element={user ? <CreateCapsule /> : <Navigate to="/login" />} />
        <Route path="/capsules/:id" element={user ? <Capsule /> : <Navigate to="/login" />} />
        <Route path="/login" element={user ? <Navigate to="/" /> : <Login />} />
        <Route path="/signup" element={user ? <Navigate to="/" /> : <Signup />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
        <Route path="/open/:id" element={<OpenWithCode />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
