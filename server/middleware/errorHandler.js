// Gestion centralisée des erreurs : une seule réponse JSON propre, jamais de trace technique côté client.

// Clé étrangère refusée par MySQL : le nom de la contrainte indique ce qui manque
const FOREIGN_KEYS = {
  fk_phone_brand: { status: 400, message: 'Marque inconnue' },
  fk_fav_phone: { status: 404, message: 'Téléphone introuvable' },
};

// eslint-disable-next-line no-unused-vars
module.exports = (err, req, res, next) => {
  if (err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ message: 'Cet élément existe déjà' });
  }
  if (err.code === 'ER_NO_REFERENCED_ROW_2') {
    const constraint = (/CONSTRAINT `(\w+)`/.exec(err.sqlMessage || '') || [])[1];
    const known = FOREIGN_KEYS[constraint] || { status: 400, message: 'Référence inconnue' };
    return res.status(known.status).json({ message: known.message });
  }
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ message: 'Requête trop volumineuse' });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'JSON invalide' });
  }
  console.error(err);
  return res.status(500).json({ message: 'Erreur interne du serveur' });
};
