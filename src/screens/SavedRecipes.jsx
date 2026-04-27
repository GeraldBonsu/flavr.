import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AppHeader from '../components/AppHeader'
import BottomNav from '../components/BottomNav'
import Toast from '../components/Toast'
import { useApp } from '../context/AppContext'

const FILTERS = ['All', 'Muscle gain', 'Weight loss', 'Balanced', 'Vegan', 'Halal']

export default function SavedRecipes() {
  const navigate = useNavigate()
  const { savedRecipes, removeRecipe, setCurrentRecipe, showToast } = useApp()
  const [activeFilter, setActiveFilter] = useState('All')

  const filtered = activeFilter === 'All'
    ? savedRecipes
    : savedRecipes.filter(r =>
        r.goal === activeFilter.toLowerCase() ||
        (r.diet && r.diet.includes(activeFilter))
      )

  const handleView = (recipe) => {
    setCurrentRecipe(recipe)
    navigate('/recipe')
  }

  const handleRemove = (e, name) => {
    e.stopPropagation()
    removeRecipe(name)
    showToast('Recipe removed')
  }

  return (
    <div className="screen" style={{ background: 'var(--bg)' }}>
      <AppHeader />

      <div className="content-scroll" style={{ padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div className="serif" style={{ fontSize: 18, fontWeight: 400, color: 'var(--text)' }}>
          Saved recipes
        </div>

        {/* Filter chips */}
        <div style={{ display: 'flex', gap: 5, overflowX: 'auto', paddingBottom: 2 }}>
          {FILTERS.map(f => (
            <button
              key={f}
              onClick={() => setActiveFilter(f)}
              style={{
                padding: '5px 11px',
                borderRadius: 20,
                fontSize: 8,
                fontWeight: 500,
                fontFamily: 'Epilogue, sans-serif',
                border: activeFilter === f ? 'none' : '0.5px solid rgba(0,0,0,0.1)',
                background: activeFilter === f ? 'var(--text)' : '#fff',
                color: activeFilter === f ? '#fff' : 'var(--muted)',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                flexShrink: 0,
                transition: 'all 0.15s',
              }}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Empty state */}
        {filtered.length === 0 && (
          <div style={{
            textAlign: 'center',
            padding: '48px 20px',
          }}>
            <div style={{ fontSize: 44, marginBottom: 12 }}>📒</div>
            <div className="serif" style={{ fontSize: 18, color: 'var(--text)', marginBottom: 6 }}>
              No saved recipes
            </div>
            <div style={{ fontSize: 11, color: 'var(--muted)', lineHeight: 1.6 }}>
              Generate a recipe and tap "Save recipe" to keep it here
            </div>
            <button
              onClick={() => navigate('/home')}
              style={{
                marginTop: 16,
                padding: '10px 20px',
                background: 'var(--accent)',
                color: '#fff',
                border: 'none',
                borderRadius: 10,
                fontSize: 11,
                fontWeight: 500,
                fontFamily: 'Epilogue, sans-serif',
                cursor: 'pointer',
              }}
            >
              Generate a recipe →
            </button>
          </div>
        )}

        {/* Recipe cards */}
        {filtered.map(r => (
          <div
            key={r.name}
            onClick={() => handleView(r)}
            style={{
              background: '#fff',
              border: '0.5px solid rgba(0,0,0,0.08)',
              borderRadius: 11,
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '11px 12px',
              cursor: 'pointer',
              transition: 'border-color 0.15s',
            }}
          >
            <div style={{ fontSize: 28, flexShrink: 0 }}>{r.emoji || '🍽'}</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 11, fontWeight: 500, color: 'var(--text)', marginBottom: 2 }}>
                {r.name}
              </div>
              <div style={{ fontSize: 8, color: 'var(--muted-light)', marginBottom: 5 }}>
                {r.calories} kcal · {r.protein} protein · {r.cookTime}
              </div>
              <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                {r.goal && (
                  <span style={{
                    padding: '2px 7px', borderRadius: 20,
                    fontSize: 7, fontWeight: 500,
                    background: 'var(--tag-bg)', color: 'var(--green)',
                  }}>
                    {r.goal}
                  </span>
                )}
                {r.cuisine && (
                  <span style={{
                    padding: '2px 7px', borderRadius: 20,
                    fontSize: 7, fontWeight: 500,
                    background: 'var(--tag-bg)', color: 'var(--green)',
                  }}>
                    {r.cuisine}
                  </span>
                )}
              </div>
            </div>
            <button
              onClick={(e) => handleRemove(e, r.name)}
              style={{
                width: 28, height: 28, borderRadius: '50%',
                background: '#FEEFEA',
                border: 'none',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 13, cursor: 'pointer', flexShrink: 0,
                color: 'var(--accent)',
              }}
              title="Remove"
            >
              ♥
            </button>
          </div>
        ))}
      </div>

      <BottomNav />
      <Toast />
    </div>
  )
}
