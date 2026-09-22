// Build-time only. Install marked@14.1.0 in a temporary tools directory and set
// MARKED_MODULE to its absolute lib/marked.esm.js path. No runtime dependency.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { marked } = await import(pathToFileURL(process.env.MARKED_MODULE).href);
const names = ['prvis-page-design-standard', 'soc2-editor', 'soc2-client-execution-inventory', 'gdpr-editor', 'common-controls', 'candidate-common-tasks'];
const pages = {};
for (const name of names) {
  const source = fs.readFileSync(path.join(root, 'docs', name + '.md'), 'utf8');
  let html = marked.parse(source);
  const sections = [];
  html = html.replace(/<h2>(.*?)<\/h2>/g, (_, title) => {
    const id = 'section-' + (sections.length + 1);
    sections.push({ id, title });
    return `<h2 id="${id}">${title}</h2>`;
  });
  for (const target of names) html = html.replaceAll(`href="${target}.md"`, `href="/global-admin/design-standard?doc=${target}"`);
  pages[name] = { html, sections };
}
fs.writeFileSync(path.join(root, 'app/lib/design-standard/content.json'), JSON.stringify(pages, null, 2) + '\n');
