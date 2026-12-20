// Runs before the production build: refuses to publish placeholder text or a missing CV.
import { existsSync } from 'node:fs';
import { SITE } from '../src/site.config.ts';
import { findPlaceholders } from '../src/lib/placeholders.ts';

const problems = findPlaceholders(SITE).map((key) => `Fill in "${key}" in src/site.config.ts`);
if (!existsSync(new URL('../public/cv.pdf', import.meta.url))) problems.push('Add your CV as public/cv.pdf');

if (problems.length > 0) {
  for (const problem of problems) console.error(problem);
  process.exit(1);
}
