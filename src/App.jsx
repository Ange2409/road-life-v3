import React, { useEffect, useState } from 'react';
import { Home, TrendingUp, Compass } from 'lucide-react';
import OnboardingView from './components/OnboardingView';
import WeekView from './components/WeekView';
import CapitalView from './components/CapitalView';
import CapView from './components/CapView';
import { loadAll, save, normalizeConfig } from './lib/store';

const TABS = [
  { id: 'suivi', label: 'Suivi', icon: Home },
  { id: 'capital', label: 'Capital', icon: TrendingUp },
  { id: 'cap', label: 'Cap', icon: Compass }
];

export default function App() {
  const [tab, setTab] = useState('suivi');
  const [state, setState] = useState(() => loadAll());
  const [reconfiguring, setReconfiguring] = useState(false);

  // Persistance
  useEffect(() => { if (state.config) save('config', state.config); }, [state.config]);
  useEffect(() => { save('expenses', state.expenses); }, [state.expenses]);
  useEffect(() => { save('incomes', state.incomes); }, [state.incomes]);
  useEffect(() => { save('balance', state.balance); }, [state.balance]);
  useEffect(() => { save('goal', state.goal); }, [state.goal]);
  useEffect(() => { save('budget', state.budget); }, [state.budget]);

  const setters = {
    setExpenses: (fn) => setState((s) => ({ ...s, expenses: typeof fn === 'function' ? fn(s.expenses) : fn })),
    setIncomes: (fn) => setState((s) => ({ ...s, incomes: typeof fn === 'function' ? fn(s.incomes) : fn })),
    setBalance: (v) => setState((s) => ({ ...s, balance: v })),
    setGoal: (v) => setState((s) => ({ ...s, goal: v })),
    setBudget: (v) => setState((s) => ({ ...s, budget: v })),
    setConfig: (c) => setState((s) => ({ ...s, config: c }))
  };

  // ---------- Onboarding ----------
  if (!state.config || reconfiguring) {
    return (
      <OnboardingView
        initial={state.config}
        onComplete={(data) => {
          const config = normalizeConfig(data);
          setState((s) => ({
            ...s,
            config,
            budget: data.weeklyBudget,
            goal: data.monthlyGoal
          }));
          setReconfiguring(false);
          setTab('suivi');
        }}
      />
    );
  }

  const capital =
    state.balance +
    state.incomes.reduce((s, i) => s + i.amount, 0) -
    state.expenses.reduce((s, e) => s + e.amount, 0);

  return (
    <div className="hud-bg h-full flex flex-col">
      {/* Header */}
      <header className="relative z-[1] safe-top">
        <div className="flex items-center justify-between px-5 pt-4 pb-3">
          <h1 className="font-display font-bold text-[17px] text-paper">Road Life</h1>
          <span className="font-mono text-[10px] tracking-[0.22em] text-gold uppercase truncate max-w-[55%]">
            {state.config.projectName}
          </span>
        </div>
      </header>

      {/* Contenu */}
      <main className="relative z-[1] flex-1 overflow-y-auto max-w-md w-full mx-auto">
        {tab === 'suivi' && (
          <WeekView expenses={state.expenses} setExpenses={setters.setExpenses} budget={state.budget} />
        )}
        {tab === 'capital' && (
          <CapitalView state={state} setters={setters} onReconfigure={() => setReconfiguring(true)} />
        )}
        {tab === 'cap' && <CapView config={state.config} capital={capital} goal={state.goal} />}
      </main>

      {/* Tab bar */}
      <nav className="relative z-[1] flex justify-around items-center border-t border-line bg-ink-950/80 backdrop-blur-xl px-2 pt-2 pb-2 safe-bottom">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            aria-current={tab === id ? 'page' : undefined}
            className={`flex flex-col items-center gap-1 px-5 py-1.5 transition ${
              tab === id ? 'text-gold' : 'text-fog-dark hover:text-fog'
            }`}
          >
            <Icon
              size={19}
              strokeWidth={1.7}
              style={tab === id ? { filter: 'drop-shadow(0 0 6px rgba(232,194,104,0.6))' } : undefined}
            />
            <span className="font-mono text-[8px] uppercase tracking-[0.2em]">{label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
