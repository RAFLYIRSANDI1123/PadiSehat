import sharp from 'sharp';
import fs from 'fs';

const src = 'assets/Logo-PadiSehat/logo_padisehat.jpeg';
const badgeWidth = 300;
const badgeHeight = 90;
const badgeBg = { r: 246, g: 248, b: 244, alpha: 1 }; // --surface-light #F6F8F4

// Trim logo and resize for badge
let logoBuf = await sharp(src)
  .trim({ threshold: 12 })
  .resize({ width: 260, withoutEnlargement: true })
  .toBuffer();

// Create badge background and composite logo
const badge = await sharp({
  create: {
    width: badgeWidth,
    height: badgeHeight,
    channels: 4,
    background: badgeBg
  }
})
  .composite([{
    input: logoBuf,
    gravity: 'center'
  }])
  .png()
  .toFile('assets/images/logo-footer-badge.png');

console.log('Created logo-footer-badge.png:', Math.round(fs.statSync('assets/images/logo-footer-badge.png').size / 1024), 'KB');
