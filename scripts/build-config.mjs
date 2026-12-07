// Reads .env and writes js/config.js so the static site can use the settings.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

// .env (on your computer) or .env.example; on Vercel the real values come from Project → Environment Variables
const file = existsSync('.env') ? '.env' : '.env.example';
const env = {};
for (const line of readFileSync(file, 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
  if (!m) continue;
  env[m[1]] = m[2].replace(/^["']|["']$/g, '');
}
// environment variables (Vercel, or the Supabase integration) win over the file
const pe = process.env;
for (const k of ['SITE_TITLE', 'AUTHOR_NAME', 'CLASS_NAME', 'SCHOOL_NAME', 'TEACHER_NAME', 'MAP_PLACES', 'SUPABASE_URL', 'SUPABASE_ANON_KEY']) if (pe[k]) env[k] = pe[k];
env.SUPABASE_URL = env.SUPABASE_URL || pe.NEXT_PUBLIC_SUPABASE_URL || '';
env.SUPABASE_ANON_KEY = env.SUPABASE_ANON_KEY || pe.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const cfg = {
  siteTitle: env.SITE_TITLE || 'Triangle Centres Lab',
  authorName: env.AUTHOR_NAME || '',
  className: env.CLASS_NAME || '',
  schoolName: env.SCHOOL_NAME || '',
  teacherName: env.TEACHER_NAME || '',
  supabaseUrl: env.SUPABASE_URL || '',
  supabaseAnonKey: env.SUPABASE_ANON_KEY || '',  // public "anon" key: safe in the browser, protected by row level security
  mapPlaces: (env.MAP_PLACES || 'School,Home,Mall').split(',').map(s => s.trim()).filter(Boolean).slice(0, 3)
};
while (cfg.mapPlaces.length < 3) cfg.mapPlaces.push('Place ' + (cfg.mapPlaces.length + 1));
writeFileSync('js/config.js', `/* AUTO-GENERATED from ${file} by \`npm run config\` (scripts/build-config.mjs).
   You can also edit it by hand. Do not put secrets here: this file is public. */
window.TL_CONFIG = ${JSON.stringify(cfg, null, 2)};
`);
console.log(`js/config.js written from ${file}`);
