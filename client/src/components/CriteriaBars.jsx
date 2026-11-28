// Profil d'un téléphone : une barre par critère (valeur de 0 à 100 renvoyée par l'API).
// Permet de voir d'un coup d'œil les points forts et les points faibles d'un modèle.
const LABELS = {
  performance: 'Performances',
  camera: 'Photo',
  battery: 'Autonomie',
  display: 'Écran',
  storage: 'Stockage',
  price: 'Prix',
};

function color(value) {
  if (value >= 70) return 'bar-strong';
  if (value >= 40) return 'bar-medium';
  return 'bar-weak';
}

export default function CriteriaBars({ criteria }) {
  if (!criteria) return null;
  return (
    <div className="criteria-bars" aria-label="Profil du téléphone par critère">
      {Object.entries(LABELS).map(([key, label]) => (
        <div className="criteria-row" key={key}>
          <span className="criteria-label">{label}</span>
          <div className="criteria-track" role="meter" aria-valuenow={criteria[key]} aria-valuemin="0" aria-valuemax="100" aria-label={label}>
            <div className={`criteria-fill ${color(criteria[key])}`} style={{ width: `${criteria[key]}%` }} />
          </div>
          <span className="criteria-value">{criteria[key]}</span>
        </div>
      ))}
    </div>
  );
}
