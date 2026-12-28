(async () => {
  const wizardArea = document.getElementById('wizard-area');
  const resultArea = document.getElementById('result-area');
  const questionTitle = document.getElementById('question-title');
  const questionLead = document.getElementById('question-lead');
  const questionEyebrow = document.getElementById('question-eyebrow');
  const optionsEl = document.getElementById('options');
  const btnPrev = document.getElementById('btn-prev');
  const btnNext = document.getElementById('btn-next');
  const btnNextLabel = document.getElementById('btn-next-label');
  const stepBadge = document.getElementById('wizard-step-badge');
  const progressLabel = document.getElementById('progress-label');
  const progressCount = document.getElementById('progress-count');
  const progressFill = document.getElementById('progress-fill');
  const progressBar = document.getElementById('progress-bar');
  const wizardError = document.getElementById('wizard-error');

  let gejalaData = [];
  let kondisiData = [];
  let sumberData = 'lokal';
  try {
    if (window.PadiSehatData && window.PadiSehatData.loadSymptoms && window.PadiSehatData.loadConditions) {
      const [g, k] = await Promise.all([window.PadiSehatData.loadSymptoms(), window.PadiSehatData.loadConditions()]);
      gejalaData = g.data || [];
      kondisiData = k.data || [];
      sumberData = (g.source === 'supabase' && k.source === 'supabase') ? 'supabase' : 'lokal';
    } else {
      const [g, k] = await Promise.all([
        fetch('data/data-gejala.json').then(r => r.json()),
        fetch('data/data-penyakit-hama.json').then(r => r.json())
      ]);
      gejalaData = g; kondisiData = k;
    }
  } catch (e) {
    questionTitle.textContent = 'Data tidak bisa dimuat';
    questionLead.textContent = 'Periksa koneksi atau buka halaman ini lewat server lokal. Anda masih bisa kembali ke beranda.';
    btnNext.hidden = true;
    return;
  }

  const questions = [
    {
      id: 'umur', eyebrow: 'Pertanyaan 1', title: 'Umur padi sekarang berapa?',
      lead: 'Pilih umur tanaman yang paling dekat. Umur membantu mempersempit kemungkinan masalah.',
      type: 'single',
      options: [
        { value: '0-20', label: '0 sampai 20 hari', desc: 'Persemaian atau baru pindah tanam', fase: ['persemaian','vegetatif-awal'] },
        { value: '21-40', label: '21 sampai 40 hari', desc: 'Anakan aktif / vegetatif', fase: ['vegetatif-awal','anakan-maksimum'] },
        { value: '41-65', label: '41 sampai 65 hari', desc: 'Menjelang bunting sampai bunting', fase: ['bunting'] },
        { value: '66-100', label: '66 sampai 100 hari', desc: 'Berbunga sampai pengisian bulir', fase: ['berbunga','masak-susu','pemasakan'] },
        { value: '100+', label: 'Lebih dari 100 hari', desc: 'Menjelang panen atau panen', fase: ['pemasakan','panen'] },
        { value: 'tidak-tahu', label: 'Tidak yakin', desc: 'Lewati dulu, masih bisa lanjut', fase: [] }
      ]
    },
    {
      id: 'bagian', eyebrow: 'Pertanyaan 2', title: 'Bagian mana yang paling terlihat bermasalah?',
      lead: 'Pilih bagian utama yang Anda lihat di sawah.',
      type: 'single',
      options: [
        { value: 'daun', label: 'Daun', desc: 'Bercak, menguning, mengering, atau ada bekas gigitan' },
        { value: 'batang', label: 'Batang atau pangkal batang', desc: 'Busuk, layu, mudah dicabut, atau ada serangga di pangkal' },
        { value: 'malai', label: 'Malai atau bulir', desc: 'Malai kosong, busuk, atau gabah berubah warna' },
        { value: 'anakan', label: 'Seluruh anakan / rumpun', desc: 'Pertumbuhan kerdil, pucat, atau rumpun mengering' },
        { value: 'akar', label: 'Akar', desc: 'Akar rusak, pendek, atau tanaman mudah dicabut' },
        { value: 'tidak-tahu', label: 'Tidak yakin', desc: 'Pilih ini jika sulit menentukan' }
      ]
    },
    {
      id: 'gejala', eyebrow: 'Pertanyaan 3', title: 'Gejala apa yang paling terlihat?',
      lead: 'Pilih satu atau lebih gejala yang paling mirip. Ini membantu mencocokkan kemungkinan kondisi.',
      type: 'multi',
      options: gejalaData.map(g => ({ value: g.id, label: g.label, desc: '', kandidat: g.kandidat_kondisi }))
        .concat([{ value: 'tidak-tahu', label: 'Tidak yakin / gejala lain', desc: 'Pilih ini jika gejala tidak ada di daftar', kandidat: [] }])
    },
    {
      id: 'penyebaran', eyebrow: 'Pertanyaan 4', title: 'Bagaimana penyebarannya di petak?',
      lead: 'Lihat pola masalah di sawah Anda.',
      type: 'single',
      options: [
        { value: 'merata', label: 'Merata di banyak tanaman', desc: 'Hampir seluruh petak terlihat mirip' },
        { value: 'menyebar', label: 'Menyebar dari beberapa titik', desc: 'Mulai dari satu titik lalu meluas' },
        { value: 'rumpun', label: 'Hanya beberapa rumpun', desc: 'Terbatas pada rumpun tertentu' },
        { value: 'acak', label: 'Acak / tidak berpola jelas', desc: 'Sulit melihat pola' },
        { value: 'tidak-tahu', label: 'Tidak yakin', desc: '' }
      ]
    },
    {
      id: 'air', eyebrow: 'Pertanyaan 5', title: 'Bagaimana kondisi air sawah?',
      lead: 'Kondisi air bisa memperberat atau memicu beberapa masalah padi.',
      type: 'single',
      options: [
        { value: 'tergenang', label: 'Tergenang terus', desc: 'Air tinggi dan hampir tidak dikeringkan' },
        { value: 'macak-macak', label: 'Macak-macak / bergantian', desc: 'Kadang digenangi, kadang dikeringkan' },
        { value: 'kering', label: 'Kering atau kekurangan air', desc: 'Tanah retak atau air sulit masuk' },
        { value: 'normal', label: 'Cukup / biasa saja', desc: 'Tidak terlalu kering dan tidak terlalu tergenang' },
        { value: 'tidak-tahu', label: 'Tidak yakin', desc: '' }
      ]
    },
    {
      id: 'pupuk', eyebrow: 'Pertanyaan 6', title: 'Pupuk terakhir yang diberikan?',
      lead: 'Jawaban ini membantu membedakan masalah hama/penyakit dengan kekurangan hara.',
      type: 'single',
      options: [
        { value: 'urea-saja', label: 'Urea saja', desc: 'Pupuk nitrogen saja, tanpa pupuk lain' },
        { value: 'npk', label: 'NPK atau campuran', desc: 'Ada pupuk majemuk/campuran' },
        { value: 'organik', label: 'Pupuk organik / kompos', desc: 'Pupuk kandang, kompos, atau bahan organik' },
        { value: 'belum', label: 'Belum dipupuk / lama sekali', desc: 'Belum ada pemupukan atau sudah lama' },
        { value: 'tidak-tahu', label: 'Tidak yakin', desc: '' }
      ]
    },
    {
      id: 'obat', eyebrow: 'Pertanyaan 7', title: 'Apakah baru memakai obat/pestisida?',
      lead: 'Ini membantu melihat apakah gejala muncul setelah perlakuan tertentu.',
      type: 'single',
      options: [
        { value: 'ya-insektisida', label: 'Ya, insektisida', desc: 'Baru menyemprot obat hama' },
        { value: 'ya-fungisida', label: 'Ya, fungisida', desc: 'Baru menyemprot obat jamur' },
        { value: 'ya-herbisida', label: 'Ya, herbisida', desc: 'Baru menyemprot obat gulma' },
        { value: 'tidak', label: 'Tidak / belum', desc: 'Tidak ada penyemprotan baru' },
        { value: 'tidak-tahu', label: 'Tidak yakin', desc: '' }
      ]
    }
  ];

  const answers = {};
  let step = 0;

  function showError(msg) { wizardError.textContent = msg; wizardError.hidden = !msg; }

  function currentAnswer() { return answers[questions[step].id]; }

  function isAnswered() {
    const a = currentAnswer();
    if (Array.isArray(a)) return a.length > 0;
    return !!a;
  }

  function renderStep() {
    const q = questions[step];
    stepBadge.textContent = `Langkah ${step + 1} dari ${questions.length}`;
    questionEyebrow.textContent = q.eyebrow;
    questionTitle.textContent = q.title;
    questionLead.textContent = q.lead;
    progressLabel.textContent = `Pertanyaan ${step + 1} dari ${questions.length}`;
    const answeredCount = questions.filter(qq => {
      const a = answers[qq.id];
      return Array.isArray(a) ? a.length > 0 : !!a;
    }).length;
    progressCount.textContent = `${answeredCount} dari ${questions.length} dijawab`;
    progressFill.style.width = `${((step + 1) / questions.length) * 100}%`;
    progressBar.setAttribute('aria-valuenow', String(step + 1));
    progressBar.setAttribute('aria-valuemax', String(questions.length));
    btnPrev.disabled = step === 0;
    btnPrev.style.visibility = step === 0 ? 'hidden' : 'visible';
    btnNextLabel.textContent = step === questions.length - 1 ? 'Lihat kemungkinan' : 'Lanjut';
    showError('');

    const selected = currentAnswer();
    optionsEl.innerHTML = '';
    q.options.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'option' + (q.type === 'multi' ? ' option-check' : '');
      const isSel = Array.isArray(selected) ? selected.includes(opt.value) : selected === opt.value;
      if (isSel) btn.classList.add('selected');
      btn.setAttribute('aria-pressed', isSel ? 'true' : 'false');
      btn.innerHTML = `
        <span class="option-mark" aria-hidden="true"></span>
        <span class="option-text">
          <span class="option-label">${escapeHtml(opt.label)}</span>
          ${opt.desc ? `<span class="option-desc">${escapeHtml(opt.desc)}</span>` : ''}
        </span>`;
      btn.addEventListener('click', () => {
        if (q.type === 'multi') {
          let arr = Array.isArray(answers[q.id]) ? [...answers[q.id]] : [];
          if (opt.value === 'tidak-tahu') {
            arr = arr.includes('tidak-tahu') ? [] : ['tidak-tahu'];
          } else {
            arr = arr.filter(v => v !== 'tidak-tahu');
            if (arr.includes(opt.value)) arr = arr.filter(v => v !== opt.value);
            else arr.push(opt.value);
          }
          answers[q.id] = arr;
        } else {
          answers[q.id] = opt.value;
        }
        renderStep();
      });
      optionsEl.appendChild(btn);
    });
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  }

  function textOfCondition(c) {
    return [
      c.nama, c.penyebab, ...(c.fase||[]), ...(c.gejala_khas||[]), ...(c.gejala_pembeda||[]),
      ...(c.kondisi_pendukung||[]), ...(c.pengendalian_budaya||[]), ...(c.pencegahan||[])
    ].join(' ').toLowerCase();
  }

  function computeResults() {
    const selectedGejala = Array.isArray(answers.gejala) ? answers.gejala.filter(v => v !== 'tidak-tahu') : [];
    const scores = {};
    const evidence = {};
    kondisiData.forEach(c => { scores[c.id] = 0; evidence[c.id] = { cocok: [], belum: [], konteks: [] }; });

    // symptom matching (main)
    selectedGejala.forEach(gid => {
      const g = gejalaData.find(x => x.id === gid);
      if (!g) return;
      (g.kandidat_kondisi || []).forEach(cid => {
        if (scores[cid] !== undefined) {
          scores[cid] += 3;
          evidence[cid].cocok.push(`Gejala: ${g.label}`);
        }
      });
    });

    // context scoring
    const umur = answers.umur;
    const faseJawab = (questions[0].options.find(o => o.value === umur) || {}).fase || [];
    const bagian = answers.bagian;
    const air = answers.air;
    const pupuk = answers.pupuk;
    const obat = answers.obat;
    const penyebaran = answers.penyebaran;

    kondisiData.forEach(c => {
      const txt = textOfCondition(c);
      const faseC = (c.fase || []).map(f => f.toLowerCase());
      // fase
      if (faseJawab.length && faseC.length) {
        const match = faseJawab.some(f => faseC.includes(f));
        if (match) { scores[c.id] += 1; evidence[c.id].cocok.push('Fase tanaman cocok dengan fase yang sering terkena.'); }
        else { evidence[c.id].belum.push('Fase tanaman belum tentu cocok dengan fase yang biasa dilaporkan.'); }
      } else {
        evidence[c.id].belum.push('Fase tanaman belum dikonfirmasi.');
      }
      // bagian
      if (bagian && bagian !== 'tidak-tahu') {
        const map = { daun: ['daun','leaf'], batang: ['batang','pelepah','pangkal','stem'], malai: ['malai','bulir','gabah','panicle'], anakan: ['anakan','rumpun','tiller','kerdil','pucat'], akar: ['akar','root'] };
        const kws = map[bagian] || [];
        const ok = kws.some(k => txt.includes(k));
        if (ok) { scores[c.id] += 1; evidence[c.id].cocok.push(`Bagian yang dilaporkan (${labelBagian(bagian)}) sesuai dengan gejala kondisi ini.`); }
      } else {
        evidence[c.id].belum.push('Bagian tanaman yang terkena belum dipastikan.');
      }
      // air
      if (air && air !== 'tidak-tahu') {
        if (air === 'tergenang' && /genang|banjir|lembap|basah|air/.test(txt)) { scores[c.id] += 0.5; evidence[c.id].konteks.push('Kondisi air tergenang bisa mendukung masalah ini.'); }
        if (air === 'kering' && /kering|kurang air|kemarau/.test(txt)) { scores[c.id] += 0.5; evidence[c.id].konteks.push('Kondisi kering bisa berpengaruh.'); }
      }
      // pupuk
      if (pupuk === 'urea-saja' && /nitrogen|hara|pupuk|npk|kalium|fosfor/.test(txt)) { scores[c.id] += 0.3; evidence[c.id].konteks.push('Riwayat pupuk perlu diperhatikan (terutama keseimbangan hara).'); }
      if (pupuk === 'belum' && /hara|nitrogen|pupuk|kurang/.test(txt)) { scores[c.id] += 0.3; evidence[c.id].konteks.push('Pemupukan yang lama/belum ada bisa berkaitan dengan gejala hara.'); }
      if ((pupuk === 'belum' || pupuk === 'urea-saja') && c.kategori === 'kekurangan-hara') { scores[c.id] += 0.6; evidence[c.id].konteks.push('Riwayat pemupukan mendukung kemungkinan masalah hara.'); }
      if (penyebaran === 'merata' && c.kategori === 'kekurangan-hara') { scores[c.id] += 0.2; }
      // obat
      if (obat && obat.startsWith('ya-') && c.kategori === 'hama') { evidence[c.id].konteks.push('Ada riwayat penyemprotan; cek kembali jenis hama dan ambang sebelum semprot ulang.'); }
      // penyebaran
      if (penyebaran === 'merata' && (c.kategori === 'kekurangan-hara' || /merata|pucat/.test(txt))) { scores[c.id] += 0.5; evidence[c.id].cocok.push('Pola merata bisa cocok dengan masalah hara atau kondisi lahan.'); }
      if (penyebaran === 'menyebar' && (c.kategori === 'penyakit' || c.kategori === 'hama')) { scores[c.id] += 0.3; evidence[c.id].konteks.push('Pola menyebar bisa terjadi pada hama/penyakit.'); }
      if (penyebaran === 'rumpun' && c.kategori === 'hama') { scores[c.id] += 0.2; }
    });

    // bonus for direct symptom-to-condition id match via kandidat names
    // (kandidat in data might be ids like 'blas-daun')
    selectedGejala.forEach(gid => {
      const g = gejalaData.find(x => x.id === gid);
      if (!g) return;
      (g.kandidat_kondisi || []).forEach(cid => {
        // also try fuzzy match by name
        kondisiData.forEach(c => {
          if (c.id === cid || c.nama.toLowerCase().replace(/[^a-z0-9]+/g,'-').includes(cid)) {
            // already scored
          }
        });
      });
    });

    // small base: if no symptoms selected, give tiny score based on context-only matches? keep 0
    const ranked = kondisiData.map(c => ({ kondisi: c, skor: scores[c.id], bukti: evidence[c.id] }))
      .sort((a,b) => b.skor - a.skor);

    // determine confidence
    const top = ranked[0];
    const second = ranked[1];
    const max = top ? top.skor : 0;
    ranked.forEach((r, i) => {
      let level = 'Rendah';
      if (r.skor <= 0) level = 'Rendah';
      else if (max >= 6 && r.skor >= max - 1 && i === 0) level = 'Tinggi';
      else if (r.skor >= 3) level = 'Sedang';
      else level = 'Rendah';
      // cap to Sedang if evidence is thin
      if (selectedGejala.length === 0 && level === 'Tinggi') level = 'Sedang';
      if (selectedGejala.length <= 1 && level === 'Tinggi' && max < 7) level = 'Sedang';
      r.keyakinan = level;
    });

    // if top score is 0, return special low-confidence set
    return { ranked: ranked.slice(0, 3), selectedGejala, topScore: max };
  }

  function labelBagian(v){ return ({daun:'daun',batang:'batang/pangkal batang',malai:'malai/bulir',anakan:'seluruh anakan/rumpun',akar:'akar'}[v]||v); }

  function confidenceClass(level){ return level==='Tinggi'?'conf-high':level==='Sedang'?'conf-med':'conf-low'; }

  function renderList(items) {
    if (!items || !items.length) return '<p class="body-md muted">Belum ada data.</p>';
    return '<ul>' + items.map(i => `<li>${escapeHtml(i)}</li>`).join('') + '</ul>';
  }

  function renderSources(sumber) {
    if (!sumber || !sumber.length) return '';
    return `<div class="source-list"><h3>Sumber data</h3><ul>${sumber.map(s => {
      const judul = escapeHtml(s.judul || 'Sumber');
      const penerbit = escapeHtml(s.penerbit || '');
      const tahun = s.tahun ? ` (${escapeHtml(String(s.tahun))})` : '';
      const url = s.url ? `<br><a href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer">Buka sumber</a>` : '';
      return `<li>${judul}${penerbit ? ' — ' + penerbit : ''}${tahun}${url}</li>`;
    }).join('')}</ul></div>`;
  }

  function getFotoTersimpan() {
    try { const raw = sessionStorage.getItem('padisehat_foto'); if (raw) return JSON.parse(raw); } catch (e) {}
    return window.__padisehatFoto || null;
  }

  function getHasilTersimpan() {
    try { const raw = sessionStorage.getItem('padisehat_hasil'); if (raw) return JSON.parse(raw); } catch (e) {}
    return null;
  }

  async function kirimKeBackend() {
    const foto = getFotoTersimpan();
    if (!foto || !foto.dataUrl) throw new Error('NO_PHOTO');
    const parts = String(foto.dataUrl).split(',');
    const meta = parts[0] || '';
    const base64 = parts[1] || '';
    const mime = (meta.match(/data:(.*?);base64/) || [])[1] || 'image/jpeg';
    const payload = {
      fotoBase64: base64, mimeType: mime,
      umurPadi: answers.umur || '', bagianTerserang: answers.bagian || '',
      gejalaDipilih: Array.isArray(answers.gejala) ? answers.gejala.filter(v=>v!=='tidak-tahu') : [],
      penyebaran: answers.penyebaran || '', kondisiAir: answers.air || '',
      pupukTerakhir: answers.pupuk || '', obatTerakhir: answers.obat || '',
      simpanFoto: foto.simpanFoto === true
    };
    const resp = await fetch('/api/diagnosis', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok || !data.ok) { const msg = (data && data.error) ? data.error : 'Pemeriksaan AI sedang tidak tersedia. Coba lagi, atau gunakan periksa manual tanpa foto.'; const err = new Error(msg); err.userMessage = msg; throw err; }
    return data;
  }

  function renderLoading() {
    wizardArea.hidden = true; resultArea.hidden = false;
    resultArea.innerHTML = `<div class="result-hero"><span class="eyebrow">Pemeriksaan foto</span><h1 class="h2" style="margin:8px 0 10px">Sedang memeriksa foto dan jawaban Anda...</h1><p class="body-md muted">Mohon tunggu sebentar. Foto dan jawaban gejala sedang dicocokkan.</p><div class="warning-banner" style="margin-top:18px"><div class="warning-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg></div><div><p class="title-md">Tetap tenang</p><p class="body-md muted">Jika pemeriksaan gagal, Anda tetap bisa memakai hasil periksa manual tanpa foto.</p></div></div></div>`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderErrorHasil(message) {
    wizardArea.hidden = true; resultArea.hidden = false;
    resultArea.innerHTML = `
      <div class="result-hero">
        <span class="eyebrow" style="color:var(--p-red-600)">Pemeriksaan foto tertunda</span>
        <h1 class="h2" style="margin:8px 0 10px">Pemeriksaan AI belum bisa diselesaikan</h1>
        <p class="body-md muted">${escapeHtml(message || 'Terjadi kendala saat memeriksa foto.')}</p>
        
        <div class="warning-banner" style="margin-top:18px; border-left: 4px solid var(--p-red-600)">
          <div class="warning-icon" aria-hidden="true" style="color:var(--p-red-600)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg></div>
          <div>
            <p class="title-md">Anda tidak perlu mengulang dari awal</p>
            <p class="body-md muted">Jawaban Anda sudah tersimpan. Anda bisa mencoba mengirim lagi atau langsung melihat hasil berdasarkan jawaban manual Anda.</p>
          </div>
        </div>

        <div class="result-actions" style="margin-top:24px; display: flex; flex-direction: column; gap: 12px">
          <button type="button" class="btn btn-primary" id="btn-coba-lagi" style="width: 100%">Coba kirim foto lagi</button>
          <button type="button" class="btn btn-secondary" id="btn-lanjut-manual" style="width: 100%">Lihat hasil manual saja (tanpa AI)</button>
          <a href="periksa.html" class="btn btn-outline" style="width: 100%">Ambil foto ulang</a>
        </div>
      </div>`;
    const coba = document.getElementById('btn-coba-lagi');
    if (coba) coba.addEventListener('click', async () => { try { await submitPemeriksaan(); } catch(e){ renderErrorHasil('Koneksi bermasalah. Coba lagi atau gunakan periksa manual.'); } });
    const manual = document.getElementById('btn-lanjut-manual');
    if (manual) manual.addEventListener('click', () => { renderResult(null, true); });
  }

  function gabungkanDenganAI(ranked, aiData) {
    if (!aiData || !aiData.hasil) return { ranked, aiInfo: null };
    const hasil = aiData.hasil;
    const aiInfo = { mode: aiData.mode || hasil.mode || 'ai', catatan: aiData.catatan || '', kualitasFoto: hasil.kualitasFoto, terlihatPadi: hasil.terlihatPadi, gejalaTerlihat: hasil.gejalaTerlihat || [], belumBisaDipastikan: hasil.belumBisaDipastikan || [], perluFotoTambahan: hasil.perluFotoTambahan || [], peringatan: hasil.peringatan || '' };
    const aiKemungkinan = Array.isArray(hasil.kemungkinanAwal) ? hasil.kemungkinanAwal : [];
    const knownIds = new Set(kondisiData.map(k => k.id));
    aiKemungkinan.forEach((p, idx) => {
      if (!knownIds.has(p.idData)) return;
      const item = ranked.find(r => r.kondisi.id === p.idData);
      if (!item) return;
      const bonus = p.keyakinan === 'tinggi' ? 3 : p.keyakinan === 'sedang' ? 2 : 1;
      item.skor += bonus + Math.max(0, 1 - idx * 0.2);
      item.bukti.cocok.push('Dari pemeriksaan foto: ' + (p.alasan || 'cocok dengan gejala yang terlihat.'));
      item.aiKeyakinan = p.keyakinan;
    });
    ranked.sort((a,b)=>b.skor-a.skor);
    const max = ranked[0] ? ranked[0].skor : 0;
    ranked.forEach((r,i) => {
      let level = 'Rendah';
      if (r.skor <= 0) level = 'Rendah';
      else if (max >= 6 && r.skor >= max - 1 && i === 0) level = 'Tinggi';
      else if (r.skor >= 3.5) level = 'Sedang';
      else level = 'Rendah';
      if (hasil.kualitasFoto === 'buruk') level = (level === 'Tinggi' ? 'Sedang' : 'Rendah');
      if (hasil.terlihatPadi === false) level = 'Rendah';
      r.keyakinan = level;
    });
    return { ranked, aiInfo };
  }

  async function submitPemeriksaan() {
    const modeFoto = new URLSearchParams(location.search).get('mode') === 'foto';
    const foto = getFotoTersimpan();
    if (modeFoto && foto) {
      if (!navigator.onLine) {
        try { window.PadiSehatCatatan && window.PadiSehatCatatan.simpanDraf({ mode:'foto', jawaban: answers, waktu: new Date().toISOString() }); } catch(e){}
        renderErrorHasil('Anda sedang offline. Pemeriksaan AI butuh internet. Draf jawaban disimpan di perangkat ini. Anda bisa pakai periksa manual sekarang atau coba kirim lagi saat online.');
        return;
      }
      renderLoading();
      try { const data = await kirimKeBackend(); renderResult(data, false); }
      catch (e) {
        const offline = !navigator.onLine || (e && /Failed to fetch|NetworkError/i.test(String(e.message||'')));
        if (offline) { try { window.PadiSehatCatatan && window.PadiSehatCatatan.simpanDraf({ mode:'foto', jawaban: answers, waktu: new Date().toISOString() }); } catch(err){} }
        renderErrorHasil(offline ? 'Koneksi internet terputus. Draf jawaban disimpan di perangkat ini. Coba lagi saat online, atau lihat hasil manual.' : (e.userMessage || e.message || 'Pemeriksaan AI sedang tidak tersedia.'));
      }
      return;
    }
    renderResult(null, false);
  }

  function renderResult(aiData, paksaManual) {
    wizardArea.hidden = true;
    resultArea.hidden = false;
    let { ranked, selectedGejala, topScore } = computeResults();
    let aiInfo = null;
    if (aiData && !paksaManual) { const merged = gabungkanDenganAI(ranked, aiData); ranked = merged.ranked; aiInfo = merged.aiInfo; }
    const top = ranked[0];
    const k = top ? top.kondisi : null;
    const topName = k ? k.nama : 'Belum bisa dipastikan';
    const topKey = top ? top.keyakinan : 'Rendah';
    const topDesc = k ? (k.penyebab || '') : '';
    const matchedGejala = (top && top.bukti && top.bukti.cocok) ? top.bukti.cocok.filter(x=>x.startsWith('Gejala:')).map(x=>x.replace(/^Gejala:\s*/,'')).slice(0,6) : [];
    const belumCocok = (top && top.bukti && top.bukti.belum) ? top.bukti.belum.slice(0,5) : ['Gejala belum cukup lengkap.'];
    const langkahHariIni = (k && k.pengendalian_budaya) ? k.pengendalian_budaya.slice(0,4) : ['Amati ulang tanaman dan pisahkan gejala yang paling jelas.'];
    const perawatan = (k && k.pengendalian_hayati) ? k.pengendalian_hayati.slice(0,4) : [];
    const pencegahan = (k && k.pencegahan) ? k.pencegahan.slice(0,4) : [];
    const tandaBahaya = (k && k.tanda_bahaya) ? k.tanda_bahaya.slice(0,5) : ['Jika kerusakan meluas cepat, segera hubungi PPL.'];
    const kimia = (k && k.pengendalian_kimia_bahan_aktif) ? k.pengendalian_kimia_bahan_aktif : [];

    const kimiaNote = kimia.length
      ? `<p class="body-md muted" style="margin-top:10px"><strong>Catatan bahan aktif (bukan merek/dosis):</strong> ${escapeHtml(kimia.join(', '))}. Gunakan hanya bila ambang/petunjuk setempat menyarankan, baca label, pakai alat pelindung diri, dan ikuti anjuran penyuluh. Dosis tidak ditampilkan karena harus mengikuti label resmi dan kondisi setempat.</p>`
      : `<p class="body-md muted" style="margin-top:10px"><strong>Catatan:</strong> Jangan memakai pestisida tanpa kepastian masalah. Jika perlu pengendalian kimia, ikuti label resmi dan anjuran penyuluh setempat. Dosis tidak ditampilkan di sini.</p>`;

    resultArea.innerHTML = `
      <div class="result-hero">
        <div class="result-top">
          <div>
            <span class="eyebrow">Hasil pemeriksaan manual</span>
            <h1 class="h2" style="margin:8px 0 8px">Kemungkinan paling cocok: ${escapeHtml(topName)}</h1>
            <p class="body-md muted">${escapeHtml(topDesc || 'Hasil ini adalah kemungkinan berdasarkan jawaban Anda, bukan diagnosis pasti.')}</p>
          </div>
          <span class="confidence ${confidenceClass(topKey)}">Keyakinan: ${topKey}</span>
        </div>

        <div class="warning-banner" style="margin-top:18px">
          <div class="warning-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg></div>
          <div>
            <p class="title-md">Ini kemungkinan, bukan diagnosis pasti</p>
            <p class="body-md muted">Gunakan hasil ini sebagai panduan awal. Pastikan dengan pengamatan lapangan dan penyuluh setempat sebelum tindakan besar.</p>
          </div>
        </div>
        ${aiInfo ? `<div class="warning-banner" style="margin-top:12px;background:${aiInfo.mode==='contoh' ? '#FFF1CE' : '#EAF5EC'};border-color:${aiInfo.mode==='contoh' ? '#E9C46A' : '#B7D7C0'}"><div class="warning-icon" aria-hidden="true" style="background:${aiInfo.mode==='contoh' ? '#FEF3C7' : '#DCFCE7'};color:${aiInfo.mode==='contoh' ? '#9A5B04' : '#1B5E34'}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg></div><div><p class="title-md">${aiInfo.mode==='contoh' ? 'Mode contoh (bukan hasil AI vision)' : 'Hasil bantuan AI foto + data resmi'}</p><p class="body-md muted">${escapeHtml(aiInfo.mode==='contoh' ? (aiInfo.catatan || 'Kunci API belum dipasang. Hasil ini contoh, bukan analisis foto asli.') : ('AI membantu membaca gejala foto. Tuntunan tetap dicocokkan dengan data resmi. Kualitas foto: ' + (aiInfo.kualitasFoto||'-') + (aiInfo.terlihatPadi===false ? '. Foto belum terlihat jelas sebagai padi.' : '.')) )}</p>${aiInfo.perluFotoTambahan && aiInfo.perluFotoTambahan.length ? `<p class="body-md muted" style="margin-top:6px"><strong>Saran foto tambahan:</strong> ${escapeHtml(aiInfo.perluFotoTambahan.join(', '))}</p>` : ''}${aiInfo.peringatan ? `<p class="body-md muted" style="margin-top:6px">${escapeHtml(aiInfo.peringatan)}</p>` : ''}</div></div>` : ''}

        <div class="result-grid">
          <div class="result-block">
            <h3>Gejala yang cocok</h3>
            ${matchedGejala.length ? renderList(matchedGejala) : '<p class="body-md muted">Belum ada gejala spesifik yang dipilih.</p>'}
            ${top && top.bukti.cocok.filter(x=>!x.startsWith('Gejala:')).length ? `<div style="margin-top:10px">${renderList(top.bukti.cocok.filter(x=>!x.startsWith('Gejala:')).slice(0,3))}</div>` : ''}
            ${aiInfo && aiInfo.gejalaTerlihat && aiInfo.gejalaTerlihat.length ? `<div style="margin-top:10px"><p class="body-md" style="font-weight:600;margin-bottom:6px">Dari foto (${aiInfo.mode==='contoh'?'contoh':'AI'}):</p>${renderList(aiInfo.gejalaTerlihat.map(g=>g.penjelasan || g.kode))}</div>` : ''}
          </div>
          <div class="result-block">
            <h3>Yang belum cocok / belum pasti</h3>
            ${renderList(belumCocok.length ? belumCocok : ['Masih ada gejala yang perlu dicek langsung di lapangan.'])}
          </div>
          <div class="result-block">
            <h3>Langkah hari ini</h3>
            ${renderList(langkahHariIni)}
            ${kimiaNote}
          </div>
          <div class="result-block">
            <h3>Perawatan lanjutan</h3>
            ${renderList(perawatan.length ? perawatan : ['Lanjutkan pengamatan dan catat perubahan gejala.'])}
          </div>
          <div class="result-block">
            <h3>Pencegahan</h3>
            ${renderList(pencegahan.length ? pencegahan : ['Gunakan benih sehat, amati sawah rutin, dan jaga keseimbangan pemupukan.'])}
          </div>
          <div class="result-block">
            <h3>Tanda bahaya (hubungi PPL)</h3>
            ${renderList(tandaBahaya)}
          </div>
        </div>

        ${renderSources(k ? k.sumber : [])}

        <div class="result-actions">
          <button type="button" class="btn btn-primary" id="btn-ulang-wizard">Periksa lagi</button>
          <button type="button" class="btn btn-secondary" id="btn-simpan-catatan">Simpan ke catatan sawah</button>
          <button type="button" class="btn btn-outline" id="btn-wa-penyuluh">Susun pesan WhatsApp</button>
          <a href="index.html" class="btn btn-outline">Ke beranda</a>
        </div>
        <p id="simpan-status" class="body-md muted" style="margin-top:10px" aria-live="polite"></p>
      </div>

      <div style="margin-top:8px">
        <h2 class="h3" style="margin-bottom:6px">Kemungkinan lain</h2>
        <p class="body-md muted" style="margin-bottom:8px">Kemungkinan di bawah ini bisa mirip. Bandingkan dengan gejala di lapangan.</p>
        <div class="alt-list">
          ${ranked.slice(1).map(r => `
            <div class="alt-card">
              <div class="alt-head">
                <p class="title-md">${escapeHtml(r.kondisi.nama)}</p>
                <span class="confidence ${confidenceClass(r.keyakinan)}">Keyakinan: ${r.keyakinan}</span>
              </div>
              <p>${escapeHtml((r.kondisi.gejala_khas||[]).slice(0,2).join('. ') || 'Bandingkan gejala khasnya di panduan.')}</p>
            </div>`).join('')}
        </div>
      </div>
    `;

    document.getElementById('btn-ulang-wizard').addEventListener('click', () => {
      for (const k of Object.keys(answers)) delete answers[k];
      step = 0;
      resultArea.hidden = true;
      resultArea.innerHTML = '';
      wizardArea.hidden = false;
      renderStep();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    const simpanStatus = document.getElementById('simpan-status');
    const btnSimpan = document.getElementById('btn-simpan-catatan');
    if (btnSimpan) btnSimpan.addEventListener('click', () => {
      try {
        if (!window.PadiSehatCatatan) throw new Error('no');
        window.PadiSehatCatatan.tambah({
          masalah: topName,
          keyakinan: topKey,
          gejala: matchedGejala.slice(0,5),
          ringkasan: (topDesc || '').slice(0,180),
          sumber: (k && k.sumber && k.sumber[0] && k.sumber[0].judul) ? k.sumber[0].judul : ''
        });
        simpanStatus.textContent = 'Catatan disimpan di perangkat ini. Lihat di menu Catatan Sawah.';
        btnSimpan.disabled = true;
        btnSimpan.classList.add('is-disabled');
      } catch (e) {
        simpanStatus.textContent = 'Catatan tidak bisa disimpan di browser ini.';
      }
    });

    const btnWa = document.getElementById('btn-wa-penyuluh');
    if (btnWa) btnWa.addEventListener('click', () => {
      const gejalaTxt = matchedGejala.length ? matchedGejala.join(', ') : 'belum dipilih';
      const pesan = [
        'Halo Pak/Bu Penyuluh, saya mau minta pendampingan cek padi.',
        '',
        'Hasil cek PadiSehat (kemungkinan, bukan diagnosis pasti): ' + topName + ' (keyakinan ' + topKey + ').',
        'Gejala yang terlihat: ' + gejalaTxt + '.',
        'Umur/bagian/lokasi sawah: [isi sendiri].',
        '',
        'Mohon bantu cek langsung di lapangan. Terima kasih.'
      ].join('\n');
      const url = 'https://wa.me/?text=' + encodeURIComponent(pesan);
      window.open(url, '_blank', 'noopener');
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  btnPrev.addEventListener('click', () => { if (step > 0) { step--; renderStep(); } });
  btnNext.addEventListener('click', async () => {
    if (!isAnswered()) { showError('Pilih satu jawaban dulu supaya hasilnya lebih berguna.'); return; }
    if (step < questions.length - 1) { step++; renderStep(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
    else {
      btnNext.disabled = true; btnNextLabel.textContent = 'Sedang memeriksa...';
      try { await submitPemeriksaan(); }
      catch (e) { renderErrorHasil('Terjadi kendala saat menyiapkan hasil. Coba lagi, atau gunakan periksa manual.'); }
      finally { btnNext.disabled = false; btnNextLabel.textContent = 'Lihat kemungkinan'; }
    }
  });

  const noteEl = document.querySelector('.wizard-note');
  if (noteEl) noteEl.textContent = (sumberData === 'supabase')
    ? 'Data referensi dimuat dari Supabase. Pilih jawaban yang paling mirip dengan kondisi di sawah.'
    : 'Data referensi memakai cadangan lokal (JSON) karena data online belum terhubung/termuat. Pilih jawaban yang paling mirip dengan kondisi di sawah.';

  // mode uji cepat dari URL: ?uji=blas|wereng|nitrogen
  const paramsUrl = new URLSearchParams(location.search);
  const uji = paramsUrl.get('uji');
  if (uji==='blas'){ answers.umur='21-40'; answers.bagian='daun'; answers.gejala=['bercak-belah-ketupat']; answers.penyebaran='menyebar'; answers.air='normal'; answers.pupuk='npk'; answers.obat='tidak'; renderResult(null,false); }
  else if (uji==='wereng'){ answers.umur='21-40'; answers.bagian='batang'; answers.gejala=['wereng-pangkal-rumpun','tanaman-kering-hopperburn']; answers.penyebaran='rumpun'; answers.air='tergenang'; answers.pupuk='urea-saja'; answers.obat='tidak'; renderResult(null,false); }
  else if (uji==='nitrogen'){ answers.umur='21-40'; answers.bagian='daun'; answers.gejala=['daun-tua-kuning']; answers.penyebaran='merata'; answers.air='normal'; answers.pupuk='belum'; answers.obat='tidak'; renderResult(null,false); }
  else {
    renderStep();
    // Datang dari halaman foto (?mode=foto&auto=1): tampilkan hasil scan foto langsung.
    if (paramsUrl.get('mode') === 'foto' && paramsUrl.get('auto') === '1') {
      const hasilTersimpan = getHasilTersimpan();
      if (hasilTersimpan && hasilTersimpan.ok) {
        renderResult(hasilTersimpan, false);
      } else if (getFotoTersimpan()) {
        submitPemeriksaan();
      }
    }
  }
})();
