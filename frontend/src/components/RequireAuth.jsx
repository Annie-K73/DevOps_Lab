import PropTypes from 'prop-types'
import { Navigate } from 'react-router-dom'

// Shows the page only to a logged-in user, otherwise redirects to /login
function RequireAuth ({ user, children }) {
  return user ? children : <Navigate to='/login' replace />
}

RequireAuth.propTypes = {
  user: PropTypes.object,
  children: PropTypes.element.isRequired
}

export default RequireAuth
