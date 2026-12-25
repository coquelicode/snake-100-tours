// Le même jeu de départ, mais avec cinq notes précises : une note par tour.
// Utilisation :  node scripts/cinq-notes.mjs
// Il faut Node.js et Claude Code, avec un compte connecté.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// Les notes sont lues dans donnees/cinq-notes.json. Changez-les pour essayer les vôtres.
const MODELE = 'claude-opus-5-6';
const EFFORT = 'medium';

const RACINE   = path.join(import.meta.dirname, '..');
const NOTES    = JSON.parse(fs.readFileSync(path.join(RACINE, 'donnees', 'cinq-notes.json'), 'utf8')).map(n => n.note);
const BUT      = NOTES.length;
const RESULTAT = path.join(RACINE, 'mes-notes');         // une copie du jeu par tour, et le journal
const JOURNAL  = path.join(RESULTAT, 'journal.jsonl');
const ATELIER  = path.join(os.homedir(), 'snake-5-notes');   // Claude travaille ici et ne voit rien d'autre
const JEU      = path.join(ATELIER, 'index.html');
const copie    = n => path.join(RESULTAT, String(n).padStart(3, '0') + '.html');

fs.mkdirSync(RESULTAT, { recursive: true });
fs.mkdirSync(ATELIER, { recursive: true });
if (!fs.existsSync(copie(0))) fs.copyFileSync(path.join(RACINE, 'depart', 'index.html'), copie(0));

// Retrouve le dernier tour terminé
let tour = 0;
while (fs.existsSync(copie(tour + 1))) tour++;

while (tour < BUT) {
  const n = tour + 1;
  const demande = NOTES[tour];
  fs.copyFileSync(copie(tour), JEU);                     // on repart du jeu du tour précédent
  console.log(`Tour ${n}/${BUT}...`);
  const debut = Date.now();

  // Chaque tour est une NOUVELLE session : Claude ne se souvient de rien, il voit seulement le fichier.
  // --safe-mode : sans CLAUDE.md, sans compétences, sans extensions
  // --tools     : lire et écrire des fichiers, rien d'autre. Il ne peut donc pas lancer le jeu.
  const r = spawnSync(
    `claude -p --safe-mode --model ${MODELE} --effort ${EFFORT}` +
    ' --tools "Read,Edit,Write,Glob,Grep" --permission-mode acceptEdits' +
    ' --no-session-persistence --output-format json',
    { cwd: ATELIER, input: demande, shell: true, encoding: 'utf8', maxBuffer: 1e8,
      env: { ...process.env, CLAUDE_CODE_DISABLE_AUTO_MEMORY: '1' } });

  let reponse;
  try {
    reponse = JSON.parse(r.stdout);
    if (Array.isArray(reponse)) reponse = reponse.findLast(m => m.type === 'result');
  } catch { reponse = null; }
  // Limite atteinte, compte non connecté ou réponse incomplète : le tour ne compte pas
  if (!reponse || reponse.is_error || r.status !== 0 || !reponse.result || reponse.total_cost_usd === undefined) {
    console.log('ARRÊT. Ce tour ne compte pas. Raison :', reponse?.result || r.stderr || r.stdout);
    console.log('Relancez la même commande pour reprendre ici.');
    process.exit(1);
  }

  const code = fs.readFileSync(JEU, 'utf8');
  const ligne = {
    tour: n,
    note: demande,
    lignes: code.split('\n').length,
    minutes: +((Date.now() - debut) / 60000).toFixed(2),
    cout_usd: +reponse.total_cost_usd.toFixed(3),        // estimation au tarif de l'API, pas une facture
    modele: Object.keys(reponse.modelUsage ?? {}).join('+'),
    reponse: reponse.result
  };
  fs.appendFileSync(JOURNAL, JSON.stringify(ligne) + '\n');
  fs.writeFileSync(copie(n), code);
  console.log(`  ${ligne.lignes} lignes · ${ligne.minutes} min · ${ligne.cout_usd} $`);
  tour = n;
}
console.log(`\nTerminé : ${tour} tours. Les jeux sont dans le dossier « mes-notes ».`);
