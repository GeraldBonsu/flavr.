import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'

export default function SignUp() {
  const navigate = useNavigate()
  const { signIn, setProfile } = useApp()
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(null)
  const [error, setError] = useState('')

  const applyUser = (name, email, provider) => {
    const initials = name.trim().split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
    signIn({ name: name.trim(), email, provider })
    setProfile(p => ({ ...p, name: name.trim(), initials }))
  }

  const handleSocial = async (provider) => {
    setLoading(provider)
    await new Promise(r => setTimeout(r, 1200))
    const names = { google: 'Alex Johnson', facebook: 'Jordan Smith', apple: 'Sam Lee' }
    const emails = { google: 'alex@gmail.com', facebook: 'jordan@facebook.com', apple: 'sam@icloud.com' }
    applyUser(names[provider], emails[provider], provider)
    navigate('/setup')
  }

  const handleEmail = async (e) => {
    e.preventDefault()
    if (!form.name.trim()) { setError('Please enter your name'); return }
    if (!/\S+@\S+\.\S+/.test(form.email)) { setError('Please enter a valid email'); return }
    if (form.password.length < 6) { setError('Password must be at least 6 characters'); return }
    setLoading('email')
    setError('')
    await new Promise(r => setTimeout(r, 800))
    applyUser(form.name, form.email, 'email')
    navigate('/setup')
  }

  return (
    <div className="screen" style={{ background: '#1A3A0A' }}>
      <StatusBar />

      <div className="content-scroll" style={{ padding: '14px 22px 36px', display: 'flex', flexDirection: 'column' }}>
        <button
          onClick={() => navigate('/onboarding')}
          style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.45)', fontSize: 22, cursor: 'pointer', padding: '0 0 18px', textAlign: 'left', lineHeight: 1 }}
        >
          ←
        </button>

        <div style={{ fontFamily: 'Fraunces, serif', fontSize: 21, fontWeight: 600, color: '#B84A1E', letterSpacing: '-0.02em', marginBottom: 18 }}>
          flavr<span style={{ color: '#6BCB8B' }}>.</span>
        </div>

        <div className="serif" style={{ fontWeight: 300, fontStyle: 'italic', fontSize: 28, color: '#fff', lineHeight: 1.15, marginBottom: 5 }}>
          Create your<br />account
        </div>
        <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.38)', marginBottom: 26 }}>
          Join thousands cooking smarter with AI
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 9, marginBottom: 22 }}>
          <SocialBtn provider="google"   loading={loading === 'google'}   onClick={() => handleSocial('google')}   disabled={!!loading} />
          <SocialBtn provider="facebook" loading={loading === 'facebook'} onClick={() => handleSocial('facebook')} disabled={!!loading} />
          <SocialBtn provider="apple"    loading={loading === 'apple'}    onClick={() => handleSocial('apple')}    disabled={!!loading} />
        </div>

        <Divider label="or continue with email" />

        <form onSubmit={handleEmail} style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 18 }}>
          <DarkInput
            placeholder="Full name"
            value={form.name}
            onChange={v => setForm(f => ({ ...f, name: v }))}
            autoComplete="name"
          />
          <DarkInput
            type="email"
            placeholder="Email address"
            value={form.email}
            onChange={v => setForm(f => ({ ...f, email: v }))}
            autoComplete="email"
          />
          <div style={{ position: 'relative' }}>
            <DarkInput
              type={showPass ? 'text' : 'password'}
              placeholder="Password (min. 6 characters)"
              value={form.password}
              onChange={v => setForm(f => ({ ...f, password: v }))}
              autoComplete="new-password"
              style={{ paddingRight: 44 }}
            />
            <button
              type="button"
              onClick={() => setShowPass(s => !s)}
              style={{ position: 'absolute', right: 13, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', fontSize: 14, opacity: 0.45, color: '#fff', padding: 2 }}
            >
              {showPass ? '🙈' : '👁'}
            </button>
          </div>

          {error && (
            <div style={{ fontSize: 10, color: '#FF9574', padding: '9px 12px', background: 'rgba(229,98,42,0.12)', borderRadius: 8, border: '0.5px solid rgba(229,98,42,0.28)' }}>
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={!!loading}
            style={{
              marginTop: 6,
              padding: '14px',
              background: '#E5622A',
              color: '#fff',
              border: 'none',
              borderRadius: 12,
              fontSize: 12,
              fontWeight: 500,
              fontFamily: 'Epilogue, sans-serif',
              letterSpacing: '0.04em',
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading === 'email' ? 0.7 : 1,
              transition: 'opacity 0.15s',
            }}
          >
            {loading === 'email' ? 'Creating account…' : 'Create account →'}
          </button>
        </form>

        <div style={{ fontSize: 8, color: 'rgba(255,255,255,0.18)', textAlign: 'center', marginTop: 16, lineHeight: 1.7 }}>
          By creating an account you agree to our Terms of Service and Privacy Policy
        </div>

        <button
          onClick={() => navigate('/signin')}
          style={{ background: 'none', border: 'none', textAlign: 'center', fontSize: 10, color: 'rgba(255,255,255,0.38)', marginTop: 22, cursor: 'pointer', fontFamily: 'Epilogue, sans-serif' }}
        >
          Already have an account? <span style={{ color: '#E5622A', fontWeight: 500 }}>Sign in</span>
        </button>
      </div>
    </div>
  )
}

function SocialBtn({ provider, loading, onClick, disabled }) {
  const cfg = {
    google:   { bg: '#fff',                    color: '#1A1A14', border: 'none',                               icon: <GoogleIcon />,   label: 'Continue with Google'   },
    facebook: { bg: '#1877F2',                 color: '#fff',    border: 'none',                               icon: <FbIcon />,       label: 'Continue with Facebook' },
    apple:    { bg: 'rgba(255,255,255,0.09)',  color: '#fff',    border: '0.5px solid rgba(255,255,255,0.18)', icon: <AppleIcon />,    label: 'Continue with Apple'    },
  }[provider]

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        background: cfg.bg,
        color: cfg.color,
        border: cfg.border,
        borderRadius: 12,
        padding: '13px 16px',
        fontSize: 12,
        fontWeight: 600,
        fontFamily: 'Epilogue, sans-serif',
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled && !loading ? 0.55 : 1,
        transition: 'opacity 0.15s',
        letterSpacing: '0.01em',
      }}
    >
      {loading ? <Spinner color={provider === 'google' ? '#444' : '#fff'} /> : cfg.icon}
      {loading ? 'Connecting…' : cfg.label}
    </button>
  )
}

function DarkInput({ type = 'text', placeholder, value, onChange, autoComplete, style: extra }) {
  return (
    <input
      type={type}
      placeholder={placeholder}
      value={value}
      onChange={e => onChange(e.target.value)}
      autoComplete={autoComplete}
      style={{
        width: '100%',
        background: 'rgba(255,255,255,0.08)',
        border: '0.5px solid rgba(255,255,255,0.14)',
        borderRadius: 10,
        padding: '13px 14px',
        color: '#fff',
        fontSize: 12,
        fontFamily: 'Epilogue, sans-serif',
        outline: 'none',
        ...extra,
      }}
    />
  )
}

function Divider({ label }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <div style={{ flex: 1, height: 0.5, background: 'rgba(255,255,255,0.1)' }} />
      <span style={{ fontSize: 8, color: 'rgba(255,255,255,0.28)', letterSpacing: '0.09em', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>{label}</span>
      <div style={{ flex: 1, height: 0.5, background: 'rgba(255,255,255,0.1)' }} />
    </div>
  )
}

function Spinner({ color = '#fff' }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round">
      <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" style={{ animation: 'spin 0.8s linear infinite' }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </svg>
  )
}

function StatusBar() {
  return (
    <div className="status-bar">
      <span className="status-time" style={{ color: 'rgba(255,255,255,0.55)' }}>9:41</span>
      <div className="status-icons" style={{ color: 'rgba(255,255,255,0.5)' }}>
        <div className="signal">
          {[4,7,10,13].map((h,i) => <span key={i} style={{ height: h }} />)}
        </div>
        <div className="battery">
          <div className="battery-fill" />
        </div>
      </div>
    </div>
  )
}

function GoogleIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 48 48" fill="none">
      <path d="M44.5 20H24v8.5h11.8C34.7 33.1 30.1 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.1 8.1 3l6-6C34.6 6.7 29.6 4.5 24 4.5 12.7 4.5 3.5 13.7 3.5 25S12.7 45.5 24 45.5c11 0 20.5-8 20.5-20.5 0-1.4-.1-2.7-.3-4z" fill="#FBC02D"/>
      <path d="M6.3 14.7l7 5.1C15 16.1 19.1 13 24 13c3.1 0 5.9 1.1 8.1 3l6-6C34.6 6.7 29.6 4.5 24 4.5c-7.7 0-14.3 4.4-17.7 10.2z" fill="#E53935"/>
      <path d="M24 45.5c5.5 0 10.4-1.9 14.3-5.1l-6.6-5.6C29.6 36.6 26.9 37.5 24 37.5c-6.1 0-11.3-4.1-13-9.6l-7 5.4C7.4 40.8 15.1 45.5 24 45.5z" fill="#4CAF50"/>
      <path d="M44.5 20H24v8.5h11.8c-.9 2.6-2.6 4.8-4.8 6.3l6.6 5.6c3.9-3.6 6.4-8.9 6.4-15.4 0-1.4-.1-2.7-.3-4z" fill="#1565C0"/>
    </svg>
  )
}

function FbIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="#fff">
      <path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.413c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z"/>
    </svg>
  )
}

function AppleIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="#fff">
      <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.7 9.05 7.42c1.33.07 2.26.78 3.01.8.94-.18 1.84-.89 3.01-.96 1.97-.12 3.41.72 4.38 2-.17.12-2.61 1.36-2.58 4.07.04 3.22 2.83 4.32 2.87 4.35-.04.08-.44 1.5-1.69 2.6zM13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
    </svg>
  )
}
