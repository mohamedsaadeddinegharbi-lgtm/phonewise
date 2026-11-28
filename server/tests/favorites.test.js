// Tests de l'API des favoris (base de données simulée)
process.env.JWT_SECRET = 'test-secret';
jest.mock('../config/db', () => ({ query: jest.fn() }));

const request = require('supertest');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
const app = require('../app');

const bearer = `Bearer ${jwt.sign({ id: 42, username: 'ali', role: 'user' }, 'test-secret')}`;

beforeEach(() => db.query.mockReset());

describe('API des favoris', () => {
  it('401 sans jeton sur les 3 routes', async () => {
    expect((await request(app).get('/api/favorites')).status).toBe(401);
    expect((await request(app).post('/api/favorites/5')).status).toBe(401);
    expect((await request(app).delete('/api/favorites/5')).status).toBe(401);
  });

  it('GET renvoie les favoris de l’utilisateur connecté', async () => {
    db.query.mockResolvedValueOnce([[{ id: 5, model: 'Galaxy A55' }]]);
    const res = await request(app).get('/api/favorites').set('Authorization', bearer);
    expect(res.status).toBe(200);
    expect(res.body).toEqual([{ id: 5, model: 'Galaxy A55' }]);
    expect(db.query.mock.calls[0][1]).toEqual([42]); // l'id vient du jeton, pas du client
  });

  it('POST ajoute un favori (idempotent, sans masquer les erreurs de clé étrangère)', async () => {
    db.query.mockResolvedValueOnce([{ affectedRows: 1 }]);
    const res = await request(app).post('/api/favorites/5').set('Authorization', bearer);
    expect(res.status).toBe(201);
    expect(res.body).toEqual({ phone_id: 5 });
    expect(db.query.mock.calls[0][0]).toMatch(/ON DUPLICATE KEY UPDATE/);
    // INSERT IGNORE transformerait l'erreur de clé étrangère en simple avertissement (201 au lieu de 404)
    expect(db.query.mock.calls[0][0]).not.toMatch(/IGNORE/);
    expect(db.query.mock.calls[0][1]).toEqual([42, 5]);
  });

  it('POST deux fois : 201 les deux fois (idempotent)', async () => {
    db.query.mockResolvedValueOnce([{ affectedRows: 1 }]).mockResolvedValueOnce([{ affectedRows: 0 }]);
    expect((await request(app).post('/api/favorites/5').set('Authorization', bearer)).status).toBe(201);
    expect((await request(app).post('/api/favorites/5').set('Authorization', bearer)).status).toBe(201);
  });

  it('POST avec un identifiant invalide → 400', async () => {
    const res = await request(app).post('/api/favorites/abc').set('Authorization', bearer);
    expect(res.status).toBe(400);
    expect(res.body.field).toBe('phoneId');
  });

  it('POST sur un téléphone inconnu → 404', async () => {
    db.query.mockRejectedValueOnce(Object.assign(new Error('fk'), {
      code: 'ER_NO_REFERENCED_ROW_2',
      sqlMessage: 'a foreign key constraint fails (`phonewise`.`favorites`, CONSTRAINT `fk_fav_phone` FOREIGN KEY (`phone_id`) REFERENCES `phones` (`id`) ON DELETE CASCADE)',
    }));
    const res = await request(app).post('/api/favorites/999').set('Authorization', bearer);
    expect(res.status).toBe(404);
    expect(res.body.message).toBe('Téléphone introuvable');
  });

  it('DELETE → 204, même si le favori n’existait pas', async () => {
    db.query.mockResolvedValueOnce([{ affectedRows: 0 }]);
    const res = await request(app).delete('/api/favorites/5').set('Authorization', bearer);
    expect(res.status).toBe(204);
    expect(db.query.mock.calls[0][1]).toEqual([42, 5]);
  });
});
