(async () => {
  const tanggalInput = document.getElementById('tanggal-tanam');
  const targetSelect = document.getElementById('target-hasil');
  const scheduleList = document.getElementById('schedule-list');
  const bwdResult = document.getElementById('bwd-result');
  const bwdScale = document.getElementById('bwd-scale');
  const sumberEl = document.getElementById('bwd-sumber');

  let bwdData = null;
  try {
    const res = await fetch('data/data-pupuk-bwd.json');
    bwdData = await res.json();
  } catch (e) {
    bwdData = null;
  }

  function esc(s){ return String(s ?? '').replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m])); }

  function fmtDate(d){
    return d.toLocaleDateString('id-ID', { day:'numeric', month:'long', year:'numeric' });
  }
  function addDays(date, days){
    const d = new Date(date); d.setDate(d.getDate() + days); return d;
  }

  function renderSchedule(){
    const val = tanggalInput.value;
    if(!val){
      scheduleList.innerHTML = `
        <div class="schedule-item"><div class="schedule-date">Belum dipilih</div><div><h3>Masukkan tanggal tanam</h3><p>Jadwal akan muncul setelah tanggal dipilih.</p></div></div>`;
      return;
    }
    const t = new Date(val + 'T00:00:00');
    if(isNaN(t.getTime())){ scheduleList.innerHTML = '<div class="schedule-item"><div><h3>Tanggal tidak valid</h3></div></div>'; return; }

    const target = targetSelect.value || '5';
    const items = [
      { hst: '0 sampai 14 HST', date: fmtDate(t) + ' – ' + fmtDate(addDays(t,14)), title: 'Pupuk dasar', desc: 'Pupuk dasar nitrogen (urea) sesuai data paket: 50–75 kg/ha sebelum 14 HST. BWD belum dipakai untuk keputusan ini. Sesuaikan dengan rekomendasi setempat/uji tanah.' },
      { hst: '21 sampai 28 HST', date: fmtDate(addDays(t,21)) + ' – ' + fmtDate(addDays(t,28)), title: 'Mulai cek BWD', desc: 'Mulai ukur Bagan Warna Daun tiap 7 sampai 10 hari pada 10 rumpun sehat. Gunakan kartu BWD asli.' },
      { hst: '35 sampai 42 HST', date: fmtDate(addDays(t,35)) + ' – ' + fmtDate(addDays(t,42)), title: 'Pemupukan susulan (sesuai BWD)', desc: `Jika skala BWD di bawah 4, data paket memberi acuan urea susulan berdasarkan target hasil (target ${esc(target)} ton/ha: lihat hasil BWD di bawah). Ikuti anjuran penyuluh setempat.` },
      { hst: '50 sampai 55 HST', date: fmtDate(addDays(t,50)) + ' – ' + fmtDate(addDays(t,55)), title: 'Cek BWD menjelang bunting/primordia', desc: 'Pengukuran BWD tetap dilakukan sampai sekitar 50 HST/primordia (atau sesuai panduan varietas). Jangan menambah pupuk tanpa kebutuhan.' },
      { hst: 'Menjelang panen', date: fmtDate(addDays(t,100)) + ' (perkiraan)', title: 'Amati menjelang panen', desc: 'Pantau hama penyakit menjelang panen. Jadwal panen sebenarnya tergantung varietas dan kondisi lapangan.' }
    ];

    scheduleList.innerHTML = items.map(it => `
      <div class="schedule-item">
        <div class="schedule-date">${esc(it.hst)}<br><span style="font-weight:500;color:var(--on-surface-variant);font-size:14px">${esc(it.date)}</span></div>
        <div><h3>${esc(it.title)}</h3><p>${esc(it.desc)}</p></div>
      </div>`).join('');
  }

  function renderBwd(skala){
    const target = targetSelect.value || '5';
    const map = { "5":50, "6":75, "7":100, "8":125 };
    const dosis = map[target] || 50;
    let judul = `Skala BWD ${skala}`;
    let pesan = '';
    if (skala <= 2) {
      pesan = `Daun sangat pucat. Menurut data paket, bila skala < 4 beri urea susulan sesuai target hasil. Untuk target ${target} ton GKG/ha, acuan paket: ${dosis} kg urea/ha. Periksa juga apakah tanaman stres air/hama/penyakit.`;
    } else if (skala === 3) {
      pesan = `Daun cenderung pucat. Menurut data paket, bila skala < 4 beri urea susulan sesuai target hasil. Untuk target ${target} ton GKG/ha, acuan paket: ${dosis} kg urea/ha.`;
    } else if (skala === 4) {
      pesan = `Warna daun mendekati cukup. Menurut data paket (waktu tetap), skala mendekati 4 untuk target 5 ton: 50 kg urea/ha; untuk target lebih tinggi gunakan acuan BWD real-time sesuai kebutuhan. Bila ragu, tunda dan cek ulang 3 sampai 5 hari lagi.`;
    } else {
      pesan = `Daun hijau tua. Menurut data paket, skala 4 sampai mendekati 5: tidak perlu tambah urea saat itu (untuk target 5 ton). Tanaman terlalu hijau/rimbun bisa lebih rentan hama/penyakit.`;
    }
    bwdResult.innerHTML = `
      <h3>${esc(judul)}</h3>
      <p>${esc(pesan)}</p>
      <p style="margin-top:10px;font-size:16px;color:var(--on-surface-variant)"><strong>Ingat:</strong> Ini acuan dari data paket, bukan resep pasti. Warna layar HP hanya perkiraan. Gunakan kartu BWD asli dan ikuti anjuran penyuluh/label resmi.</p>`;
  }

  // events
  tanggalInput.addEventListener('change', () => { renderSchedule(); localStorage.setItem('padisehat_tanggal_tanam', tanggalInput.value); });
  targetSelect.addEventListener('change', () => { renderSchedule(); localStorage.setItem('padisehat_target_hasil', targetSelect.value); const active = bwdScale.querySelector('.bwd-chip.active'); if(active) renderBwd(Number(active.dataset.skala)); });

  bwdScale.querySelectorAll('.bwd-chip').forEach(btn => {
    btn.addEventListener('click', () => {
      bwdScale.querySelectorAll('.bwd-chip').forEach(b => { b.classList.remove('active'); b.style.outline='none'; b.style.outlineOffset='0'; });
      btn.classList.add('active');
      btn.style.outline = '3px solid #1B4D2E';
      btn.style.outlineOffset = '3px';
      renderBwd(Number(btn.dataset.skala));
    });
  });

  // restore
  try {
    const saved = localStorage.getItem('padisehat_tanggal_tanam');
    const savedTarget = localStorage.getItem('padisehat_target_hasil');
    if(savedTarget) targetSelect.value = savedTarget;
    if(saved) { tanggalInput.value = saved; }
  } catch(e) {}

  renderSchedule();

  // sumber
  if (bwdData && bwdData.sumber) {
    sumberEl.innerHTML = (bwdData.sumber || []).map(s => {
      const judul = esc(s.judul || 'Sumber');
      const penerbit = esc(s.penerbit || '');
      const tahun = s.tahun ? ` (${esc(String(s.tahun))})` : '';
      const url = s.url ? `<br><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer" style="color:var(--water-blue);text-decoration:underline">Buka sumber</a>` : '';
      return `<li>${judul}${penerbit ? ' — ' + penerbit : ''}${tahun}${url}</li>`;
    }).join('') || '<li>Sumber tidak tersedia.</li>';
  } else {
    sumberEl.innerHTML = '<li>Sumber tidak bisa dimuat.</li>';
  }
})();
  // Riwayat catatan
  const daftarCatatan = document.getElementById('daftar-catatan');
  const statusCatatan = document.getElementById('catatan-status');
  const btnEkspor = document.getElementById('btn-ekspor-catatan');
  const btnHapusSemua = document.getElementById('btn-hapus-semua');

  function renderCatatan(){
    if(!daftarCatatan || !window.PadiSehatCatatan) return;
    const items = window.PadiSehatCatatan.baca();
    if(!items.length){
      daftarCatatan.innerHTML = '<div class="schedule-item"><div><h3>Belum ada catatan</h3><p>Hasil pemeriksaan yang Anda simpan akan muncul di sini.</p></div></div>';
      return;
    }
    daftarCatatan.innerHTML = items.map(it => `
      <div class="schedule-item" style="justify-content:space-between;gap:12px">
        <div>
          <div class="schedule-date" style="min-width:0">${new Date(it.waktu).toLocaleString('id-ID')}</div>
          <h3 style="margin-top:4px">${(it.masalah||'-').replace(/[&<>"]/g,'')}</h3>
          <p>Keyakinan: ${(it.keyakinan||'-').replace(/[&<>"]/g,'')}. ${(it.ringkasan||'').replace(/[&<>"]/g,'')}</p>
        </div>
        <button type="button" class="btn btn-outline" data-hapus="${it.id}" style="min-height:48px;padding:10px 16px">Hapus</button>
      </div>`).join('');
    daftarCatatan.querySelectorAll('[data-hapus]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.PadiSehatCatatan.hapus(btn.getAttribute('data-hapus'));
        renderCatatan();
        if(statusCatatan) statusCatatan.textContent = 'Catatan dihapus.';
      });
    });
  }

  if(btnEkspor) btnEkspor.addEventListener('click', () => {
    if(!window.PadiSehatCatatan) return;
    const text = window.PadiSehatCatatan.ekspor();
    const blob = new Blob([text], {type:'text/plain;charset=utf-8'});
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'catatan-sawah-padisehat.txt';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(()=>URL.revokeObjectURL(a.href), 1000);
    if(statusCatatan) statusCatatan.textContent = 'Catatan diekspor sebagai file teks.';
  });

  if(btnHapusSemua) btnHapusSemua.addEventListener('click', () => {
    if(!window.PadiSehatCatatan) return;
    if(!confirm('Hapus semua catatan sawah di perangkat ini?')) return;
    window.PadiSehatCatatan.hapusSemua();
    renderCatatan();
    if(statusCatatan) statusCatatan.textContent = 'Semua catatan dihapus.';
  });

  renderCatatan();
