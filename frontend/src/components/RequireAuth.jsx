import { Navigate } from 'react-router-dom'

// Shows the page only to a logged-in user, otherwise redirects to /login
function RequireAuth ({ user, children }) {
  return user ? children : <Navigate to='/login' replace />
}

export default RequireAuth
