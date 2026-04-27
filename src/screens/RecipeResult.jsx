import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import Toast from '../components/Toast'

export default function RecipeResult() {
  const navigate = useNavigate()
  const { currentRecipe, profile, saveRecipe, clearIngredients, showToast } = useApp()

  if (!currentRecipe) {
    navigate('/home')
    return null
  }

  const r = currentRecipe

  const handleSave = () => {
    saveRecipe({ ...r, goal: profile.goal })
    showToast('Recipe saved ✓')
  }

  const handleNew = () => {
    clearIngredients()
    navigate('/home')
  }

  return (
    <div className="screen" style={{ background: 'var(--bg)' }}>
      {/* Recipe hero header */}
      <div style={{
        background: '#2D1A0E',
        padding: '14px 18px 16px',
        flexShrink: 0,
      }}>
        {/* Status bar */}
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          marginBottom: 10,
        }}>
          <button
            onClick={() => navigate(-1)}
            style={{
              background: 'rgba(255,255,255,0.12)', border: 'none',
              borderRadius: 20, padding: '4px 12px',
              fontSize: 9, color: 'rgba(255,255,255,0.7)',
              fontFamily: 'Epilogue, sans-serif', cursor: 'pointer',
            }}
          >
            ← Back
          </button>
          <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.45)', letterSpacing: '0.06em' }}>
            Recipe result
          </span>
          <div style={{ width: 52 }} />
        </div>

        <div style={{
          fontSize: 8, letterSpacing: '0.12em', textTransform: 'uppercase',
          color: 'rgba(255,255,255,0.38)', marginBottom: 5,
        }}>
          {r.cuisine} · {profile.goal}
        </div>

        <div className="serif" style={{
          fontSize: 20, fontWeight: 400, color: '#fff',
          lineHeight: 1.2, marginBottom: 10,
        }}>
          {r.emoji} {r.name}
        </div>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {[`⏱ ${r.cookTime}`, `👤 ${r.servings} servings`, `🔥 Easy`].map(chip => (
            <span key={chip} style={{
              fontSize: 8, color: 'rgba(255,255,255,0.55)',
              background: 'rgba(255,255,255,0.1)',
              padding: '3px 9px', borderRadius: 20,
            }}>
              {chip}
            </span>
          ))}
        </div>
      </div>

      {/* Macro strip */}
      <div className="macro-strip">
        <div className="macro-cell">
          <div className="macro-num cal">{r.calories}</div>
          <div className="macro-lbl">kcal</div>
        </div>
        <div className="macro-cell">
          <div className="macro-num">{r.protein}</div>
          <div className="macro-lbl">protein</div>
        </div>
        <div className="macro-cell">
          <div className="macro-num">{r.carbs}</div>
          <div className="macro-lbl">carbs</div>
        </div>
        <div className="macro-cell">
          <div className="macro-num">{r.fats}</div>
          <div className="macro-lbl">fats</div>
        </div>
      </div>

      {/* Body */}
      <div className="content-scroll" style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 14 }}>
        {/* Ingredients */}
        <div>
          <div className="sec-title">Ingredients</div>
          {r.ingredients.map((ing, i) => (
            <div key={i} style={{
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '5px 0',
              borderBottom: '0.5px solid rgba(0,0,0,0.05)',
            }}>
              <div style={{
                width: 5, height: 5, borderRadius: '50%',
                background: 'var(--accent)', flexShrink: 0,
              }} />
              <span style={{ fontSize: 10, color: 'var(--text)', flex: 1 }}>{ing.item}</span>
              <span style={{ fontSize: 9, color: 'var(--muted)', fontWeight: 500 }}>{ing.amount}</span>
              {ing.extra && (
                <span style={{ fontSize: 8, color: 'var(--muted-light)', fontStyle: 'italic' }}>suggested</span>
              )}
            </div>
          ))}
        </div>

        {/* Method */}
        <div>
          <div className="sec-title">Method</div>
          {r.steps.map((step, i) => (
            <div key={i} style={{
              display: 'flex', gap: 10, padding: '6px 0',
              borderBottom: '0.5px solid rgba(0,0,0,0.05)',
            }}>
              <div style={{
                width: 18, height: 18, borderRadius: '50%',
                background: 'var(--green)',
                color: '#fff', fontSize: 8, fontWeight: 600,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexShrink: 0, marginTop: 1,
              }}>
                {i + 1}
              </div>
              <span style={{ fontSize: 10, color: 'var(--text)', lineHeight: 1.6, flex: 1 }}>
                {step}
              </span>
            </div>
          ))}
        </div>

        {/* Goal note */}
        <div style={{
          background: 'var(--tag-bg)',
          borderRadius: 10,
          padding: '10px 12px',
        }}>
          <div style={{ fontSize: 8, fontWeight: 600, color: 'var(--green)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 4 }}>
            For your {profile.goal} goal
          </div>
          <div style={{ fontSize: 10, color: 'var(--text)', lineHeight: 1.6 }}>
            {r.goalNote}
          </div>
        </div>
      </div>

      {/* Actions */}
      <div style={{
        display: 'flex', gap: 8,
        padding: '10px 16px 20px',
        borderTop: '0.5px solid var(--border)',
        flexShrink: 0,
      }}>
        <button
          onClick={handleSave}
          style={{
            flex: 1, padding: '10px 6px',
            borderRadius: 9, fontSize: 10, fontWeight: 500,
            fontFamily: 'Epilogue, sans-serif',
            background: '#fff',
            color: 'var(--text)',
            border: '0.5px solid rgba(0,0,0,0.12)',
            cursor: 'pointer',
          }}
        >
          Save recipe
        </button>
        <button
          onClick={handleNew}
          style={{
            flex: 1, padding: '10px 6px',
            borderRadius: 9, fontSize: 10, fontWeight: 500,
            fontFamily: 'Epilogue, sans-serif',
            background: 'var(--accent)',
            color: '#fff',
            border: 'none',
            cursor: 'pointer',
          }}
        >
          New recipe →
        </button>
      </div>

      <Toast />
    </div>
  )
}
