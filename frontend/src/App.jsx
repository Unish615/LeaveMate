import { BrowserRouter, Route, Routes } from 'react-router-dom'
import AuthProvider from './context/AuthProvider'
import Layout from './components/layout/Layout'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import NotFound from './pages/NotFound'
import GuestRoute from './routes/GuestRoute'
import ProtectedRoute from './routes/ProtectedRoute'
import Terms from './pages/Terms'
import Forbidden from './pages/Forbidden'
import RoleRoute from './routes/RoleRoute'
import Holidays from './pages/Holidays'
import Departments from './pages/Departments'
import Profile from './pages/Profile'
import HRUsers from './pages/HRUsers'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="terms" element={<Terms />} />
            <Route element={<GuestRoute />}>
              <Route path="login" element={<Login />} />
              <Route path="register" element={<Register />} />
            </Route>
            <Route element={<ProtectedRoute />}>
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="profile" element={<Profile />} />
              <Route path="forbidden" element={<Forbidden />} />
              <Route element={<RoleRoute roles={['HR']} />}>
                <Route path="hr/users" element={<HRUsers />} />
                <Route path="hr/holidays" element={<Holidays />} />
                <Route path="hr/departments" element={<Departments />} />
              </Route>
            </Route>
          </Route>
          {/* Keep the catch-all at the top level so every unknown URL renders the 404 UI. */}
          <Route path="*" element={<Layout><NotFound /></Layout>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
