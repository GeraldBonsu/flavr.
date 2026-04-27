import { useApp } from '../context/AppContext'

export default function AppHeader({ showAvatar = true }) {
  const { profile } = useApp()
  return (
    <header className="app-header">
      <div className="logo">
        flavr<span className="logo-dot">.</span>
      </div>
      {showAvatar && (
        <div className="avatar">{profile.initials}</div>
      )}
    </header>
  )
}
