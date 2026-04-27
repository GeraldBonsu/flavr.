import { createContext, useContext, useState, useCallback } from 'react'

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState({
    name: '',
    initials: '',
    goal: 'muscle gain',
    diet: [],
    onboarded: false,
  })

  const signIn = useCallback((u) => setUser(u), [])
  const signOut = useCallback(() => { setUser(null); setProfile({ name: '', initials: '', goal: 'muscle gain', diet: [], onboarded: false }) }, [])
  const [ingredients, setIngredients] = useState([])
  const [savedRecipes, setSavedRecipes] = useState([])
  const [currentRecipe, setCurrentRecipe] = useState(null)
  const [toast, setToast] = useState({ msg: '', visible: false })

  const showToast = useCallback((msg) => {
    setToast({ msg, visible: true })
    setTimeout(() => setToast(t => ({ ...t, visible: false })), 2400)
  }, [])

  const addIngredient = useCallback((name) => {
    const clean = name.trim().toLowerCase().replace(/[^a-z0-9 '-]/g, '')
    if (!clean || clean.length < 2) return
    setIngredients(prev => prev.includes(clean) ? prev : [...prev, clean])
  }, [])

  const removeIngredient = useCallback((index) => {
    setIngredients(prev => prev.filter((_, i) => i !== index))
  }, [])

  const clearIngredients = useCallback(() => setIngredients([]), [])

  const saveRecipe = useCallback((recipe) => {
    setSavedRecipes(prev => {
      if (prev.find(r => r.name === recipe.name)) return prev
      return [{ ...recipe, savedAt: Date.now() }, ...prev]
    })
  }, [])

  const removeRecipe = useCallback((name) => {
    setSavedRecipes(prev => prev.filter(r => r.name !== name))
  }, [])

  return (
    <AppContext.Provider value={{
      user, signIn, signOut,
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
