import { useEffect, useState } from 'react'
import PropTypes from 'prop-types'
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
        ? <p>Bonjour {user.name} ! <Link to='/dashboard'>Voir mon tableau de bord</Link></p>
        : <p><Link to='/login'>Connectez-vous</Link> pour gérer vos jardins.</p>}
      <p className='muted'>API : {message}</p>
    </>
  )
}

HomePage.propTypes = {
  user: PropTypes.shape({ name: PropTypes.string.isRequired })
}

export default HomePage
