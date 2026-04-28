import { auth } from '../config/firebase'

const MODEL = 'claude-sonnet-4-6'

async function callApi(body) {
  if (import.meta.env.DEV) {
    // Local dev: Vite proxy forwards /anthropic → api.anthropic.com, key stays in .env
    const key = import.meta.env.REACT_APP_ANTHROPIC_KEY
    if (!key) throw new Error('No API key — add REACT_APP_ANTHROPIC_KEY to your .env file')

    const res = await fetch('/anthropic/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type':                          'application/json',
        'x-api-key':                             key,
        'anthropic-version':                     '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify(body),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error?.message || `API error ${res.status}`)
    return data
  }

  // Production: serverless function holds the key — send Firebase auth token instead
  const user = auth.currentUser
  if (!user) throw new Error('auth-expired')

  const token = await user.getIdToken()
  const res = await fetch('/api/claude', {
    method: 'POST',
    headers: {
      'Content-Type':  'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify(body),
  })

  if (res.status === 401) throw new Error('auth-expired')
  const data = await res.json()
  if (!res.ok) throw new Error(data.error?.message || `API error ${res.status}`)
  return data
}

function parseJSON(raw) {
  return JSON.parse(raw.replace(/```json|```/g, '').trim())
}

async function callClaude({ system, messages, maxTokens = 1200 }) {
  const data = await callApi({ model: MODEL, max_tokens: maxTokens, system, messages })
  return data.content[0].text
}

export async function generateRecipe({ ingredients, goal, diet }) {
  const dietStr = diet.length ? diet.join(', ') : 'none'
  const raw = await callClaude({
    system: 'You are a professional chef and nutritionist. Respond with valid JSON ONLY — no markdown, no extra text.',
    messages: [{
      role: 'user',
      content: `Generate a recipe using: ${ingredients.join(', ')}.
Goal: ${goal}. Dietary restrictions: ${dietStr}.
Return ONLY this JSON (no markdown):
{
  "name": "Recipe Name",
  "emoji": "🍳",
  "cookTime": "25 mins",
  "servings": 2,
  "cuisine": "Mediterranean",
  "calories": 450,
  "protein": "35g",
  "carbs": "28g",
  "fats": "18g",
  "ingredients": [{"item": "chicken breast", "amount": "200g", "extra": false}],
  "steps": ["Step 1.", "Step 2.", "Step 3."],
  "goalNote": "Two sentences on why this recipe suits the ${goal} goal."
}`,
    }],
  })
  return parseJSON(raw)
}

export async function lookupIngredient(ingredient) {
  const raw = await callClaude({
    maxTokens: 900,
    system: 'You are a culinary historian and nutritionist. Respond with valid JSON ONLY — no markdown.',
    messages: [{
      role: 'user',
      content: `Educational info about: ${ingredient}
Return ONLY this JSON (no markdown):
{
  "name": "Proper name",
  "category": "e.g. Spice",
  "region": "e.g. South Asia",
  "origin": "2-3 sentences on origin and history.",
  "cultural": "2-3 sentences on cultural significance.",
  "benefits": ["benefit 1", "benefit 2", "benefit 3", "benefit 4"],
  "globalRecipes": ["Dish (Country)", "Dish (Country)", "Dish (Country)", "Dish (Country)"]
}`,
    }],
  })
  return parseJSON(raw)
}

export async function analyzeIngredientsFromImage(base64Data, mediaType) {
  const safe = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'].includes(mediaType)
    ? mediaType : 'image/jpeg'

  const data = await callApi({
    model: MODEL,
    max_tokens: 400,
    messages: [{
      role: 'user',
      content: [
        { type: 'image', source: { type: 'base64', media_type: safe, data: base64Data } },
        { type: 'text', text: 'List every food ingredient visible. Return ONLY a JSON array of strings e.g. ["chicken","garlic"]. Return [] if none.' },
      ],
    }],
  })
  return parseJSON(data.content[0].text)
}

export async function generateMealPlan({ goal, diet }) {
  const raw = await callClaude({
    maxTokens: 2000,
    system: 'You are a professional nutritionist. Respond with valid JSON ONLY.',
    messages: [{
      role: 'user',
      content: `7-day meal plan for goal: ${goal}. Restrictions: ${diet.join(', ') || 'none'}.
Return ONLY this JSON (no markdown):
{
  "avgKcal": 2140,
  "avgProtein": "148g",
  "totalMeals": 21,
  "days": [
    {
      "day": "Monday",
      "meals": [
        {"type": "b", "label": "Breakfast", "name": "Meal name", "kcal": 420},
        {"type": "l", "label": "Lunch",     "name": "Meal name", "kcal": 510},
        {"type": "d", "label": "Dinner",    "name": "Meal name", "kcal": 580}
      ]
    }
  ]
}
(all 7 days)`,
    }],
  })
  return parseJSON(raw)
}
