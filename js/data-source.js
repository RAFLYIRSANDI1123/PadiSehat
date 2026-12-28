window.PadiSehatData = (() => {
  let configCache = null;

  async function getPublicConfig() {
    if (configCache) return configCache;
    try {
      const r = await fetch('/api/public-config', { cache: 'no-store' });
      if (!r.ok) throw new Error('config');
      configCache = await r.json();
      return configCache;
    } catch (e) {
      configCache = { ok: false, supabase: { enabled: false } };
      return configCache;
    }
  }

  async function supaFetch(table, anonKey, url) {
    const endpoint = url.replace(/\/$/, '') + `/rest/v1/${encodeURIComponent(table)}?select=*`;
    const r = await fetch(endpoint, { headers: { 'apikey': anonKey, 'Authorization': `Bearer ${anonKey}` } });
    if (!r.ok) throw new Error('supa');
    return r.json();
  }

  function mapConditions(rows) {
    // Coba petakan skema Supabase ke skema lokal yang dipakai aplikasi.
    return rows.map(r => {
      // Petakan jika ada cukup informasi kondisi (skema lokal atau Supabase).
      if (r.gejala_khas || (r.id && (r.nama || r.name || r.category))) {
        return {
          id: r.id || r.slug || r.kode,
          nama: r.nama || r.name,
          kategori: r.kategori || r.category || '',
          penyebab: r.penyebab || r.cause || '',
          fase: r.fase || r.fase_rawan || r.phases || [],
          gejala_khas: r.gejala_khas || r.characteristic_symptoms || r.symptoms_typical || [],
          gejala_pembeda: r.gejala_pembeda || r.distinguishing_symptoms || r.symptoms_diff || [],
          kondisi_pendukung: r.kondisi_pendukung || r.supporting_conditions || [],
          pengendalian_budaya: r.pengendalian_budaya || r.cultural_control || [],
          pengendalian_hayati: r.pengendalian_hayati || r.biological_control || [],
          pengendalian_kimia_bahan_aktif: r.pengendalian_kimia_bahan_aktif || r.chemical_active_ingredients || [],
          pencegahan: r.pencegahan || r.prevention || [],
          tanda_bahaya: r.tanda_bahaya || r.danger_signs || [],
          sumber: r.sumber || r.sources || [],
          foto_contoh: r.foto_contoh || r.example_photo || r.image_url || null,
          catatan_foto: r.catatan_foto || r.photo_note || r.image_note || ''
        };
      }
      return r;
    }).filter(r => r && r.id && r.nama);
  }

  function mapSymptoms(rows) {
    return rows.map(r => {
      if (r.kandidat_kondisi || r.candidate_condition_ids || r.pertanyaan_lanjutan || r.follow_up_questions) return r;
      return {
        id: r.id || r.slug || r.kode,
        label: r.label || r.nama || r.name,
        kandidat_kondisi: r.kandidat_kondisi || r.candidate_condition_ids || r.condition_ids || [],
        pertanyaan_lanjutan: r.pertanyaan_lanjutan || r.follow_up_questions || r.follow_up || ''
      };
    }).filter(r => r && r.id && r.label);
  }

  async function loadConditions() {
    const cfg = await getPublicConfig();
    const sb = cfg && cfg.supabase;
    if (sb && sb.enabled && sb.url && sb.anonKey) {
      try {
        const rows = await supaFetch('conditions', sb.anonKey, sb.url);
        const mapped = mapConditions(Array.isArray(rows) ? rows : []);
        if (mapped.length) return { data: mapped, source: 'supabase' };
      } catch (e) { /* fallback */ }
    }
    const r = await fetch('data/data-penyakit-hama.json');
    return { data: await r.json(), source: 'lokal' };
  }

  async function loadSymptoms() {
    const cfg = await getPublicConfig();
    const sb = cfg && cfg.supabase;
    if (sb && sb.enabled && sb.url && sb.anonKey) {
      try {
        const rows = await supaFetch('symptoms', sb.anonKey, sb.url);
        const mapped = mapSymptoms(Array.isArray(rows) ? rows : []);
        if (mapped.length) return { data: mapped, source: 'supabase' };
      } catch (e) { /* fallback */ }
    }
    const r = await fetch('data/data-gejala.json');
    return { data: await r.json(), source: 'lokal' };
  }

  return { loadConditions, loadSymptoms, getPublicConfig };
})();