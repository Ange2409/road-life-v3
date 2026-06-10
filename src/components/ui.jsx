import React from 'react';
import { eur } from '../lib/finance';

// ---------- Surfaces ----------

export const Card = ({ className = '', children }) => (
  <section className={`relative bg-ink-900 border border-line rounded-card ${className}`}>{children}</section>
);

export const Well = ({ className = '', children }) => (
  <div className={`bg-ink-800 rounded-well ${className}`}>{children}</div>
);

// Coins de visée (à poser dans une Card avec padding)
export const Corners = () => (
  <>
    <i className="corner c-tl" />
    <i className="corner c-tr" />
    <i className="corner c-bl" />
    <i className="corner c-br" />
  </>
);

// ---------- Texte ----------

export const Eyebrow = ({ className = '', children }) => (
  <p className={`font-mono text-[10px] font-medium uppercase tracking-[0.24em] text-fog ${className}`}>
    {children}
  </p>
);

export const Money = ({ value, signed = false, size = 'base', glow = false, className = '' }) => {
  const sizes = {
    xs: 'text-xs',
    sm: 'text-sm',
    base: 'text-base',
    lg: 'text-[21px]',
    xl: 'text-[34px] leading-none',
    xxl: 'text-[38px] leading-none'
  };
  const sign = signed && value > 0 ? '+' : '';
  return (
    <span className={`font-mono font-semibold tracking-tight tnum ${sizes[size]} ${glow ? 'glow-gold' : ''} ${className}`}>
      {sign}
      {eur(value)}
    </span>
  );
};

// ---------- Barre segmentée ----------

export const SegBar = ({ pct, segments = 12, tone = 'gold' }) => {
  const on = Math.round((Math.min(100, Math.max(0, pct)) / 100) * segments);
  const toneCls = tone === 'coral' ? 'seg-coral' : tone === 'mint' ? 'seg-mint' : '';
  return (
    <div className="flex gap-[3px]">
      {Array.from({ length: segments }).map((_, i) => (
        <i
          key={i}
          className={`flex-1 h-1 rounded-sm ${i < on ? `seg-on ${toneCls}` : 'bg-ink-800'}`}
        />
      ))}
    </div>
  );
};

// ---------- Champs (app interne) ----------

const fieldCls =
  'w-full bg-ink-800 border border-line rounded-well px-3 py-2.5 text-sm text-paper placeholder-fog-dark focus:border-gold/60 focus:outline-none';

export const Input = (props) => <input {...props} className={`${fieldCls} ${props.className || ''}`} />;

export const Select = ({ children, ...props }) => (
  <select {...props} className={`${fieldCls} ${props.className || ''}`}>
    {children}
  </select>
);

// ---------- Boutons ----------

export const PrimaryBtn = ({ className = '', children, ...props }) => (
  <button
    {...props}
    className={`w-full rounded-full bg-gold text-[#14110A] font-semibold text-sm py-3.5 active:scale-[0.99] transition disabled:opacity-40 flex items-center justify-center gap-2 shadow-[0_4px_24px_rgba(232,194,104,0.25)] ${className}`}
  >
    {children}
  </button>
);

export const GhostBtn = ({ className = '', children, ...props }) => (
  <button
    {...props}
    className={`w-full rounded-full border border-lined text-fog font-medium text-sm py-3 active:scale-[0.99] transition flex items-center justify-center gap-2 ${className}`}
  >
    {children}
  </button>
);

export const IconBtn = ({ className = '', children, ...props }) => (
  <button
    {...props}
    className={`p-2 rounded-lg text-fog hover:text-paper hover:bg-ink-800 transition ${className}`}
  >
    {children}
  </button>
);

// ---------- Données ----------

export const CATEGORIES = [
  { name: 'Essence', dot: '#D98E5F' },
  { name: 'Nourriture', dot: '#7FBF8E' },
  { name: 'Loisirs', dot: '#8E9FE3' },
  { name: 'Autre', dot: '#9AA3B5' }
];
export const catDot = (n) => CATEGORIES.find((c) => c.name === n)?.dot || '#9AA3B5';

export const Dot = ({ color }) => (
  <span className="inline-block w-1.5 h-1.5 rounded-full shrink-0" style={{ background: color }} />
);

export const INCOME_TYPES = ['Salaire', 'Prime', 'Freelance', 'Vente', 'Autre'];
