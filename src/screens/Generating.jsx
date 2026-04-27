import { useEffect, useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { generateRecipe } from '../api/claude'

const STEPS = [
  'Ingredient analysis complete',
  'Goal matching — {goal}',
  'Calculating nutritional breakdown',
  'Generating step-by-step method',
  'Cultural context & ingredient notes',
]

const TIMELINE = [
  { 0: 'done',  1: 'wait',   2: 'wait',   3: 'wait',   4: 'wait'   },
  { 0: 'done',  1: 'done',   2: 'wait',   3: 'wait',   4: 'wait'   },
  { 0: 'done',  1: 'done',   2: 'active', 3: 'wait',   4: 'wait'   },
  { 0: 'done',  1: 'done',   2: 'done',   3: 'active', 4: 'wait'   },
  { 0: 'done',  1: 'done',   2: 'done',   3: 'done',   4: 'active' },
  { 0: 'done',  1: 'done',   2: 'done',   3: 'done',   4: 'done'   },
]

const DELAYS = [0, 600, 1500, 2600, 3800]

export default function Generating() {
  const navigate = useNavigate()
  const { profile, ingredients, setCurrentRecipe } = useApp()
  const [frame, setFrame] = useState(0)
  const [error, setError] = useState(null)
  const frameRef = useRef(0)
  const apiDone  = useRef(false)
  const apiError = useRef(false)

  const advance = (n) => { frameRef.current = n; setFrame(n) }

  useEffect(() => {
    const timers = DELAYS.map((delay, i) =>
      setTimeout(() => advance(i + 1), delay + 100)
    )

    console.log('[flavr] Starting recipe generation', { ingredients, goal: profile.goal, diet: profile.diet })

    generateRecipe({ ingredients, goal: profile.goal, diet: profile.diet })
      .then(recipe => {
        console.log('[flavr] Recipe generated:', recipe)
        setCurrentRecipe(recipe)
        apiDone.current = true
      })
      .catch(err => {
        console.error('[flavr] Generation error:', err)
        apiError.current = true
        setError(err.message || 'Unknown error')
      })

    const check = setInterval(() => {
      if (apiError.current) { clearInterval(check) }
      if (apiDone.current && frameRef.current >= 5) { clearInterval(check); navigate('/recipe') }
    }, 150)

    return () => { timers.forEach(clearTimeout); clearInterval(check) }
  }, []) // eslint-disable-line

  const statuses = TIMELINE[Math.min(frame, 5)]
  const stepsLabeled = STEPS.map(s => s.replace('{goal}', profile.goal))

  /* ── Error state — shown on-screen ── */
  if (error) {
    return (
      <div className="screen" style={{ background: '#1A3A0A', alignItems: 'center', justifyContent: 'center', padding: '32px 24px' }}>
        <div style={{ fontSize: 36, marginBottom: 16 }}>⚠️</div>
        <div className="serif" style={{ fontSize: 20, fontWeight: 300, color: '#fff', textAlign: 'center', marginBottom: 10 }}>
          Something went wrong
        </div>
        <div style={{
          background: 'rgba(255,255,255,0.08)',
          border: '0.5px solid rgba(255,100,100,0.4)',
          borderRadius: 10, padding: '12px 14px',
          fontSize: 11, color: 'rgba(255,200,200,0.9)',
          fontFamily: 'monospace', lineHeight: 1.6,
          marginBottom: 24, wordBreak: 'break-all', width: '100%',
        }}>
          {error}
        </div>
        <button
          onClick={() => navigate('/home')}
          style={{
            padding: '12px 28px', background: '#E5622A', color: '#fff',
            border: 'none', borderRadius: 10, fontSize: 11, fontWeight: 500,
            fontFamily: 'Epilogue, sans-serif', cursor: 'pointer',
          }}
        >
          ← Back to kitchen
        </button>
      </div>
    )
  }

  return (
    <div className="screen" style={{ background: '#1A3A0A' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 20px 4px' }}>
        <span style={{ fontSize: 11, fontWeight: 500, color: 'rgba(255,255,255,0.55)' }}>9:41</span>
        <SmallIcons />
      </div>

      <div style={{
        flex: 1, display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        padding: '20px 24px 32px',
      }}>
        <div style={{
          width: 80, height: 80, borderRadius: '50%',
          background: 'rgba(255,255,255,0.08)',
          border: '0.5px solid rgba(255,255,255,0.18)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          marginBottom: 18,
          animation: 'orbPulse 2.5s ease-in-out infinite',
        }}>
          <div style={{
            width: 54, height: 54, borderRadius: '50%',
            background: 'rgba(255,255,255,0.12)',
            border: '0.5px solid rgba(255,255,255,0.25)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 24,
          }}>
            🍳
          </div>
        </div>

        <div className="serif" style={{
          fontSize: 22, fontWeight: 300, fontStyle: 'italic',
          color: '#fff', textAlign: 'center', marginBottom: 7, lineHeight: 1.25,
        }}>
          Crafting your<br />perfect recipe…
        </div>

        <div style={{
          fontSize: 10, color: 'rgba(255,255,255,0.42)',
          textAlign: 'center', lineHeight: 1.6, marginBottom: 24,
        }}>
          Analysing {ingredients.length} ingredient{ingredients.length !== 1 ? 's' : ''}<br />
          Optimising for {profile.goal}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 7, width: '100%' }}>
          {stepsLabeled.map((label, i) => {
            const status = statuses[i]
            return (
              <div key={i} style={{
                display: 'flex', alignItems: 'center', gap: 10,
                background: 'rgba(255,255,255,0.06)',
                borderRadius: 8, padding: '9px 12px',
              }}>
                <StepDot status={status} />
                <span style={{
                  fontSize: 10,
                  color: status === 'done' ? 'rgba(255,255,255,0.88)' : 'rgba(255,255,255,0.42)',
                  transition: 'color 0.3s',
                }}>
                  {label}
                </span>
                {status === 'done' && (
                  <span style={{ marginLeft: 'auto', fontSize: 10, color: '#6BCB8B' }}>✓</span>
                )}
              </div>
            )
          })}
        </div>
      </div>

      <style>{`
        @keyframes orbPulse { 0%,100%{transform:scale(1);opacity:1} 50%{transform:scale(1.05);opacity:.85} }
        @keyframes dotPulse { 0%,100%{opacity:1} 50%{opacity:.4} }
      `}</style>
    </div>
  )
}

function StepDot({ status }) {
  const colors = { done: '#6BCB8B', active: '#E5622A', wait: 'rgba(255,255,255,0.2)' }
  return (
    <div style={{
      width: 7, height: 7, borderRadius: '50%',
      background: colors[status], flexShrink: 0,
      animation: status === 'active' ? 'dotPulse 1s ease-in-out infinite' : 'none',
      transition: 'background 0.3s',
    }} />
  )
}

function SmallIcons() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 1.5 }}>
        {[4, 7, 10, 13].map((h, i) => (
          <div key={i} style={{ width: 3, height: h, background: 'rgba(255,255,255,0.4)', borderRadius: 1 }} />
        ))}
      </div>
      <div style={{ width: 22, height: 11, border: '1.5px solid rgba(255,255,255,0.4)', borderRadius: 2.5, display: 'flex', alignItems: 'center', position: 'relative' }}>
        <div style={{ position: 'absolute', right: -4, top: '50%', transform: 'translateY(-50%)', width: 2.5, height: 5, background: 'rgba(255,255,255,0.35)', borderRadius: '0 1px 1px 0' }} />
        <div style={{ marginLeft: 2, height: 6, width: '60%', background: 'rgba(255,255,255,0.4)', borderRadius: 1 }} />
      </div>
    </div>
  )
}
