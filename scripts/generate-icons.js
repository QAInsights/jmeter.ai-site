import { createCanvas } from '@napi-rs/canvas';
import fs from 'fs';
import path from 'path';

const outputDirectory = path.join(process.cwd(), 'public');

function drawIcon(size, { maskable = false } = {}) {
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');
  const inset = maskable ? size * 0.1 : 0;
  const radius = size * 0.22;

  ctx.fillStyle = '#02102f';
  ctx.fillRect(0, 0, size, size);
  ctx.beginPath();
  ctx.roundRect(inset, inset, size - inset * 2, size - inset * 2, radius);
  ctx.fillStyle = '#0a1845';
  ctx.fill();

  const scale = (size * (maskable ? 0.64 : 0.78)) / 32;
  const x = size * (maskable ? 0.18 : 0.11);
  const y = size * (maskable ? 0.18 : 0.11);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#fdd2c7';
  ctx.beginPath();
  ctx.moveTo(5.5, 23.3);
  ctx.quadraticCurveTo(5, 18, 7.7, 13);
  ctx.lineTo(8.5, 16);
  ctx.lineTo(10.2, 9.6);
  ctx.bezierCurveTo(14.6, 4.1, 22.6, 1.4, 30.6, 1);
  ctx.quadraticCurveTo(30, 8.2, 27, 13.1);
  ctx.lineTo(20, 15.6);
  ctx.lineTo(25.1, 15.5);
  ctx.quadraticCurveTo(23.2, 18.6, 20.6, 20.2);
  ctx.lineTo(14.2, 21.2);
  ctx.lineTo(17.8, 22);
  ctx.quadraticCurveTo(13.6, 24.5, 8.6, 24.2);
  ctx.quadraticCurveTo(15, 14.7, 25.1, 5.9);
  ctx.quadraticCurveTo(13.1, 13.4, 3.3, 30.7);
  ctx.lineTo(1, 29.5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  return canvas;
}

async function writePng(fileName, size, options) {
  const canvas = drawIcon(size, options);
  const buffer = await canvas.encode('png');
  fs.writeFileSync(path.join(outputDirectory, fileName), buffer);
}

async function main() {
  await Promise.all([
    writePng('favicon-16x16.png', 16),
    writePng('favicon-32x32.png', 32),
    writePng('apple-touch-icon.png', 180),
    writePng('icon-192.png', 192),
    writePng('icon-512.png', 512),
    writePng('icon-maskable-512.png', 512, { maskable: true })
  ]);

  console.log('Generated favicon and app icon assets in public/.');
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
