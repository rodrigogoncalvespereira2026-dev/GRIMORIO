import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';

const BOLT = 'M13 2 3 14h9l-1 8 10-12h-9l1-8z';

const defs = `
  <defs>
    <radialGradient id="leather" cx="36%" cy="26%" r="92%">
      <stop offset="0" stop-color="#7d3425"/>
      <stop offset="0.42" stop-color="#4d1812"/>
      <stop offset="1" stop-color="#190504"/>
    </radialGradient>
    <radialGradient id="vignette" cx="76%" cy="86%" r="62%">
      <stop offset="0" stop-color="#000000" stop-opacity="0.55"/>
      <stop offset="1" stop-color="#000000" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="aura" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#f7c878" stop-opacity="0.26"/>
      <stop offset="0.55" stop-color="#c88a3a" stop-opacity="0.08"/>
      <stop offset="1" stop-color="#000000" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fbefc8"/>
      <stop offset="0.28" stop-color="#e6c37c"/>
      <stop offset="0.52" stop-color="#a4772f"/>
      <stop offset="0.74" stop-color="#f2d99d"/>
      <stop offset="1" stop-color="#6c4816"/>
    </linearGradient>
  </defs>
`;

const leatherField = `
  <rect width="1024" height="1024" fill="url(#leather)"/>
  <rect width="1024" height="1024" fill="url(#vignette)"/>
  <circle cx="512" cy="512" r="392" fill="url(#aura)"/>
`;

const emblem = (scale = 1) => `
  <g transform="translate(512 512) scale(${scale}) translate(-512 -512)">
    <circle cx="512" cy="512" r="332" fill="none" stroke="#d8ae67" stroke-opacity="0.62" stroke-width="5"/>
    <circle cx="512" cy="512" r="306" fill="none" stroke="#d8ae67" stroke-opacity="0.3" stroke-width="2" stroke-dasharray="2 15"/>
    <path d="${BOLT}" transform="translate(512 512) scale(15.4) translate(-12 -12)"
      fill="url(#gold)" stroke="#4b2f0b" stroke-width="0.25"/>
  </g>
`;

const icon = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  ${defs}
  ${leatherField}
  ${emblem(1)}
  <rect x="30" y="30" width="964" height="964" rx="210" fill="none"
    stroke="#f2d99d" stroke-opacity="0.12" stroke-width="2"/>
</svg>`;

const foreground = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  ${defs}
  ${emblem(0.84)}
</svg>`;

const background = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  ${defs}
  ${leatherField}
</svg>`;

const splash = `<svg xmlns="http://www.w3.org/2000/svg" width="2732" height="2732" viewBox="0 0 2732 2732">
  ${defs}
  <rect width="2732" height="2732" fill="#07050a"/>
  <circle cx="1366" cy="1366" r="760" fill="url(#aura)"/>
  <g transform="translate(1366 1366) scale(1.55) translate(-512 -512)">
    <circle cx="512" cy="512" r="332" fill="none" stroke="#d8ae67" stroke-opacity="0.55" stroke-width="4"/>
    <circle cx="512" cy="512" r="306" fill="none" stroke="#d8ae67" stroke-opacity="0.26" stroke-width="1.6" stroke-dasharray="2 15"/>
    <path d="${BOLT}" transform="translate(512 512) scale(15.4) translate(-12 -12)"
      fill="url(#gold)" stroke="#4b2f0b" stroke-width="0.25"/>
  </g>
</svg>`;

await mkdir('assets', { recursive: true });

await sharp(Buffer.from(icon)).png().toFile('assets/icon-only.png');
await sharp(Buffer.from(foreground)).png().toFile('assets/icon-foreground.png');
await sharp(Buffer.from(background)).png().toFile('assets/icon-background.png');
await sharp(Buffer.from(splash)).png().toFile('assets/splash.png');
await sharp(Buffer.from(splash)).png().toFile('assets/splash-dark.png');

console.log('Assets gerados em assets/: icon-only, icon-foreground, icon-background, splash, splash-dark');
