import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'

export default function AppHeader({ showAvatar = true }) {
  const { profile } = useApp()
  const navigate = useNavigate()
  return (
    <header className="app-header">
      <div className="logo">
        flavr<span className="logo-dot">.</span>
      </div>
      {showAvatar && (
        <button
          onClick={() => navigate('/account')}
          style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
        >
          <div className="avatar">{profile.initials || '?'}</div>
        </button>
      )}
    </header>
  )
}
