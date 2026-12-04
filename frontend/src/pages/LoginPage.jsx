import { useState } from 'react'
import PropTypes from 'prop-types'
import { api, saveSession } from '../api.js'

// Login / sign-up form. Calls onLogin(user) once the token is saved.
function LoginPage ({ onLogin }) {
  const [mode, setMode] = useState('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  async function handleSubmit (e) {
    e.preventDefault()
    setError('')
    try {
      const body = mode === 'login' ? { email, password } : { name, email, password }
      const data = await api(`/api/auth/${mode}`, { method: 'POST', body })
      saveSession(data)
      onLogin(data.user)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>{mode === 'login' ? 'Connexion' : 'Inscription'}</h2>
      {mode === 'register' && (
        <input placeholder='Nom' value={name} onChange={e => setName(e.target.value)} required />
      )}
      <input type='email' placeholder='Email' value={email} onChange={e => setEmail(e.target.value)} required />
      <input type='password' placeholder='Mot de passe (8+ caractères)' value={password} onChange={e => setPassword(e.target.value)} required />
      <button type='submit'>{mode === 'login' ? 'Se connecter' : "S'inscrire"}</button>
      {error && <p className='error'>{error}</p>}
      <button type='button' onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
        {mode === 'login' ? 'Pas de compte ? Inscription' : 'Déjà un compte ? Connexion'}
      </button>
    </form>
  )
}

LoginPage.propTypes = {
  onLogin: PropTypes.func.isRequired
}

export default LoginPage
