import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import BottomNav from '../components/BottomNav'

const GOAL_LABELS = {
  'muscle gain': 'Muscle gain',
  'weight loss': 'Weight loss',
  'balanced':    'Balanced',
  'indulgence':  'Indulgence',
}

export default function Account() {
  const navigate = useNavigate()
  const { profile, user, firebaseUser, signOut } = useApp()
  const [signingOut, setSigningOut] = useState(false)

  const provider = firebaseUser?.providerData?.[0]?.providerId ?? 'password'
  const isGoogle  = provider === 'google.com'

  const handleSignOut = async () => {
    setSigningOut(true)
    await signOut()
    navigate('/onboarding', { replace: true })
  }

  return (
    <div className="screen" style={{ background: 'var(--bg)' }}>
      {/* Header */}
      <header className="app-header">
        <button
          onClick={() => navigate(-1)}
          style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: 'var(--muted)', lineHeight: 1, padding: '2px 4px' }}
        >
          ←
        </button>
        <span style={{ fontFamily: 'Epilogue, sans-serif', fontSize: 11, fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--muted)' }}>
          Account
        </span>
        <div style={{ width: 28 }} />
      </header>

      <div className="content-scroll" style={{ padding: '24px 18px 24px' }}>
        {/* Avatar + identity */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 28 }}>
          <div style={{
            width: 64, height: 64, borderRadius: '50%',
            background: 'var(--green)',
            color: '#fff',
            fontSize: 22, fontWeight: 600, fontFamily: 'Epilogue, sans-serif',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            letterSpacing: '0.02em',
            marginBottom: 12,
          }}>
            {profile.initials || '?'}
          </div>
          <div style={{ fontFamily: 'Fraunces, serif', fontSize: 20, fontWeight: 500, color: 'var(--text)', marginBottom: 3 }}>
            {profile.name || user?.name || 'User'}
          </div>
          <div style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 8 }}>
            {user?.email || firebaseUser?.email}
          </div>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 5,
            padding: '4px 10px',
            background: isGoogle ? '#F1F3FF' : 'var(--surface2)',
            borderRadius: 20,
            fontSize: 9, fontWeight: 500, color: isGoogle ? '#4285F4' : 'var(--muted)',
          }}>
            {isGoogle ? <GoogleIcon /> : <EmailIcon />}
            {isGoogle ? 'Signed in with Google' : 'Signed in with email'}
          </div>
        </div>

        {/* Profile details */}
        <div style={{ marginBottom: 20 }}>
          <div className="sec-title">Your profile</div>

          <Row label="Goal" value={GOAL_LABELS[profile.goal] ?? profile.goal ?? '—'} />
          <Row
            label="Dietary"
            value={profile.diet?.length > 0 ? profile.diet.join(', ') : 'No restrictions'}
          />
        </div>

        {/* Edit preferences */}
        <button
          onClick={() => navigate('/setup')}
          style={{
            width: '100%', padding: '12px 14px',
            background: '#fff',
            border: '0.5px solid rgba(0,0,0,0.12)',
            borderRadius: 11,
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            fontFamily: 'Epilogue, sans-serif', fontSize: 12, fontWeight: 500,
            color: 'var(--text)', cursor: 'pointer',
            marginBottom: 10,
          }}
        >
          Edit preferences
          <span style={{ color: 'var(--muted)', fontSize: 16, lineHeight: 1 }}>›</span>
        </button>

        {/* Sign out */}
        <button
          onClick={handleSignOut}
          disabled={signingOut}
          style={{
            width: '100%', padding: '12px 14px',
            background: '#FFF5F2',
            border: '0.5px solid rgba(184,74,30,0.25)',
            borderRadius: 11,
            fontFamily: 'Epilogue, sans-serif', fontSize: 12, fontWeight: 500,
            color: '#B84A1E', cursor: signingOut ? 'not-allowed' : 'pointer',
            opacity: signingOut ? 0.6 : 1,
            transition: 'opacity 0.15s',
          }}
        >
          {signingOut ? 'Signing out…' : 'Sign out'}
        </button>
      </div>

      <BottomNav />
    </div>
  )
}

function Row({ label, value }) {
  return (
    <div style={{
      display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
      padding: '10px 0',
      borderBottom: '0.5px solid var(--border)',
    }}>
      <span style={{ fontSize: 11, color: 'var(--muted)', fontFamily: 'Epilogue, sans-serif' }}>{label}</span>
      <span style={{ fontSize: 11, color: 'var(--text)', fontFamily: 'Epilogue, sans-serif', fontWeight: 500, textAlign: 'right', maxWidth: '60%' }}>{value}</span>
    </div>
  )
}

function GoogleIcon() {
  return (
    <svg width="11" height="11" viewBox="0 0 48 48" fill="none">
      <path d="M44.5 20H24v8.5h11.8C34.7 33.1 30.1 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.1 8.1 3l6-6C34.6 6.7 29.6 4.5 24 4.5 12.7 4.5 3.5 13.7 3.5 25S12.7 45.5 24 45.5c11 0 20.5-8 20.5-20.5 0-1.4-.1-2.7-.3-4z" fill="#FBC02D"/>
      <path d="M6.3 14.7l7 5.1C15 16.1 19.1 13 24 13c3.1 0 5.9 1.1 8.1 3l6-6C34.6 6.7 29.6 4.5 24 4.5c-7.7 0-14.3 4.4-17.7 10.2z" fill="#E53935"/>
      <path d="M24 45.5c5.5 0 10.4-1.9 14.3-5.1l-6.6-5.6C29.6 36.6 26.9 37.5 24 37.5c-6.1 0-11.3-4.1-13-9.6l-7 5.4C7.4 40.8 15.1 45.5 24 45.5z" fill="#4CAF50"/>
      <path d="M44.5 20H24v8.5h11.8c-.9 2.6-2.6 4.8-4.8 6.3l6.6 5.6c3.9-3.6 6.4-8.9 6.4-15.4 0-1.4-.1-2.7-.3-4z" fill="#1565C0"/>
    </svg>
  )
}

function EmailIcon() {
  return (
    <svg width="11" height="11" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="4" width="16" height="13" rx="2"/>
      <path d="M2 7l8 5 8-5"/>
    </svg>
  )
}
