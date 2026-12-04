import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api.js'

function HomePage ({ user }) {
  const [message, setMessage] = useState('')

  useEffect(() => {
    api('/api')
      .then(data => setMessage(data.message))
      .catch(() => setMessage('Serveur injoignable'))
  }, [])

  return (
    <>
      <h1>Intelligent Garden Growth Tracker</h1>
      {user
        ? <p>Bonjour {user.name} ! <Link to='/gardens'>Voir mes jardins</Link></p>
        : <p><Link to='/login'>Connectez-vous</Link> pour gérer vos jardins.</p>}
      <p className='muted'>API : {message}</p>
    </>
  )
}

export default HomePage
