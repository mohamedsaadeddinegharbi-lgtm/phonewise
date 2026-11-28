// Indicateur de chargement réutilisable (spinner Bootstrap + texte)
export default function Loader({ text = 'Chargement…' }) {
  return (
    <div className="d-flex align-items-center gap-2 text-muted py-4" role="status">
      <span className="spinner-border spinner-border-sm text-primary" aria-hidden="true" />
      <span>{text}</span>
    </div>
  );
}
