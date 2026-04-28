import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { doc, setDoc } from 'firebase/firestore'
import { useApp } from '../context/AppContext'
import { db } from '../config/firebase'
import AppHeader from '../components/AppHeader'

const goals = [
  { id: 'muscle gain',  icon: '💪', label: 'Muscle gain',  sub: 'High protein meals' },
  { id: 'weight loss',  icon: '🔥', label: 'Weight loss',  sub: 'Lower calorie, filling' },
  { id: 'balanced',     icon: '⚖️', label: 'Balanced',     sub: 'Well-rounded nutrition' },
  { id: 'indulgence',   icon: '🍰', label: 'Indulgence',   sub: 'No restrictions' },
]

const diets = ['Halal', 'Vegan', 'Vegetarian', 'Gluten-free', 'Dairy-free', 'No pork', 'Keto', 'Paleo']

const steps = [
  { n: 1, label: 'About you' },
  { n: 2, label: 'Your goals' },
  { n: 3, label: 'Preferences' },
]

export default function ProfileSetup() {
  const navigate = useNavigate()
  const { profile, setProfile, firebaseUser } = useApp()
  const [step,   setStep]   = useState(1)
  const [name,   setName]   = useState(profile.name)
  const [goal,   setGoal]   = useState(profile.goal)
  const [diet,   setDiet]   = useState(profile.diet)
  const [saving, setSaving] = useState(false)

  const toggleDiet = (d) => {
    setDiet(prev => prev.includes(d) ? prev.filter(x => x !== d) : [...prev, d])
  }

  const handleContinue = async () => {
    if (step < 3) {
      setStep(s => s + 1)
      return
    }

    const initials = name.trim().split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || 'ME'

    if (firebaseUser) {
      setSaving(true)
      try {
        const provider = firebaseUser.providerData?.[0]?.providerId?.replace('.com', '') ?? 'email'
        await setDoc(doc(db, 'users', firebaseUser.uid), {
          name: name.trim(), initials, goal, diet, onboarded: true,
          email: firebaseUser.email, provider,
          updatedAt: new Date().toISOString(),
        }, { merge: true })
      } catch (err) {
        console.error('[flavr] Failed to save profile to Firestore:', err)
      } finally {
        setSaving(false)
      }
    }

    setProfile(p => ({ ...p, name: name.trim(), initials, goal, diet, onboarded: true }))
    navigate('/home')
  }

  const progress = (step / 3) * 100

  return (
    <div className="screen" style={{ background: 'var(--bg)' }}>
      <AppHeader showAvatar={false} />

      {/* Progress bar */}
      <div style={{
        height: 3,
        background: 'rgba(0,0,0,0.06)',
        borderRadius: 2,
        margin: '0 18px 0',
        flexShrink: 0,
      }}>
        <div style={{
          height: '100%',
          width: `${progress}%`,
          background: 'var(--accent)',
          borderRadius: 2,
          transition: 'width 0.3s ease',
        }} />
      </div>

      <div className="content-scroll" style={{ padding: '16px 18px' }}>
        <div style={{
          fontSize: 9, letterSpacing: '0.1em', textTransform: 'uppercase',
          color: 'var(--muted)', marginBottom: 6,
        }}>
          Step {step} of 3 — {steps[step - 1].label}
        </div>

        {step === 1 && <StepName name={name} setName={setName} />}
        {step === 2 && <StepGoal goal={goal} setGoal={setGoal} />}
        {step === 3 && <StepDiet diet={diet} toggleDiet={toggleDiet} />}
      </div>

      <div style={{ padding: '10px 18px 20px', flexShrink: 0 }}>
        <button className="btn-dark" onClick={handleContinue} disabled={saving}>
          {step < 3 ? 'Continue →' : saving ? 'Saving…' : 'Start cooking →'}
        </button>
      </div>
    </div>
  )
}

function StepName({ name, setName }) {
  return (
    <>
      <div className="serif" style={{ fontSize: 22, fontWeight: 400, color: 'var(--text)', marginBottom: 4 }}>
        What should we call you?
      </div>
      <div style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 20 }}>
        Personalise your flavr. experience
      </div>
      <label style={{ fontSize: 9, fontWeight: 500, letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--muted-light)', display: 'block', marginBottom: 8 }}>
        Your name
      </label>
      <input
        type="text"
        value={name}
        onChange={e => setName(e.target.value)}
        placeholder="e.g. Amir"
        style={{
          width: '100%',
          padding: '12px 14px',
          border: '0.5px solid rgba(0,0,0,0.12)',
          borderRadius: 10,
          fontFamily: 'Epilogue, sans-serif',
          fontSize: 14,
          color: 'var(--text)',
          background: '#fff',
          outline: 'none',
        }}
      />
    </>
  )
}

function StepGoal({ goal, setGoal }) {
  return (
    <>
      <div className="serif" style={{ fontSize: 22, fontWeight: 400, color: 'var(--text)', marginBottom: 4 }}>
        What are you cooking towards?
      </div>
      <div style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 16 }}>
        We'll tailor every recipe to your goal
      </div>
      <div style={{
        display: 'grid', gridTemplateColumns: '1fr 1fr',
        gap: 8, marginBottom: 10,
      }}>
        {goals.map(g => (
          <button
            key={g.id}
            onClick={() => setGoal(g.id)}
            style={{
              border: goal === g.id ? '1.5px solid var(--green)' : '0.5px solid rgba(0,0,0,0.1)',
              borderRadius: 10,
              padding: '12px 10px',
              background: goal === g.id ? 'var(--tag-bg)' : '#fff',
              cursor: 'pointer',
              textAlign: 'left',
              transition: 'all 0.15s',
            }}
          >
            <div style={{ fontSize: 18, marginBottom: 5 }}>{g.icon}</div>
            <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--text)', marginBottom: 2 }}>{g.label}</div>
            <div style={{ fontSize: 8, color: 'var(--muted)' }}>{g.sub}</div>
          </button>
        ))}
      </div>
    </>
  )
}

function StepDiet({ diet, toggleDiet }) {
  return (
    <>
      <div className="serif" style={{ fontSize: 22, fontWeight: 400, color: 'var(--text)', marginBottom: 4 }}>
        Any dietary preferences?
      </div>
      <div style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 16 }}>
        Select all that apply — or skip this step
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
        {diets.map(d => (
          <button
            key={d}
            onClick={() => toggleDiet(d)}
            style={{
              padding: '7px 13px',
              borderRadius: 20,
              fontSize: 10,
              fontWeight: 500,
              border: diet.includes(d) ? '1.5px solid var(--green)' : '0.5px solid rgba(0,0,0,0.12)',
              background: diet.includes(d) ? 'var(--tag-bg)' : '#fff',
              color: diet.includes(d) ? 'var(--green)' : 'var(--muted)',
              cursor: 'pointer',
              fontFamily: 'Epilogue, sans-serif',
              transition: 'all 0.15s',
            }}
          >
            {d}
          </button>
        ))}
      </div>
    </>
  )
}
