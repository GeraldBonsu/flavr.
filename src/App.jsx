import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AppProvider, useApp } from './context/AppContext'

import Onboarding        from './screens/Onboarding'
import SignUp            from './screens/SignUp'
import SignIn            from './screens/SignIn'
import ProfileSetup      from './screens/ProfileSetup'
import Home              from './screens/Home'
import Generating        from './screens/Generating'
import RecipeResult      from './screens/RecipeResult'
import MealPlan          from './screens/MealPlan'
import SavedRecipes      from './screens/SavedRecipes'
import IngredientLibrary from './screens/IngredientLibrary'
import Account          from './screens/Account'

export default function App() {
  return (
    <AppProvider>
      <AppRoutes />
    </AppProvider>
  )
}

// AppRoutes lives inside AppProvider so it can read auth state
function AppRoutes() {
  const { authLoading } = useApp()

  // Hold on the splash until Firebase resolves the session — prevents route flicker on refresh
  if (authLoading) return <SplashScreen />

  return (
    <HashRouter>
      <Routes>
        {/* Public — redirect to app if already signed in */}
        <Route path="/"            element={<PublicRoute><Navigate to="/onboarding" replace /></PublicRoute>} />
        <Route path="/onboarding"  element={<PublicRoute><Onboarding /></PublicRoute>} />
        <Route path="/signup"      element={<PublicRoute><SignUp /></PublicRoute>} />
        <Route path="/signin"      element={<PublicRoute><SignIn /></PublicRoute>} />

        {/* Private — redirect to onboarding if not signed in */}
        <Route path="/setup"       element={<PrivateRoute><ProfileSetup /></PrivateRoute>} />
        <Route path="/home"        element={<PrivateRoute><Home /></PrivateRoute>} />
        <Route path="/generating"  element={<PrivateRoute><Generating /></PrivateRoute>} />
        <Route path="/recipe"      element={<PrivateRoute><RecipeResult /></PrivateRoute>} />
        <Route path="/plan"        element={<PrivateRoute><MealPlan /></PrivateRoute>} />
        <Route path="/saved"       element={<PrivateRoute><SavedRecipes /></PrivateRoute>} />
        <Route path="/learn"       element={<PrivateRoute><IngredientLibrary /></PrivateRoute>} />
        <Route path="/account"     element={<PrivateRoute><Account /></PrivateRoute>} />

        <Route path="*"            element={<Navigate to="/onboarding" replace />} />
      </Routes>
    </HashRouter>
  )
}

// Redirect authenticated users away from public screens
function PublicRoute({ children }) {
  const { user, profile } = useApp()
  if (user) return <Navigate to={profile.onboarded ? '/home' : '/setup'} replace />
  return children
}

// Redirect unauthenticated users away from private screens
function PrivateRoute({ children }) {
  const { user } = useApp()
  if (!user) return <Navigate to="/onboarding" replace />
  return children
}

// Shown while Firebase resolves the session on app load
function SplashScreen() {
  return (
    <div style={{
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      background: '#1A3A0A',
      minHeight: '100vh',
    }}>
      <div style={{
        fontFamily: 'Fraunces, serif',
        fontSize: 30,
        fontWeight: 600,
        color: '#B84A1E',
        letterSpacing: '-0.02em',
        marginBottom: 20,
      }}>
        flavr<span style={{ color: '#6BCB8B' }}>.</span>
      </div>
      <svg
        width="22" height="22" viewBox="0 0 24 24"
        fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="2.5" strokeLinecap="round"
        style={{ animation: 'splash-spin 0.9s linear infinite' }}
      >
        <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
      </svg>
      <style>{`@keyframes splash-spin { to { transform: rotate(360deg) } }`}</style>
    </div>
  )
}
