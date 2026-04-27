import { useState } from 'react'
import AppHeader from '../components/AppHeader'
import BottomNav from '../components/BottomNav'
import Toast from '../components/Toast'
import { useApp } from '../context/AppContext'
import { generateMealPlan } from '../api/claude'

const STATIC_PLAN = {
  avgKcal: 2140,
  avgProtein: '148g',
  totalMeals: 21,
  days: [
    { day: 'Monday', meals: [
      { type: 'b', label: 'Breakfast', name: 'Overnight oats with banana & almond butter', kcal: 420 },
      { type: 'l', label: 'Lunch',     name: 'Grilled chicken & quinoa salad',             kcal: 510 },
      { type: 'd', label: 'Dinner',    name: 'Salmon with roasted sweet potato & greens',  kcal: 580 },
    ]},
    { day: 'Tuesday', meals: [
      { type: 'b', label: 'Breakfast', name: 'Scrambled eggs with smoked salmon on rye',   kcal: 390 },
      { type: 'l', label: 'Lunch',     name: 'Lentil & vegetable soup with sourdough',     kcal: 440 },
      { type: 'd', label: 'Dinner',    name: 'Beef stir-fry with broccoli & brown rice',   kcal: 620 },
    ]},
    { day: 'Wednesday', meals: [
      { type: 'b', label: 'Breakfast', name: 'Greek yogurt parfait with granola & berries',kcal: 360 },
      { type: 'l', label: 'Lunch',     name: 'Turkey & avocado whole wheat wrap',          kcal: 480 },
      { type: 'd', label: 'Dinner',    name: 'Chickpea curry with basmati rice',            kcal: 560 },
    ]},
    { day: 'Thursday', meals: [
      { type: 'b', label: 'Breakfast', name: 'Protein smoothie with spinach & mango',      kcal: 340 },
      { type: 'l', label: 'Lunch',     name: 'Tuna niçoise salad',                         kcal: 520 },
      { type: 'd', label: 'Dinner',    name: 'Pork tenderloin with roasted Mediterranean veg', kcal: 590 },
    ]},
    { day: 'Friday', meals: [
      { type: 'b', label: 'Breakfast', name: 'Whole grain pancakes with blueberries',      kcal: 410 },
      { type: 'l', label: 'Lunch',     name: 'Grilled halloumi & roasted pepper salad',    kcal: 460 },
      { type: 'd', label: 'Dinner',    name: 'Prawn & vegetable fried rice',               kcal: 540 },
    ]},
    { day: 'Saturday', meals: [
      { type: 'b', label: 'Breakfast', name: 'Avocado toast with poached eggs',            kcal: 430 },
      { type: 'l', label: 'Lunch',     name: 'Chicken shawarma bowl with tzatziki',        kcal: 530 },
      { type: 'd', label: 'Dinner',    name: 'Lamb kofta with tabbouleh & flatbread',      kcal: 610 },
    ]},
    { day: 'Sunday', meals: [
      { type: 'b', label: 'Breakfast', name: 'Shakshuka with feta & herbs',               kcal: 380 },
      { type: 'l', label: 'Lunch',     name: 'Roasted vegetable & pearl barley salad',    kcal: 450 },
      { type: 'd', label: 'Dinner',    name: 'Baked sea bass with lemon & capers',        kcal: 520 },
    ]},
  ],
}

const BADGE_STYLES = {
  b: { background: '#FFF4DE', color: '#8B5800' },
  l: { background: '#E6F0FF', color: '#1A4A80' },
  d: { background: '#FEEFEA', color: 'var(--accent)' },
}

export default function MealPlan() {
  const { profile, showToast } = useApp()
  const [plan, setPlan] = useState(STATIC_PLAN)
  const [loading, setLoading] = useState(false)

  const weekLabel = getWeekLabel()

  const handleGenerate = async () => {
    setLoading(true)
    try {
      const newPlan = await generateMealPlan({ goal: profile.goal, diet: profile.diet })
      setPlan(newPlan)
      showToast('New plan generated ✓')
    } catch {
      showToast('Could not generate plan — showing default')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="screen" style={{ background: 'var(--bg)' }}>
      <AppHeader />

      <div className="content-scroll" style={{ padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: 10 }}>
        {/* Header row */}
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
          <div className="serif" style={{ fontSize: 18, fontWeight: 400, color: 'var(--text)' }}>
            7-day plan
          </div>
          <div style={{ fontSize: 9, color: 'var(--accent)', fontWeight: 500, letterSpacing: '0.03em' }}>
            {weekLabel}
          </div>
        </div>

        {/* Summary cards */}
        <div style={{ display: 'flex', gap: 6 }}>
          {[
            { num: plan.avgKcal.toLocaleString(), label: 'Avg kcal' },
            { num: plan.avgProtein, label: 'Avg protein' },
            { num: plan.totalMeals, label: 'Meals' },
          ].map(c => (
            <div key={c.label} style={{
              flex: 1, background: '#fff',
              borderRadius: 9, padding: '8px',
              border: '0.5px solid rgba(0,0,0,0.08)',
              textAlign: 'center',
            }}>
              <div className="serif" style={{ fontSize: 15, fontWeight: 600, color: 'var(--text)' }}>
                {c.num}
              </div>
              <div style={{ fontSize: 7, color: 'var(--muted-light)', textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: 2 }}>
                {c.label}
              </div>
            </div>
          ))}
        </div>

        {/* Regenerate button */}
        <button
          onClick={handleGenerate}
          disabled={loading}
          style={{
            width: '100%',
            padding: '10px',
            background: 'var(--green)',
            color: '#fff',
            border: 'none',
            borderRadius: 10,
            fontSize: 10,
            fontWeight: 500,
            fontFamily: 'Epilogue, sans-serif',
            cursor: loading ? 'not-allowed' : 'pointer',
            opacity: loading ? 0.6 : 1,
            letterSpacing: '0.03em',
          }}
        >
          {loading ? 'Generating AI plan…' : 'Generate AI-powered plan →'}
        </button>

        {/* Day blocks */}
        {plan.days.map(day => (
          <div key={day.day} style={{
            background: '#fff',
            borderRadius: 10,
            border: '0.5px solid rgba(0,0,0,0.08)',
            overflow: 'hidden',
          }}>
            <div style={{
              padding: '7px 12px',
              background: 'var(--surface2)',
              borderBottom: '0.5px solid rgba(0,0,0,0.07)',
              fontSize: 9, fontWeight: 600, color: 'var(--text)',
              letterSpacing: '0.04em',
            }}>
              {day.day}
            </div>
            {day.meals.map((meal, i) => (
              <div key={i} style={{
                display: 'flex', alignItems: 'center', gap: 9,
                padding: '7px 12px',
                borderBottom: i < day.meals.length - 1 ? '0.5px solid rgba(0,0,0,0.05)' : 'none',
              }}>
                <div style={{
                  fontSize: 7, fontWeight: 600, letterSpacing: '0.05em',
                  textTransform: 'uppercase',
                  padding: '3px 6px', borderRadius: 4,
                  minWidth: 46, textAlign: 'center',
                  ...BADGE_STYLES[meal.type],
                }}>
                  {meal.label}
                </div>
                <div style={{ fontSize: 9, color: 'var(--text)', flex: 1, lineHeight: 1.4 }}>
                  {meal.name}
                </div>
                <div style={{ fontSize: 8, color: 'var(--muted-light)', fontWeight: 500, flexShrink: 0 }}>
                  {meal.kcal}
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>

      <BottomNav />
      <Toast />
    </div>
  )
}

function getWeekLabel() {
  const now = new Date()
  const monday = new Date(now)
  monday.setDate(now.getDate() - ((now.getDay() + 6) % 7))
  return `Week of ${monday.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}`
}
