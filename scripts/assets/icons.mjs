import sharp from 'sharp';
import fs from 'node:fs';
const svg = fs.readFileSync('public/icons/logo.svg');
await sharp(svg).resize(192, 192).png().toFile('public/icons/icon-192.png');
await sharp(svg).resize(512, 512).png().toFile('public/icons/icon-512.png');
// maskable: full-bleed background with the mark inside the 80% safe zone
const inner = await sharp(svg).resize(360, 360).png().toBuffer();
await sharp({ create: { width: 512, height: 512, channels: 4, background: '#1B5E20' } }).composite([{ input: inner, left: 76, top: 76 }]).png().toFile('public/icons/icon-maskable-512.png');
console.log('icons ok');
