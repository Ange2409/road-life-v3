// Persistance localStorage.
// Les clés de données sont les MÊMES que v1/v2 → un utilisateur existant garde
// ses transactions ; seule la config (nouvelle) déclenche l'onboarding.

const KEYS = {
  config: 'rlt_config',
  expenses: 'road_life_expenses',
  incomes: 'road_life_incomes',
  balance: 'road_life_balance',
  goal: 'road_life_savings_goal',
  budget: 'rlt_weekly_budget',
};

function rawLoad(key, fallback) {
  try {
    const v = localStorage.getItem(KEYS[key]);
    return v == null ? fallback : JSON.parse(v);
  } catch {
    return fallback;
  }
}

export function save(key, value) {
  try {
    localStorage.setItem(KEYS[key], JSON.stringify(value));
  } catch (e) {
    console.error('storage', e);
  }
}

const uid = () => Date.now() + Math.floor(Math.random() * 1e6);

export function normalizeExpense(e) {
  return {
    id: e.id ?? uid(),
    category: e.category || 'Autre',
    amount: Number(e.amount) || 0,
    description: (e.description || '').trim(),
    date: e.date || new Date().toISOString()
  };
}

export function normalizeIncome(i) {
  return {
    id: i.id ?? uid(),
    type: i.type || 'Autre',
    amount: Number(i.amount) || 0,
    description: (i.description || '').trim(),
    date: i.date || new Date().toISOString().slice(0, 10)
  };
}

export function normalizeConfig(c) {
  if (!c || !c.projectName || !c.targetAmount || !c.deadline) return null;
  return {
    projectName: String(c.projectName).trim(),
    description: (c.description || '').trim(),
    targetAmount: Number(c.targetAmount) || 0,
    deadline: c.deadline, // YYYY-MM-DD
    monthlyIncome: Number(c.monthlyIncome) || 0,
    incomeType: c.incomeType || 'fixe',
    createdAt: c.createdAt || new Date().toISOString()
  };
}

export function loadAll() {
  return {
    config: normalizeConfig(rawLoad('config', null)),
    expenses: (rawLoad('expenses', []) || []).map(normalizeExpense),
    incomes: (rawLoad('incomes', []) || []).map(normalizeIncome),
    balance: Number(rawLoad('balance', 0)) || 0,
    goal: Number(rawLoad('goal', 0)) || 0,
    budget: Number(rawLoad('budget', 0)) || 0,
  };
}

// ---------- Backup / restauration ----------

export function exportJSON(state) {
  const payload = {
    app: 'road-life-tracker',
    version: 3,
    exportedAt: new Date().toISOString(),
    config: state.config,
    expenses: state.expenses,
    incomes: state.incomes,
    balance: state.balance,
    goal: state.goal,
    budget: state.budget
  };
  download(JSON.stringify(payload, null, 2), `road-life-backup-${stamp()}.json`, 'application/json');
}

export function exportCSV({ expenses, incomes }) {
  const head = 'DateISO,Date,Type,Catégorie,Montant,Description';
  const lines = [];
  incomes.forEach((i) => lines.push(row(i.date, 'Revenu', i.type, `+${i.amount}`, i.description)));
  expenses.forEach((e) => lines.push(row(e.date, 'Dépense', e.category, `-${e.amount}`, e.description)));
  download([head, ...lines].join('\n'), `road-life-export-${stamp()}.csv`, 'text/csv');

  function row(iso, type, cat, amt, desc) {
    const d = new Date(iso);
    return [iso, d.toLocaleDateString('fr-FR'), type, cat, `${amt}€`, desc || '']
      .map((c) => `"${String(c).replace(/"/g, '""')}"`)
      .join(',');
  }
}

export function parseBackup(text) {
  // JSON (v2 ou v3)
  try {
    const j = JSON.parse(text);
    if (j && j.app === 'road-life-tracker') {
      return {
        config: normalizeConfig(j.config),
        expenses: (j.expenses || []).map(normalizeExpense),
        incomes: (j.incomes || []).map(normalizeIncome),
        balance: Number(j.balance) || 0,
        goal: Number(j.goal) || 0,
        budget: Number(j.budget) || 0
      };
    }
  } catch {
    /* CSV */
  }

  const lines = text.split('\n').filter((l) => l.trim());
  if (lines.length < 2) throw new Error('Fichier vide ou illisible');
  const expenses = [];
  const incomes = [];

  for (let i = 1; i < lines.length; i++) {
    const cells = lines[i].match(/"([^"]*)"/g)?.map((c) => c.slice(1, -1)) || [];
    if (cells.length < 5) continue;
    const hasISO = cells.length >= 6;
    const iso = hasISO ? cells[0] : frToISO(cells[0]);
    const [type, cat, amtStr, desc] = hasISO ? cells.slice(2) : cells.slice(1);
    const amount = Math.abs(parseFloat(amtStr.replace(/[€+\s]/g, '').replace(',', '.')));
    if (!iso || isNaN(amount)) continue;
    if (type === 'Revenu') incomes.push(normalizeIncome({ type: cat, amount, description: desc, date: iso.slice(0, 10) }));
    else expenses.push(normalizeExpense({ category: cat, amount, description: desc, date: iso }));
  }
  return { expenses, incomes };

  function frToISO(fr) {
    const [d, m, y] = fr.split('/');
    return d && m && y ? new Date(`${y}-${m}-${d}T12:00:00`).toISOString() : null;
  }
}

function stamp() {
  return new Date().toISOString().slice(0, 10);
}

function download(content, filename, type) {
  const blob = new Blob([content], { type: `${type};charset=utf-8;` });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}
