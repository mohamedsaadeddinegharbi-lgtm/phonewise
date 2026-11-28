// Tests du middleware de validation (aucune base de données nécessaire)
const express = require('express');
const request = require('supertest');
const { validate } = require('../middleware/validate');

// Mini-application : renvoie ce que le middleware a validé
function appWith(schemas) {
  const app = express();
  app.use(express.json());
  const echo = (req, res) => res.json({ valid: req.valid, rawBody: req.body });
  app.post('/t/:id?', validate(schemas), echo);
  app.get('/t/:id?', validate(schemas), echo);
  return app;
}

const post = (schemas, body) => request(appWith(schemas)).post('/t').send(body);

describe('validate : champs obligatoires', () => {
  const schema = { body: { name: { type: 'string', required: true, label: 'Nom' } } };

  it('champ requis manquant → 400 avec field', async () => {
    const res = await post(schema, {});
    expect(res.status).toBe(400);
    expect(res.body.field).toBe('name');
    expect(res.body.message).toMatch(/Nom/);
  });

  it("'' et null comptent comme manquants", async () => {
    expect((await post(schema, { name: '' })).status).toBe(400);
    expect((await post(schema, { name: null })).status).toBe(400);
  });
});

describe('validate : types', () => {
  it('int convertit "12" et refuse 1.5, abc et les bornes', async () => {
    const schema = { body: { n: { type: 'int', min: 1, max: 5 } } };
    expect((await post({ body: { n: { type: 'int' } } }, { n: '12' })).body.valid.body.n).toBe(12);
    expect((await post(schema, { n: '1.5' })).status).toBe(400);
    expect((await post(schema, { n: 'abc' })).status).toBe(400);
    expect((await post(schema, { n: 0 })).status).toBe(400);
    expect((await post(schema, { n: 6 })).status).toBe(400);
  });

  it('number accepte "0.7"', async () => {
    const res = await post({ body: { x: { type: 'number' } } }, { x: '0.7' });
    expect(res.body.valid.body.x).toBe(0.7);
  });

  it('boolean accepte true/"true"/1 et false/"false"/0, refuse "oui"', async () => {
    const schema = { body: { b: { type: 'boolean' } } };
    for (const v of [true, 'true', 1]) expect((await post(schema, { b: v })).body.valid.body.b).toBe(true);
    for (const v of [false, 'false', 0]) expect((await post(schema, { b: v })).body.valid.body.b).toBe(false);
    expect((await post(schema, { b: 'oui' })).status).toBe(400);
  });

  it('enum refuse une valeur hors liste', async () => {
    const res = await post({ body: { os: { type: 'enum', values: ['Android', 'iOS'] } } }, { os: 'Windows' });
    expect(res.status).toBe(400);
    expect(res.body.field).toBe('os');
  });

  it('string est trimé, sauf avec trim: false ; longueurs vérifiées après trim', async () => {
    expect((await post({ body: { u: { type: 'string' } } }, { u: '  ali ' })).body.valid.body.u).toBe('ali');
    expect((await post({ body: { p: { type: 'string', trim: false } } }, { p: ' pw ' })).body.valid.body.p).toBe(' pw ');
    const schema = { body: { u: { type: 'string', minLength: 3, maxLength: 5 } } };
    expect((await post(schema, { u: '  ab  ' })).status).toBe(400);
    expect((await post(schema, { u: 'abcdef' })).status).toBe(400);
  });

  it('pattern renvoie le message exact', async () => {
    const schema = { body: { c: { type: 'string', pattern: /^[a-z]{3}$/, patternMessage: 'Format invalide' } } };
    const res = await post(schema, { c: 'AB1' });
    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Format invalide');
  });

  it('intList : espaces tolérés, doublons supprimés, max d’éléments', async () => {
    const schema = { query: { ids: { type: 'intList', max: 3 } } };
    const app = appWith(schema);
    expect((await request(app).get('/t').query({ ids: ' 3, 3,7' })).body.valid.query.ids).toEqual([3, 7]);
    expect((await request(app).get('/t').query({ ids: '3,x' })).status).toBe(400);
    expect((await request(app).get('/t').query({ ids: '1,2,3,4' })).status).toBe(400);
  });

  it('object : schéma imbriqué, field avec chemin', async () => {
    const schema = { body: { weights: { type: 'object', schema: { camera: { type: 'int', min: 0, max: 5 } } } } };
    const res = await post(schema, { weights: { camera: 9 } });
    expect(res.status).toBe(400);
    expect(res.body.field).toBe('weights.camera');
    expect((await post(schema, { weights: 'x' })).status).toBe(400);
  });
});

describe('validate : comportement général', () => {
  it('ignore les champs inconnus (liste blanche)', async () => {
    const res = await post({ body: { a: { type: 'int' } } }, { a: 1, role: 'admin' });
    expect(res.body.valid.body).toEqual({ a: 1 });
  });

  it('paramètre de requête répété → 400, sans planter', async () => {
    const res = await request(appWith({ query: { brand: { type: 'string' } } })).get('/t?brand=a&brand=b');
    expect(res.status).toBe(400);
    expect(res.body.field).toBe('brand');
  });

  it('valide aussi les paramètres d’URL', async () => {
    const app = appWith({ params: { id: { type: 'int', required: true, min: 1 } } });
    expect((await request(app).get('/t/abc')).status).toBe(400);
    expect((await request(app).get('/t/4')).body.valid.params.id).toBe(4);
  });

  it('ne modifie pas req.body', async () => {
    const res = await post({ body: { n: { type: 'int' } } }, { n: '12' });
    expect(res.body.rawBody).toEqual({ n: '12' });
  });
});

describe('validate : formats numériques stricts', () => {
  const schema = { body: { n: { type: 'int' }, x: { type: 'number' } } };
  it.each(['0x1F', '0b11', '1e2', 'Infinity', '12abc', ' '])('refuse « %s »', async (v) => {
    expect((await post(schema, { n: v })).status).toBe(400);
  });
  it('refuse un entier hors de la plage sûre', async () => {
    expect((await post(schema, { n: '9007199254740993' })).status).toBe(400);
  });
  it('accepte les décimaux classiques et négatifs', async () => {
    expect((await post(schema, { x: '-2.5' })).body.valid.body.x).toBe(-2.5);
    expect((await post(schema, { x: 3 })).body.valid.body.x).toBe(3);
  });
});
