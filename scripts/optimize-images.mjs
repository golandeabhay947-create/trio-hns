import { readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const optimizationTargets = [
  {
    directory: 'public/assets/images/modules/cards',
    maxWidth: 1280,
    quality: 82,
  },
  {
    directory: 'public/assets/images/hero',
    maxWidth: 960,
    quality: 84,
  },
];

const formatBytes = (value) => `${(value / 1024).toFixed(1)} KB`;

let originalBytes = 0;
let optimizedBytes = 0;
let convertedFiles = 0;

for (const target of optimizationTargets) {
  const directory = path.join(projectRoot, target.directory);
  const files = (await readdir(directory)).filter((file) => /\.(png|jpe?g)$/i.test(file));

  for (const file of files) {
    const source = path.join(directory, file);
    const destination = path.join(directory, `${path.parse(file).name}.webp`);
    const sourceStats = await stat(source);

    await sharp(source)
      .rotate()
      .resize({ width: target.maxWidth, withoutEnlargement: true })
      .webp({ quality: target.quality, effort: 6, smartSubsample: true })
      .toFile(destination);

    const destinationStats = await stat(destination);
    originalBytes += sourceStats.size;
    optimizedBytes += destinationStats.size;
    convertedFiles += 1;
    console.log(`${path.relative(projectRoot, source)} → ${path.relative(projectRoot, destination)} (${formatBytes(sourceStats.size)} → ${formatBytes(destinationStats.size)})`);
  }
}

const savedBytes = originalBytes - optimizedBytes;
console.log(`\nOptimized ${convertedFiles} image(s): ${formatBytes(originalBytes)} → ${formatBytes(optimizedBytes)} (${formatBytes(savedBytes)} saved, ${(savedBytes / originalBytes * 100).toFixed(1)}% smaller).`);
