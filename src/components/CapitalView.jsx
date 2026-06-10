import React, { useMemo, useRef, useState } from 'react';
import { Plus, Pencil, Trash2, Check, X, Download, Upload, FileJson, RefreshCcw } from 'lucide-react';
import {
  Card, Corners, Well, Eyebrow, Money, SegBar, Input, Select, PrimaryBtn, GhostBtn, IconBtn, INCOME_TYPES
} from './ui';
import { sum, monthSavings, eur, todayInputValue } from '../lib/finance';
import { exportJSON, exportCSV, parseBackup } from '../lib/store';

const emptyIncome = () => ({ type: 'Salaire', amount: '', description: '', date: todayInputValue() });

export default function CapitalView({ state, setters, onReconfigure }) {
  const { config, expenses, incomes, balance, goal, budget } = state;
  const { setExpenses, setIncomes, setBalance, setGoal, setBudget, setConfig } = setters;

  const [editField, setEditField] = useState(null);
  const [tmp, setTmp] = useState('');
  const [showIncome, setShowIncome] = useState(false);
  const [form, setForm] = useState(emptyIncome());
  const [importMsg, setImportMsg] = useState(null);
  const fileRef = useRef(null);

  const totalIn = sum(incomes);
  const totalOut = sum(expenses);
  const capital = balance + totalIn - totalOut;

  const saved = useMemo(() => monthSavings(expenses, incomes), [expenses, incomes]);
  const goalPct = goal > 0 ? (saved / goal) * 100 : 0;

  const startEdit = (field, value) => { setEditField(field); setTmp(String(value)); };
  const commitEdit = () => {
    const v = parseFloat(String(tmp).replace(',', '.'));
    if (isNaN(v)) return;
    if (editField === 'balance') setBalance(v);
    if (editField === 'goal') setGoal(v);
    if (editField === 'budget') setBudget(v);
    setEditField(null);
  };

  const addIncome = () => {
    const amount = parseFloat(String(form.amount).replace(',', '.'));
    if (!amount || isNaN(amount)) return;
    setIncomes((prev) => [...prev, { id: Date.now(), ...form, amount, description: form.description.trim() }]);
    setForm(emptyIncome());
    setShowIncome(false);
  };

  const onImportFile = (ev) => {
    const file = ev.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = parseBackup(e.target.result);
        setExpenses(data.expenses);
        setIncomes(data.incomes);
        if (data.balance != null) setBalance(data.balance);
        if (data.goal) setGoal(data.goal);
        if (data.budget) setBudget(data.budget);
        if (data.config) setConfig(data.config);
        setImportMsg({ ok: true, text: `${data.expenses.length} dépenses · ${data.incomes.length} revenus restaurés.` });
      } catch (err) {
        setImportMsg({ ok: false, text: err.message || 'Fichier illisible.' });
      }
    };
    reader.readAsText(file);
    ev.target.value = '';
  };

  const EditableRow = ({ field, label, value, hint, last }) => (
    <div className={`flex items-center justify-between py-3 ${last ? '' : 'border-b border-line'}`}>
      <div>
        <p className="text-[13px] text-fog">{label}</p>
        {hint && <p className="text-[10px] text-fog-dark mt-0.5">{hint}</p>}
      </div>
      {editField === field ? (
        <div className="flex items-center gap-1.5">
          <Input type="number" inputMode="decimal" value={tmp} onChange={(e) => setTmp(e.target.value)} className="w-24 !py-1.5" autoFocus />
          <IconBtn onClick={commitEdit} className="p-1.5"><Check size={15} className="text-mint" /></IconBtn>
          <IconBtn onClick={() => setEditField(null)} className="p-1.5"><X size={15} /></IconBtn>
        </div>
      ) : (
        <button onClick={() => startEdit(field, value)} className="flex items-center gap-2 group">
          <Money value={value} size="sm" className="text-paper" />
          <Pencil size={12} className="text-fog-dark group-hover:text-gold transition" />
        </button>
      )}
    </div>
  );

  return (
    <div className="p-4 space-y-3.5">
      {/* Héro capital */}
      <Card className="p-6 text-center">
        <Corners />
        <Eyebrow>Capital actuel</Eyebrow>
        <Money value={capital} size="xxl" glow className="text-gold block mt-2" />
        <div className="flex gap-2 mt-5">
          <Well className="flex-1 p-2.5 text-left">
            <Eyebrow className="!text-[8.5px]">Entré</Eyebrow>
            <Money value={totalIn} signed size="sm" className="text-mint block mt-1" />
          </Well>
          <Well className="flex-1 p-2.5 text-left">
            <Eyebrow className="!text-[8.5px]">Sorti</Eyebrow>
            <Money value={-totalOut} size="sm" className="text-coral block mt-1" />
          </Well>
        </div>
      </Card>

      {/* Objectif du mois */}
      <Card className="p-4">
        <div className="flex items-center justify-between mb-3">
          <Eyebrow>Objectif du mois</Eyebrow>
          <span className="font-mono text-[11px] text-gold tnum">{Math.max(0, Math.min(999, goalPct)).toFixed(0)} %</span>
        </div>
        <SegBar pct={goalPct} tone={goalPct >= 100 ? 'mint' : 'gold'} />
        <div className="flex justify-between mt-2.5 text-[11px] text-fog">
          <span>Épargné <Money value={saved} size="xs" className={saved >= 0 ? 'text-mint' : 'text-coral'} /></span>
          <span>Cible <Money value={goal} size="xs" className="text-paper" /></span>
        </div>
      </Card>

      {/* Réglages */}
      <Card className="px-4">
        <EditableRow field="balance" label="Solde de départ" value={balance} hint="Ton argent au point zéro" />
        <EditableRow field="goal" label="Objectif épargne / mois" value={goal} />
        <EditableRow field="budget" label="Budget hebdo dépenses" value={budget} last />
      </Card>

      {/* Revenus */}
      {showIncome ? (
        <Card className="p-4 space-y-3">
          <Eyebrow>Nouvelle rentrée</Eyebrow>
          <div className="grid grid-cols-2 gap-2">
            <Select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              {INCOME_TYPES.map((t) => <option key={t}>{t}</option>)}
            </Select>
            <Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          </div>
          <Input type="number" inputMode="decimal" placeholder="Montant en €" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
          <Input type="text" placeholder="Description (optionnel)" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <div className="flex gap-2">
            <GhostBtn onClick={() => setShowIncome(false)}>Annuler</GhostBtn>
            <PrimaryBtn onClick={addIncome}>Ajouter</PrimaryBtn>
          </div>
        </Card>
      ) : (
        <PrimaryBtn onClick={() => { setForm(emptyIncome()); setShowIncome(true); }}>
          <Plus size={16} /> Ajouter une rentrée
        </PrimaryBtn>
      )}

      <Card>
        <div className="px-4 pt-4 pb-3 border-b border-line"><Eyebrow>Rentrées</Eyebrow></div>
        {incomes.length === 0 ? (
          <p className="text-fog text-center py-8 text-[13px]">Aucune rentrée pour l'instant.</p>
        ) : (
          <ul>
            {[...incomes].sort((a, b) => new Date(b.date) - new Date(a.date)).map((i, idx) => (
              <li key={i.id} className={`px-4 py-3 flex items-center gap-3 ${idx > 0 ? 'border-t border-line' : ''}`}>
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] text-paper truncate">{i.description || i.type}</p>
                  <p className="text-[10px] text-fog-dark font-mono mt-0.5">{new Date(i.date).toLocaleDateString('fr-FR')} · {i.type}</p>
                </div>
                <Money value={i.amount} signed size="sm" className="text-mint" />
                <IconBtn aria-label="Supprimer" onClick={() => setIncomes((prev) => prev.filter((x) => x.id !== i.id))} className="p-1.5 -mr-1">
                  <Trash2 size={14} className="text-coral/70" />
                </IconBtn>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {/* Sauvegarde + reconfiguration */}
      <Card className="p-4 space-y-2.5">
        <Eyebrow className="mb-1">Sauvegarde</Eyebrow>
        <div className="grid grid-cols-2 gap-2">
          <GhostBtn onClick={() => exportJSON({ config, expenses, incomes, balance, goal, budget })} className="py-2.5">
            <FileJson size={15} /> Backup JSON
          </GhostBtn>
          <GhostBtn onClick={() => exportCSV({ expenses, incomes })} className="py-2.5">
            <Download size={15} /> Export CSV
          </GhostBtn>
        </div>
        <GhostBtn onClick={() => fileRef.current?.click()} className="py-2.5">
          <Upload size={15} /> Restaurer un fichier
        </GhostBtn>
        <input ref={fileRef} type="file" accept=".json,.csv" onChange={onImportFile} className="hidden" />
        {importMsg && <p className={`text-[11px] ${importMsg.ok ? 'text-mint' : 'text-coral'}`}>{importMsg.text}</p>}
        <p className="text-[10px] text-fog-dark leading-relaxed">
          Le backup JSON restaure tout (projet, transactions, réglages). Le CSV sert pour Excel.
        </p>
      </Card>

      <Card className="p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[13px] text-fog">Projet : <span className="text-paper">{config?.projectName}</span></p>
            <p className="text-[10px] text-fog-dark mt-0.5">Changer d'objectif, d'échéance ou de revenus</p>
          </div>
          <GhostBtn onClick={onReconfigure} className="!w-auto px-4 py-2 text-[12px]">
            <RefreshCcw size={13} /> Reconfigurer
          </GhostBtn>
        </div>
      </Card>
    </div>
  );
}
