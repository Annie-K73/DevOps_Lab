import { useEffect, useState } from 'react'
import { getUser, logout } from './api.js'
import Login from './Login.jsx'


function App() {
  const [message, setMessage] = useState('')
  const [user, setUser] = useState(getUser())

  useEffect(() => {
  fetch('/api')
    .then(res => res.json())
    .then(data => setMessage(data.message))
  }, [])

  function handleLogout () {
    logout()
    setUser(null)
  }

  return (
    <>
      <h1>{message}</h1>
      {user
        ? (
          <p>
            Connecté en tant que {user.name} <button onClick={handleLogout}>Déconnexion</button>
          </p>
          )
        : <Login onLogin={setUser} />}
    </>
  )
}

export default App
