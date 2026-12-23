import { useContext } from 'react'
import { Link } from 'react-router'
import { apiRequest } from '../api.js'
import { AuthContext } from '../context/AuthContext.jsx'

const Navbar = () => {
  const { setUser } = useContext(AuthContext)

  const handleLogout = async () => {
    await apiRequest('/auth/logout', 'POST')
    setUser(null)
  }

  return (
    <nav>
      <h2>
        <Link to="/">⏳ Time Lock</Link>
      </h2>
      <button onClick={handleLogout}>Log out</button>
    </nav>
  )
}

export default Navbar
