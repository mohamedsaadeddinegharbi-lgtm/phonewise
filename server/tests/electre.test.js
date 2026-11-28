// Tests de la méthode ELECTRE I (fonctions pures : pas de base de données)
const {
  concordance, discordance, outranking, rank, DEFAULT_THRESHOLDS,
} = require('../services/electreService');
const { normalizePreferences } = require('../services/criteria');

// ---------------------------------------------------------------------------
// Exemple calculé à la main (repris dans le rapport)
// Poids : appareil photo 3, batterie 2, prix 1 (les autres critères à 0) → Σ w = 6
//
//          photo  batterie  prix
//   A       1.0     0.2     0.5
//   B       0.6     1.0     0.0
//   C       0.0     0.0     1.0
//
// C(A,B) : A ≥ B sur photo (3) et prix (1)        → 4/6 = 0,67   D(A,B) = 1,0 − 0,2 = 0,8 (batterie)
// C(A,C) : A ≥ C sur photo (3) et batterie (2)    → 5/6 = 0,83   D(A,C) = 1,0 − 0,5 = 0,5 (prix)
// C(B,C) : B ≥ C sur photo (3) et batterie (2)    → 5/6 = 0,83   D(B,C) = 1,0 − 0,0 = 1,0 (prix)
//
// Seuils c = 0,70 et d = 0,60 : seul A surclasse C (C = 0,83 ≥ 0,70 et D = 0,5 ≤ 0,60).
// Seuils par défaut (c = 0,70 et d = 0,30) : aucune paire ne passe le test de discordance.
// ---------------------------------------------------------------------------
const W = { performance: 0, camera: 3, battery: 2, display: 0, storage: 0, price: 1 };
const g = (camera, battery, price) => ({ performance: 0, camera, battery, display: 0, storage: 0, price });
const A = g(1.0, 0.2, 0.5);
const B = g(0.6, 1.0, 0.0);
const C = g(0.0, 0.0, 1.0);

describe('concordance et discordance (exemple à la main)', () => {
  it('calcule les indices de concordance', () => {
    expect(concordance(A, B, W)).toBeCloseTo(4 / 6);
    expect(concordance(A, C, W)).toBeCloseTo(5 / 6);
    expect(concordance(B, C, W)).toBeCloseTo(5 / 6);
  });

  it('calcule les indices de discordance', () => {
    expect(discordance(A, B, W)).toBeCloseTo(0.8);
    expect(discordance(A, C, W)).toBeCloseTo(0.5);
    expect(discordance(B, C, W)).toBeCloseTo(1.0);
  });

  it('avec c = 0,70 et d = 0,60, seul A surclasse C', () => {
    const m = outranking([A, B, C], W, { c: 0.7, d: 0.6 });
    expect(m).toEqual([
      [false, false, true],
      [false, false, false],
      [false, false, false],
    ]);
  });

  it('avec les seuils par défaut, aucune paire n’est surclassée', () => {
    expect(DEFAULT_THRESHOLDS).toEqual({ c: 0.7, d: 0.3 });
    const m = outranking([A, B, C], W, DEFAULT_THRESHOLDS);
    expect(m.flat().some(Boolean)).toBe(false);
  });
});

describe('propriétés de la méthode', () => {
  it('dominance stricte : X surclasse Y avec les seuils par défaut', () => {
    const X = g(0.9, 0.8, 0.5);
    const Y = g(0.4, 0.8, 0.3);
    expect(concordance(X, Y, W)).toBe(1);
    expect(discordance(X, Y, W)).toBe(0);
    expect(outranking([X, Y], W, DEFAULT_THRESHOLDS)[0][1]).toBe(true);
    expect(outranking([X, Y], W, DEFAULT_THRESHOLDS)[1][0]).toBe(false);
  });

  it('deux téléphones identiques se surclassent mutuellement', () => {
    const m = outranking([A, { ...A }], W, DEFAULT_THRESHOLDS);
    expect(m[0][1]).toBe(true);
    expect(m[1][0]).toBe(true);
    expect(m[0][0]).toBe(false);
  });

  it('les critères de poids 0 sont ignorés', () => {
    const A2 = { ...A, storage: 0 };
    const B2 = { ...B, storage: 1 }; // énorme écart, mais poids 0
    expect(concordance(A2, B2, W)).toBeCloseTo(concordance(A, B, W));
    expect(discordance(A2, B2, W)).toBeCloseTo(discordance(A, B, W));
  });
});

// Catalogue de test (le même que pour SAW)
const phone = (id, overrides) => ({
  id, brand: 'B', model: `P${id}`, os: 'Android', price_tnd: 1000, release_year: 2024, ram_gb: 8,
  storage_gb: 128, battery_mah: 5000, main_camera_mp: 50, screen_inches: 6.5, refresh_rate_hz: 120, has_5g: 0,
  ...overrides,
});
const catalogue = [
  phone(1, { model: 'Photo', main_camera_mp: 200, battery_mah: 4000, price_tnd: 1500 }),
  phone(2, { model: 'Endurance', main_camera_mp: 12, battery_mah: 6000, price_tnd: 900 }),
  phone(3, { model: 'Cher', price_tnd: 5000, ram_gb: 12, has_5g: 1, os: 'iOS' }),
  phone(4, { model: 'Basique', ram_gb: 3, storage_gb: 64, battery_mah: 4500, main_camera_mp: 13, price_tnd: 400 }),
];
const prefs = (body) => normalizePreferences(body);
const only = (c) => ({ performance: 0, camera: 0, battery: 0, display: 0, storage: 0, price: 0, [c]: 5 });

describe('rank (classement ELECTRE)', () => {
  it('sans candidat, renvoie une liste vide', () => {
    const r = rank(catalogue, prefs({ budget: 100 }));
    expect(r.results).toEqual([]);
    expect(r.candidates).toBe(0);
  });

  it('avec un seul candidat, le renvoie avec une explication', () => {
    const r = rank(catalogue, prefs({ require5g: true }));
    expect(r.results).toHaveLength(1);
    expect(r.results[0]).toMatchObject({ model: 'Cher', netFlow: 0, notOutranked: true });
    expect(r.results[0].reasons.join(' ')).toMatch(/seul/);
  });

  it('batterie prioritaire : Endurance est premier et n’est surclassé par personne', () => {
    const r = rank(catalogue, prefs({ weights: only('battery') }));
    expect(r.results[0].model).toBe('Endurance');
    expect(r.results[0].notOutranked).toBe(true);
    expect(r.results[0].outranks).toBe(3);
  });

  it('classe par prix quand aucun modèle n’en surclasse un autre', () => {
    // c = 1 et d = 0 : il faut être meilleur ou égal partout, impossible ici (compromis photo / batterie / prix)
    const r = rank(catalogue, prefs({}), { c: 1, d: 0 });
    expect(r.results).toHaveLength(Math.min(5, r.candidates));
    const prices = r.results.map((p) => Number(p.price_tnd));
    expect([...prices].sort((a, b) => a - b)).toEqual(prices);
  });

  it('transmet les seuils utilisés', () => {
    expect(rank(catalogue, prefs({}), { c: 0.8, d: 0.4 }).parameters).toEqual({ c: 0.8, d: 0.4 });
    expect(rank(catalogue, prefs({})).parameters).toEqual({ c: 0.7, d: 0.3 });
  });

  it('explique chaque résultat', () => {
    const r = rank(catalogue, prefs({ weights: only('battery') }));
    const top = r.results[0];
    expect(top.reasons).toContain('Aucun modèle ne le surclasse');
    expect(top.reasons.some((x) => /^Surclasse 3 modèle\(s\) sur 3/.test(x))).toBe(true);
    const names = top.reasons.find((x) => x.startsWith('Meilleur que'));
    expect(names).toBeDefined();
    expect(names.split(',').length).toBeLessThanOrEqual(3);
  });

  it('renvoie des critères sur 100 et un solde net', () => {
    const { results } = rank(catalogue, prefs({}));
    results.forEach((p) => {
      expect(typeof p.netFlow).toBe('number');
      Object.values(p.criteria).forEach((v) => { expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThanOrEqual(100); });
    });
    const flows = results.map((p) => p.netFlow);
    expect([...flows].sort((a, b) => b - a)).toEqual(flows);
  });
});

describe('départage et explications', () => {
  it('à solde net égal, un téléphone jamais surclassé passe devant', () => {
    const { results } = rank(catalogue, prefs({}), { c: 0.5, d: 0.6 });
    for (let i = 1; i < results.length; i += 1) {
      const [a, b] = [results[i - 1], results[i]];
      if (a.netFlow === b.netFlow) expect(a.outrankedBy).toBeLessThanOrEqual(b.outrankedBy);
    }
  });

  it('cite d’abord les modèles surclassés les plus forts', () => {
    // Endurance surclasse les 3 autres ; parmi eux, Cher surclasse le plus de modèles
    const r = rank(catalogue, prefs({ weights: only('battery') }));
    const names = r.results[0].reasons.find((x) => x.startsWith('Meilleur que'));
    expect(names).toMatch(/^Meilleur que Cher/);
  });
});

describe('précision des calculs', () => {
  it('un écart égal au seuil d ne déclenche pas de veto (arrondi flottant)', () => {
    // 0.7 - 0.4 = 0.29999999999999993 et 1.0 - 0.7 = 0.30000000000000004 en virgule flottante
    const w = { performance: 0, camera: 1, battery: 1, display: 0, storage: 0, price: 0 };
    const a = { performance: 0, camera: 0.7, battery: 1.0, display: 0, storage: 0, price: 0 };
    const b = { performance: 0, camera: 1.0, battery: 0.4, display: 0, storage: 0, price: 0 };
    expect(outranking([a, b], w, { c: 0.5, d: 0.3 })[0][1]).toBe(true);
  });
});
