import { createCanvas, loadImage } from '@napi-rs/canvas';
import { writeFile } from 'node:fs/promises';

const canvas = createCanvas(1200, 630);
const ctx = canvas.getContext('2d');
const font = '"DejaVu Sans", sans-serif';

ctx.fillStyle = '#02102f';
ctx.fillRect(0, 0, canvas.width, canvas.height);

const mark = await loadImage(new URL('../public/icon-192.png', import.meta.url).pathname);
ctx.drawImage(mark, 64, 64, 88, 88);
ctx.fillStyle = '#f6f9ff';
ctx.font = `bold 38px ${font}`;
ctx.fillText('JMeter.AI', 172, 120);

ctx.fillStyle = '#64c5fc';
ctx.fillRect(72, 208, 72, 4);
ctx.fillStyle = '#f6f9ff';
ctx.font = `bold 76px ${font}`;
ctx.fillText('JMeter AI Agent', 64, 322);
ctx.fillText('Plugins & testing tools', 64, 418);

ctx.fillStyle = '#d6e5fb';
ctx.font = `30px ${font}`;
ctx.fillText('Feather Wand · Calculators · Practical guides', 72, 518);

const output = new URL('../public/og.png', import.meta.url);
await writeFile(output, await canvas.encode('png'));
console.log(`OG image generated: ${output.pathname}`);
