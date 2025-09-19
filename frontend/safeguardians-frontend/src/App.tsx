import { Route, Routes, Navigate, Link } from 'react-router-dom'
import LoginPage from './pages/LoginPage'
import SignupPage from './pages/SignupPage'
import DashboardPage from './pages/DashboardPage'
import AddReportPage from './pages/AddReportPage'
import ProfilePage from './pages/ProfilePage'
import AppealsPage from './pages/AppealsPage'

function Nav() {
  const token = localStorage.getItem('token')
  return (
    <div className="nav animate-pop">
      <div className="brand">
        <span className="brand-badge"></span>
        SafeGuardians
      </div>
      <div style={{display:'flex', gap:12, alignItems:'center'}}>
        <Link to="/">Dashboard</Link>
        <Link to="/add">Add Report</Link>
        <Link to="/profile">Profile</Link>
        <Link to="/appeals">Appeals</Link>
        {!token ? <Link className="btn primary" to="/login">Login</Link> : <button className="btn ghost" onClick={()=>{localStorage.removeItem('token'); localStorage.removeItem('user'); location.href='/login'}}>Logout</button>}
      </div>
    </div>
  )
}

function ProtectedRoute({ children }: { children: JSX.Element }) {
  const token = localStorage.getItem('token')
  if (!token) return <Navigate to="/login" replace />
  return children
}

export default function App() {
  return (
    <div className="container animate-fade">
      <Nav />
      <Routes>
        <Route path="/login" element={<div className="card"><LoginPage /></div>} />
        <Route path="/signup" element={<div className="card"><SignupPage /></div>} />
        <Route path="/" element={<ProtectedRoute><div className="card"><DashboardPage /></div></ProtectedRoute>} />
        <Route path="/add" element={<ProtectedRoute><div className="card"><AddReportPage /></div></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><div className="card"><ProfilePage /></div></ProtectedRoute>} />
        <Route path="/appeals" element={<ProtectedRoute><div className="card"><AppealsPage /></div></ProtectedRoute>} />
      </Routes>
    </div>
  )
}


