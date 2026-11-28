// Gestion centralisée des erreurs : une seule réponse JSON propre, jamais de trace technique côté client.
// eslint-disable-next-line no-unused-vars
module.exports = (err, req, res, next) => {
  if (err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ message: 'Cet élément existe déjà' });
  }
  if (err.code === 'ER_NO_REFERENCED_ROW_2') {
    return res.status(400).json({ message: 'Marque inconnue' });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'JSON invalide' });
  }
  console.error(err);
  return res.status(500).json({ message: 'Erreur interne du serveur' });
};
