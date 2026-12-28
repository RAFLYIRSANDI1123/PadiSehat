(async () => {
  const grid = document.getElementById('panduan-grid');
  const countEl = document.getElementById('panduan-count');
  const detailWrap = document.getElementById('detail-wrap');
  const search = document.getElementById('cari-panduan');
  const filterBtns = Array.from(document.querySelectorAll('.filter-btn'));

  let data = [];
  let activeFilter = 'semua';

  function esc(s){ return String(s ?? '').replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m])); }
  function list(items){
    if(!items || !items.length) return '<p class="body-md muted">Belum ada data pada paket ini.</p>';
    return '<ul>' + items.map(i => `<li>${esc(i)}</li>`).join('') + '</ul>';
  }
  function badgeClass(kat){
    if(!kat) return '';
    if(kat.includes('penyakit')) return 'penyakit';
    if(kat.includes('hama')) return 'hama';
    if(kat.includes('hara')) return 'hara';
    return '';
  }
  function badgeLabel(kat){
    if(!kat) return 'Kondisi';
    if(kat.includes('penyakit')) return 'Penyakit';
    if(kat.includes('hama')) return 'Hama';
    if(kat.includes('kekurangan hara')) return 'Kekurangan hara';
    if(kat.includes('kelebihan hara')) return 'Kelebihan hara';
    if(kat.includes('hara')) return 'Gangguan hara';
    return kat;
  }
  function matchFilter(item){
    if(activeFilter === 'semua') return true;
    if(activeFilter === 'penyakit') return (item.kategori||'').includes('penyakit');
    if(activeFilter === 'hama') return (item.kategori||'').includes('hama');
    if(activeFilter === 'hara') return (item.kategori||'').includes('hara');
    return true;
  }
  function matchSearch(item, q){
    if(!q) return true;
    const hay = [
      item.nama, item.kategori, item.penyebab,
      ...(item.gejala_khas||[]), ...(item.gejala_pembeda||[]), ...(item.kondisi_pendukung||[])
    ].join(' ').toLowerCase();
    return hay.includes(q);
  }

  function getFiltered(){
    const q = (search.value || '').trim().toLowerCase();
    return data.filter(item => matchFilter(item) && matchSearch(item, q));
  }

  function renderGrid(){
    const items = getFiltered();
    countEl.textContent = `Menampilkan ${items.length} dari ${data.length} kondisi.`;
    if(!items.length){
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1"><p class="title-md" style="margin-bottom:6px">Tidak ada hasil</p><p class="body-md">Coba kata kunci lain atau pilih filter “Semua”.</p></div>`;
      return;
    }
    grid.innerHTML = items.map(item => {
      const alt = item.alt_foto || ('Foto contoh ' + item.nama);
      const foto = item.foto_contoh
        ? `<div class="p-card-img-wrap"><img class="p-card-img" src="${esc(item.foto_contoh)}" alt="${esc(alt)}" loading="lazy" width="760" height="210" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'"><div class="p-card-placeholder" style="display:none">${esc(item.nama)}</div></div>`
        : `<div class="p-card-placeholder">${esc(item.nama)}<br><span style="font-size:14px;font-weight:400">Foto contoh belum tersedia</span></div>`;
      const ringkas = (item.gejala_khas && item.gejala_khas[0]) ? item.gejala_khas[0] : (item.penyebab || 'Lihat detail gejala dan penanganan.');
      return `
      <button type="button" class="p-card" data-id="${esc(item.id)}" aria-label="Buka detail ${esc(item.nama)}">
        ${foto}
        ${item.foto_contoh ? '<p class="photo-caption photo-caption-card">Foto contoh gejala, bukan dataset diagnosis terverifikasi ahli.</p>' : ''}
        <div class="p-card-body">
          <span class="p-badge ${badgeClass(item.kategori)}">${esc(badgeLabel(item.kategori))}</span>
          <h3>${esc(item.nama)}</h3>
          <p>${esc(ringkas)}</p>
          <span class="p-more">Lihat detail <svg class="icon" viewBox="0 0 24 24" aria-hidden="true" style="width:18px;height:18px"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg></span>
        </div>
      </button>`;
    }).join('');

    grid.querySelectorAll('.p-card').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        showDetail(id, true);
      });
    });
  }

  function renderSources(sumber){
    if(!sumber || !sumber.length) return '<p class="body-md muted">Sumber belum dicantumkan.</p>';
    return '<ul>' + sumber.map(s => {
      const judul = esc(s.judul || 'Sumber');
      const penerbit = esc(s.penerbit || '');
      const tahun = s.tahun ? ` (${esc(String(s.tahun))})` : '';
      const url = s.url ? `<br><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">Buka sumber</a>` : '';
      return `<li>${judul}${penerbit ? ' — ' + penerbit : ''}${tahun}${url}</li>`;
    }).join('') + '</ul>';
  }

  function kimiaBlock(item){
    const kimia = item.pengendalian_kimia_bahan_aktif || [];
    const has = kimia.length > 0;
    const note = 'Pengendalian kimia adalah pilihan terakhir. Gunakan hanya bila perlu, sesuai anjuran setempat. Baca label, pakai alat pelindung diri, dan jangan memakai dosis di luar label resmi. Dosis tidak ditampilkan di panduan ini.';
    if(!has){
      return `<p class="body-md muted">Belum ada bahan aktif spesifik yang dicantumkan dalam paket data ini. Utamakan pengendalian budaya/hayati dan konsultasi penyuluh.</p><p class="body-md muted" style="margin-top:10px"><strong>Catatan:</strong> ${esc(note)}</p>`;
    }
    return `<p class="body-md muted" style="margin-bottom:10px"><strong>Bahan aktif yang disebutkan sumber (bukan merek, bukan dosis):</strong></p>${list(kimia)}<p class="body-md muted" style="margin-top:10px"><strong>Catatan:</strong> ${esc(note)}</p>`;
  }

  function showDetail(id, scroll){
    const item = data.find(x => x.id === id);
    if(!item) return;
    history.replaceState(null, '', '#' + encodeURIComponent(id));

    const alt = item.alt_foto || ('Foto contoh ' + item.nama);
    const foto = item.foto_contoh
      ? `<div class="detail-photo-wrap"><img class="detail-photo" src="${esc(item.foto_contoh)}" alt="${esc(alt)}" width="760" height="420" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'"><div class="detail-photo-placeholder" style="display:none">${esc(item.nama)}</div><p class="photo-caption">Foto contoh gejala, bukan dataset diagnosis terverifikasi ahli.</p></div>`
      : `<div class="detail-photo-placeholder">${esc(item.nama)}</div>`;

    detailWrap.innerHTML = `
      <article class="detail-panel" id="detail-panel">
        <div class="detail-head">
          ${foto}
          <div class="detail-intro">
            <span class="p-badge ${badgeClass(item.kategori)}">${esc(badgeLabel(item.kategori))}</span>
            <h2 class="h2">${esc(item.nama)}</h2>
            <p class="body-md muted">${esc(item.penyebab || '')}</p>
            <p class="detail-meta"><strong>Fase rawan:</strong> ${esc((item.fase||[]).join(', ') || 'Belum dicantumkan')}</p>
            ${item.catatan_foto ? `<p class="detail-meta"><strong>Catatan foto:</strong> ${esc(item.catatan_foto)}</p>` : ''}
            <div class="detail-actions">
              <a href="periksa-manual.html" class="btn btn-primary"><span>Periksa gejala</span></a>
              <button type="button" class="btn btn-secondary" id="btn-tutup-detail">Tutup detail</button>
            </div>
          </div>
        </div>
        <div class="detail-body">
          <div class="detail-cols">
            <div class="d-block"><h3>Gejala khas</h3>${list(item.gejala_khas)}</div>
            <div class="d-block"><h3>Gejala pembeda</h3>${list(item.gejala_pembeda)}</div>
            <div class="d-block"><h3>Kondisi yang mendukung</h3>${list(item.kondisi_pendukung)}</div>
            <div class="d-block"><h3>Pengendalian budaya (utama)</h3>${list(item.pengendalian_budaya)}</div>
            <div class="d-block"><h3>Pengendalian hayati</h3>${list(item.pengendalian_hayati)}</div>
            <div class="d-block"><h3>Pengendalian kimia (pilihan terakhir)</h3>${kimiaBlock(item)}</div>
            <div class="d-block"><h3>Pencegahan</h3>${list(item.pencegahan)}</div>
            <div class="d-block"><h3>Tanda bahaya (hubungi PPL)</h3>${list(item.tanda_bahaya)}</div>
          </div>
          <div class="detail-sources">
            <h3>Sumber</h3>
            ${renderSources(item.sumber)}
          </div>
        </div>
      </article>`;

    const close = document.getElementById('btn-tutup-detail');
    if(close) close.addEventListener('click', () => { detailWrap.innerHTML = ''; history.replaceState(null,'',location.pathname); });
    if(scroll) detailWrap.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  let sumberData = 'lokal';
  try {
    if (window.PadiSehatData && window.PadiSehatData.loadConditions) {
      const out = await window.PadiSehatData.loadConditions();
      data = out.data || [];
      sumberData = out.source || 'lokal';
    } else {
      const res = await fetch('data/data-penyakit-hama.json');
      data = await res.json();
    }
    const note = document.getElementById('sumber-data-note');
    if (note) note.textContent = (sumberData === 'supabase') ? 'Data referensi dimuat dari Supabase.' : 'Data referensi memakai cadangan lokal (JSON) karena data online belum terhubung/termuat.';
  } catch (e) {
    countEl.textContent = 'Data panduan tidak bisa dimuat.';
    grid.innerHTML = `<div class="empty-state"><p class="body-md">Gagal memuat data. Pastikan halaman dibuka lewat server lokal.</p></div>`;
    return;
  }

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeFilter = btn.getAttribute('data-filter') || 'semua';
      renderGrid();
    });
  });
  search.addEventListener('input', renderGrid);

  renderGrid();

  // buka hash saat load
  function bukaDariHash() {
    const hash = decodeURIComponent((location.hash || '').replace('#','')).trim();
    if (hash) {
      const found = data.find(x => x.id === hash);
      if (found) showDetail(found.id, false);
    }
  }
  bukaDariHash();
  // juga responsif terhadap perubahan hash tanpa muat ulang halaman
  window.addEventListener('hashchange', bukaDariHash);
})();