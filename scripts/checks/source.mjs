// Compiles every component, including ones no route imports, and fails on any Svelte
// compiler warning (a11y, unused selectors, undeclared names). `vite build` only prints those.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { compile } from 'svelte/compiler';
import { report } from './lib.mjs';

const problems = [];
const files = readdirSync('src', { recursive: true }).filter((f) => f.endsWith('.svelte'));
for (const file of files) {
	const filename = join('src', file);
	try {
		const { warnings } = compile(readFileSync(filename, 'utf8'), { filename });
		for (const w of warnings) problems.push(`${filename}:${w.start?.line ?? 1} ${w.code}: ${w.message}`);
	} catch (e) {
		problems.push(`${filename}:${e.start?.line ?? 1} ${e.message}`);
	}
}
if (!files.length) problems.push('no components found under src/');
report('source', `${files.length} components`, problems);
