(() => {
  const inputKamera = document.getElementById('input-kamera');
  const inputGaleri = document.getElementById('input-galeri');
  const preview = document.getElementById('preview-foto');
  const placeholder = document.getElementById('preview-placeholder');
  const statusEl = document.getElementById('status-foto');
  const statusWrap = document.getElementById('status-wrap');
  const errorEl = document.getElementById('pesan-error');
  const btnUlang = document.getElementById('btn-ulang');
  const btnGunakan = document.getElementById('btn-gunakan');
  const btnLanjut = document.getElementById('btn-lanjut-pertanyaan');
  const btnHapus = document.getElementById('btn-hapus-foto');
  const btnBukaKamera = document.getElementById('btn-buka-kamera');
  const btnGaleri = document.getElementById('btn-galeri');
  const metaEl = document.getElementById('meta-foto');
  const langkahInfo = document.getElementById('langkah-info');
  const teksLanjut = document.getElementById('teks-lanjut');

  // Kamera langsung di halaman
  const areaKamera = document.getElementById('area-kamera');
  const videoKamera = document.getElementById('video-kamera');
  const btnAmbilFoto = document.getElementById('btn-ambil-foto');
  const btnGantiKamera = document.getElementById('btn-ganti-kamera');
  const btnTutupKamera = document.getElementById('btn-tutup-kamera');

  let fotoDataUrl = null;
  let fotoNama = '';
  let currentStream = null;
  let facingMode = 'environment';

  function tampilkanError(pesan) {
    errorEl.textContent = pesan;
    errorEl.hidden = false;
  }
  // Ubah hanya teks tombol kirim agar ikon di dalamnya tidak hilang.
  function setLabelTombolKirim(teks) {
    const span = btnGunakan.querySelector('span');
    if (span) span.textContent = teks;
    else btnGunakan.textContent = teks;
  }
  function bersihkanError() {
    errorEl.textContent = '';
    errorEl.hidden = true;
  }
  function setStatus(pesan, tipe) {
    statusEl.textContent = pesan;
    statusWrap.hidden = !pesan;
    statusWrap.className = 'status-wrap ' + (tipe || 'status-netral');
  }
  function setMeta(pesan) {
    metaEl.textContent = pesan || '';
    metaEl.hidden = !pesan;
  }

  function resetFoto() {
    fotoDataUrl = null;
    fotoNama = '';
    stopKamera();
    preview.src = '';
    preview.hidden = true;
    placeholder.hidden = false;
    areaKamera.hidden = true;
    btnUlang.hidden = true;
    btnGunakan.disabled = true;
    btnGunakan.classList.add('is-disabled');
    setLabelTombolKirim('Kirim dan Scan Foto');
    if (btnLanjut) {
      btnLanjut.hidden = true;
      btnLanjut.classList.add('is-disabled');
      btnLanjut.setAttribute('aria-disabled', 'true');
      btnLanjut.setAttribute('tabindex', '-1');
    }
    if (btnHapus) btnHapus.hidden = true;
    if (teksLanjut) teksLanjut.textContent = 'Setelah foto siap, lanjut jawab pertanyaan singkat agar hasil lebih tepat. Anda juga bisa periksa manual tanpa foto.';
    try { sessionStorage.removeItem('padisehat_foto'); } catch(e) {}
    setStatus('Belum ada foto dipilih.', 'status-netral');
    setMeta('');
    bersihkanError();
    inputKamera.value = '';
    inputGaleri.value = '';
    langkahInfo.textContent = 'Langkah 1 dari 3 • Siapkan foto padi';
  }

  function bacaSebagaiDataURL(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error('Gagal membaca file.'));
      reader.readAsDataURL(file);
    });
  }

  function muatGambar(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Gambar tidak bisa dibuka.'));
      img.src = src;
    });
  }

  async function kompresFoto(file) {
    // Baca lalu gambar ulang ke canvas: mengecilkan ukuran dan menghapus metadata (termasuk lokasi EXIF).
    const dataUrl = await bacaSebagaiDataURL(file);
    const img = await muatGambar(dataUrl);
    const maxDim = 1600;
    let { width, height } = img;
    if (width > maxDim || height > maxDim) {
      const skala = Math.min(maxDim / width, maxDim / height);
      width = Math.round(width * skala);
      height = Math.round(height * skala);
    }
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);
    // JPEG untuk foto; kualitas 0.82 cukup jelas untuk gejala daun.
    let hasil = canvas.toDataURL('image/jpeg', 0.82);
    // Jika PNG transparan kecil, tetap pakai jpeg hasil canvas agar metadata hilang.
    return { dataUrl: hasil, width, height };
  }

  function ukuranPerkiraanKb(dataUrl) {
    // perkiraan kasar dari base64
    const base64 = (dataUrl.split(',')[1] || '').length;
    return Math.round((base64 * 3) / 4 / 1024);
  }

  async function tanganiFile(file, sumber) {
    bersihkanError();
    if (!file) return;
    if (!file.type || !file.type.startsWith('image/')) {
      tampilkanError('File yang dipilih bukan gambar. Silakan pilih foto padi dari kamera atau galeri.');
      return;
    }
    const batasMb = 15;
    if (file.size > batasMb * 1024 * 1024) {
      tampilkanError('Ukuran foto terlalu besar. Pilih foto lain yang lebih kecil dari 15 MB.');
      return;
    }
    setStatus('Menyiapkan foto...', 'status-netral');
    btnGunakan.disabled = true;
    btnGunakan.classList.add('is-disabled');
    try {
      const hasil = await kompresFoto(file);
      fotoDataUrl = hasil.dataUrl;
      fotoNama = file.name || 'foto-padi.jpg';
      preview.src = fotoDataUrl;
      preview.hidden = false;
      placeholder.hidden = true;
      btnUlang.hidden = false;
      btnGunakan.disabled = false;
      btnGunakan.classList.remove('is-disabled');
      if (btnLanjut) {
        btnLanjut.hidden = false;
        btnLanjut.classList.remove('is-disabled');
        btnLanjut.setAttribute('aria-disabled', 'false');
        btnLanjut.setAttribute('tabindex', '0');
      }
      if (btnHapus) btnHapus.hidden = false;
      const kb = ukuranPerkiraanKb(fotoDataUrl);
      setStatus('Foto siap dipakai. Periksa kembali apakah gejalanya terlihat jelas.', 'status-siap');
      setMeta('Ukuran siap kirim sekitar ' + kb + ' KB. Metadata lokasi dibersihkan saat foto disiapkan.');
      langkahInfo.textContent = 'Langkah 1 dari 3 • Foto siap diperiksa';
      // scroll preview into view on small screens
      if (window.matchMedia('(max-width: 768px)').matches) {
        preview.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
    } catch (err) {
      console.error(err);
      tampilkanError('Foto tidak bisa disiapkan. Coba pilih foto lain yang lebih jelas.');
      setStatus('Belum ada foto dipilih.', 'status-netral');
    }
  }

  // Kamera langsung di halaman: getUserMedia + preview video, bukan file explorer.
  function stopKamera() {
    if (currentStream) {
      currentStream.getTracks().forEach(t => t.stop());
      currentStream = null;
    }
    if (videoKamera) videoKamera.srcObject = null;
  }

  async function bukaKameraLive() {
    bersihkanError();
    // Kamera butuh konteks aman: localhost atau HTTPS.
    const aman = window.isSecureContext || location.hostname === 'localhost' || location.hostname === '127.0.0.1';
    if (!aman) {
      tampilkanError('Kamera butuh halaman yang aman (localhost atau HTTPS). Buka website ini dari localhost atau pakai tombol Pilih dari Galeri.');
      return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      tampilkanError('Browser ini tidak mendukung kamera langsung. Gunakan tombol Pilih dari Galeri atau Periksa Manual.');
      return;
    }
    try {
      stopKamera();
      currentStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: facingMode }, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false
      });
      videoKamera.srcObject = currentStream;
      placeholder.hidden = true;
      preview.hidden = true;
      areaKamera.hidden = false;
      btnBukaKamera.hidden = true;
      btnGaleri.hidden = true;
      setStatus('Kamera terbuka. Arahkan ke bagian padi yang bermasalah, lalu tekan Ambil Foto.', 'status-netral');
      // Tampilkan tombol Ganti Kamera hanya bila ada lebih dari satu kamera.
      try {
        const devices = await navigator.mediaDevices.enumerateDevices();
        const cams = devices.filter(d => d.kind === 'videoinput');
        btnGantiKamera.hidden = cams.length < 2;
      } catch (e) { btnGantiKamera.hidden = true; }
      langkahInfo.textContent = 'Langkah 1 dari 3 • Kamera terbuka';
    } catch (err) {
      let pesan = 'Kamera tidak bisa dibuka. Gunakan tombol Pilih dari Galeri atau Periksa Manual tanpa foto.';
      if (err && err.name === 'NotAllowedError') {
        pesan = 'Izin kamera ditolak. Klik ikon gembok di address bar browser, izinkan Kamera, lalu coba lagi. Anda juga bisa pakai tombol Pilih dari Galeri atau Periksa Manual.';
      } else if (err && err.name === 'NotFoundError') {
        pesan = 'Tidak ada kamera terdeteksi di perangkat ini. Gunakan tombol Pilih dari Galeri atau Periksa Manual tanpa foto.';
      } else if (err && err.name === 'NotReadableError') {
        pesan = 'Kamera sedang dipakai aplikasi lain. Tutup aplikasi kamera lain lalu coba lagi, atau pakai tombol Pilih dari Galeri.';
      }
      tampilkanError(pesan);
    }
  }

  function ambilFotoDariKamera() {
    if (!currentStream) return;
    const w = videoKamera.videoWidth || 1280;
    const h = videoKamera.videoHeight || 720;
    if (!w || !h) { tampilkanError('Kamera belum siap. Tunggu sebentar lalu coba Ambil Foto lagi.'); return; }
    // Kompres lewat canvas (maks 1600px, JPEG 0.82); canvas membuang metadata lokasi.
    const maxDim = 1600;
    let { width, height } = videoKamera;
    if (width > maxDim || height > maxDim) {
      const skala = Math.min(maxDim / width, maxDim / height);
      width = Math.round(width * skala);
      height = Math.round(height * skala);
    }
    const canvas = document.createElement('canvas');
    canvas.width = width; canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(videoKamera, 0, 0, width, height);
    fotoDataUrl = canvas.toDataURL('image/jpeg', 0.82);
    fotoNama = 'foto-kamera-' + Date.now() + '.jpg';
    stopKamera();
    areaKamera.hidden = true;
    btnBukaKamera.hidden = false;
    btnGaleri.hidden = false;
    preview.src = fotoDataUrl;
    preview.hidden = false;
    placeholder.hidden = true;
    btnUlang.hidden = false;
    btnGunakan.disabled = false;
    btnGunakan.classList.remove('is-disabled');
    setLabelTombolKirim('Kirim dan Scan Foto');
    if (btnLanjut) {
      btnLanjut.hidden = false;
      btnLanjut.classList.remove('is-disabled');
      btnLanjut.setAttribute('aria-disabled', 'false');
      btnLanjut.setAttribute('tabindex', '0');
    }
    if (btnHapus) btnHapus.hidden = false;
    const kb = ukuranPerkiraanKb(fotoDataUrl);
    setStatus('Foto dari kamera siap. Periksa apakah gejalanya terlihat jelas.', 'status-siap');
    setMeta('Ukuran siap kirim sekitar ' + kb + ' KB. Metadata lokasi dibersihkan saat foto disiapkan.');
    langkahInfo.textContent = 'Langkah 1 dari 3 • Foto kamera siap diperiksa';
  }

  function gantiKamera() {
    facingMode = facingMode === 'environment' ? 'user' : 'environment';
    bukaKameraLive();
  }

  function tutupKamera() {
    stopKamera();
    areaKamera.hidden = true;
    btnBukaKamera.hidden = false;
    btnGaleri.hidden = false;
    if (!fotoDataUrl) {
      placeholder.hidden = false;
      setStatus('Belum ada foto dipilih.', 'status-netral');
      langkahInfo.textContent = 'Langkah 1 dari 3 • Siapkan foto padi';
    } else {
      preview.hidden = false;
    }
  }

  btnBukaKamera.addEventListener('click', bukaKameraLive);
  btnAmbilFoto.addEventListener('click', ambilFotoDariKamera);
  btnGantiKamera.addEventListener('click', gantiKamera);
  btnTutupKamera.addEventListener('click', tutupKamera);

  inputKamera.addEventListener('change', (e) => tanganiFile(e.target.files && e.target.files[0], 'kamera'));
  inputGaleri.addEventListener('change', (e) => tanganiFile(e.target.files && e.target.files[0], 'galeri'));

  btnGaleri.addEventListener('click', () => { bersihkanError(); inputGaleri.click(); });
  btnUlang.addEventListener('click', resetFoto);
  if (btnHapus) btnHapus.addEventListener('click', () => { resetFoto(); setStatus('Foto dihapus dari perangkat ini.', 'status-netral'); });

  btnGunakan.addEventListener('click', async () => {
    if (!fotoDataUrl) return;
    const izin = !!(document.getElementById('izin-simpan-foto') && document.getElementById('izin-simpan-foto').checked);
    try {
      const payload = { dataUrl: fotoDataUrl, nama: fotoNama, waktu: new Date().toISOString(), simpanFoto: izin };
      sessionStorage.setItem('padisehat_foto', JSON.stringify(payload));
    } catch (e) {
      window.__padisehatFoto = { dataUrl: fotoDataUrl, nama: fotoNama, waktu: new Date().toISOString(), simpanFoto: izin };
    }
    btnGunakan.disabled = true;
    btnGunakan.classList.add('is-disabled');
    setLabelTombolKirim('Sedang mengirim foto...');
    setStatus('Foto sedang dikirim ke pemeriksaan AI. Tunggu sebentar.', 'status-netral');
    try {
      const resp = await fetch('/api/diagnosis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fotoBase64: (fotoDataUrl.split(',')[1] || ''),
          mimeType: 'image/jpeg',
          umurPadi: '', bagianTerserang: '', gejalaDipilih: [],
          penyebaran: '', kondisiAir: '', pupukTerakhir: '', obatTerakhir: '',
          simpanFoto: izin
        })
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data.ok) {
        throw new Error((data && data.error) || 'Pemeriksaan sedang tidak tersedia.');
      }
      setStatus('Pemeriksaan selesai. Membuka hasil...', 'status-siap');
      try { sessionStorage.setItem('padisehat_hasil', JSON.stringify(data)); } catch (e) {}
      window.location.href = 'periksa-manual.html?mode=foto&auto=1';
    } catch (err) {
      btnGunakan.disabled = false;
      btnGunakan.classList.remove('is-disabled');
      setLabelTombolKirim('Kirim dan Scan Foto');
      tampilkanError(err.message || 'Foto gagal dikirim. Coba lagi, atau gunakan Periksa Manual.');
      setStatus('Foto belum terkirim.', 'status-netral');
    }
  });

  // Jika datang dari beranda dengan ?sumber=galeri, buka galeri.
  const params = new URLSearchParams(window.location.search);
  if (params.get('sumber') === 'galeri') {
    // beri jeda kecil agar halaman siap
    setTimeout(() => { inputGaleri.click(); }, 250);
  }

  resetFoto();
})();