import { Link } from 'react-router-dom'

function Header ({ user, onLogout }) {
  return (
    <header className='header'>
      <nav>
        <Link to='/'>IGGT</Link>
        {user && <Link to='/gardens'>Jardins</Link>}
      </nav>
      {user
        ? <span>{user.name} <button onClick={onLogout}>Déconnexion</button></span>
        : <Link to='/login'>Connexion</Link>}
    </header>
  )
}

export default Header
