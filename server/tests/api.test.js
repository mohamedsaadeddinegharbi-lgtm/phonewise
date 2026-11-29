// Tests automatisés de l'API. La base de données est simulée (mock) :
// les tests tournent sans MySQL, donc rapidement et partout (y compris dans Jenkins).
process.env.JWT_SECRET = 'test-secret';

jest.mock('../config/db', () => ({ query: jest.fn() }));

const request = require('supertest');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const db = require('../config/db');
const app = require('../app');

const token = (role) => jwt.sign({ id: 1, username: 'u', role }, process.env.JWT_SECRET);

beforeEach(() => db.query.mockReset());

describe('GET /api/health', () => {
  it('200 quand la base répond', async () => {
    db.query.mockResolvedValueOnce([[{ 1: 1 }]]);
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('UP');
  });

  it('503 quand la base est injoignable', async () => {
    db.query.mockRejectedValueOnce(Object.assign(new Error('down'), { code: 'ECONNREFUSED' }));
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(503);
    expect(res.body.database).toBe('DOWN');
  });
});

describe('Authentification', () => {
  it('refuse une inscription avec un mot de passe trop court', async () => {
    const res = await request(app).post('/api/auth/register').send({ username: 'ali', password: '123' });
    expect(res.status).toBe(400);
  });

  it('inscrit un utilisateur et renvoie un JWT', async () => {
    db.query
      .mockResolvedValueOnce([[]])                    // findByUsername : inconnu
      .mockResolvedValueOnce([{ insertId: 7 }]);      // INSERT
    const res = await request(app).post('/api/auth/register').send({ username: 'ali', password: 'secret1' });
    expect(res.status).toBe(201);
    expect(res.body.user).toEqual({ id: 7, username: 'ali', role: 'user' });
    expect(jwt.verify(res.body.token, 'test-secret').username).toBe('ali');
    // le mot de passe envoyé à la base est haché, jamais en clair
    const storedHash = db.query.mock.calls[1][1][1];
    expect(storedHash).not.toBe('secret1');
    expect(bcrypt.compareSync('secret1', storedHash)).toBe(true);
  });

  it('refuse un mauvais mot de passe', async () => {
    const hash = bcrypt.hashSync('bonpass', 4);
    db.query.mockResolvedValueOnce([[{ id: 1, username: 'ali', password_hash: hash, role: 'user' }]]);
    const res = await request(app).post('/api/auth/login').send({ username: 'ali', password: 'mauvais' });
    expect(res.status).toBe(401);
  });
});

describe('Téléphones', () => {
  it('liste publique', async () => {
    db.query.mockResolvedValueOnce([[{ id: 1, model: 'Galaxy A55' }]]);
    const res = await request(app).get('/api/phones?maxPrice=2000');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(db.query.mock.calls[0][1]).toEqual([2000]); // filtre passé en paramètre, pas concaténé
  });

  it('création interdite sans jeton (401)', async () => {
    const res = await request(app).post('/api/phones').send({});
    expect(res.status).toBe(401);
  });

  it('création interdite pour un simple utilisateur (403)', async () => {
    const res = await request(app).post('/api/phones').set('Authorization', `Bearer ${token('user')}`).send({});
    expect(res.status).toBe(403);
  });

  it('validation des champs obligatoires (400)', async () => {
    const res = await request(app).post('/api/phones').set('Authorization', `Bearer ${token('admin')}`).send({ model: 'X' });
    expect(res.status).toBe(400);
  });

  it('404 pour un téléphone inexistant', async () => {
    db.query.mockResolvedValueOnce([[]]);
    const res = await request(app).get('/api/phones/999');
    expect(res.status).toBe(404);
  });
});

describe('Validation des entrées', () => {
  const admin = () => `Bearer ${token('admin')}`;

  it('GET /api/phones/abc → 400 avec field id', async () => {
    const res = await request(app).get('/api/phones/abc');
    expect(res.status).toBe(400);
    expect(res.body.field).toBe('id');
  });

  it('GET /api/phones?os=Windows → 400', async () => {
    const res = await request(app).get('/api/phones?os=Windows');
    expect(res.status).toBe(400);
  });

  it('POST /api/phones avec un prix négatif → 400 sur price_tnd', async () => {
    const res = await request(app).post('/api/phones').set('Authorization', admin())
      .send({ brand_id: 1, model: 'X', os: 'Android', price_tnd: -5 });
    expect(res.status).toBe(400);
    expect(res.body.field).toBe('price_tnd');
  });

  it('inscription avec un nom d’utilisateur invalide → message exact', async () => {
    const res = await request(app).post('/api/auth/register').send({ username: 'a b', password: 'secret1' });
    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Nom d’utilisateur : 3 à 30 caractères (lettres, chiffres, _ . -)');
  });

  it('le mot de passe n’est jamais modifié (pas de trim)', async () => {
    const hash = bcrypt.hashSync(' secret1 ', 4);
    db.query.mockResolvedValueOnce([[{ id: 1, username: 'ali', password_hash: hash, role: 'user' }]]);
    const res = await request(app).post('/api/auth/login').send({ username: 'ali', password: ' secret1 ' });
    expect(res.status).toBe(200);
  });

  it('clé étrangère fk_phone_brand → 400 « Marque inconnue »', async () => {
    db.query.mockRejectedValueOnce(Object.assign(new Error('fk'), {
      code: 'ER_NO_REFERENCED_ROW_2',
      sqlMessage: 'Cannot add or update a child row: a foreign key constraint fails (`phonewise`.`phones`, CONSTRAINT `fk_phone_brand` FOREIGN KEY (`brand_id`) REFERENCES `brands` (`id`))',
    }));
    const res = await request(app).post('/api/phones').set('Authorization', admin())
      .send({ brand_id: 99, model: 'X', os: 'Android', price_tnd: 500 });
    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Marque inconnue');
  });

  it('clé étrangère inconnue → 400 « Référence inconnue »', async () => {
    db.query.mockRejectedValueOnce(Object.assign(new Error('fk'), {
      code: 'ER_NO_REFERENCED_ROW_2', sqlMessage: 'CONSTRAINT `fk_autre` FOREIGN KEY',
    }));
    const res = await request(app).post('/api/phones').set('Authorization', admin())
      .send({ brand_id: 1, model: 'X', os: 'Android', price_tnd: 500 });
    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Référence inconnue');
  });
});

describe('Filtre ids (comparateur)', () => {
  it('?ids=3,7 → requête IN avec les identifiants', async () => {
    db.query.mockResolvedValueOnce([[]]);
    const res = await request(app).get('/api/phones?ids=3,7');
    expect(res.status).toBe(200);
    expect(db.query.mock.calls[0][0]).toMatch(/p\.id IN \(\?\)/);
    expect(db.query.mock.calls[0][1]).toEqual([[3, 7]]);
  });

  it('espaces et doublons sont tolérés', async () => {
    db.query.mockResolvedValueOnce([[]]);
    await request(app).get('/api/phones').query({ ids: ' 3, 3,7' });
    expect(db.query.mock.calls[0][1]).toEqual([[3, 7]]);
  });

  it('plus de 3 identifiants ou une valeur non numérique → 400', async () => {
    expect((await request(app).get('/api/phones?ids=1,2,3,4')).status).toBe(400);
    expect((await request(app).get('/api/phones?ids=abc')).status).toBe(400);
  });

  it('identifiant inconnu → 200 avec une liste vide', async () => {
    db.query.mockResolvedValueOnce([[]]);
    const res = await request(app).get('/api/phones?ids=999');
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });
});

describe('Bornes des caractéristiques (colonnes MySQL)', () => {
  const create = (extra) => request(app).post('/api/phones').set('Authorization', `Bearer ${token('admin')}`)
    .send({ brand_id: 1, model: 'X', os: 'Android', price_tnd: 500, ...extra });

  it.each([
    ['ram_gb', 300],
    ['storage_gb', 70000],
    ['battery_mah', 70000],
    ['main_camera_mp', 70000],
    ['screen_inches', 100],
    ['refresh_rate_hz', 70000],
    ['price_tnd', 100000000],
  ])('%s = %d → 400 au lieu d’une erreur 500', async (field, value) => {
    const res = await create({ [field]: value });
    expect(res.status).toBe(400);
    expect(res.body.field).toBe(field);
  });
});

describe('Requêtes trop volumineuses', () => {
  it('corps JSON trop gros → 413', async () => {
    const res = await request(app).post('/api/auth/login').set('Content-Type', 'application/json')
      .send(JSON.stringify({ username: 'a'.repeat(200 * 1024), password: 'x' }));
    expect(res.status).toBe(413);
  });
});

describe('Définition de l’écran', () => {
  it('refuse une définition inconnue à la création (400)', async () => {
    const res = await request(app).post('/api/phones').set('Authorization', `Bearer ${token('admin')}`)
      .send({ brand_id: 1, model: 'X', os: 'Android', price_tnd: 500, screen_resolution: '8K' });
    expect(res.status).toBe(400);
    expect(res.body.field).toBe('screen_resolution');
  });

  it('la liste renvoie la définition (colonne sélectionnée)', async () => {
    db.query.mockResolvedValueOnce([[]]);
    await request(app).get('/api/phones');
    expect(db.query.mock.calls[0][0]).toMatch(/p\.screen_resolution/);
  });
});

describe('Lien vers la page officielle', () => {
  const create = (extra) => request(app).post('/api/phones').set('Authorization', `Bearer ${token('admin')}`)
    .send({ brand_id: 1, model: 'X', os: 'Android', price_tnd: 500, ...extra });

  it('refuse une adresse qui ne commence pas par https:// (400)', async () => {
    const res = await create({ official_url: 'javascript:alert(1)' });
    expect(res.status).toBe(400);
    expect(res.body.field).toBe('official_url');
  });

  it('la liste renvoie le lien officiel (colonne sélectionnée)', async () => {
    db.query.mockResolvedValueOnce([[]]);
    await request(app).get('/api/phones');
    expect(db.query.mock.calls[0][0]).toMatch(/p\.official_url/);
  });
});

describe('Marques', () => {
  it('GET /api/brands renvoie la liste avec un cache d’une heure', async () => {
    db.query.mockResolvedValueOnce([[{ id: 1, name: 'Samsung' }]]);
    const res = await request(app).get('/api/brands');
    expect(res.status).toBe(200);
    expect(res.body[0].name).toBe('Samsung');
    expect(res.headers['cache-control']).toBe('public, max-age=3600');
  });
});
