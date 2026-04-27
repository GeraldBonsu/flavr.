import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AppProvider } from './context/AppContext'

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

export default function App() {
  return (
    <AppProvider>
      <HashRouter>
        <Routes>
          <Route path="/"            element={<Navigate to="/onboarding" replace />} />
          <Route path="/onboarding"  element={<Onboarding />} />
          <Route path="/signup"      element={<SignUp />} />
          <Route path="/signin"      element={<SignIn />} />
          <Route path="/setup"       element={<ProfileSetup />} />
          <Route path="/home"        element={<Home />} />
          <Route path="/generating"  element={<Generating />} />
          <Route path="/recipe"      element={<RecipeResult />} />
          <Route path="/plan"        element={<MealPlan />} />
          <Route path="/saved"       element={<SavedRecipes />} />
          <Route path="/learn"       element={<IngredientLibrary />} />
          <Route path="*"            element={<Navigate to="/onboarding" replace />} />
        </Routes>
      </HashRouter>
    </AppProvider>
  )
}
