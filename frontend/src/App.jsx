import { useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { getUser, logout, SESSION_EXPIRED } from './api.js'
import Header from './components/Header.jsx'
import RequireAuth from './components/RequireAuth.jsx'
import HomePage from './pages/HomePage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import DashboardPage from './pages/DashboardPage.jsx'
import GardensPage from './pages/GardensPage.jsx'
import GardenPage from './pages/GardenPage.jsx'

function App () {
  const [user, setUser] = useState(getUser())

  // api() fires this event when the server rejects the token
  useEffect(() => {
    const forgetUser = () => setUser(null)
    window.addEventListener(SESSION_EXPIRED, forgetUser)
    return () => window.removeEventListener(SESSION_EXPIRED, forgetUser)
  }, [])

  function handleLogout () {
    logout()
    setUser(null)
  }

  return (
    <BrowserRouter>
      <Header user={user} onLogout={handleLogout} />
      <main>
        <Routes>
          <Route path='/' element={<HomePage user={user} />} />
          <Route
            path='/login'
            element={user ? <Navigate to='/dashboard' replace /> : <LoginPage onLogin={setUser} />}
          />
          <Route path='/dashboard' element={<RequireAuth user={user}><DashboardPage /></RequireAuth>} />
          <Route path='/gardens' element={<RequireAuth user={user}><GardensPage /></RequireAuth>} />
          <Route path='/gardens/:gardenId' element={<RequireAuth user={user}><GardenPage /></RequireAuth>} />
          <Route path='*' element={<Navigate to='/' replace />} />
        </Routes>
      </main>
    </BrowserRouter>
  )
}

export default App
