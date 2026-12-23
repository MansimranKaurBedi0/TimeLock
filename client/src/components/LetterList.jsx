import { formatDate } from '../formatDate.js'

const LetterList = ({ letters }) => {
  return letters.map((letter) => (
    <div key={letter.id} className="letter">
      <p className="note">{formatDate(letter.createdAt)}</p>
      <p className="letter-text">{letter.text}</p>
    </div>
  ))
}

export default LetterList
