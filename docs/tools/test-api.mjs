import fs from 'node:fs';

async function testDiagnosis() {
  const payload = {
    fotoBase64: 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==' + 'A'.repeat(1000), 
    mimeType: 'image/png',
    umurPadi: '21-40',
    bagianTerserang: 'daun',
    gejalaDipilih: ['bercak-belah-ketupat'],
    penyebaran: 'menyebar',
    kondisiAir: 'normal',
    pupukTerakhir: 'npk',
    obatTerakhir: 'tidak',
    simpanFoto: false
  };

  try {
    const resp = await fetch('http://localhost:8123/api/diagnosis', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await resp.json();
    console.log('Status:', resp.status);
    console.log('Result:', JSON.stringify(data, null, 2));
  } catch (e) {
    console.error('Error:', e.message);
  }
}

testDiagnosis();
