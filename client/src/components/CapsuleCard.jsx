import { Link } from 'react-router'
import { formatDate } from '../formatDate.js'

const CapsuleCard = ({ capsule }) => {
  let info = ''

  if (capsule.isOpen) {
    info = 'Open, you can read it now'
  } else if (capsule.unlockType === 'goal') {
    info = `Goal: ${capsule.goal}`
  } else if (capsule.unlockType === 'time') {
    info = `Opens on ${formatDate(capsule.unlockAt)}`
  } else {
    info = 'Opens with a secret code'
  }

  return (
    <Link to={`/capsules/${capsule.id}`} className="card">
      <h3>
        {capsule.isOpen ? '🔓' : '🔒'} {capsule.title}
      </h3>
      <p>{info}</p>
    </Link>
  )
}

export default CapsuleCard
