// Tests du moteur de recommandation (fonction pure : pas de base de données nécessaire)
process.env.JWT_SECRET = 'test-secret';
jest.mock('../config/db', () => ({ query: jest.fn() }));

const request = require('supertest');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
const app = require('../app');
const { recommend } = require('../services/sawService');
const { normalizePreferences } = require('../services/criteria');
const { rank: rankElectre } = require('../services/electreService');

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
const userToken = () => jwt.sign({ id: 1, username: 'u', role: 'user' }, 'test-secret');
const postReco = (body) => request(app).post('/api/recommendations').set('Authorization', `Bearer ${userToken()}`).send(body);

describe('préférences', () => {
  it('applique un poids par défaut de 3', () => {
    expect(prefs({}).weights.camera).toBe(3);
  });

  it('refuse un poids hors de 0..5 (400)', async () => {
    const res = await postReco({ weights: { camera: 9 } });
    expect(res.status).toBe(400);
    expect(res.body.field).toBe('weights.camera');
  });

  it('refuse un budget négatif (400)', async () => {
    const res = await postReco({ budget: -10 });
    expect(res.status).toBe(400);
    expect(res.body.field).toBe('budget');
  });

  it('refuse un système inconnu (400)', async () => {
    const res = await postReco({ os: 'Windows' });
    expect(res.status).toBe(400);
    expect(res.body.field).toBe('os');
  });
});

describe('recommend', () => {
  it('respecte les contraintes de budget, de système et de 5G', () => {
    const r = recommend(catalogue, prefs({ budget: 1600, os: 'Android' }));
    expect(r.results.map((p) => p.model)).not.toContain('Cher');
    expect(r.candidates).toBe(3);
    expect(recommend(catalogue, prefs({ require5g: true })).results.map((p) => p.model)).toEqual(['Cher']);
  });

  it('classe d’abord le meilleur appareil photo quand la photo est prioritaire', () => {
    const r = recommend(catalogue, prefs({ weights: { camera: 5, performance: 0, battery: 0, display: 0, storage: 0, price: 0 } }));
    expect(r.results[0].model).toBe('Photo');
    expect(r.results[0].reasons.join(' ')).toMatch(/200 MP/);
  });

  it('classe d’abord la meilleure batterie quand l’autonomie est prioritaire', () => {
    const r = recommend(catalogue, prefs({ weights: { battery: 5, performance: 0, camera: 0, display: 0, storage: 0, price: 0 } }));
    expect(r.results[0].model).toBe('Endurance');
  });

  it('produit des scores entre 0 et 100, triés par ordre décroissant', () => {
    const { results } = recommend(catalogue, prefs({}));
    results.forEach((p) => { expect(p.score).toBeGreaterThanOrEqual(0); expect(p.score).toBeLessThanOrEqual(100); });
    const scores = results.map((p) => p.score);
    expect([...scores].sort((a, b) => b - a)).toEqual(scores);
  });

  it('renvoie une liste vide si aucun téléphone ne respecte le budget', () => {
    expect(recommend(catalogue, prefs({ budget: 100 })).results).toEqual([]);
  });
});

describe('POST /api/recommendations', () => {
  it('exige une connexion (401)', async () => {
    const res = await request(app).post('/api/recommendations').send({});
    expect(res.status).toBe(401);
  });

  it('renvoie le top des recommandations', async () => {
    db.query.mockResolvedValueOnce([catalogue]);
    const token = jwt.sign({ id: 1, username: 'u', role: 'user' }, 'test-secret');
    const res = await request(app)
      .post('/api/recommendations')
      .set('Authorization', `Bearer ${token}`)
      .send({ budget: 2000, weights: { camera: 5 } });
    expect(res.status).toBe(200);
    expect(res.body.results.length).toBeLessThanOrEqual(5);
    expect(res.body.results[0]).toHaveProperty('reasons');
  });
});

describe('POST /api/recommendations – méthodes', () => {
  const withCatalogue = () => db.query.mockResolvedValueOnce([catalogue]);
  beforeEach(() => db.query.mockReset());

  it('SAW par défaut (compatibilité)', async () => {
    withCatalogue();
    const res = await postReco({});
    expect(res.status).toBe(200);
    expect(res.body.method).toMatch(/SAW/);
  });

  it('ELECTRE avec les seuils par défaut', async () => {
    withCatalogue();
    const res = await postReco({ method: 'ELECTRE' });
    expect(res.status).toBe(200);
    expect(res.body.parameters).toEqual({ c: 0.7, d: 0.3 });
  });

  it('ELECTRE complète un seuil partiel', async () => {
    withCatalogue();
    const res = await postReco({ method: 'ELECTRE', thresholds: { c: 0.8 } });
    expect(res.body.parameters).toEqual({ c: 0.8, d: 0.3 });
  });

  it('BOTH renvoie les deux classements et les téléphones communs', async () => {
    withCatalogue();
    const res = await postReco({ method: 'BOTH' });
    expect(res.status).toBe(200);
    expect(Object.keys(res.body).sort()).toEqual(['common', 'electre', 'saw']);
    const sawIds = res.body.saw.results.map((p) => p.id);
    const electreIds = res.body.electre.results.map((p) => p.id);
    res.body.common.forEach((id) => { expect(sawIds).toContain(id); expect(electreIds).toContain(id); });
    expect(db.query).toHaveBeenCalledTimes(1); // catalogue chargé une seule fois
  });

  it('refuse une méthode inconnue et un seuil hors bornes', async () => {
    expect((await postReco({ method: 'TOPSIS' })).body.field).toBe('method');
    const res = await postReco({ method: 'ELECTRE', thresholds: { c: 0.2 } });
    expect(res.status).toBe(400);
    expect(res.body.field).toBe('thresholds.c');
  });

  it('ELECTRE avec tous les poids à 0', async () => {
    withCatalogue();
    const zero = { performance: 0, camera: 0, battery: 0, display: 0, storage: 0, price: 0 };
    const res = await postReco({ method: 'ELECTRE', weights: zero });
    expect(res.status).toBe(200);
    expect(res.body.results.length).toBeGreaterThan(0);
    res.body.results.forEach((p) => expect(Number.isNaN(p.netFlow)).toBe(false));
  });
});

describe('exigences minimales', () => {
  const cat = [
    phone(1, { model: 'Petit', storage_gb: 64, ram_gb: 4, refresh_rate_hz: 60, screen_resolution: 'HD', battery_mah: 4000, main_camera_mp: 12 }),
    phone(2, { model: 'Moyen', storage_gb: 128, ram_gb: 6, refresh_rate_hz: 90, screen_resolution: 'FHD', battery_mah: 5000, main_camera_mp: 50 }),
    phone(3, { model: 'Grand', storage_gb: 256, ram_gb: 12, refresh_rate_hz: 120, screen_resolution: 'QHD', battery_mah: 5500, main_camera_mp: 200 }),
  ];
  const models = (minimums) => recommend(cat, prefs({ minimums })).results.map((p) => p.model).sort();

  it('filtre par stockage, RAM, batterie, fréquence et appareil photo minimum', () => {
    expect(models({ storage_gb: 128 })).toEqual(['Grand', 'Moyen']);
    expect(models({ ram_gb: 8 })).toEqual(['Grand']);
    expect(models({ battery_mah: 5000 })).toEqual(['Grand', 'Moyen']);
    expect(models({ refresh_rate_hz: 120 })).toEqual(['Grand']);
    expect(models({ main_camera_mp: 50 })).toEqual(['Grand', 'Moyen']);
  });

  it('filtre par définition minimale (HD < Full HD < Quad HD)', () => {
    expect(models({ screen_resolution: 'FHD' })).toEqual(['Grand', 'Moyen']);
    expect(models({ screen_resolution: 'QHD' })).toEqual(['Grand']);
    expect(models({ screen_resolution: 'HD' })).toEqual(['Grand', 'Moyen', 'Petit']);
  });

  it('combine les exigences et les explique', () => {
    const r = recommend(cat, prefs({ minimums: { storage_gb: 128, refresh_rate_hz: 90, screen_resolution: 'FHD' } }));
    expect(r.results.map((p) => p.model).sort()).toEqual(['Grand', 'Moyen']);
    expect(r.results[0].reasons.join(' ')).toMatch(/Répond à vos exigences/);
  });

  it('ELECTRE applique les mêmes exigences', () => {
    const r = rankElectre(cat, prefs({ minimums: { ram_gb: 6 } }));
    expect(r.results.map((p) => p.model).sort()).toEqual(['Grand', 'Moyen']);
  });

  it('refuse une exigence invalide (400)', async () => {
    const res = await postReco({ minimums: { screen_resolution: '8K' } });
    expect(res.status).toBe(400);
    expect(res.body.field).toBe('minimums.screen_resolution');
    expect((await postReco({ minimums: { storage_gb: -1 } })).body.field).toBe('minimums.storage_gb');
  });
});
