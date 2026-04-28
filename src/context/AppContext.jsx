import { createContext, useContext, useState, useCallback, useEffect } from 'react'
import { onAuthStateChanged, signOut as firebaseSignOut } from 'firebase/auth'
import { doc, getDoc, collection, getDocs, addDoc, deleteDoc } from 'firebase/firestore'
import { auth, db } from '../config/firebase'

const AppContext = createContext(null)

const DEFAULT_PROFILE = { name: '', initials: '', goal: 'muscle gain', diet: [], onboarded: false }

export function AppProvider({ children }) {
  // ── Auth state ────────────────────────────────────────────────────────────
  const [authLoading,  setAuthLoading]  = useState(true)
  const [firebaseUser, setFirebaseUser] = useState(null)
  const [user,         setUser]         = useState(null)

  // ── App state ─────────────────────────────────────────────────────────────
  const [profile,       setProfile]       = useState(DEFAULT_PROFILE)
  const [ingredients,   setIngredients]   = useState([])
  const [savedRecipes,  setSavedRecipes]  = useState([])
  const [currentRecipe, setCurrentRecipe] = useState(null)
  const [toast,         setToast]         = useState({ msg: '', visible: false })

  // ── Firebase auth listener ────────────────────────────────────────────────
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setFirebaseUser(null)
        setUser(null)
        setProfile(DEFAULT_PROFILE)
        setSavedRecipes([])
        setAuthLoading(false)
        return
      }

      setFirebaseUser(fbUser)

      // Load profile and saved recipes in parallel
      try {
        const [profileSnap, recipesSnap] = await Promise.all([
          Promise.race([
            getDoc(doc(db, 'users', fbUser.uid)),
            new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 5000)),
          ]),
          getDocs(collection(db, 'users', fbUser.uid, 'savedRecipes')),
        ])

        if (profileSnap.exists()) {
          const d = profileSnap.data()
          setProfile({
            name:      d.name      || fbUser.displayName || '',
            initials:  d.initials  || '',
            goal:      d.goal      || 'muscle gain',
            diet:      d.diet      || [],
            onboarded: d.onboarded || false,
          })
          setUser({ name: d.name || fbUser.displayName || '', email: fbUser.email, provider: d.provider || 'email' })
        } else {
          setUser({ name: fbUser.displayName || '', email: fbUser.email, provider: 'email' })
        }

        const recipes = recipesSnap.docs
          .map(d => ({ ...d.data(), firestoreId: d.id }))
          .sort((a, b) => b.savedAt - a.savedAt)
        setSavedRecipes(recipes)

      } catch (err) {
        console.error('[flavr] Firestore load failed:', err)
        setUser({ name: fbUser.displayName || '', email: fbUser.email, provider: 'email' })
      }

      setAuthLoading(false)
    })

    return unsubscribe
  }, [])

  // ── Auth ──────────────────────────────────────────────────────────────────
  const signOut = useCallback(async () => {
    await firebaseSignOut(auth)
  }, [])

  // ── Ingredients ───────────────────────────────────────────────────────────
  const addIngredient = useCallback((name) => {
    const clean = name.trim().toLowerCase().replace(/[^a-z0-9 '-]/g, '')
    if (!clean || clean.length < 2) return
    setIngredients(prev => prev.includes(clean) ? prev : [...prev, clean])
  }, [])

  const removeIngredient = useCallback((index) => {
    setIngredients(prev => prev.filter((_, i) => i !== index))
  }, [])

  const clearIngredients = useCallback(() => setIngredients([]), [])

  // ── Saved recipes ─────────────────────────────────────────────────────────
  const saveRecipe = useCallback(async (recipe) => {
    // Optimistically update state first so the UI responds instantly
    setSavedRecipes(prev => {
      if (prev.find(r => r.name === recipe.name)) return prev
      return [{ ...recipe, savedAt: Date.now() }, ...prev]
    })

    if (!firebaseUser) return
    try {
      const docRef = await addDoc(
        collection(db, 'users', firebaseUser.uid, 'savedRecipes'),
        { ...recipe, savedAt: Date.now() }
      )
      // Attach the Firestore doc ID so we can delete it later
      setSavedRecipes(prev =>
        prev.map(r => r.name === recipe.name && !r.firestoreId ? { ...r, firestoreId: docRef.id } : r)
      )
    } catch (err) {
      console.error('[flavr] Failed to save recipe to Firestore:', err)
    }
  }, [firebaseUser])

  const removeRecipe = useCallback((name) => {
    setSavedRecipes(prev => {
      const recipe = prev.find(r => r.name === name)
      if (recipe?.firestoreId && firebaseUser) {
        deleteDoc(doc(db, 'users', firebaseUser.uid, 'savedRecipes', recipe.firestoreId))
          .catch(err => console.error('[flavr] Failed to remove recipe from Firestore:', err))
      }
      return prev.filter(r => r.name !== name)
    })
  }, [firebaseUser])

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
