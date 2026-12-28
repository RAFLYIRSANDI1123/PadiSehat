import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

const src = 'assets/Logo-PadiSehat/logo_padisehat.jpeg';
const outDir = 'assets/images';

async function createLogoVariants() {
  console.log('Creating logo variants from', src);
  
  // 1. Header logo (optimized, ~200px wide)
  await sharp(src)
    .resize(200, 200, { fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality: 85 })
    .toFile(path.join(outDir, 'logo-header.jpeg'));
  const headerStat = fs.statSync(path.join(outDir, 'logo-header.jpeg'));
  console.log('✓ logo-header.jpeg:', Math.round(headerStat.size / 1024), 'KB');

  // 2. Favicon 32x32
  await sharp(src)
    .resize(32, 32, { fit: 'cover' })
    .png()
    .toFile(path.join(outDir, 'favicon-32x32.png'));
  console.log('✓ favicon-32x32.png created');

  // 3. Apple touch icon 180x180
  await sharp(src)
    .resize(180, 180, { fit: 'cover' })
    .png()
    .toFile(path.join(outDir, 'apple-touch-icon.png'));
  console.log('✓ apple-touch-icon.png created');

  // 4. PWA manifest icons (192x192, 512x512)
  await sharp(src)
    .resize(192, 192, { fit: 'cover' })
    .png()
    .toFile(path.join(outDir, 'icon-192x192.png'));
  console.log('✓ icon-192x192.png created');

  await sharp(src)
    .resize(512, 512, { fit: 'cover' })
    .png()
    .toFile(path.join(outDir, 'icon-512x512.png'));
  console.log('✓ icon-512x512.png created');

  console.log('\nAll logo variants created in', outDir);
}

createLogoVariants().catch(console.error);
