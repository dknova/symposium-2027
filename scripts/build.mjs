import fs from 'node:fs';
import path from 'node:path';
import { build } from 'vite';

const root = process.cwd();
const src = path.join(root, 'src');
const dist = path.join(root, 'dist');

// Assemble index.html from the template and its component includes.
let html = fs.readFileSync(path.join(src, 'index.template.html'), 'utf8');

while (html.includes('<!-- @include')) {
  html = html.replace(/<!-- @include (.+?) -->/g, (_, relativePath) => {
    const file = path.join(src, relativePath.trim());

    if (!fs.existsSync(file)) {
      throw new Error(`Missing include file: ${relativePath}`);
    }

    return fs.readFileSync(file, 'utf8').trimEnd();
  });
}

fs.writeFileSync(path.join(src, 'index.html'), html, 'utf8');
console.log('Created src/index.html');

// Build the website with Vite.
await build({
  configFile: false,
  root: src,
  build: {
    outDir: dist,
    emptyOutDir: true
  }
});

// Copy the JavaScript and CSS source folders into dist.
fs.cpSync(path.join(src, 'js'), path.join(dist, 'js'), { recursive: true });
fs.cpSync(path.join(src, 'css'), path.join(dist, 'css'), { recursive: true });

// Generate the standalone HTML after Vite has finished clearing dist.
let standalone = fs.readFileSync(path.join(src, 'index.html'), 'utf8');

standalone = standalone.replace(
  /<link\s+rel="stylesheet"\s+href="(css\/[^"]+)"\s*\/?>/g,
  (_, relativePath) =>
    `<style>\n${fs.readFileSync(path.join(src, relativePath), 'utf8')}\n</style>`
);

standalone = standalone.replace(
  /<script\s+src="(js\/[^"]+)"\s*><\/script>/g,
  (_, relativePath) =>
    `<script>\n${fs.readFileSync(path.join(src, relativePath), 'utf8')}\n</script>`
);

fs.writeFileSync(
  path.join(dist, 'symposium-2027.html'),
  standalone,
  'utf8'
);

console.log('Copied JS and CSS files and created dist/symposium-2027.html');
console.log('Build completed successfully.');
