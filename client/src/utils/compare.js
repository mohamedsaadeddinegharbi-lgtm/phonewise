// Indices des meilleures valeurs d'une ligne du comparateur (tous les ex æquo sont renvoyés).
// better : 'max' (plus grand = meilleur), 'min' (plus petit = meilleur) ou 'true' (vrai = meilleur)
export function bestIndexes(values, better) {
  const known = values
    .map((v, i) => ({ v: better === 'true' ? Boolean(v) : Number(v), i, missing: v === null || v === undefined || v === '' }))
    .filter((x) => !x.missing && (better === 'true' || !Number.isNaN(x.v)));
  if (known.length < 2) return [];

  if (better === 'true') {
    const winners = known.filter((x) => x.v === true);
    return winners.length === known.length ? [] : winners.map((x) => x.i); // tous égaux : rien à mettre en avant
  }
  const target = better === 'min' ? Math.min(...known.map((x) => x.v)) : Math.max(...known.map((x) => x.v));
  const winners = known.filter((x) => x.v === target);
  return winners.length === known.length ? [] : winners.map((x) => x.i);
}
