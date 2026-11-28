// Ajoute ou retire un téléphone de la sélection du comparateur.
import { useCompare } from '../context/CompareContext.jsx';

export default function CompareButton({ id, size = 'sm' }) {
  const { isSelected, toggle } = useCompare();
  const selected = isSelected(id);
  return (
    <button
      type="button"
      className={`btn btn-${size} ${selected ? 'btn-secondary' : 'btn-outline-secondary'}`}
      onClick={() => toggle(id)}
      aria-pressed={selected}
    >
      {selected ? '✓ Comparé' : '+ Comparer'}
    </button>
  );
}
