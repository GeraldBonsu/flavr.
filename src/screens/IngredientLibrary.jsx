import { useState } from 'react'
import AppHeader from '../components/AppHeader'
import BottomNav from '../components/BottomNav'
import Toast from '../components/Toast'
import { useApp } from '../context/AppContext'
import { lookupIngredient } from '../api/claude'

const EXAMPLE_RESULT = {
  name: 'Turmeric',
  category: 'Spice',
  region: 'South Asia',
  origin: 'Originating in South Asia over 4,000 years ago, turmeric has been central to Ayurvedic medicine and Hindu ritual. Its vivid golden hue made it a prized trade commodity along ancient spice routes.',
  cultural: 'Used in Hindu wedding ceremonies and religious offerings, turmeric symbolises prosperity and purity across South and Southeast Asia. In West Africa it\'s known as "yellow ginger" and integral to local cuisines.',
  benefits: ['Powerful anti-inflammatory', 'Rich in antioxidants', 'Supports joint health', 'Aids digestion'],
  globalRecipes: ['Golden milk (India)', 'Rendang (Indonesia)', 'Tagine (Morocco)', 'Pho (Vietnam)'],
}

const SUGGESTIONS = ['Turmeric', 'Quinoa', 'Chickpeas', 'Miso', 'Sumac', 'Za\'atar', 'Tahini', 'Harissa']

export default function IngredientLibrary() {
  const { showToast } = useApp()
  const [query, setQuery] = useState('')
  const [result, setResult] = useState(EXAMPLE_RESULT)
  const [loading, setLoading] = useState(false)

  const handleSearch = async (searchTerm) => {
    const term = (searchTerm || query).trim()
    if (!term) return
    setQuery(term)
    setLoading(true)
    try {
      const data = await lookupIngredient(term)
      setResult(data)
    } catch {
      showToast('Could not look that up — check your connection')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="screen" style={{ background: 'var(--bg)' }}>
      <AppHeader />

      <div className="content-scroll" style={{ padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div className="serif" style={{ fontSize: 18, fontWeight: 400, color: 'var(--text)' }}>
          Ingredient library
        </div>

        {/* Search */}
        <div style={{ display: 'flex', gap: 7 }}>
          <input
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSearch()}
            placeholder="e.g. turmeric, chickpeas, quinoa…"
            style={{
              flex: 1, padding: '9px 12px',
              border: '0.5px solid rgba(0,0,0,0.1)',
              borderRadius: 9,
              fontFamily: 'Epilogue, sans-serif',
              fontSize: 11, color: 'var(--text)',
              background: '#fff', outline: 'none',
            }}
          />
          <button
            onClick={() => handleSearch()}
            disabled={loading}
            className="btn-green"
          >
            {loading ? '…' : 'Learn →'}
          </button>
        </div>

        {/* Suggestion pills */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
          {SUGGESTIONS.map(s => (
            <button
              key={s}
              onClick={() => handleSearch(s)}
              style={{
                padding: '4px 10px',
                borderRadius: 20,
                fontSize: 8, fontWeight: 500,
                background: 'var(--tag-bg)', color: 'var(--green)',
                border: 'none', cursor: 'pointer',
                fontFamily: 'Epilogue, sans-serif',
              }}
            >
              {s}
            </button>
          ))}
        </div>

        {/* Loading skeleton */}
        {loading && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[80, 100, 60, 90].map((w, i) => (
              <div key={i} style={{
                height: i === 0 ? 90 : 14,
                borderRadius: 8,
                background: 'rgba(0,0,0,0.06)',
                width: `${w}%`,
                animation: 'shimmer 1.4s ease-in-out infinite',
              }} />
            ))}
          </div>
        )}

        {/* Result */}
        {!loading && result && (
          <>
            {/* Hero card */}
            <div style={{
              background: 'var(--green)',
              borderRadius: 12,
              padding: '14px 16px',
            }}>
              <div style={{ fontSize: 8, color: 'rgba(255,255,255,0.44)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 5 }}>
                {result.category} · {result.region}
              </div>
              <div className="serif" style={{
                fontSize: 22, fontWeight: 300, fontStyle: 'italic',
                color: '#fff', marginBottom: 8,
              }}>
                {result.name}
              </div>
              <div style={{ fontSize: 9, color: 'rgba(255,255,255,0.62)', lineHeight: 1.6, marginBottom: 8 }}>
                {result.origin}
              </div>
              <div style={{ fontSize: 9, color: 'rgba(255,255,255,0.50)', lineHeight: 1.5 }}>
                {result.cultural}
              </div>
            </div>

            {/* Fact grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {/* Benefits */}
              <div style={{
                background: '#fff',
                border: '0.5px solid rgba(0,0,0,0.08)',
                borderRadius: 10, padding: '10px 11px',
              }}>
                <div style={{
                  fontSize: 7, fontWeight: 600, letterSpacing: '0.08em',
                  textTransform: 'uppercase', color: 'var(--muted-light)', marginBottom: 7,
                }}>
                  Health benefits
                </div>
                {result.benefits.map((b, i) => (
                  <div key={i} style={{
                    display: 'flex', alignItems: 'flex-start', gap: 5,
                    fontSize: 8.5, color: 'var(--text)',
                    padding: '3px 0',
                    borderBottom: i < result.benefits.length - 1 ? '0.5px solid rgba(0,0,0,0.05)' : 'none',
                    lineHeight: 1.4,
                  }}>
                    <span style={{ color: 'var(--green)', fontSize: 9, flexShrink: 0, marginTop: 1 }}>✓</span>
                    {b}
                  </div>
                ))}
              </div>

              {/* Around the world */}
              <div style={{
                background: '#fff',
                border: '0.5px solid rgba(0,0,0,0.08)',
                borderRadius: 10, padding: '10px 11px',
              }}>
                <div style={{
                  fontSize: 7, fontWeight: 600, letterSpacing: '0.08em',
                  textTransform: 'uppercase', color: 'var(--muted-light)', marginBottom: 7,
                }}>
                  Around the world
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                  {result.globalRecipes.map((r, i) => (
                    <span key={i} style={{
                      padding: '4px 8px',
                      background: 'var(--tag-bg)', color: 'var(--green)',
                      borderRadius: 20, fontSize: 7.5, fontWeight: 500,
                    }}>
                      {r}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      <BottomNav />
      <Toast />

      <style>{`
        @keyframes shimmer {
          0%, 100% { opacity: 0.5; }
          50% { opacity: 0.9; }
        }
      `}</style>
    </div>
  )
}
