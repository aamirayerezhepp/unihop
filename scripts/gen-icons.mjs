// Site icons: node scripts/gen-icons.mjs
//  • public/favicon-32.png — from public/favicon.svg (the "jump" mark of the logo on yellow)
//  • public/apple-touch-icon.png — 180×180, Қоян on yellow
// The link-preview picture public/og.png (1200×630, Unbounded font) is drawn separately — see README "Превью ссылок".
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';

const p = rel => fileURLToPath(new URL(rel, import.meta.url));
await sharp(p('../public/favicon.svg'), {density:384}).resize(32, 32).png({compressionLevel:9}).toFile(p('../public/favicon-32.png'));
const koyan = await sharp(p('../src/assets/koyan/koyan-joy.png')).resize(150, 150).toBuffer();
await sharp({create:{width:180, height:180, channels:4, background:'#FFD23F'}})
  .composite([{input:koyan, top:18, left:15}]).png({compressionLevel:9}).toFile(p('../public/apple-touch-icon.png'));
console.log('favicon-32.png, apple-touch-icon.png');
