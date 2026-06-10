import React, { useMemo, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Card, Corners, Eyebrow, PrimaryBtn, GhostBtn } from './ui';
import { calculatePlan, budgetImpact, eur, todayInputValue } from '../lib/finance';

const Stepper = ({ step }) => (
  <div className="flex items-center gap-2 px-1">
    {[1, 2, 3, 4].map((n, i) => (
      <React.Fragment key={n}>
        <span
          className={`font-mono text-[10px] tracking-[0.14em] ${
            n <= step ? 'text-gold' : 'text-fog-dark'
          }`}
        >
          0{n}
        </span>
        {i < 3 && <span className={`flex-1 h-px ${n < step ? 'bg-gold' : 'bg-line'}`} />}
      </React.Fragment>
    ))}
  </div>
);

const Field = ({ label, hint, children }) => (
  <div className="flex flex-col gap-2">
    <label className="font-mono text-[10px] uppercase tracking-[0.22em] text-fog">{label}</label>
    {children}
    {hint && <p className="text-[11px] text-fog-dark">{hint}</p>}
  </div>
);

export default function OnboardingView({ initial, onComplete }) {
  const [step, setStep] = useState(1);
  const [data, setData] = useState({
    projectName: initial?.projectName || '',
    description: initial?.description || '',
    targetAmount: initial?.targetAmount || '',
    deadline: initial?.deadline || '',
    monthlyIncome: initial?.monthlyIncome || '',
    incomeType: initial?.incomeType || 'fixe'
  });
  const [customizing, setCustomizing] = useState(false);
  const [customBudget, setCustomBudget] = useState('');

  const set = (k) => (e) => setData((d) => ({ ...d, [k]: e.target.value }));
  const num = (v) => parseFloat(String(v).replace(',', '.')) || 0;

  const plan = useMemo(
    () => calculatePlan(num(data.monthlyIncome), num(data.targetAmount), data.deadline),
    [data.monthlyIncome, data.targetAmount, data.deadline]
  );

  const impact = useMemo(() => {
    if (!customizing || !customBudget) return null;
    return budgetImpact(num(customBudget), num(data.monthlyIncome), num(data.targetAmount), data.deadline);
  }, [customizing, customBudget, data]);

  const canNext =
    step === 1
      ? data.projectName.trim().length > 0
      : step === 2
      ? num(data.targetAmount) > 0 && data.deadline && data.deadline > todayInputValue()
      : step === 3
      ? num(data.monthlyIncome) > 0
      : true;

  const monthsHint = useMemo(() => {
    if (!data.deadline || data.deadline <= todayInputValue()) return null;
    const m = Math.ceil((new Date(data.deadline) - new Date()) / (30.44 * 86400000));
    return `Dans ${m} mois — c'est ton horizon de vol.`;
  }, [data.deadline]);

  const finish = (weeklyBudget) => {
    onComplete({
      ...data,
      targetAmount: num(data.targetAmount),
      monthlyIncome: num(data.monthlyIncome),
      createdAt: initial?.createdAt || new Date().toISOString(),
      weeklyBudget,
      monthlyGoal: plan.valid ? plan.savingsNeeded : Math.max(0, num(data.monthlyIncome) - weeklyBudget * 4.33)
    });
  };

  return (
    <div className="hud-bg h-full overflow-y-auto">
      <div className="relative z-[1] flex flex-col min-h-full max-w-md mx-auto px-5 pt-8 pb-8 safe-top safe-bottom">
        <div className="flex items-center justify-between mb-6">
          {step > 1 ? (
            <button onClick={() => { setCustomizing(false); setStep((s) => s - 1); }} className="text-fog p-1 -ml-1" aria-label="Retour">
              <ArrowLeft size={18} />
            </button>
          ) : (
            <span />
          )}
          <span className="font-mono text-[10px] tracking-[0.28em] text-fog-dark">RL·SETUP</span>
        </div>

        <Stepper step={step} />

        {/* ---------- ÉTAPE 1 : projet ---------- */}
        {step === 1 && (
          <div className="flex flex-col flex-1 gap-6 mt-8">
            <div>
              <Eyebrow className="mb-3 !text-gold">Ton projet</Eyebrow>
              <h1 className="font-display font-bold text-[26px] leading-tight">
                Tu épargnes
                <br />
                pour quoi ?
              </h1>
              <p className="text-fog text-[13px] leading-relaxed mt-3">
                Donne un nom à ton cap. Il s'affichera partout dans l'app.
              </p>
            </div>
            <Field label="Nom du projet">
              <input className="ob-input" placeholder="Ex : Départ São Paulo" value={data.projectName} onChange={set('projectName')} autoFocus />
            </Field>
            <Field label="Description · optionnel">
              <input className="ob-input !text-[14px] !text-fog" placeholder="Ex : Road life en Amérique du Sud" value={data.description} onChange={set('description')} />
            </Field>
            <div className="flex-1" />
            <PrimaryBtn disabled={!canNext} onClick={() => setStep(2)}>Continuer</PrimaryBtn>
          </div>
        )}

        {/* ---------- ÉTAPE 2 : objectif ---------- */}
        {step === 2 && (
          <div className="flex flex-col flex-1 gap-6 mt-8">
            <div>
              <Eyebrow className="mb-3 !text-gold">L'objectif</Eyebrow>
              <h1 className="font-display font-bold text-[26px] leading-tight">
                Combien,
                <br />
                et pour quand ?
              </h1>
            </div>
            <Field label="Montant à réunir">
              <input
                className="ob-input ob-mono"
                type="number"
                inputMode="decimal"
                placeholder="10 000"
                value={data.targetAmount}
                onChange={set('targetAmount')}
                autoFocus
              />
            </Field>
            <Field label="Échéance" hint={monthsHint}>
              <input
                className="ob-input ob-mono !text-[18px] !text-paper"
                type="date"
                min={todayInputValue()}
                value={data.deadline}
                onChange={set('deadline')}
              />
            </Field>
            <div className="flex-1" />
            <PrimaryBtn disabled={!canNext} onClick={() => setStep(3)}>Continuer</PrimaryBtn>
          </div>
        )}

        {/* ---------- ÉTAPE 3 : revenus ---------- */}
        {step === 3 && (
          <div className="flex flex-col flex-1 gap-6 mt-8">
            <div>
              <Eyebrow className="mb-3 !text-gold">Le carburant</Eyebrow>
              <h1 className="font-display font-bold text-[26px] leading-tight">
                Tes revenus
                <br />
                mensuels ?
              </h1>
              <p className="text-fog text-[13px] leading-relaxed mt-3">
                Net moyen, tout compris. L'app s'en sert pour calculer ton budget — tout reste sur ton téléphone.
              </p>
            </div>
            <Field label="Revenu net / mois">
              <input
                className="ob-input ob-mono"
                type="number"
                inputMode="decimal"
                placeholder="2 500"
                value={data.monthlyIncome}
                onChange={set('monthlyIncome')}
                autoFocus
              />
            </Field>
            <div className="flex gap-2">
              {[
                { id: 'fixe', label: 'FIXE' },
                { id: 'variable', label: 'VARIABLE' }
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => setData((d) => ({ ...d, incomeType: t.id }))}
                  className={`flex-1 rounded-well py-2.5 font-mono text-[10px] tracking-[0.14em] border transition ${
                    data.incomeType === t.id
                      ? 'border-gold bg-gold-dim text-gold'
                      : 'border-line bg-ink-800 text-fog'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <div className="flex-1" />
            <PrimaryBtn disabled={!canNext} onClick={() => setStep(4)}>Calculer mon plan</PrimaryBtn>
          </div>
        )}

        {/* ---------- ÉTAPE 4 : plan ---------- */}
        {step === 4 && (
          <div className="flex flex-col flex-1 gap-4 mt-6">
            {plan.valid ? (
              <>
                <div>
                  <Eyebrow className="!text-gold">Plan de vol calculé</Eyebrow>
                  <h1 className="font-display font-bold text-[20px] mt-1.5">Ton budget proposé</h1>
                </div>

                <Card className="p-6 text-center">
                  <Corners />
                  <Eyebrow>Budget hebdo</Eyebrow>
                  <p className="font-mono font-semibold text-[36px] text-gold glow-gold mt-2 tnum">
                    {eur(customizing && customBudget ? customBudget : plan.proposedWeeklyBudget)}
                  </p>
                  <p className="text-[11px] text-fog mt-2">par semaine de dépenses, max</p>
                  {/* règle graduée */}
                  <div className="flex justify-between items-end h-3 mt-4" aria-hidden>
                    {Array.from({ length: 31 }).map((_, i) => (
                      <i key={i} className={`w-px ${i % 5 === 0 ? 'h-3 bg-fog' : 'h-1.5 bg-fog-dark'} opacity-60`} />
                    ))}
                  </div>
                </Card>

                <Card className="px-4 py-1">
                  {[
                    ['Épargne requise', `${eur(plan.savingsNeeded)} / mois`],
                    ['Dépenses max', `${eur(plan.maxExpenses)} / mois`],
                    ['Horizon', `${plan.months} mois`]
                  ].map(([k, v], i) => (
                    <div key={k} className={`flex justify-between items-baseline py-2.5 ${i < 2 ? 'border-b border-line' : ''}`}>
                      <span className="text-[13px] text-fog">{k}</span>
                      <span className="font-mono text-[13px] tnum">{v}</span>
                    </div>
                  ))}
                </Card>

                {plan.tight && !customizing && (
                  <p className="text-[11px] text-gold/90 text-center">
                    Budget serré — chaque dépense comptera. Tu peux aussi revoir l'échéance.
                  </p>
                )}

                {customizing && (
                  <Card className="p-4 space-y-3">
                    <Eyebrow>Ajuster le budget hebdo</Eyebrow>
                    <input
                      className="ob-input ob-mono !text-[20px]"
                      type="number"
                      inputMode="decimal"
                      placeholder={String(plan.proposedWeeklyBudget)}
                      value={customBudget}
                      onChange={(e) => setCustomBudget(e.target.value)}
                      autoFocus
                    />
                    {impact && (
                      <p className="text-[11px] text-fog leading-relaxed">
                        Épargne estimée : <span className={`font-mono ${impact.monthlySavings >= 0 ? 'text-mint' : 'text-coral'}`}>{eur(impact.monthlySavings)}/mois</span>
                        {' · '}objectif atteint à{' '}
                        <span className={`font-mono ${impact.reachPct >= 100 ? 'text-mint' : 'text-coral'}`}>
                          {Math.round(impact.reachPct)} %
                        </span>{' '}
                        à l'échéance.
                      </p>
                    )}
                  </Card>
                )}

                <p className="text-[10px] text-fog-dark text-center">Chaque euro sous le budget accélère ton départ.</p>
                <div className="flex-1" />

                {!customizing ? (
                  <>
                    <GhostBtn onClick={() => { setCustomizing(true); setCustomBudget(String(plan.proposedWeeklyBudget)); }} className="py-2.5">
                      Ajuster moi-même
                    </GhostBtn>
                    <PrimaryBtn onClick={() => finish(plan.proposedWeeklyBudget)}>Décoller</PrimaryBtn>
                  </>
                ) : (
                  <>
                    <GhostBtn onClick={() => setCustomizing(false)} className="py-2.5">Revenir au budget proposé</GhostBtn>
                    <PrimaryBtn
                      disabled={!customBudget || parseFloat(customBudget) < 0}
                      onClick={() => finish(Math.round(parseFloat(customBudget)))}
                    >
                      Décoller avec {customBudget ? eur(customBudget) : '—'} / sem
                    </PrimaryBtn>
                  </>
                )}
              </>
            ) : (
              /* ---------- Cas impossible ---------- */
              <>
                <div>
                  <Eyebrow className="!text-coral">Plan impossible</Eyebrow>
                  <h1 className="font-display font-bold text-[22px] mt-1.5 leading-tight">
                    L'équation ne
                    <br />
                    passe pas.
                  </h1>
                </div>
                <Card className="p-4">
                  <p className="text-[13px] text-fog leading-relaxed">
                    Avec <span className="font-mono text-paper">{eur(data.monthlyIncome)}</span>/mois, il faudrait épargner{' '}
                    <span className="font-mono text-coral">{eur(plan.savingsNeeded || 0)}</span>/mois pour réunir{' '}
                    <span className="font-mono text-paper">{eur(data.targetAmount)}</span> d'ici l'échéance
                    {plan.deficit > 0 && (
                      <> — soit <span className="font-mono text-coral">{eur(plan.deficit)}</span> de plus que ton revenu</>
                    )}
                    .
                  </p>
                </Card>
                <p className="text-[12px] text-fog">Deux leviers : repousser l'échéance, ou réduire le montant visé.</p>
                <div className="flex-1" />
                <GhostBtn onClick={() => setStep(2)}>Revoir objectif & échéance</GhostBtn>
                <PrimaryBtn onClick={() => setStep(3)}>Revoir mes revenus</PrimaryBtn>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
