import { useRef, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import AppHeader from '../components/AppHeader'
import BottomNav from '../components/BottomNav'
import Toast from '../components/Toast'
import { analyzeIngredientsFromImage } from '../api/claude'

const GOAL_OPTIONS = [
  { id: 'weight loss', label: 'Weight loss' },
  { id: 'muscle gain', label: 'Muscle gain' },
  { id: 'balanced',    label: 'Balance' },
  { id: 'indulgence',  label: 'Indulge' },
]

const QUICK_ADDS = ['Eggs', 'Rice', 'Tomatoes', 'Feta', 'Chickpeas', 'Garlic', 'Onion', 'Ginger']

export default function Home() {
  const navigate = useNavigate()
  const { profile, setProfile, ingredients, addIngredient, removeIngredient, showToast } = useApp()

  const [inputVal, setInputVal] = useState('')
  const [isListening, setIsListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [analyzingImage, setAnalyzingImage] = useState(false)

  const recognitionRef = useRef(null)
  const inputRef = useRef(null)
  const photoInputRef = useRef(null)
  const videoInputRef = useRef(null)

  /* ── Text input ── */
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      if (inputVal.trim()) {
        addIngredient(inputVal)
        setInputVal('')
      }
    }
    if (e.key === 'Backspace' && !inputVal && ingredients.length > 0) {
      removeIngredient(ingredients.length - 1)
    }
  }

  /* ── Voice recognition ── */
  const startListening = useCallback(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) {
      showToast('Voice not supported in this browser — try Chrome')
      return
    }
    const rec = new SR()
    rec.continuous = true
    rec.interimResults = true
    rec.lang = 'en-US'

    rec.onresult = (e) => {
      const last = e.results[e.results.length - 1]
      const text = last[0].transcript
      setTranscript(text)
      if (last.isFinal) {
        // Split by commas / "and" / natural pauses
        const parts = text.split(/,|\band\b|\bwith\b/i)
        parts.forEach(p => addIngredient(p.trim()))
        setTranscript('')
      }
    }
    rec.onerror = () => { setIsListening(false); setTranscript('') }
    rec.onend = () => { setIsListening(false); setTranscript('') }

    recognitionRef.current = rec
    rec.start()
    setIsListening(true)
  }, [addIngredient, showToast])

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop()
    setIsListening(false)
    setTranscript('')
  }, [])

  /* ── Image analysis ── */
  const processFile = useCallback(async (file) => {
    if (!file) return
    setAnalyzingImage(true)
    try {
      let base64, mediaType
      if (file.type.startsWith('video/')) {
        // Extract frame from video
        const result = await extractVideoFrame(file)
        base64 = result.base64
        mediaType = 'image/jpeg'
      } else {
        const result = await readFileAsBase64(file)
        base64 = result.base64
        mediaType = file.type || 'image/jpeg'
      }
      const found = await analyzeIngredientsFromImage(base64, mediaType)
      if (found.length === 0) {
        showToast('No ingredients detected — try a clearer photo')
      } else {
        found.forEach(ing => addIngredient(ing))
        showToast(`Found ${found.length} ingredient${found.length > 1 ? 's' : ''}!`)
      }
    } catch (err) {
      console.error(err)
      showToast('Could not analyse image — please try again')
    } finally {
      setAnalyzingImage(false)
      if (photoInputRef.current) photoInputRef.current.value = ''
      if (videoInputRef.current) videoInputRef.current.value = ''
    }
  }, [addIngredient, showToast])

  const handlePhotoChange = (e) => processFile(e.target.files[0])
  const handleVideoChange = (e) => processFile(e.target.files[0])

  /* ── Generate ── */
  const handleGenerate = () => {
    if (ingredients.length < 2) {
      showToast('Add at least 2 ingredients to generate a recipe')
      return
    }
    navigate('/generating')
  }

  const greeting = getGreeting()

  return (
    <div className="screen" style={{ background: 'var(--bg)' }}>
      <AppHeader />

      <div className="content-scroll" style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        {/* Greeting */}
        <div className="serif" style={{ fontSize: 18, fontWeight: 400, color: 'var(--text)', lineHeight: 1.3 }}>
          {greeting}, {profile.name}.<br />
          <em style={{ fontStyle: 'italic', color: 'var(--accent)' }}>What's in your kitchen?</em>
        </div>

        {/* Ingredient input box */}
        <div style={{
          background: '#fff',
          border: '0.5px solid rgba(0,0,0,0.1)',
          borderRadius: 12,
          padding: '10px 12px',
        }}>
          <div style={{
            fontSize: 8, fontWeight: 600, letterSpacing: '0.08em',
            textTransform: 'uppercase', color: 'var(--muted-light)', marginBottom: 8,
          }}>
            Ingredients available
          </div>

          {/* Tag + input row */}
          <div
            style={{
              display: 'flex', flexWrap: 'wrap', gap: 5, minHeight: 32,
              cursor: 'text', marginBottom: 8,
            }}
            onClick={() => inputRef.current?.focus()}
          >
            {ingredients.map((ing, i) => (
              <span key={ing} className="i-tag">
                {ing}
                <span className="i-tag-x" onClick={(e) => { e.stopPropagation(); removeIngredient(i) }}>✕</span>
              </span>
            ))}
            <input
              ref={inputRef}
              value={inputVal}
              onChange={e => setInputVal(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={ingredients.length === 0 ? 'Type an ingredient, press Enter…' : ''}
              style={{
                border: 'none', outline: 'none', background: 'transparent',
                fontSize: 11, fontFamily: 'Epilogue, sans-serif',
                color: 'var(--text)', minWidth: 120, flex: 1,
              }}
            />
          </div>

          {/* Voice / photo / video row */}
          <div style={{ display: 'flex', gap: 6 }}>
            {/* Voice */}
            <button
              onClick={isListening ? stopListening : startListening}
              style={{
                flex: 1,
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5,
                padding: '7px 8px',
                background: isListening ? '#FEEFEA' : 'var(--surface2)',
                border: isListening ? '1px solid var(--accent)' : '0.5px solid rgba(0,0,0,0.1)',
                borderRadius: 8,
                fontSize: 9, fontWeight: 500, color: isListening ? 'var(--accent)' : 'var(--muted)',
                fontFamily: 'Epilogue, sans-serif',
                cursor: 'pointer',
                transition: 'all 0.15s',
              }}
            >
              <MicIcon active={isListening} />
              {isListening ? 'Listening…' : 'Voice note'}
            </button>

            {/* Photo */}
            <button
              onClick={() => photoInputRef.current?.click()}
              disabled={analyzingImage}
              style={{
                flex: 1,
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5,
                padding: '7px 8px',
                background: 'var(--surface2)',
                border: '0.5px solid rgba(0,0,0,0.1)',
                borderRadius: 8,
                fontSize: 9, fontWeight: 500, color: 'var(--muted)',
                fontFamily: 'Epilogue, sans-serif',
                cursor: analyzingImage ? 'not-allowed' : 'pointer',
                opacity: analyzingImage ? 0.6 : 1,
              }}
            >
              <CameraIcon />
              {analyzingImage ? 'Scanning…' : 'Photo / video'}
            </button>

            <input
              ref={photoInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              style={{ display: 'none' }}
              onChange={handlePhotoChange}
            />
            <input
              ref={videoInputRef}
              type="file"
              accept="image/*,video/*"
              style={{ display: 'none' }}
              onChange={handleVideoChange}
            />
          </div>

          {/* Voice transcript preview */}
          {isListening && transcript && (
            <div style={{
              marginTop: 6,
              padding: '6px 10px',
              background: '#FEEFEA',
              borderRadius: 7,
              fontSize: 10,
              color: 'var(--accent)',
              fontStyle: 'italic',
            }}>
              "{transcript}"
            </div>
          )}
        </div>

        {/* Quick add */}
        <div>
          <div style={{
            fontSize: 8, fontWeight: 600, letterSpacing: '0.08em',
            textTransform: 'uppercase', color: 'var(--muted-light)', marginBottom: 7,
          }}>
            Quick add
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
            {QUICK_ADDS.map(q => (
              <button
                key={q}
                onClick={() => addIngredient(q)}
                style={{
                  padding: '5px 10px',
                  borderRadius: 20,
                  border: '0.5px dashed rgba(0,0,0,0.15)',
                  background: 'none',
                  fontSize: 9,
                  color: 'var(--muted)',
                  cursor: 'pointer',
                  fontFamily: 'Epilogue, sans-serif',
                  transition: 'all 0.12s',
                }}
              >
                + {q}
              </button>
            ))}
          </div>
        </div>

        {/* Goal pills */}
        <div>
          <div style={{
            fontSize: 8, fontWeight: 600, letterSpacing: '0.08em',
            textTransform: 'uppercase', color: 'var(--muted-light)', marginBottom: 7,
          }}>
            Your goal
          </div>
          <div style={{ display: 'flex', gap: 5 }}>
            {GOAL_OPTIONS.map(g => (
              <button
                key={g.id}
                onClick={() => setProfile(p => ({ ...p, goal: g.id }))}
                style={{
                  flex: 1,
                  padding: '7px 4px',
                  borderRadius: 10,
                  border: profile.goal === g.id ? '1px solid var(--green)' : '0.5px solid rgba(0,0,0,0.1)',
                  background: profile.goal === g.id ? 'var(--tag-bg)' : '#fff',
                  fontSize: 8,
                  fontWeight: 500,
                  color: profile.goal === g.id ? 'var(--green)' : 'var(--muted)',
                  cursor: 'pointer',
                  fontFamily: 'Epilogue, sans-serif',
                  textAlign: 'center',
                  transition: 'all 0.15s',
                  lineHeight: 1.3,
                }}
              >
                {g.label}
              </button>
            ))}
          </div>
        </div>

        {/* Generate button */}
        <button
          className="btn-accent"
          onClick={handleGenerate}
          disabled={ingredients.length < 2}
          style={{ marginTop: 4 }}
        >
          Generate my recipe →
        </button>
      </div>

      <BottomNav />
      <Toast />
    </div>
  )
}

/* ── Helpers ── */
function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

function readFileAsBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      const dataUrl = e.target.result
      resolve({ base64: dataUrl.split(',')[1] })
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

function extractVideoFrame(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const video = document.createElement('video')
    video.crossOrigin = 'anonymous'
    video.src = url

    video.onloadedmetadata = () => {
      video.currentTime = Math.min(1, video.duration / 2)
    }

    video.onseeked = () => {
      const canvas = document.createElement('canvas')
      canvas.width = Math.min(video.videoWidth, 1280)
      canvas.height = Math.round(canvas.width * (video.videoHeight / video.videoWidth))
      canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height)
      const dataUrl = canvas.toDataURL('image/jpeg', 0.85)
      URL.revokeObjectURL(url)
      resolve({ base64: dataUrl.split(',')[1] })
    }

    video.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Video load failed')) }
    video.load()
  })
}

function MicIcon({ active }) {
  return (
    <svg width="12" height="12" viewBox="0 0 20 20" fill="none" stroke={active ? 'var(--accent)' : 'var(--muted)'} strokeWidth="1.8" strokeLinecap="round">
      <rect x="6" y="2" width="8" height="11" rx="4"/>
      <path d="M3 10a7 7 0 0014 0M10 17v3"/>
    </svg>
  )
}

function CameraIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 20 20" fill="none" stroke="var(--muted)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 7.5A1.5 1.5 0 013.5 6h1.086a1.5 1.5 0 001.342-.83L7 3h6l1.072 2.17A1.5 1.5 0 0015.414 6H16.5A1.5 1.5 0 0118 7.5V15a1.5 1.5 0 01-1.5 1.5h-13A1.5 1.5 0 012 15V7.5z"/>
      <circle cx="10" cy="11" r="3"/>
    </svg>
  )
}
