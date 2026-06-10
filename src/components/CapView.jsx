import React from 'react';
import { Card, Corners, Eyebrow, Money } from './ui';
import {
  eur, daysUntil, goalProgress, estimatedReachDate, projectionAtDeadline, timeProgress
} from '../lib/finance';

const RADIUS = 74;
const CIRC = 2 * Math.PI * RADIUS;

export default function CapView({ config, capital, goal }) {
  const now = new Date();
  const pct = goalProgress(capital, config);
  const reach = estimatedReachDate(capital, goal, config.targetAmount, now);
  const proj = projectionAtDeadline(capital, goal, config.deadline, now);
  const tProgress = timeProgress(config, now);
  const deadline = new Date(config.deadline);
  const days = daysUntil(deadline, now);
  const onTrack = reach && reach <= deadline;

  return (
    <div className="p-4 space-y-3.5">
      {/* Anneau de progression */}
      <Card className="p-5 flex flex-col items-center">
        <Eyebrow className="self-start">Progression vers l'objectif</Eyebrow>
        <div className="relative w-[168px] h-[168px] mt-4">
          <svg width="168" height="168" viewBox="0 0 168 168" className="-rotate-90">
            <circle cx="84" cy="84" r={RADIUS} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="6" />
            <circle
              cx="84" cy="84" r={RADIUS} fill="none" stroke="#E8C268" strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={CIRC}
              strokeDashoffset={CIRC * (1 - Math.min(100, pct) / 100)}
              style={{ filter: 'drop-shadow(0 0 8px rgba(232,194,104,0.6))', transition: 'stroke-dashoffset 0.8s ease' }}
            />
            <g stroke="rgba(255,255,255,0.14)">
              <line x1="84" y1="2" x2="84" y2="8" /><line x1="84" y1="160" x2="84" y2="166" />
              <line x1="2" y1="84" x2="8" y2="84" /><line x1="160" y1="84" x2="166" y2="84" />
            </g>
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-0.5">
            <span className="font-mono font-semibold text-[27px] text-gold glow-gold tnum">{pct.toFixed(0)} %</span>
            <span className="font-mono text-[10px] text-fog tnum">
              {eur(capital)} / {eur(config.targetAmount)}
            </span>
          </div>
        </div>
        <p className="text-[11px] text-fog mt-4 text-center">
          {capital >= config.targetAmount ? (
            <>Objectif atteint — <span className="text-mint">prêt à décoller.</span></>
          ) : reach ? (
            <>
              À ce rythme : objectif atteint le{' '}
              <span className={`font-mono ${onTrack ? 'text-mint' : 'text-coral'}`}>
                {reach.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })}
              </span>
              {!onTrack && <> — après l'échéance.</>}
            </>
          ) : (
            <>Fixe un objectif d'épargne mensuel pour estimer ta date d'arrivée.</>
          )}
        </p>
      </Card>

      {/* Plan de vol (temps) */}
      <Card className="p-4">
        <div className="flex items-center justify-between">
          <Eyebrow>Plan de vol</Eyebrow>
          <span className="font-mono text-[11px] text-gold tnum">{tProgress.toFixed(0)} %</span>
        </div>
        <div className="relative h-11 mt-3">
          <div className="absolute top-2 left-0 right-0 h-px bg-lined" />
          <div
            className="absolute top-2 left-0 h-px bg-gold"
            style={{ width: `${tProgress}%`, boxShadow: '0 0 8px rgba(232,194,104,0.7)' }}
          />
          <div
            className="absolute top-2 -translate-y-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-gold route-pos"
            style={{ left: `${Math.min(97, Math.max(3, tProgress))}%` }}
          />
          <div className="absolute top-0 left-[3%] -translate-x-1/2 flex flex-col items-center">
            <span className="w-[5px] h-[5px] rounded-full bg-gold mt-[5px]" />
            <span className="font-mono text-[8.5px] text-fog tracking-[0.12em] mt-2">DÉPART</span>
          </div>
          <div className="absolute top-0 left-[97%] -translate-x-1/2 flex flex-col items-center">
            <span className="w-[5px] h-[5px] rounded-full bg-fog-dark mt-[5px]" />
            <span className="font-mono text-[8.5px] text-fog tracking-[0.12em] mt-2">OBJECTIF</span>
          </div>
        </div>
        <div className="flex justify-between mt-1">
          <span className="font-mono text-[9px] text-fog-dark uppercase">
            {new Date(config.createdAt).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })}
          </span>
          <span className="font-mono text-[9px] text-fog-dark tnum">J−{days}</span>
        </div>
      </Card>

      {/* Carte d'embarquement de l'objectif */}
      <div className="relative bg-ink-900 border border-gold/40 rounded-card overflow-hidden">
        <div className="absolute left-0 top-[62%] -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-ink-950 border border-line" />
        <div className="absolute right-0 top-[62%] translate-x-1/2 w-3.5 h-3.5 rounded-full bg-ink-950 border border-line" />
        <div className="p-4 pb-3">
          <div className="flex items-center justify-between">
            <Eyebrow>Cap final</Eyebrow>
            <span className="font-mono text-[11px] text-gold tnum">J−{days}</span>
          </div>
          <div className="flex items-baseline justify-between mt-2">
            <h3 className="font-display font-bold text-[17px] text-paper">{config.projectName}</h3>
            <span className="font-mono text-[10px] text-fog tracking-[0.1em]">ONE-WAY</span>
          </div>
          {config.description && <p className="text-[11px] text-fog mt-1">{config.description}</p>}
        </div>
        <div className="perf mx-4" />
        <div className="px-4 py-3 flex items-center justify-between">
          <span className="font-mono text-[10px] text-fog uppercase">
            {deadline.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })}
          </span>
          <span className="text-[11px] text-fog">
            Objectif <Money value={config.targetAmount} size="xs" className="text-paper" />
          </span>
        </div>
      </div>

      {/* Projection */}
      <Card className="p-4">
        <Eyebrow>Projection à l'échéance</Eyebrow>
        <Money value={proj} size="lg" className={`block mt-2 ${proj >= config.targetAmount ? 'text-mint' : 'text-coral'}`} />
        <p className="text-[11px] text-fog-dark mt-2 leading-relaxed">
          Capital {eur(capital)} + épargne cible {eur(goal)}/mois jusqu'au{' '}
          {deadline.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}.
          {proj < config.targetAmount && (
            <> Il manquerait <span className="font-mono text-coral">{eur(config.targetAmount - proj)}</span> — resserre le budget ou ajuste le cap.</>
          )}
        </p>
      </Card>
    </div>
  );
}
