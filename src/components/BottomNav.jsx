import { useNavigate, useLocation } from 'react-router-dom'

const tabs = [
  {
    label: 'Home', path: '/home',
    icon: (
      <svg className="nav-svg" viewBox="0 0 20 20">
        <path d="M3 9.5L10 3l7 6.5V17a1 1 0 01-1 1H4a1 1 0 01-1-1V9.5z"/>
        <path d="M7 18v-6h6v6"/>
      </svg>
    ),
  },
  {
    label: 'Plan', path: '/plan',
    icon: (
      <svg className="nav-svg" viewBox="0 0 20 20">
        <rect x="2" y="4" width="16" height="14" rx="2"/>
        <path d="M2 8h16M6 2v4M14 2v4"/>
      </svg>
    ),
  },
  {
    label: 'Saved', path: '/saved',
    icon: (
      <svg className="nav-svg" viewBox="0 0 20 20">
        <path d="M10 16.5S3 12 3 7a4 4 0 017-2.6A4 4 0 0117 7c0 5-7 9.5-7 9.5z"/>
      </svg>
    ),
  },
  {
    label: 'Learn', path: '/learn',
    icon: (
      <svg className="nav-svg" viewBox="0 0 20 20">
        <rect x="2" y="3" width="16" height="14" rx="2"/>
        <path d="M2 8h16M8 3v14"/>
      </svg>
    ),
  },
]

export default function BottomNav() {
  const navigate = useNavigate()
  const { pathname } = useLocation()

  return (
    <nav className="bottom-nav">
      {tabs.map(tab => (
        <button
          key={tab.path}
          className={`nav-item${pathname === tab.path ? ' active' : ''}`}
          onClick={() => navigate(tab.path)}
        >
          {tab.icon}
          <span className="nav-label">{tab.label}</span>
        </button>
      ))}
    </nav>
  )
}
