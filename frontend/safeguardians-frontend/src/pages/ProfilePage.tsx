import { useEffect, useState } from 'react'
import { api } from '@/lib/api'

type Sub = { id:number; level?:string; plan_type?:string; start_date:string|null; end_date:string|null }

export default function ProfilePage() {
  const [subs, setSubs] = useState<Sub[]>([])
  const [role, setRole] = useState<string>('')

  async function load() {
    try {
      const user = JSON.parse(localStorage.getItem('user')||'{}')
      setRole(user.role || '')
      const r = await api.get('/subscriptions')
      const items = r.data.subscriptions || r.data.items || []
      setSubs(Array.isArray(items) ? items : [])
    } catch (e) {
      setSubs([])
    }
  }
  useEffect(()=>{ load() }, [])

  async function upgrade() {
    await api.post('/subscriptions/upgrade')
    const user = JSON.parse(localStorage.getItem('user')||'{}')
    user.role = 'premium'
    localStorage.setItem('user', JSON.stringify(user))
    setRole('premium')
    load()
  }
  async function downgrade() {
    await api.post('/subscriptions/downgrade')
    const user = JSON.parse(localStorage.getItem('user')||'{}')
    user.role = 'basic'
    localStorage.setItem('user', JSON.stringify(user))
    setRole('basic')
    load()
  }

  return (
    <div className="page-container">
      <div className="content-wrapper">
        <div className="glass-card">
          <h1 className="page-title">Profile & Subscription</h1>
          <p className="page-subtitle">Manage your account settings and subscription</p>
          
          <div className="form-section">
            <h3 className="section-title">Current Status</h3>
            <div className="form-group">
              <label>Current Role:</label>
              <div className="role-display">
                <span className={`role-badge ${role === 'premium' ? 'premium' : 'basic'}`}>
                  {role.toUpperCase()}
                </span>
              </div>
            </div>
            
            <div className="form-actions">
              <button className="btn btn-primary" onClick={upgrade}>
                Upgrade to Premium
              </button>
              <button className="btn btn-secondary" onClick={downgrade}>
                Downgrade to Basic
              </button>
            </div>
          </div>

          <div className="form-section">
            <h3 className="section-title">Subscription History</h3>
            {subs.length === 0 ? (
              <div className="no-data">
                <p>No subscription history available.</p>
              </div>
            ) : (
              <div className="subscription-list">
                {subs.map(s => {
                  const level = (s.level || s.plan_type || 'basic').toString().toLowerCase()
                  const levelUpper = level.toUpperCase()
                  return (
                  <div key={s.id} className="subscription-item animate-fade">
                    <div className="subscription-level">
                      <span className={`level-badge ${level === 'premium' ? 'premium' : 'basic'}`}>
                        {levelUpper}
                      </span>
                    </div>
                    <div className="subscription-dates">
                      <span className="date-label">From:</span> {s.start_date}
                      {s.end_date && (
                        <>
                          <span className="date-label"> To:</span> {s.end_date}
                        </>
                      )}
                      {!s.end_date && <span className="current"> (Current)</span>}
                    </div>
                  </div>
                )})}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}


