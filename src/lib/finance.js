// Fonctions pures — zéro dépendance React. Tout est générique (piloté par la config).

const EUR0 = new Intl.NumberFormat('fr-FR', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0
});
export const eur = (n) => EUR0.format(Math.round(Number(n) || 0));

export const WEEKS_PER_MONTH = 4.33;
export const MS_MONTH = 30.44 * 86400000;

export const DAYS_SHORT = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
export const dayShort = (iso) => DAYS_SHORT[new Date(iso).getDay()];

export const todayInputValue = () => {
  const d = new Date();
  const p = (x) => String(x).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

// ---------- Semaine (lundi → dimanche) ----------
export function weekBounds(offset = 0) {
  const now = new Date();
  const dow = now.getDay();
  const diff = dow === 0 ? 6 : dow - 1;
  const start = new Date(now);
  start.setDate(now.getDate() - diff + offset * 7);
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(start.getDate() + 7);
  return { start, end };
}

export const inRange = (iso, { start, end }) => {
  const d = new Date(iso);
  return d >= start && d < end;
};

export function weekLabel({ start, end }) {
  const last = new Date(end);
  last.setDate(last.getDate() - 1);
  const f = (d, m) => d.toLocaleDateString('fr-FR', m ? { day: 'numeric', month: 'short' } : { day: 'numeric' });
  return `${f(start, start.getMonth() !== last.getMonth())} – ${f(last, true)}`;
}

export const sum = (arr) => arr.reduce((s, x) => s + (Number(x.amount) || 0), 0);

export function monthSavings(expenses, incomes, ref = new Date()) {
  const m = ref.getMonth();
  const y = ref.getFullYear();
  const inM = (iso) => {
    const d = new Date(iso);
    return d.getMonth() === m && d.getFullYear() === y;
  };
  return sum(incomes.filter((i) => inM(i.date))) - sum(expenses.filter((e) => inM(e.date)));
}

export const daysUntil = (date, from = new Date()) =>
  Math.max(0, Math.ceil((new Date(date) - from) / 86400000));

// ---------- Plan d'épargne (cœur de l'onboarding) ----------
// À partir de (revenu, objectif, échéance) → budget hebdo proposé.
export function calculatePlan(monthlyIncome, targetAmount, deadline, now = new Date()) {
  const income = Number(monthlyIncome) || 0;
  const target = Number(targetAmount) || 0;
  const months = (new Date(deadline) - now) / MS_MONTH;

  if (!target || !income || !deadline) return { valid: false, reason: 'incomplete' };
  if (months <= 0) return { valid: false, reason: 'past' };

  const savingsNeeded = target / months;
  const maxExpenses = income - savingsNeeded;
  const proposedWeeklyBudget = Math.floor(maxExpenses / WEEKS_PER_MONTH);

  if (proposedWeeklyBudget < 0) {
    return {
      valid: false,
      reason: 'impossible',
      months: Math.ceil(months),
      savingsNeeded: Math.round(savingsNeeded),
      deficit: Math.round(savingsNeeded - income)
    };
  }

  return {
    valid: true,
    tight: proposedWeeklyBudget < 80, // budget très serré
    months: Math.ceil(months),
    monthsRaw: months,
    savingsNeeded: Math.round(savingsNeeded),
    maxExpenses: Math.round(Math.max(0, maxExpenses)),
    proposedWeeklyBudget
  };
}

// Impact d'un budget hebdo personnalisé : épargne mensuelle estimée + % de l'objectif atteint à l'échéance.
export function budgetImpact(weeklyBudget, monthlyIncome, targetAmount, deadline, now = new Date()) {
  const months = Math.max(0, (new Date(deadline) - now) / MS_MONTH);
  const monthlySavings = monthlyIncome - weeklyBudget * WEEKS_PER_MONTH;
  const atDeadline = monthlySavings * months;
  return {
    monthlySavings: Math.round(monthlySavings),
    reachPct: targetAmount > 0 ? Math.max(0, (atDeadline / targetAmount) * 100) : 0
  };
}

// ---------- Progression vers l'objectif ----------
export function goalProgress(capital, config) {
  const pct = config.targetAmount > 0 ? Math.max(0, (capital / config.targetAmount) * 100) : 0;
  return Math.min(999, pct);
}

// Date estimée d'atteinte de l'objectif au rythme cible.
export function estimatedReachDate(capital, monthlyGoal, targetAmount, now = new Date()) {
  if (capital >= targetAmount) return now;
  if (!monthlyGoal || monthlyGoal <= 0) return null;
  const monthsNeeded = (targetAmount - capital) / monthlyGoal;
  return new Date(now.getTime() + monthsNeeded * MS_MONTH);
}

// Projection du capital à l'échéance au rythme cible.
export function projectionAtDeadline(capital, monthlyGoal, deadline, now = new Date()) {
  const months = Math.max(0, (new Date(deadline) - now) / MS_MONTH);
  return Math.round(capital + months * monthlyGoal);
}

// Progression temporelle entre la création du projet et l'échéance.
export function timeProgress(config, now = new Date()) {
  const start = new Date(config.createdAt);
  const end = new Date(config.deadline);
  if (end <= start) return 100;
  return Math.min(100, Math.max(0, ((now - start) / (end - start)) * 100));
}
