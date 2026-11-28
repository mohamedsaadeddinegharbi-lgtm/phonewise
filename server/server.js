// Point d'entrée : charge les variables d'environnement puis démarre le serveur.
require('dotenv').config();
const app = require('./app');

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET manquant : copiez .env.example en .env');
  process.exit(1);
}

const PORT = Number(process.env.PORT) || 5000;
app.listen(PORT, () => console.log(`PhoneWise API démarrée sur http://localhost:${PORT}`));
