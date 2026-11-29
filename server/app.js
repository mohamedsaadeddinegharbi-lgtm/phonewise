// Construction de l'application Express (sans la démarrer) : cela permet de la tester avec supertest.
const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');
const { health } = require('./controllers/healthController');
const errorHandler = require('./middleware/errorHandler');
const requestLogger = require('./utils/requestLogger');
const cacheFor = require('./middleware/cacheControl');

const app = express();

app.use(cors());          // autorise le front (port 5173 en développement) à appeler l'API
app.use(express.json());  // remplit req.body à partir du JSON envoyé
app.use(requestLogger);   // une ligne de journal par requête (visible avec docker compose logs)

// --- API ---
app.get('/api/health', health);
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/phones', require('./routes/phoneRoutes'));
app.use('/api/brands', cacheFor(3600), require('./routes/brandRoutes'));   // les marques changent rarement : cache 1 h
app.use('/api/recommendations', require('./routes/recommendationRoutes'));
app.use('/api/favorites', require('./routes/favoriteRoutes'));
app.use('/api', (req, res) => res.status(404).json({ message: 'Route API inconnue' }));

// --- Front React buildé (en production / dans Docker) ---
const clientDist = process.env.CLIENT_DIST || path.join(__dirname, '..', 'client', 'dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  // Toute autre URL renvoie index.html : c'est React Router qui affiche la bonne page
  app.get('*', (req, res) => res.sendFile(path.join(clientDist, 'index.html')));
}

app.use(errorHandler);

module.exports = app;
