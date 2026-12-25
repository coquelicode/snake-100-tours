// L'expérience des 100 tours : la même demande, encore et encore.
// Utilisation :  node scripts/tours.mjs 10    -> joue les tours jusqu'au 10e, puis s'arrête
//                node scripts/tours.mjs 100   -> reprend là où on en était, jusqu'au 100e
// Il faut Node.js et Claude Code, avec un compte connecté. Attention : 100 tours consomment beaucoup.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// ---- Réglages (à ne pas changer en cours d'expérience) ----
const DEMANDE_1 = 'Améliore ce jeu de snake.';
const CHANGEMENT = 38;                                   // à partir de ce tour, la deuxième demande
const DEMANDE_2 = "Regarde d'abord le jeu, puis innove. Pense à l'expérience du joueur et sors des sentiers battus. " +
  'Fais un seul changement audacieux qui améliore le jeu ou son apparence, pas une petite retouche. ' +
  'Utilise tous les outils dont tu disposes. Tu dois livrer un changement à chaque fois.';
const MODELE = 'claude-opus-5-6';
const EFFORT = 'medium';

const BUT      = Number(process.argv[2]);
const RACINE   = path.join(import.meta.dirname, '..');
const RESULTAT = path.join(RACINE, 'mon-essai');         // une copie du jeu par tour, et le journal
const JOURNAL  = path.join(RESULTAT, 'journal.jsonl');
const ATELIER  = path.join(os.homedir(), 'snake-100');   // Claude travaille ici et ne voit rien d'autre
const JEU      = path.join(ATELIER, 'index.html');
const copie    = n => path.join(RESULTAT, String(n).padStart(3, '0') + '.html');

if (!Number.isInteger(BUT) || BUT < 1) {
  console.log("Jusqu'à quel tour ? Exemple : node scripts/tours.mjs 10");
  process.exit(1);
}

fs.mkdirSync(RESULTAT, { recursive: true });
fs.mkdirSync(ATELIER, { recursive: true });
if (!fs.existsSync(copie(0))) fs.copyFileSync(path.join(RACINE, 'depart', 'index.html'), copie(0));

// Retrouve le dernier tour terminé
let tour = 0;
while (fs.existsSync(copie(tour + 1))) tour++;

while (tour < BUT) {
  const n = tour + 1;
  const demande = n >= CHANGEMENT ? DEMANDE_2 : DEMANDE_1;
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
    demande: n >= CHANGEMENT ? 2 : 1,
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
console.log(`\nTerminé : ${tour} tours. Les jeux sont dans le dossier « mon-essai ».`);
