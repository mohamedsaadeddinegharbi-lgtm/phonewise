// Tests du filtre écran : GET /api/phones/display?minResolution=...&minHz=...
process.env.JWT_SECRET = 'test-secret';
jest.mock('../config/db', () => ({ query: jest.fn() }));

const request = require('supertest');
const db = require('../config/db');
const app = require('../app');

beforeEach(() => db.query.mockReset());

describe('GET /api/phones/display', () => {
  it('filtre par définition et fréquence minimales', async () => {
    db.query.mockResolvedValueOnce([[{ id: 6, model: 'Galaxy S24 Ultra' }]]);
    const res = await request(app).get('/api/phones/display?minResolution=FHD&minHz=120');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    const [sql, params] = db.query.mock.calls[0];
    expect(sql).toMatch(/FIELD\(p\.screen_resolution/);
    expect(sql).toMatch(/p\.refresh_rate_hz >= \?/);
    expect(params).toEqual(['FHD', 120]); // valeurs passées en paramètres, jamais concaténées
  });

  it('accepte un seul des deux filtres', async () => {
    db.query.mockResolvedValueOnce([[]]);
    await request(app).get('/api/phones/display?minHz=90');
    const [sql, params] = db.query.mock.calls[0];
    expect(sql).not.toMatch(/FIELD/);
    expect(params).toEqual([90]);
  });

  it('ignore les autres filtres (marque, prix...)', async () => {
    db.query.mockResolvedValueOnce([[]]);
    await request(app).get('/api/phones/display?minResolution=QHD&brand=Apple&maxPrice=100');
    expect(db.query.mock.calls[0][1]).toEqual(['QHD']);
  });

  it('refuse une définition inconnue (400)', async () => {
    const res = await request(app).get('/api/phones/display?minResolution=8K');
    expect(res.status).toBe(400);
    expect(res.body.field).toBe('minResolution');
  });

  it('refuse une fréquence invalide (400)', async () => {
    const res = await request(app).get('/api/phones/display?minHz=abc');
    expect(res.status).toBe(400);
    expect(res.body.field).toBe('minHz');
  });
});
