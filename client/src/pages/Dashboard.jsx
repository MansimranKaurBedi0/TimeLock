import { useContext, useEffect, useState } from 'react'
import { Link } from 'react-router'
import { apiRequest } from '../api.js'
import CapsuleCard from '../components/CapsuleCard.jsx'
import Navbar from '../components/Navbar.jsx'
import VerifyBanner from '../components/VerifyBanner.jsx'
import { AuthContext } from '../context/AuthContext.jsx'

const Dashboard = () => {
  const { user } = useContext(AuthContext)
  const [capsules, setCapsules] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const getCapsules = async () => {
      try {
        const data = await apiRequest('/capsules')
        setCapsules(data.capsules)
      } catch (err) {
        setError(err.message)
      }
      setLoading(false)
    }

    getCapsules()
  }, [])

  return (
    <div>
      <Navbar />
      <div className="page">
        {!user.emailVerified && <VerifyBanner />}

        <div className="page-header">
          <h1>Hello, {user.name}</h1>
          {user.emailVerified && (
            <Link to="/create" className="button">
              New capsule
            </Link>
          )}
        </div>

        {loading && <p>Loading...</p>}
        {error && <p className="error">{error}</p>}
        {!loading && !error && capsules.length === 0 && <p>You have no capsules yet.</p>}

        <div className="cards">
          {capsules.map((capsule) => (
            <CapsuleCard key={capsule.id} capsule={capsule} />
          ))}
        </div>
      </div>
    </div>
  )
}

export default Dashboard
