import React, { useMemo, useState } from 'react';
import { BarChart, Bar as RBar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { ChevronLeft, ChevronRight, Plus, Pencil, Trash2, Check, X } from 'lucide-react';
import {
  Card, Corners, Eyebrow, Money, SegBar, Input, Select, PrimaryBtn, GhostBtn, IconBtn,
  CATEGORIES, catDot, Dot
} from './ui';
import { weekBounds, weekLabel, inRange, sum, dayShort, todayInputValue, eur } from '../lib/finance';

const emptyForm = () => ({ date: todayInputValue(), category: 'Nourriture', amount: '', description: '' });

export default function WeekView({ expenses, setExpenses, budget }) {
  const [offset, setOffset] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm());
  const [editId, setEditId] = useState(null);
  const [edit, setEdit] = useState(null);

  const bounds = useMemo(() => weekBounds(offset), [offset]);
  const week = useMemo(
    () => expenses.filter((e) => inRange(e.date, bounds)).sort((a, b) => new Date(b.date) - new Date(a.date)),
    [expenses, bounds]
  );

  const spent = sum(week);
  const left = budget - spent;
  const pct = budget > 0 ? (spent / budget) * 100 : 0;

  const dayData = useMemo(() => {
    const order = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
    const map = Object.fromEntries(order.map((d) => [d, 0]));
    week.forEach((e) => { map[dayShort(e.date)] += e.amount; });
    return order.map((d) => ({ day: d.toUpperCase(), total: map[d] }));
  }, [week]);

  const byCat = useMemo(
    () =>
      CATEGORIES.map((c) => ({ ...c, value: sum(week.filter((e) => e.category === c.name)) }))
        .filter((c) => c.value > 0)
        .sort((a, b) => b.value - a.value),
    [week]
  );

  const addExpense = () => {
    const amount = parseFloat(String(form.amount).replace(',', '.'));
    if (!amount || isNaN(amount)) return;
    setExpenses((prev) => [
      ...prev,
      {
        id: Date.now(),
        category: form.category,
        amount,
        description: form.description.trim(),
        date: new Date(`${form.date}T12:00:00`).toISOString()
      }
    ]);
    setForm(emptyForm());
    setShowForm(false);
  };

  const startEdit = (e) => {
    setEditId(e.id);
    setEdit({ ...e, date: e.date.slice(0, 10), amount: String(e.amount) });
  };

  const saveEdit = () => {
    const amount = parseFloat(String(edit.amount).replace(',', '.'));
    if (!amount || isNaN(amount)) return;
    setExpenses((prev) =>
      prev.map((e) =>
        e.id === editId
          ? { ...e, category: edit.category, amount, description: edit.description.trim(), date: new Date(`${edit.date}T12:00:00`).toISOString() }
          : e
      )
    );
    setEditId(null);
  };

  return (
    <div className="p-4 space-y-3.5">
      {/* Navigation semaine */}
      <div className="flex items-center justify-between">
        <IconBtn aria-label="Semaine précédente" onClick={() => setOffset((o) => o - 1)}>
          <ChevronLeft size={18} />
        </IconBtn>
        <div className="text-center">
          <Eyebrow>{offset === 0 ? 'Cette semaine' : offset === -1 ? 'Semaine dernière' : 'Semaine'}</Eyebrow>
          <p className="font-mono text-xs text-fog mt-1 tnum">{weekLabel(bounds)}</p>
        </div>
        <IconBtn
          aria-label="Semaine suivante"
          onClick={() => setOffset((o) => Math.min(0, o + 1))}
          disabled={offset === 0}
          className={offset === 0 ? 'opacity-30' : ''}
        >
          <ChevronRight size={18} />
        </IconBtn>
      </div>

      {/* Héro */}
      <Card className="p-5">
        <Corners />
        <div className="flex items-end justify-between">
          <div>
            <Eyebrow>Dépensé</Eyebrow>
            <Money value={spent} size="xl" glow className="text-paper block mt-1.5" />
          </div>
          <div className="text-right">
            <Eyebrow>{left >= 0 ? 'Reste' : 'Dépassé'}</Eyebrow>
            <Money value={left >= 0 ? left : -Math.abs(left)} size="lg" className={left >= 0 ? 'text-mint' : 'text-coral'} />
          </div>
        </div>
        <div className="mt-4">
          <SegBar pct={pct} tone={pct <= 100 ? 'gold' : 'coral'} />
        </div>
        <div className="flex justify-between mt-2.5">
          <span className="text-[10px] text-fog-dark">{week.length} transaction{week.length > 1 ? 's' : ''}</span>
          <span className="text-[10px] text-fog-dark font-mono tnum">budget {eur(budget)}</span>
        </div>
      </Card>

      {/* Par jour */}
      <Card className="p-4 pb-2">
        <Eyebrow className="mb-2">Par jour</Eyebrow>
        <ResponsiveContainer width="100%" height={140}>
          <BarChart data={dayData} margin={{ top: 4, right: 0, left: -28, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.07)" vertical={false} />
            <XAxis dataKey="day" stroke="#4A5263" tick={{ fontSize: 9, fontFamily: 'IBM Plex Mono' }} axisLine={false} tickLine={false} />
            <YAxis stroke="#4A5263" tick={{ fontSize: 9, fontFamily: 'IBM Plex Mono' }} width={34} axisLine={false} tickLine={false} />
            <Tooltip
              cursor={{ fill: 'rgba(255,255,255,0.04)' }}
              formatter={(v) => [eur(v), 'Dépensé']}
              contentStyle={{ background: '#0C1017', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 10, fontSize: 12 }}
              labelStyle={{ color: '#7E8798' }}
              itemStyle={{ color: '#F0F3F8' }}
            />
            <RBar dataKey="total" fill="#E8C268" radius={[4, 4, 0, 0]} maxBarSize={22} />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      {/* Répartition */}
      {byCat.length > 0 && (
        <Card className="p-4">
          <Eyebrow className="mb-3">Répartition</Eyebrow>
          <div className="space-y-3">
            {byCat.map((c) => (
              <div key={c.name}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="flex items-center gap-2 text-[13px] text-fog">
                    <Dot color={c.dot} /> {c.name}
                  </span>
                  <Money value={c.value} size="sm" />
                </div>
                <div className="h-[3px] rounded-full bg-ink-800 overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${(c.value / spent) * 100}%`, background: c.dot }} />
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Ajout */}
      {showForm ? (
        <Card className="p-4 space-y-3">
          <Eyebrow>Nouvelle dépense</Eyebrow>
          <div className="grid grid-cols-2 gap-2">
            <Input type="date" value={form.date} max={todayInputValue()} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            <Select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {CATEGORIES.map((c) => <option key={c.name}>{c.name}</option>)}
            </Select>
          </div>
          <Input type="number" inputMode="decimal" placeholder="Montant en €" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
          <Input type="text" placeholder="Description (optionnel)" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <div className="flex gap-2">
            <GhostBtn onClick={() => setShowForm(false)}>Annuler</GhostBtn>
            <PrimaryBtn onClick={addExpense}>Ajouter</PrimaryBtn>
          </div>
        </Card>
      ) : (
        <PrimaryBtn onClick={() => { setForm(emptyForm()); setShowForm(true); }}>
          <Plus size={16} /> Ajouter une dépense
        </PrimaryBtn>
      )}

      {/* Liste */}
      <Card>
        <div className="px-4 pt-4 pb-3 border-b border-line">
          <Eyebrow>Transactions</Eyebrow>
        </div>
        {week.length === 0 ? (
          <p className="text-fog text-center py-9 text-[13px]">
            Aucune dépense cette semaine.
            <br />
            <span className="text-[11px] text-fog-dark">Chaque euro non dépensé te rapproche du cap.</span>
          </p>
        ) : (
          <ul>
            {week.map((e, i) =>
              editId === e.id ? (
                <li key={e.id} className={`p-3 bg-ink-800 space-y-2 ${i > 0 ? 'border-t border-line' : ''}`}>
                  <div className="grid grid-cols-2 gap-2">
                    <Input type="date" value={edit.date} onChange={(ev) => setEdit({ ...edit, date: ev.target.value })} />
                    <Select value={edit.category} onChange={(ev) => setEdit({ ...edit, category: ev.target.value })}>
                      {CATEGORIES.map((c) => <option key={c.name}>{c.name}</option>)}
                    </Select>
                  </div>
                  <Input type="number" inputMode="decimal" value={edit.amount} onChange={(ev) => setEdit({ ...edit, amount: ev.target.value })} />
                  <Input type="text" placeholder="Description" value={edit.description} onChange={(ev) => setEdit({ ...edit, description: ev.target.value })} />
                  <div className="flex gap-2">
                    <GhostBtn onClick={() => setEditId(null)} className="py-2"><X size={15} /></GhostBtn>
                    <PrimaryBtn onClick={saveEdit} className="py-2"><Check size={15} /></PrimaryBtn>
                  </div>
                </li>
              ) : (
                <li key={e.id} className={`px-4 py-3 flex items-center gap-3 ${i > 0 ? 'border-t border-line' : ''}`}>
                  <Dot color={catDot(e.category)} />
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] text-paper truncate">{e.description || e.category}</p>
                    <p className="text-[10px] text-fog-dark font-mono uppercase tracking-wider mt-0.5">
                      {dayShort(e.date)} {new Date(e.date).getDate()} · {e.category}
                    </p>
                  </div>
                  <Money value={-e.amount} size="sm" className="text-paper" />
                  <div className="flex -mr-1">
                    <IconBtn aria-label="Modifier" onClick={() => startEdit(e)} className="p-1.5"><Pencil size={14} /></IconBtn>
                    <IconBtn aria-label="Supprimer" onClick={() => setExpenses((prev) => prev.filter((x) => x.id !== e.id))} className="p-1.5">
                      <Trash2 size={14} className="text-coral/70" />
                    </IconBtn>
                  </div>
                </li>
              )
            )}
          </ul>
        )}
      </Card>
    </div>
  );
}
