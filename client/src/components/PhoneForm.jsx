// Formulaire réutilisable : sert à l'ajout ET à la modification (props initial, onSubmit, submitLabel).
import { useState } from 'react';

const EMPTY = {
  brand_id: '', model: '', os: 'Android', price_tnd: '', release_year: '', ram_gb: '',
  storage_gb: '', battery_mah: '', main_camera_mp: '', screen_inches: '', refresh_rate_hz: '', has_5g: false, image_url: '', screen_resolution: '', official_url: '',
};

const NUMBER_FIELDS = [
  { name: 'price_tnd', label: 'Prix (DT)', step: '0.01' },
  { name: 'release_year', label: 'Année de sortie' },
  { name: 'ram_gb', label: 'RAM (Go)' },
  { name: 'storage_gb', label: 'Stockage (Go)' },
  { name: 'battery_mah', label: 'Batterie (mAh)' },
  { name: 'main_camera_mp', label: 'Appareil photo (MP)' },
  { name: 'screen_inches', label: 'Écran (pouces)', step: '0.1' },
  { name: 'refresh_rate_hz', label: 'Rafraîchissement (Hz)' },
];

export default function PhoneForm({ initial, brands, onSubmit, submitLabel }) {
  const [form, setForm] = useState(() => {
    const start = { ...EMPTY };
    for (const key of Object.keys(EMPTY)) {
      if (initial?.[key] !== undefined && initial[key] !== null) start[key] = initial[key];
    }
    start.has_5g = Boolean(initial?.has_5g);
    return start;
  });
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onSubmit({ ...form, brand_id: Number(form.brand_id) });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="row g-3">
      <div className="col-md-4">
        <label className="form-label" htmlFor="brand_id">Marque *</label>
        <select id="brand_id" name="brand_id" className="form-select" value={form.brand_id} onChange={handleChange} required>
          <option value="">Choisir…</option>
          {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
        </select>
      </div>
      <div className="col-md-5">
        <label className="form-label" htmlFor="model">Modèle *</label>
        <input id="model" name="model" className="form-control" value={form.model} onChange={handleChange} required maxLength={100} />
      </div>
      <div className="col-md-3">
        <label className="form-label" htmlFor="os">Système *</label>
        <select id="os" name="os" className="form-select" value={form.os} onChange={handleChange}>
          <option>Android</option>
          <option>iOS</option>
        </select>
      </div>
      {NUMBER_FIELDS.map((f) => (
        <div className="col-md-3" key={f.name}>
          <label className="form-label" htmlFor={f.name}>{f.label}{f.name === 'price_tnd' && ' *'}</label>
          <input
            id={f.name}
            name={f.name}
            type="number"
            min="0"
            step={f.step || '1'}
            className="form-control"
            value={form[f.name]}
            onChange={handleChange}
            required={f.name === 'price_tnd'}
          />
        </div>
      ))}
      <div className="col-md-3">
        <label className="form-label" htmlFor="screen_resolution">Définition de l’écran</label>
        <select id="screen_resolution" name="screen_resolution" className="form-select" value={form.screen_resolution} onChange={handleChange}>
          <option value="">Non renseignée</option>
          <option value="HD">HD+</option>
          <option value="FHD">Full HD+</option>
          <option value="QHD">Quad HD+</option>
        </select>
      </div>
      <div className="col-md-9">
        <label className="form-label" htmlFor="image_url">Photo (adresse de l’image)</label>
        <input
          id="image_url"
          name="image_url"
          type="text"
          maxLength={255}
          className="form-control"
          placeholder="/phones/redmi-note-13-pro.jpg ou https://…"
          value={form.image_url}
          onChange={handleChange}
        />
        <div className="form-text">Laisser vide pour afficher le visuel aux couleurs de la marque.</div>
      </div>
      <div className="col-md-9">
        <label className="form-label" htmlFor="official_url">Site officiel (page du constructeur)</label>
        <input id="official_url" name="official_url" type="url" maxLength={255} className="form-control" placeholder="https://…" value={form.official_url} onChange={handleChange} />
      </div>
      <div className="col-md-3 d-flex align-items-end">
        {form.image_url && <img src={form.image_url} alt="Aperçu" className="img-preview" />}
      </div>
      <div className="col-12 form-check ms-2">
        <input id="has_5g" name="has_5g" type="checkbox" className="form-check-input" checked={form.has_5g} onChange={handleChange} />
        <label className="form-check-label" htmlFor="has_5g">Compatible 5G</label>
      </div>
      <div className="col-12">
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Enregistrement…' : submitLabel}
        </button>
      </div>
    </form>
  );
}
