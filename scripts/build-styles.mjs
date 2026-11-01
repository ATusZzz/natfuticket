import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import postcss from 'postcss';
import tailwind from 'tailwindcss';
import forms from '@tailwindcss/forms';
import containerQueries from '@tailwindcss/container-queries';
import { withTypography } from '../src/styles/typography.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export async function buildStyles() {
  const screens = JSON.parse(await fs.readFile(path.join(root, 'src/data/screens.json'), 'utf8'));
  await fs.mkdir(path.join(root, 'src/styles/generated'), { recursive: true });
  for (const { page, pageName } of screens) {
    const config = JSON.parse(
      await fs.readFile(path.join(root, 'src/styles/themes', page + '.json'), 'utf8'),
    );
    const sourceFile = path.join(root, 'src/styles/pages', page + '.css');
    const css = await fs.readFile(sourceFile, 'utf8');
    const result = await postcss([
      tailwind({
        ...withTypography(config),
        content: [
          path.join(root, 'src/pages', pageName, '**/*.jsx').replaceAll('\\', '/'),
          path.join(root, 'src/components/**/*.jsx').replaceAll('\\', '/'),
          path.join(root, 'src/hooks/**/*.{js,jsx}').replaceAll('\\', '/'),
          path.join(root, 'src/data/**/*.{js,json}').replaceAll('\\', '/'),
          path.join(root, 'design-reference', page, 'code.html').replaceAll('\\', '/'),
        ],
        plugins: [forms, containerQueries],
      }),
    ]).process(css, { from: sourceFile });
    const output = path.join(root, 'src/styles/generated', page + '.css');
    const previous = await fs.readFile(output, 'utf8').catch(() => null);
    if (previous !== result.css) await fs.writeFile(output, result.css);
  }
  console.log(`Compiled ${screens.length} screen themes.`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await buildStyles();
