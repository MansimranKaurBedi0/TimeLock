import { useContext } from 'react'
import { apiRequest } from '../api.js'
import VerifyBanner from '../components/VerifyBanner.jsx'
import { AuthContext } from '../context/AuthContext.jsx'

const Dashboard = () => {
  const { user, setUser } = useContext(AuthContext)

  const handleLogout = async () => {
    await apiRequest('/auth/logout', 'POST')
    setUser(null)
  }

  return (
    <div>
      <nav>
        <h2>⏳ Time Lock</h2>
        <button onClick={handleLogout}>Log out</button>
      </nav>
      <div className="dashboard">
        {!user.emailVerified && <VerifyBanner />}
        <h1>Hello, {user.name}</h1>
        <p>You have no capsules yet.</p>
      </div>
    </div>
  )
}

export default Dashboard
