import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'

const features = [
  { icon: '🥗', title: 'Smart recipes', sub: 'From your fridge' },
  { icon: '📊', title: 'Nutrition AI', sub: 'Accurate macros' },
  { icon: '🌍', title: 'World cuisine', sub: '200+ cultures' },
]

export default function Onboarding() {
  const navigate = useNavigate()
  const { setProfile } = useApp()

  const handleStart = () => {
    navigate('/signup')
  }

  return (
    <div className="screen" style={{ background: '#1A3A0A' }}>
      {/* Status bar */}
      <div className="status-bar">
        <span className="status-time" style={{ color: 'rgba(255,255,255,0.6)' }}>9:41</span>
        <div className="status-icons">
          <SignalIcon color="rgba(255,255,255,0.5)" />
          <BatteryIcon color="rgba(255,255,255,0.5)" />
        </div>
      </div>

      {/* Content */}
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        padding: '20px 22px 28px',
      }}>
        <div style={{
          fontSize: 9,
          letterSpacing: '0.15em',
          textTransform: 'uppercase',
          color: 'rgba(255,255,255,0.38)',
          marginBottom: 10,
          fontFamily: 'Epilogue, sans-serif',
        }}>
          Welcome to
        </div>

        <div style={{
          fontFamily: 'Fraunces, serif',
          fontWeight: 300,
          fontStyle: 'italic',
          fontSize: 40,
          lineHeight: 1.1,
          color: '#fff',
          marginBottom: 8,
          letterSpacing: '-0.01em',
        }}>
          Your AI<br />kitchen<br />companion
        </div>

        <div style={{
          fontSize: 12,
          color: 'rgba(255,255,255,0.48)',
          lineHeight: 1.6,
          marginBottom: 'auto',
          paddingBottom: 20,
        }}>
          Recipes from what you have.<br />
          Nutrition that fits your goals.
        </div>

        {/* Feature cards */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
          {features.map(f => (
            <div key={f.title} style={{
              flex: 1,
              background: 'rgba(255,255,255,0.07)',
              border: '0.5px solid rgba(255,255,255,0.12)',
              borderRadius: 12,
              padding: '10px 8px',
            }}>
              <div style={{ fontSize: 18, marginBottom: 5 }}>{f.icon}</div>
              <div style={{ fontSize: 9, fontWeight: 600, color: '#fff', marginBottom: 2 }}>{f.title}</div>
              <div style={{ fontSize: 8, color: 'rgba(255,255,255,0.38)' }}>{f.sub}</div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <button
          onClick={handleStart}
          style={{
            width: '100%',
            padding: '14px',
            background: '#E5622A',
            color: '#fff',
            border: 'none',
            borderRadius: 12,
            fontSize: 12,
            fontWeight: 500,
            fontFamily: 'Epilogue, sans-serif',
            letterSpacing: '0.04em',
            cursor: 'pointer',
          }}
        >
          Get started →
        </button>

        <button
          onClick={() => navigate('/signin')}
          style={{
            background: 'none',
            border: 'none',
            textAlign: 'center',
            fontSize: 9,
            color: 'rgba(255,255,255,0.35)',
            marginTop: 10,
            cursor: 'pointer',
            fontFamily: 'Epilogue, sans-serif',
            width: '100%',
          }}
        >
          Already have an account? <span style={{ color: '#E5622A' }}>Sign in</span>
        </button>
      </div>
    </div>
  )
}

function SignalIcon({ color }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 1.5, opacity: 0.8 }}>
      {[4, 7, 10, 13].map((h, i) => (
        <div key={i} style={{ width: 3, height: h, background: color, borderRadius: 1 }} />
      ))}
    </div>
  )
}

function BatteryIcon({ color }) {
  return (
    <div style={{
      width: 22, height: 11,
      border: `1.5px solid ${color}`,
      borderRadius: 2.5,
      position: 'relative',
      display: 'flex',
      alignItems: 'center',
    }}>
      <div style={{
        position: 'absolute', right: -4, top: '50%',
        transform: 'translateY(-50%)',
        width: 2.5, height: 5,
        background: color, borderRadius: '0 1px 1px 0',
      }} />
      <div style={{
        marginLeft: 2,
        height: 6,
        width: '60%',
        background: color,
        borderRadius: 1,
      }} />
    </div>
  )
}
