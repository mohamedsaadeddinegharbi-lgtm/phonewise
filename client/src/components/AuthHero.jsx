// Panneau de présentation affiché à côté des formulaires de connexion et d'inscription.
const FEATURES = [
  ['🎯', 'Recommandation personnalisée', 'Votre budget, vos priorités : un top 5 expliqué.'],
  ['⚖️', 'Deux façons de choisir', '« Meilleur compromis » (SAW) ou « Sans point faible » (ELECTRE I), comparables côte à côte.'],
  ['📊', 'Comparateur', 'Jusqu’à 3 modèles face à face, la meilleure valeur mise en évidence.'],
  ['♥', 'Favoris', 'Gardez de côté les modèles qui vous intéressent.'],
];

export default function AuthHero() {
  return (
    <div className="auth-hero">
      <span className="badge bg-light text-primary mb-3">Aide au choix de smartphone</span>
      <h1 className="h2">Le bon téléphone, pour les bonnes raisons.</h1>
      <p className="opacity-75 mb-0">PhoneWise compare les caractéristiques à votre place et explique chacun de ses choix.</p>
      {FEATURES.map(([icon, title, text]) => (
        <div className="feature" key={title}>
          <div className="feature-icon" aria-hidden="true">{icon}</div>
          <div>
            <div className="fw-semibold">{title}</div>
            <p>{text}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
