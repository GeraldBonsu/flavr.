import { createContext, useContext, useState, useCallback, useEffect } from 'react'
import { onAuthStateChanged, signOut as firebaseSignOut } from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'
import { auth, db } from '../config/firebase'

const AppContext = createContext(null)

export function AppProvider({ children }) {
  // ── Auth state ────────────────────────────────────────────────────────────
  const [authLoading,  setAuthLoading]  = useState(true)   // true until first onAuthStateChanged fires
  const [firebaseUser, setFirebaseUser] = useState(null)   // raw Firebase User object (needed for UID)
  const [user,         setUser]         = useState(null)   // app-level user { name, email, provider }

  // ── Profile / app state ───────────────────────────────────────────────────
  const [profile, setProfile] = useState({
    name: '', initials: '', goal: 'muscle gain', diet: [], onboarded: false,
  })
  const [ingredients,    setIngredients]    = useState([])
  const [savedRecipes,   setSavedRecipes]   = useState([])
  const [currentRecipe,  setCurrentRecipe]  = useState(null)
  const [toast,          setToast]          = useState({ msg: '', visible: false })

  // ── Listen to Firebase auth state ─────────────────────────────────────────
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setFirebaseUser(null)
        setUser(null)
        setProfile({ name: '', initials: '', goal: 'muscle gain', diet: [], onboarded: false })
        setAuthLoading(false)
        return
      }

      setFirebaseUser(fbUser)

      try {
        const snap = await Promise.race([
          getDoc(doc(db, 'users', fbUser.uid)),
          new Promise((_, reject) => setTimeout(() => reject(new Error('firestore-timeout')), 5000)),
        ])
        if (snap.exists()) {
          const d = snap.data()
          setProfile({
            name:      d.name      || fbUser.displayName || '',
            initials:  d.initials  || '',
            goal:      d.goal      || 'muscle gain',
            diet:      d.diet      || [],
            onboarded: d.onboarded || false,
          })
          setUser({ name: d.name || fbUser.displayName || '', email: fbUser.email, provider: d.provider || 'email' })
        } else {
          // Brand-new user — no Firestore doc yet; profile setup screen will create it
          setUser({ name: fbUser.displayName || '', email: fbUser.email, provider: 'email' })
        }
      } catch (err) {
        console.error('[flavr] Firestore profile load failed:', err)
        setUser({ name: fbUser.displayName || '', email: fbUser.email, provider: 'email' })
      }

      setAuthLoading(false)
    })

    return unsubscribe   // cleanup on unmount
  }, [])

  // ── Auth actions ──────────────────────────────────────────────────────────
  const signOut = useCallback(async () => {
    await firebaseSignOut(auth)
    // onAuthStateChanged fires with null → resets user + profile automatically
  }, [])

  // ── Ingredient helpers ────────────────────────────────────────────────────
  const addIngredient = useCallback((name) => {
    const clean = name.trim().toLowerCase().replace(/[^a-z0-9 '-]/g, '')
    if (!clean || clean.length < 2) return
    setIngredients(prev => prev.includes(clean) ? prev : [...prev, clean])
  }, [])

  const removeIngredient = useCallback((index) => {
    setIngredients(prev => prev.filter((_, i) => i !== index))
  }, [])

  const clearIngredients = useCallback(() => setIngredients([]), [])

  // ── Recipe helpers ────────────────────────────────────────────────────────
  const saveRecipe = useCallback((recipe) => {
    setSavedRecipes(prev => {
      if (prev.find(r => r.name === recipe.name)) return prev
      return [{ ...recipe, savedAt: Date.now() }, ...prev]
    })
  }, [])

  const removeRecipe = useCallback((name) => {
    setSavedRecipes(prev => prev.filter(r => r.name !== name))
  }, [])

  // ── Toast ─────────────────────────────────────────────────────────────────
  const showToast = useCallback((msg) => {
    setToast({ msg, visible: true })
    setTimeout(() => setToast(t => ({ ...t, visible: false })), 2400)
  }, [])

  return (
    <AppContext.Provider value={{
      authLoading, firebaseUser,
      user, signOut,
      profile, setProfile,
      ingredients, addIngredient, removeIngredient, clearIngredients,
      savedRecipes, saveRecipe, removeRecipe,
      currentRecipe, setCurrentRecipe,
      toast, showToast,
    }}>
      {children}
    </AppContext.Provider>
  )
}

export const useApp = () => useContext(AppContext)
