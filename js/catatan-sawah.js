window.PadiSehatCatatan = (() => {
  const KEY = 'padisehat_catatan';
  const DRAFT_KEY = 'padisehat_draf_pemeriksaan';

  function baca() {
    try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; }
  }
  function simpanSemua(items) { localStorage.setItem(KEY, JSON.stringify(items.slice(0, 50))); }
  function tambah(catatan) {
    const items = baca();
    items.unshift({ id: 'c_' + Date.now() + '_' + Math.random().toString(36).slice(2,7), waktu: new Date().toISOString(), ...catatan });
    simpanSemua(items);
    return items[0];
  }
  function hapus(id) { simpanSemua(baca().filter(x => x.id !== id)); }
  function hapusSemua() { localStorage.removeItem(KEY); }
  function ekspor() {
    const items = baca();
    const lines = ['PadiSehat - Catatan Sawah', '========================', ''];
    if (!items.length) lines.push('Belum ada catatan.');
    items.forEach((it, i) => {
      lines.push(`${i+1}. ${new Date(it.waktu).toLocaleString('id-ID')}`);
      lines.push(`   Masalah: ${it.masalah || '-'}`);
      lines.push(`   Keyakinan: ${it.keyakinan || '-'}`);
      lines.push(`   Gejala: ${(it.gejala || []).join(', ') || '-'}`);
      lines.push(`   Catatan: ${it.ringkasan || '-'}`);
      lines.push('');
    });
    return lines.join('\n');
  }
  function simpanDraf(draf) {
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify({ waktu: new Date().toISOString(), ...draf })); } catch {}
  }
  function bacaDraf() { try { return JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null'); } catch { return null; } }
  function hapusDraf() { localStorage.removeItem(DRAFT_KEY); }

  return { baca, tambah, hapus, hapusSemua, ekspor, simpanDraf, bacaDraf, hapusDraf };
})();