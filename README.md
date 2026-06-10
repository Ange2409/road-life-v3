# Road Life Tracker v3

**Carnet de bord d'épargne — fixe ton cap, tiens ton budget.**

App PWA générique : chaque utilisateur définit son projet (nom, montant, échéance, revenus) à la première ouverture, et l'app calcule automatiquement son budget hebdomadaire.

## ✨ Nouveautés v3

- **Onboarding 4 étapes** : projet → objectif & échéance → revenus → **plan calculé automatiquement** (budget hebdo proposé, ajustable, cas impossible géré)
- **Design "instrument de bord"** : noir profond, or champagne, grille HUD, coins de visée, barres segmentées, anneau de progression
- **Onglet Cap** (générique) : anneau de progression vers l'objectif, plan de vol temporel, carte d'embarquement, projection à l'échéance
- **Reconfigurable** : bouton "Reconfigurer" dans Capital (les transactions sont conservées)
- **Coach IA** : contexte personnalisé au projet de l'utilisateur

## 🗂 Structure

```
├── api/claude.js               # Serverless Vercel — appel Claude sécurisé
├── public/                     # Icônes PWA
├── src/
│   ├── components/
│   │   ├── ui.jsx              # Primitives (Card, Corners, SegBar, Money…)
│   │   ├── OnboardingView.jsx  # Setup 4 étapes + calcul du plan
│   │   ├── WeekView.jsx        # Suivi hebdo (navigation, édition)
│   │   ├── CapitalView.jsx     # Capital, revenus, réglages, backup
│   │   ├── CapView.jsx         # Progression objectif (anneau, route, pass)
│   │   └── CoachView.jsx       # Chat conseiller IA
│   ├── lib/
│   │   ├── finance.js          # Calculs purs (plan, projections, semaines)
│   │   └── store.js            # localStorage + backup JSON/CSV
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
└── vite.config.js              # PWA + cache polices
```

## 🚀 Déploiement (GitHub → Vercel)

### 1. Pousser sur GitHub

```bash
cd road-life-v3
git init
git add .
git commit -m "Road Life Tracker v3"
git branch -M main
git remote add origin https://github.com/TON-PSEUDO/road-life-tracker.git
git push -u origin main
```

### 2. Déployer sur Vercel

1. https://vercel.com → **Add New Project** → importe le repo
2. Framework détecté automatiquement (Vite) → **Deploy**
3. **Settings → Environment Variables** → ajoute :
   - `ANTHROPIC_API_KEY` = ta clé (https://console.anthropic.com/account/keys)
4. **Redeploy** (Deployments → ⋯ → Redeploy) pour prendre en compte la variable

### 3. Installer sur iPhone

Safari → ton URL Vercel → bouton **Partager** → **Sur l'écran d'accueil**.

## 💻 Dev local

```bash
npm install
cp .env.example .env.local   # mets ta clé dedans
npm run dev                  # http://localhost:5173
```

> Note : en dev local avec `npm run dev`, l'endpoint `/api/claude` n'existe pas (c'est une fonction Vercel). Pour tester le coach en local : `npm i -g vercel` puis `vercel dev`.

## 🔄 Migration depuis v1/v2

Les clés localStorage des transactions sont identiques : **rien n'est perdu**. À la première ouverture de la v3, l'onboarding s'affiche (la config est nouvelle) ; les dépenses/revenus existants réapparaissent ensuite. Tu peux aussi restaurer un backup JSON/CSV depuis Capital → Sauvegarde.

## 🔒 Sécurité

- La clé API ne quitte jamais le serveur (fonction `/api/claude`)
- Toutes les données utilisateur restent dans le navigateur (localStorage)
- `.env.local` est ignoré par git
