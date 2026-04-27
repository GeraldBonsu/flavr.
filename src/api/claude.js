const MODEL = 'claude-sonnet-4-6'
// Requests hit Vite's dev proxy (/anthropic → api.anthropic.com), bypassing browser CORS
const API_URL = '/anthropic/v1/messages'

function getKey() {
  return import.meta.env.REACT_APP_ANTHROPIC_KEY || ''
}

async function callClaude({ system, messages, maxTokens = 1200 }) {
  const key = getKey()
  if (!key) throw new Error('No API key — add REACT_APP_ANTHROPIC_KEY to your .env file')

  const res = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': key,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({ model: MODEL, max_tokens: maxTokens, system, messages }),
  })

  const data = await res.json()
  if (!res.ok) throw new Error(data.error?.message || `API error ${res.status}`)
  return data.content[0].text
}

function parseJSON(raw) {
  return JSON.parse(raw.replace(/```json|```/g, '').trim())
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

  const key = getKey()
  if (!key) throw new Error('No API key')

  const res = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': key,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 400,
      messages: [{
        role: 'user',
        content: [
          { type: 'image', source: { type: 'base64', media_type: safe, data: base64Data } },
          { type: 'text', text: 'List every food ingredient visible. Return ONLY a JSON array of strings e.g. ["chicken","garlic"]. Return [] if none.' },
        ],
      }],
    }),
  })

  const data = await res.json()
  if (!res.ok) throw new Error(data.error?.message || `API error ${res.status}`)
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
