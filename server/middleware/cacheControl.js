// En-tête Cache-Control pour les données qui changent rarement (ex. la liste des marques) :
// le navigateur peut réutiliser la réponse pendant "seconds" secondes sans rappeler l'API.
function cacheFor(seconds) {
  return (req, res, next) => {
    res.set('Cache-Control', `public, max-age=${seconds}`);
    next();
  };
}

module.exports = cacheFor;
