import { useEffect, useState } from 'react'
import { TopNav } from './components/TopNav'
import { PlannerProvider, usePlanner } from './store/PlannerContext'
import { TabId } from './types/planner'
import { CalendarView } from './views/CalendarView'
import { FinanceView } from './views/FinanceView'
import { FitnessView } from './views/FitnessView'
import { GroceriesView } from './views/GroceriesView'
import { HabitsView } from './views/HabitsView'
import { NotesView } from './views/NotesView'
import { SelfCareView } from './views/SelfCareView'
import { TodayView } from './views/TodayView'
import { WorkView } from './views/WorkView'

function PlannerShell() {
  const { modules } = usePlanner()
  const [activeTab, setActiveTab] = useState<TabId>('today')

  useEffect(() => {
    const activeMod = modules.find((m) => m.id === activeTab)
    if (!activeMod || !activeMod.enabled) {
      const firstEnabled = modules.find((m) => m.enabled)
      if (firstEnabled) setActiveTab(firstEnabled.id)
    }
  }, [modules, activeTab])

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#F4F2ED] text-[#1C1B19]">
      <TopNav activeTab={activeTab} onChangeTab={setActiveTab} />

      <main className="mx-auto max-w-[1360px] px-4 pb-[max(3rem,env(safe-area-inset-bottom))] pt-3 sm:px-6">
        {activeTab === 'today' && <TodayView onNavigate={setActiveTab} />}
        {activeTab === 'work' && <WorkView />}
        {activeTab === 'calendar' && <CalendarView />}
        {activeTab === 'groceries' && <GroceriesView />}
        {activeTab === 'selfcare' && <SelfCareView />}
        {activeTab === 'fitness' && <FitnessView />}
        {activeTab === 'habits' && <HabitsView />}
        {activeTab === 'notes' && <NotesView />}
        {activeTab === 'finance' && <FinanceView />}
      </main>
    </div>
  )
}

export default function App() {
  return (
    <PlannerProvider>
      <PlannerShell />
    </PlannerProvider>
  )
}
