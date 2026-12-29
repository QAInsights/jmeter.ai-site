import { createCanvas, loadImage } from '@napi-rs/canvas';
import fs from 'fs';
import path from 'path';

const outputDirectory = path.join(process.cwd(), 'public');
const sourcePath = path.join(process.cwd(), 'src', 'assets', 'feather-wand.png');

async function loadMark() {
  const image = await loadImage(sourcePath);
  const canvas = createCanvas(image.width, image.height);
  const ctx = canvas.getContext('2d');
  ctx.drawImage(image, 0, 0);
  const { data, width, height } = ctx.getImageData(0, 0, image.width, image.height);

  let left = width;
  let top = height;
  let right = -1;
  let bottom = -1;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (data[(y * width + x) * 4 + 3] > 8) {
        left = Math.min(left, x);
        top = Math.min(top, y);
        right = Math.max(right, x);
        bottom = Math.max(bottom, y);
      }
    }
  }

  return {
    image,
    sx: left,
    sy: top,
    sw: right - left + 1,
    sh: bottom - top + 1
  };
}

function drawMark(ctx, mark, size, targetSize) {
  const scale = targetSize / Math.max(mark.sw, mark.sh);
  const width = mark.sw * scale;
  const height = mark.sh * scale;
  const x = (size - width) / 2;
  const y = (size - height) / 2;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(mark.image, mark.sx, mark.sy, mark.sw, mark.sh, x, y, width, height);
}

function drawTransparentMark(mark, size) {
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');
  drawMark(ctx, mark, size, size * 0.9);
  return canvas;
}

function drawIcon(mark, size, { maskable = false } = {}) {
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

  drawMark(ctx, mark, size, size * (maskable ? 0.56 : 0.74));
  return canvas;
}

async function encodePng(mark, size, options) {
  const canvas = drawIcon(mark, size, options);
  return canvas.encode('png');
}

async function writePng(mark, fileName, size, options) {
  const buffer = await encodePng(mark, size, options);
  fs.writeFileSync(path.join(outputDirectory, fileName), buffer);
  return buffer;
}

async function writeTransparentPng(mark, fileName, size) {
  const canvas = drawTransparentMark(mark, size);
  const buffer = await canvas.encode('png');
  fs.writeFileSync(path.join(outputDirectory, fileName), buffer);
  return buffer;
}

function writeIco(buffers, sizes) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(buffers.length, 4);

  const directoryLength = buffers.length * 16;
  let offset = header.length + directoryLength;
  const entries = buffers.map((buffer, index) => {
    const entry = Buffer.alloc(16);
    const size = sizes[index];
    entry.writeUInt8(size === 256 ? 0 : size, 0);
    entry.writeUInt8(size === 256 ? 0 : size, 1);
    entry.writeUInt8(0, 2);
    entry.writeUInt8(0, 3);
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(buffer.length, 8);
    entry.writeUInt32LE(offset, 12);
    offset += buffer.length;
    return entry;
  });

  fs.writeFileSync(path.join(outputDirectory, 'favicon.ico'), Buffer.concat([header, ...entries, ...buffers]));
}

async function writeHeaderMark(mark) {
  const canvas = drawTransparentMark(mark, 256);
  const buffer = await canvas.encode('webp', 92);
  const imagesDirectory = path.join(outputDirectory, 'images');
  fs.mkdirSync(imagesDirectory, { recursive: true });
  fs.writeFileSync(path.join(imagesDirectory, 'feather-wand.webp'), buffer);
}

async function writeSvgFavicon(mark) {
  const canvas = drawIcon(mark, 128);
  const buffer = await canvas.encode('png');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">\n  <image width="128" height="128" href="data:image/png;base64,${buffer.toString('base64')}"/>\n</svg>\n`;
  fs.writeFileSync(path.join(outputDirectory, 'favicon.svg'), svg);
}

async function main() {
  const mark = await loadMark();
  const faviconSizes = [16, 32, 48];
  const faviconBuffers = [];

  for (const size of faviconSizes) {
    const buffer = await encodePng(mark, size);
    if (size !== 48) {
      fs.writeFileSync(path.join(outputDirectory, `favicon-${size}x${size}.png`), buffer);
    }
    faviconBuffers.push(buffer);
  }
  writeIco(faviconBuffers, faviconSizes);
  await writeHeaderMark(mark);

  await Promise.all([
    writePng(mark, 'apple-touch-icon.png', 180),
    writeTransparentPng(mark, 'icon-192.png', 192),
    writeTransparentPng(mark, 'icon-512.png', 512),
    writePng(mark, 'icon-maskable-512.png', 512, { maskable: true }),
    writeSvgFavicon(mark)
  ]);

  console.log('Generated favicon and app icon assets in public/.');
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
