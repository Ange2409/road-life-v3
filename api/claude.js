// Fonction serverless Vercel — protège la clé API côté serveur.
// Variable d'environnement requise : ANTHROPIC_API_KEY (Vercel → Settings → Environment Variables)

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });

  try {
    const key = process.env.ANTHROPIC_API_KEY;
    if (!key) throw new Error('ANTHROPIC_API_KEY non configurée');

    const { message, expenses = [], incomes = [], capital = 0, budget = 0, goal = 0, project = {} } = req.body;
    if (!message) throw new Error('message requis');

    const totalIn = incomes.reduce((s, i) => s + (Number(i.amount) || 0), 0);
    const totalOut = expenses.reduce((s, e) => s + (Number(e.amount) || 0), 0);

    const context = `
CONTEXTE UTILISATEUR
Projet : ${project.name || 'Objectif d\'épargne'}${project.description ? ` — ${project.description}` : ''}
Objectif : ${project.targetAmount || '?'}€ pour le ${project.deadline || '?'}
Capital actuel : ${Math.round(capital)}€
Budget hebdo de dépenses : ${budget}€ · Objectif d'épargne : ${goal}€/mois
Total entré : ${Math.round(totalIn)}€ · Total sorti : ${Math.round(totalOut)}€

RENTRÉES RÉCENTES :
${incomes.slice(-5).map((i) => `- ${String(i.date).slice(0, 10)} : ${i.type} +${i.amount}€ ${i.description || ''}`).join('\n') || '(aucune)'}

DÉPENSES RÉCENTES :
${expenses.slice(-12).map((e) => `- ${String(e.date).slice(0, 10)} : ${e.category} −${e.amount}€ ${e.description || ''}`).join('\n') || '(aucune)'}

QUESTION : ${message}
`;

    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': key,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-6',
        max_tokens: 400,
        system: `Tu es le "conseiller de bord" d'une app de suivi d'épargne. L'utilisateur poursuit un objectif financier précis (montant + échéance) défini dans le contexte.

Ton rôle :
- Analyser ses dépenses et revenus réels
- Vérifier s'il est en route pour atteindre son objectif à temps
- Suggérer des optimisations concrètes, sans culpabiliser
- Féliciter les progrès réels
- Être honnête sur les projections (calcule à partir des chiffres fournis)

Style : bref (2-3 phrases max), direct, chaleureux, en français. Pas de listes à puces sauf si on te le demande.`,
        messages: [{ role: 'user', content: context }]
      })
    });

    if (!r.ok) {
      const errText = await r.text();
      console.error('Claude API error:', r.status, errText);
      throw new Error(`Claude API ${r.status}`);
    }

    const data = await r.json();
    const advice = data.content?.find((b) => b.type === 'text')?.text || 'Réponse vide.';
    return res.status(200).json({ advice });
  } catch (error) {
    console.error('handler:', error);
    return res.status(500).json({ error: error.message });
  }
}
