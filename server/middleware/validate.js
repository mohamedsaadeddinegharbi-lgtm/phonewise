// Middleware de validation des entrées.
//
// Usage dans une route :
//   router.post('/', validate({ body: { budget: { type: 'number', min: 1, label: 'Budget' } } }), ctrl.create)
//
// Chaque champ est décrit par une règle (type, obligatoire, bornes...).
// Les valeurs vérifiées et converties ("12" → 12) sont placées dans req.valid.body / query / params ;
// req.body et req.query ne sont jamais modifiés. Les champs absents du schéma sont ignorés (liste blanche).
// Au premier champ invalide, la réponse est 400 { message, field }.

const isMissing = (v) => v === undefined || v === null || v === '';

// Vérifie une valeur selon sa règle. Renvoie { value } ou { error }.
function checkValue(rule, raw, name) {
  const label = rule.label || name;
  const fail = (msg) => ({ error: msg });

  switch (rule.type) {
    case 'string': {
      if (typeof raw !== 'string' && typeof raw !== 'number') return fail(`Le champ « ${label} » doit être un texte`);
      const value = rule.trim === false ? String(raw) : String(raw).trim();
      if (rule.required && value === '') return fail(`Le champ « ${label} » est obligatoire`);
      if ((rule.minLength !== undefined && value.length < rule.minLength)
        || (rule.maxLength !== undefined && value.length > rule.maxLength)) {
        if (rule.minLength !== undefined && rule.maxLength !== undefined) {
          return fail(`Le champ « ${label} » doit contenir entre ${rule.minLength} et ${rule.maxLength} caractères`);
        }
        return rule.minLength !== undefined
          ? fail(`Le champ « ${label} » doit contenir au moins ${rule.minLength} caractères`)
          : fail(`Le champ « ${label} » doit contenir au plus ${rule.maxLength} caractères`);
      }
      if (rule.pattern && !rule.pattern.test(value)) {
        return fail(rule.patternMessage || `Le format du champ « ${label} » est invalide`);
      }
      return { value };
    }

    case 'int':
    case 'number': {
      // Écriture décimale simple uniquement : on refuse 0x1F, 1e2, Infinity, "12abc"...
      const isNumberLike = (typeof raw === 'number' && Number.isFinite(raw))
        || (typeof raw === 'string' && /^-?\d+(\.\d+)?$/.test(raw.trim()));
      if (!isNumberLike) return fail(`Le champ « ${label} » doit être un nombre`);
      const value = Number(raw);
      if (rule.type === 'int' && !Number.isSafeInteger(value)) return fail(`Le champ « ${label} » doit être un entier`);
      if (rule.min !== undefined && value < rule.min) return fail(`Le champ « ${label} » doit être ≥ ${rule.min}`);
      if (rule.max !== undefined && value > rule.max) return fail(`Le champ « ${label} » doit être ≤ ${rule.max}`);
      return { value };
    }

    case 'boolean': {
      if ([true, 'true', 1, '1'].includes(raw)) return { value: true };
      if ([false, 'false', 0, '0'].includes(raw)) return { value: false };
      return fail(`Le champ « ${label} » doit être vrai ou faux`);
    }

    case 'enum': {
      if (!rule.values.includes(raw)) {
        return fail(`Le champ « ${label} » doit être l'une des valeurs : ${rule.values.join(', ')}`);
      }
      return { value: raw };
    }

    case 'intList': {
      // "3, 3,7" → [3, 7] : espaces tolérés, doublons supprimés
      if (typeof raw !== 'string' && typeof raw !== 'number') return fail(`Le champ « ${label} » doit être une liste d'identifiants`);
      const parts = String(raw).split(',').map((s) => s.trim()).filter((s) => s !== '');
      if (parts.some((s) => !/^\d+$/.test(s) || Number(s) < 1)) {
        return fail(`Le champ « ${label} » doit être une liste d'identifiants séparés par des virgules`);
      }
      const value = [...new Set(parts.map(Number))];
      const min = rule.min ?? 1;
      if (value.length < min) return fail(`Le champ « ${label} » doit contenir au moins ${min} élément(s)`);
      if (rule.max !== undefined && value.length > rule.max) {
        return fail(`Le champ « ${label} » doit contenir au plus ${rule.max} élément(s)`);
      }
      return { value };
    }

    case 'object': {
      if (typeof raw !== 'object' || Array.isArray(raw)) return fail(`Le champ « ${label} » doit être un objet`);
      const result = checkObject(rule.schema || {}, raw, `${name}.`);
      return result.error ? result : { value: result.value };
    }

    default:
      throw new Error(`Type de validation inconnu : ${rule.type}`);
  }
}

// Vérifie tous les champs d'un objet. Renvoie { value } ou { error, field }.
function checkObject(schema, source = {}, prefix = '') {
  const value = {};
  for (const [name, rule] of Object.entries(schema)) {
    const field = prefix + name;
    const raw = source[name];
    if (isMissing(raw)) {
      if (rule.required) return { error: `Le champ « ${rule.label || name} » est obligatoire`, field };
      continue;
    }
    const checked = checkValue(rule, raw, field);
    if (checked.error) return { error: checked.error, field: checked.field || field };
    value[name] = checked.value;
  }
  return { value };
}

function validate(schemas = {}) {
  return (req, res, next) => {
    req.valid = { body: {}, query: {}, params: {} };
    for (const part of ['params', 'query', 'body']) {
      if (!schemas[part]) continue;
      const source = req[part] && typeof req[part] === 'object' ? req[part] : {};
      const result = checkObject(schemas[part], source);
      if (result.error) return res.status(400).json({ message: result.error, field: result.field });
      req.valid[part] = result.value;
    }
    return next();
  };
}

module.exports = { validate, checkValue };
