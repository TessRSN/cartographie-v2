/**
 * Les textes publics modifiables (conditions de contribution, message de fermeture) dans les deux
 * langues : l'état public, la validation, l'enregistrement, la route du panneau et l'écran Réglages.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const { etatPublic, valider, ORIGINE, LIMITES } = require('../lib/reglages-site');
const { CLES } = require('../lib/reglages');
const { TEXTES, TEXTES_EN } = require('../public/js/texte.js');
const { banc, TESS, MAX } = require('./aides/banc-lot4c');
const { faussePage } = require('./aides/fausse-page');

const OUI = { CONTRIBUTIONS: 'oui', NOTION_DB_REGLAGES: 'base-reglages' };
const lus = (reglages) => ({ etat: 'lus', perime: false, reglages: Object.fromEntries(Object.entries(reglages).map(([cle, valeur]) => [cle, valeur && valeur.illisible ? { illisible: true } : { valeur, illisible: false }])) });
const RG = TEXTES.panneau.reglages;

// ─── L'état public ───
test('les textes anglais d\'origine sont ceux du jeu anglais, dans les mêmes limites que le français', () => {
  assert.equal(ORIGINE.conditionsEn, TEXTES_EN.contribuer.conditions);
  assert.equal(ORIGINE.messageFermeEn, TEXTES_EN.contribuer.fermees);
  assert.ok(ORIGINE.messageFermeEn.length > 20 && ORIGINE.messageFermeEn.length <= LIMITES.messageFerme);
  assert.ok(ORIGINE.conditionsEn.length > 40 && ORIGINE.conditionsEn.length <= LIMITES.conditions);
  assert.notEqual(ORIGINE.conditionsEn, ORIGINE.conditions);
  assert.deepEqual([CLES.messageFermeEn, CLES.conditionsEn], ['messageFermeEn', 'conditionsEn']);
  assert.deepEqual(LIMITES, { messageFerme: 300, conditions: 2000 }, 'les limites ne changent pas de forme');
});

test('ancien format : un réglage sans version anglaise reste valable ; français personnalisé sans anglais, l\'anglais sert le texte français en vigueur', () => {
  const ancien = etatPublic(lus({ contributionsOuvertes: false, messageFerme: 'De retour en janvier.', conditions: 'Mes conditions.' }), OUI);
  // Jamais l'anglais d'origine à la place d'un texte que l'équipe a réécrit : la personne accepterait un autre texte que celui en vigueur.
  assert.deepEqual(ancien, { ouvertes: false, source: 'panneau', message: 'De retour en janvier.', messageEn: 'De retour en janvier.', conditions: 'Mes conditions.', conditionsEn: 'Mes conditions.' });
  // Sans aucun réglage : les deux textes d'origine.
  const rien = etatPublic(lus({}), OUI);
  assert.deepEqual([rien.conditions, rien.conditionsEn, rien.message, rien.messageEn], [ORIGINE.conditions, ORIGINE.conditionsEn, null, null]);
});

test('version anglaise enregistrée : elle vaut pour l\'anglais, sans toucher au français', () => {
  const e = etatPublic(lus({ contributionsOuvertes: false, messageFerme: 'De retour en janvier.', messageFermeEn: 'Back in January.', conditions: 'Mes conditions.', conditionsEn: 'My terms.\n\nReally.' }), OUI);
  assert.deepEqual(e, { ouvertes: false, source: 'panneau', message: 'De retour en janvier.', messageEn: 'Back in January.', conditions: 'Mes conditions.', conditionsEn: 'My terms.\n\nReally.' });
  // L'anglais seul : le français reste celui d'origine.
  // Un seul des deux textes français personnalisé : chaque texte suit sa propre règle.
  const mixte = etatPublic(lus({ contributionsOuvertes: false, conditions: 'Mes conditions.' }), OUI);
  assert.deepEqual([mixte.message, mixte.messageEn, mixte.conditions, mixte.conditionsEn], [ORIGINE.messageFerme, ORIGINE.messageFermeEn, 'Mes conditions.', 'Mes conditions.']);
  // Le français enregistré tel qu'à l'origine, ou écarté parce qu'il ne vaut plus rien : c'est le français d'origine qui vaut, donc l'anglais d'origine.
  for (const francais of [ORIGINE.conditions, `  ${ORIGINE.conditions}  `, '', 12, { illisible: true }, 'x'.repeat(LIMITES.conditions + 1)]) {
    assert.equal(etatPublic(lus({ conditions: francais }), OUI).conditionsEn, ORIGINE.conditionsEn, JSON.stringify(francais).slice(0, 30));
  }
  // L'anglais d'origine enregistré exprès, à côté d'un français personnalisé : c'est lui qui vaut.
  assert.equal(etatPublic(lus({ conditions: 'Mes conditions.', conditionsEn: ORIGINE.conditionsEn }), OUI).conditionsEn, ORIGINE.conditionsEn);
  assert.equal(etatPublic(lus({ contributionsOuvertes: false, messageFerme: 'Pause.', messageFermeEn: ORIGINE.messageFermeEn }), OUI).messageEn, ORIGINE.messageFermeEn);
  // Une version anglaise enregistrée qui ne vaut plus rien, à côté d'un français personnalisé : le français, pas l'anglais d'origine.
  assert.equal(etatPublic(lus({ conditions: 'Mes conditions.', conditionsEn: 'y'.repeat(LIMITES.conditions + 1) }), OUI).conditionsEn, 'Mes conditions.');
  const seul = etatPublic(lus({ contributionsOuvertes: false, messageFermeEn: 'Back in January.', conditionsEn: 'My terms.' }), OUI);
  assert.deepEqual([seul.message, seul.messageEn, seul.conditions, seul.conditionsEn], [ORIGINE.messageFerme, 'Back in January.', ORIGINE.conditions, 'My terms.']);
  // Ouvert : pas de message, dans aucune langue ; les conditions anglaises valent toujours.
  const ouvert = etatPublic(lus({ contributionsOuvertes: true, messageFermeEn: 'Back in January.', conditionsEn: 'My terms.' }), OUI);
  assert.deepEqual([ouvert.message, ouvert.messageEn, ouvert.conditionsEn], [null, null, 'My terms.']);
});

test('version anglaise vide, illisible, trop longue ou d\'une autre nature : le texte anglais d\'origine', () => {
  for (const mauvais of ['', '   ', 12, null, ['a'], { illisible: true }, 'x'.repeat(LIMITES.messageFerme + 1)]) {
    assert.equal(etatPublic(lus({ contributionsOuvertes: false, messageFermeEn: mauvais }), OUI).messageEn, ORIGINE.messageFermeEn, JSON.stringify(mauvais).slice(0, 30));
  }
  for (const mauvais of ['', ' \n ', 12, null, { illisible: true }, 'x'.repeat(LIMITES.conditions + 1)]) {
    assert.equal(etatPublic(lus({ conditionsEn: mauvais }), OUI).conditionsEn, ORIGINE.conditionsEn, JSON.stringify(mauvais).slice(0, 30));
  }
});

test('verrou d\'installation et précaution : mêmes règles qu\'en français, avec le message de panne dans les deux langues', () => {
  const ferme = etatPublic(lus({ contributionsOuvertes: true, messageFermeEn: 'Back in January.' }), { CONTRIBUTIONS: 'non' });
  assert.deepEqual([ferme.ouvertes, ferme.source, ferme.message, ferme.messageEn], [false, 'installation', null, null]);
  for (const tous of [null, { etat: 'inconnu' }, lus({ contributionsOuvertes: { illisible: true } }), lus({ contributionsOuvertes: 'oui' })]) {
    const e = etatPublic(tous, OUI);
    assert.deepEqual([e.ouvertes, e.source, e.message, e.messageEn], [false, 'precaution', TEXTES.contribuer.indisponibles, TEXTES_EN.contribuer.indisponibles]);
  }
});

// ─── La validation ───
test('valider : les versions anglaises sont nettoyées comme les françaises ; vides, elles valent « le texte anglais d\'origine »', () => {
  assert.deepEqual(valider({ messageFermeEn: '  Back\n in  January. ', conditionsEn: ' I agree.\r\n\r\n\r\nReally. ' }), { ok: true, valeurs: { messageFermeEn: 'Back in January.', conditionsEn: 'I agree.\n\nReally.' } });
  assert.deepEqual(valider({ messageFermeEn: '', conditionsEn: '   ' }), { ok: true, valeurs: { messageFermeEn: '', conditionsEn: '' } });
  // Seul le texte français des conditions ne peut pas être vide.
  assert.deepEqual(Object.keys(valider({ conditions: '  ', conditionsEn: '' }).erreurs), ['conditions']);
  // Rien de donné en anglais : rien n'entre dans les valeurs (un écran ancien n'efface pas l'anglais).
  assert.deepEqual(valider({ ouvertes: true, messageFerme: 'Pause.' }), { ok: true, valeurs: { ouvertes: true, messageFerme: 'Pause.' } });
});

test('valider : une version anglaise trop longue ou qui n\'est pas un texte est refusée, avec un message en français pour le panneau', () => {
  const long = valider({ messageFermeEn: 'x'.repeat(LIMITES.messageFerme + 1), conditionsEn: 'y'.repeat(LIMITES.conditions + 1) });
  assert.deepEqual([long.ok, long.erreurs], [false, { messageFermeEn: 'Le message en anglais ne peut pas dépasser 300 caractères.', conditionsEn: 'Le texte anglais des conditions ne peut pas dépasser 2000 caractères.' }]);
  assert.equal(valider({ messageFermeEn: 'x'.repeat(LIMITES.messageFerme), conditionsEn: 'y'.repeat(LIMITES.conditions) }).ok, true);
  for (const mauvais of [12, null, ['a'], {}, true]) {
    const v = valider({ messageFermeEn: mauvais, conditionsEn: mauvais });
    assert.deepEqual([v.ok, Object.keys(v.erreurs)], [false, ['messageFermeEn', 'conditionsEn']], JSON.stringify(mauvais));
  }
  // Les caractères de commande sont retirés, comme en français.
  assert.equal(valider({ conditionsEn: 'I\u0000 agree\u0007.' }).valeurs.conditionsEn, 'I agree.');
});

// ─── L'enregistrement, par la route du panneau ───
test('enregistrer-reglages : les versions anglaises s\'écrivent dans leurs propres lignes, à côté du français', async () => {
  const b = banc({ reglages: { contributionsOuvertes: false, messageFerme: 'De retour en janvier.', conditions: 'Mes conditions.' } });
  const avant = (await b.lire('reglages')).corps;
  assert.deepEqual(avant.messageFermeEn, { texte: ORIGINE.messageFermeEn, origine: ORIGINE.messageFermeEn, modifie: false, ecarte: false, modifieLe: null, modifiePar: null });
  assert.deepEqual(avant.conditionsEn, { texte: ORIGINE.conditionsEn, origine: ORIGINE.conditionsEn, modifie: false, ecarte: false, modifieLe: null, modifiePar: null });
  assert.deepEqual([avant.vu.messageFermeEn, avant.vu.conditionsEn], [null, null]);
  const res = await b.envoyer('enregistrer-reglages', { messageFermeEn: ' Back in  January. ', conditionsEn: 'My terms.', vu: { messageFermeEn: null, conditionsEn: null } });
  assert.equal(res.code, 200);
  assert.deepEqual(res.corps.change, { contributions: null, messageFerme: false, conditions: false, messageFermeEn: true, conditionsEn: true });
  // Le français n'a pas bougé.
  assert.deepEqual(b.reglagesEcrits(), { contributionsOuvertes: false, messageFerme: 'De retour en janvier.', conditions: 'Mes conditions.', messageFermeEn: 'Back in January.', conditionsEn: 'My terms.' });
  const vue = res.corps.reglages;
  assert.deepEqual([vue.messageFermeEn.texte, vue.messageFermeEn.modifie, vue.messageFermeEn.modifiePar, vue.conditionsEn.texte, vue.conditionsEn.modifie], ['Back in January.', true, 'Tess Berthier', 'My terms.', true]);
  assert.ok(vue.vu.messageFermeEn && vue.vu.conditionsEn);
  // Le journal dit ce qui a changé, jamais les textes.
  const journal = b.journalEcrit();
  assert.deepEqual(journal.map((l) => [l.geste, l.phrase]), [['Réglages modifiés', 'a modifié le message de fermeture en anglais et le texte anglais des conditions']]);
  assert.ok(!/January|My terms/.test(JSON.stringify(journal)));
});

test('enregistrer-reglages : une version anglaise vidée retire son réglage ; le texte anglais d\'origine, écrit exprès, est gardé ; rien de changé, rien d\'écrit', async () => {
  const b = banc({ reglages: { messageFermeEn: 'Back in January.', conditionsEn: 'My terms.' } });
  const vu = (await b.lire('reglages')).corps.vu;
  const vide = await b.envoyer('enregistrer-reglages', { messageFermeEn: '', conditionsEn: '', vu: { messageFermeEn: vu.messageFermeEn, conditionsEn: vu.conditionsEn } });
  assert.deepEqual([vide.code, vide.corps.change], [200, { contributions: null, messageFerme: false, conditions: false, messageFermeEn: true, conditionsEn: true }]);
  assert.deepEqual(b.reglagesEcrits(), {});
  assert.deepEqual([vide.corps.reglages.messageFermeEn.modifie, vide.corps.reglages.conditionsEn.modifie, vide.corps.reglages.conditionsEn.origine], [false, false, ORIGINE.conditionsEn]);
  // Le texte anglais d'origine, enregistré exprès : il est écrit (il doit pouvoir passer devant un français personnalisé), et la vue le dit enregistré.
  const d = banc({ reglages: { conditions: 'Mes conditions.' } });
  const expres = await d.envoyer('enregistrer-reglages', { conditionsEn: ORIGINE.conditionsEn });
  assert.deepEqual([expres.code, expres.corps.change.conditionsEn, expres.corps.reglages.conditionsEn.modifie, expres.corps.reglages.conditionsEn.texte], [200, true, true, ORIGINE.conditionsEn]);
  assert.deepEqual(d.reglagesEcrits(), { conditions: 'Mes conditions.', conditionsEn: ORIGINE.conditionsEn });
  const avant = b.ecritures();
  const rien = await b.envoyer('enregistrer-reglages', { messageFermeEn: '', conditionsEn: '' });
  assert.deepEqual([rien.code, rien.corps.inchange], [200, true]);
  assert.equal(b.ecritures(), avant);
  // Le même texte qu'enregistré : rien d'écrit non plus.
  const c = banc({ reglages: { conditionsEn: 'My terms.' } });
  const meme = await c.envoyer('enregistrer-reglages', { conditionsEn: 'My terms.' });
  assert.deepEqual([meme.corps.inchange, c.ecritures()], [true, 0]);
});

test('enregistrer-reglages : les cinq réglages ensemble, et une phrase de journal lisible', async () => {
  const b = banc();
  const res = await b.envoyer('enregistrer-reglages', { ouvertes: false, messageFerme: 'Pause.', messageFermeEn: 'On pause.', conditions: 'Mes conditions.', conditionsEn: 'My terms.' });
  assert.deepEqual(res.corps.change, { contributions: 'fermees', messageFerme: true, conditions: true, messageFermeEn: true, conditionsEn: true });
  assert.deepEqual(b.reglagesEcrits(), { contributionsOuvertes: false, messageFerme: 'Pause.', messageFermeEn: 'On pause.', conditions: 'Mes conditions.', conditionsEn: 'My terms.' });
  assert.equal(b.journalEcrit()[0].phrase, 'a fermé les contributions du public, et a modifié le message de fermeture, le message de fermeture en anglais, le texte des conditions et le texte anglais des conditions');
});

test('enregistrer-reglages : une version anglaise invalide est refusée avec son erreur, et rien n\'est écrit', async () => {
  const b = banc();
  const res = await b.envoyer('enregistrer-reglages', { conditions: 'Mes conditions.', conditionsEn: 'y'.repeat(LIMITES.conditions + 1) });
  assert.deepEqual([res.code, res.corps], [400, { code: 'invalide', erreurs: { conditionsEn: 'Le texte anglais des conditions ne peut pas dépasser 2000 caractères.' } }]);
  assert.equal(b.ecritures(), 0);
  // Une demande mal formée n'est pas lue.
  for (const corps of [{ conditionsEn: 12 }, { messageFermeEn: ['a'] }, { messageFermeEn: 'x'.repeat(2001) }, { conditionsEn: 'ok', vu: { conditionsEn: 12 } }, { conditionsEn: 'ok', vu: { autre: null } }]) {
    assert.equal((await b.envoyer('enregistrer-reglages', corps)).code, 400, JSON.stringify(corps).slice(0, 60));
  }
  assert.equal(b.ecritures(), 0);
});

test('enregistrer-reglages : conflit par date vue, aussi pour les versions anglaises', async () => {
  const b = banc({ reglages: { conditionsEn: 'Terms written by B.' } });
  // L'écran de A datait d'avant : il n'avait vu aucune ligne pour l'anglais.
  const res = await b.envoyer('enregistrer-reglages', { conditionsEn: 'Terms written by A.', messageFermeEn: 'On pause.', vu: { conditionsEn: null, messageFermeEn: null } });
  assert.deepEqual([res.code, res.corps], [409, { code: 'conflit', champs: ['conditionsEn'] }]);
  assert.equal(b.ecritures(), 0);
  assert.deepEqual(b.reglagesEcrits(), { conditionsEn: 'Terms written by B.' });
  // Avec la date vue (à la minute près, quelle que soit sa forme), l'enregistrement passe.
  const vu = (await b.lire('reglages')).corps.vu;
  const memeMinute = vu.conditionsEn.replace('.000Z', '+00:00');
  const ok = await b.envoyer('enregistrer-reglages', { conditionsEn: 'Terms written by A.', vu: { conditionsEn: memeMinute } });
  assert.deepEqual([ok.code, ok.corps.change.conditionsEn], [200, true]);
  assert.equal(b.reglagesEcrits().conditionsEn, 'Terms written by A.');
});

test('enregistrer-reglages : seule l\'Administration modifie les versions anglaises', async () => {
  const b = banc();
  const res = await b.envoyer('enregistrer-reglages', { conditionsEn: 'My terms.' }, MAX);
  assert.equal(res.code, 403);
  assert.equal(b.ecritures(), 0);
  assert.equal((await b.envoyer('enregistrer-reglages', { conditionsEn: 'My terms.' }, TESS)).code, 200);
});

// ─── L'écran Réglages du panneau ───
const moi = (role) => () => ({ code: 200, donnees: { nom: 'Tess Berthier', courriel: 'tess@exemple.ca', role, permis: { decider: role !== 'lecture', administrer: role === 'administration' } } });
const installation = () => ({
  site: 'https://carto.exemple', expedition: 'cartographie@cartographie.rsn.quebec', reponse: 'rsn.gestion@rimuhc.ca', bases: [{ nom: 'Ressources', definie: true }],
  cleNotion: true, serviceEnvoi: true, adresseEssai: false, compteur: false, secretLiens: true, secretTaches: true, indexation: false,
  durees: { proposer: { n: 24, unite: 'h' }, panneau: { n: 1, unite: 'h' }, session: { n: 7, unite: 'j' } }, plafonds: { parCourriel: 3, parIp: 10, parJour: 80 }, taches: { resume: 'lundi', liens: 'mercredi' },
});
const texteRegle = (texte, origine, extra = {}) => ({ texte, origine, modifie: texte !== origine, ecarte: false, modifieLe: null, modifiePar: null, ...extra });
const vueReglages = (extra = {}) => ({
  reglages: { actifs: true, lus: true, perime: false },
  contributions: { ouvertes: true, choix: true, source: 'defaut', modifieLe: null, modifiePar: null },
  messageFerme: texteRegle(ORIGINE.messageFerme, ORIGINE.messageFerme), conditions: texteRegle(ORIGINE.conditions, ORIGINE.conditions),
  messageFermeEn: texteRegle(ORIGINE.messageFermeEn, ORIGINE.messageFermeEn), conditionsEn: texteRegle(ORIGINE.conditionsEn, ORIGINE.conditionsEn),
  limites: { messageFerme: 300, conditions: 2000 }, installation: installation(), sauvegardes: { actives: true },
  vu: { ouvertes: null, messageFerme: null, conditions: null, messageFermeEn: null, conditionsEn: '2026-11-20T10:00:00.000Z' }, ...extra,
});
async function page({ role = 'administration', reponses = {} } = {}) {
  const p = faussePage({ hash: '#reglages', reponses: { moi: moi(role), ...reponses } });
  await p.repos();
  return p;
}
const PIEGE = '<script>alert(1)</script>"\'';

test('écran Réglages : deux champs pour chaque texte, français et anglais, libellés en français', async () => {
  const p = await page({ reponses: { reglages: () => ({ code: 200, donnees: vueReglages({ conditionsEn: texteRegle(`My terms ${PIEGE}`, ORIGINE.conditionsEn, { modifieLe: '2026-11-21T10:00:00.000Z', modifiePar: 'Tess Berthier' }), messageFermeEn: texteRegle(`Back ${PIEGE}`, ORIGINE.messageFermeEn) }) }) } });
  const html = p.html('#gbody');
  assert.ok(!/<script>alert/.test(html), 'ce qui vient des données est échappé');
  for (const libelle of [RG.contributions.message, RG.contributions.messageEn, RG.conditions.libelle, RG.conditions.libelleEn, RG.conditions.origineEn]) assert.ok(html.includes(libelle), libelle);
  // Les libellés et les aides sont en français ; les champs anglais portent lang="en".
  assert.ok(/anglais/.test(RG.contributions.messageEn) && /anglais/.test(RG.conditions.libelleEn));
  assert.match(html, /<input type="text" id="rgMessageEn" lang="en" maxlength="300" value="Back &lt;script&gt;[^"]*" placeholder="[^"]*closed for the time being[^"]*"/);
  assert.match(html, /<textarea class="notes" style="min-height:130px" id="rgConditionsEn" lang="en" maxlength="2000" placeholder="[^"]*">My terms &lt;script&gt;/);
  assert.ok(html.indexOf('id="rgMessage"') < html.indexOf('id="rgMessageEn"') && html.indexOf('id="rgConditions"') < html.indexOf('id="rgConditionsEn"'));
  assert.ok(html.includes('Tess Berthier'), 'la trace de la version anglaise');
  assert.ok(!/readonly/.test(html));
});

test('écran Réglages : une version anglaise changée part seule, avec sa date vue ; vidée, elle part vide', async () => {
  const enregistres = [];
  // Le faux serveur garde ce qui lui est envoyé, comme le vrai.
  let conditionsEn = ORIGINE.conditionsEn;
  const p = await page({ reponses: {
    reglages: () => ({ code: 200, donnees: vueReglages() }),
    'enregistrer-reglages': (corps) => {
      enregistres.push(corps);
      if (corps.conditionsEn !== undefined) conditionsEn = corps.conditionsEn || ORIGINE.conditionsEn;
      return { code: 200, donnees: { ok: true, change: {}, reglages: vueReglages({ conditionsEn: texteRegle(conditionsEn, ORIGINE.conditionsEn) }) } };
    },
  } });
  await p.saisir('rgConditionsEn', 'My terms.');
  await p.cliquer('g-enregistrer');
  assert.deepEqual(enregistres[0], { conditionsEn: 'My terms.', vu: { conditionsEn: '2026-11-20T10:00:00.000Z' } }, 'le français, pas touché, ne part pas');
  assert.equal(p.toast(), RG.enregistre);
  assert.ok(p.html('#gbody').includes('>My terms.</textarea>'));
  await p.saisir('rgMessageEn', 'Back in January.');
  await p.cliquer('g-enregistrer');
  assert.deepEqual(enregistres[1], { messageFermeEn: 'Back in January.', vu: { messageFermeEn: null } });
  // « Remettre le texte anglais d'origine » remet le texte du code dans le champ ; il part à l'enregistrement.
  await p.cliquer('g-origine-en');
  assert.ok(p.html('#gbody').includes(`>${ORIGINE.conditionsEn}</textarea>`));
  await p.cliquer('g-enregistrer');
  assert.equal(enregistres[2].conditionsEn, ORIGINE.conditionsEn);
});

test('écran Réglages : sans rien changer, rien ne part ; l\'erreur d\'une version anglaise s\'affiche sous son champ', async () => {
  let envois = 0;
  const p = await page({ reponses: {
    reglages: () => ({ code: 200, donnees: vueReglages() }),
    'enregistrer-reglages': () => { envois += 1; return { code: 400, donnees: { code: 'invalide', erreurs: { conditionsEn: 'Le texte anglais des conditions ne peut pas dépasser 2000 caractères.' } } }; },
  } });
  await p.cliquer('g-enregistrer');
  assert.equal(envois, 0);
  assert.equal(p.toast(), RG.inchange);
  await p.saisir('rgConditionsEn', 'Trop long.');
  await p.cliquer('g-enregistrer');
  assert.equal(envois, 1);
  assert.ok(p.html('#gbody').includes('Le texte anglais des conditions ne peut pas dépasser 2000 caractères.'));
  assert.match(p.html('#gbody'), /id="rgConditionsEn"[^>]* aria-invalid="true"/);
  assert.ok(p.html('#gbody').includes('>Trop long.</textarea>'), 'la saisie reste à l\'écran');
});

test('écran Réglages : lecture seule, les champs anglais se lisent sans se modifier ; un serveur ancien, sans anglais, ne casse pas l\'écran', async () => {
  const p = await page({ role: 'lecture', reponses: { reglages: () => ({ code: 200, donnees: vueReglages() }) } });
  assert.match(p.html('#gbody'), /id="rgConditionsEn"[^>]* readonly/);
  assert.match(p.html('#gbody'), /id="rgMessageEn"[^>]* readonly/);
  assert.ok(!p.html('#gbody').includes('g-origine-en'));
  const ancien = vueReglages(); delete ancien.messageFermeEn; delete ancien.conditionsEn;
  const q = await page({ reponses: { reglages: () => ({ code: 200, donnees: ancien }) } });
  assert.ok(q.html('#gbody').includes(RG.conditions.libelle) && q.html('#gbody').includes('id="rgConditionsEn"'));
});

test('le panneau reste en français : aucun texte de l\'écran Réglages ne vient du jeu anglais', async () => {
  const p = await page({ reponses: { reglages: () => ({ code: 200, donnees: vueReglages() }) } });
  const html = p.html('#gbody');
  assert.ok(html.includes(RG.intro) && html.includes(RG.installation.titre));
  assert.equal(TEXTES_EN.panneau, undefined);
  // Les noms des réglages, pour le message de conflit.
  assert.deepEqual([RG.noms.messageFermeEn, RG.noms.conditionsEn], ['le message de fermeture en anglais', 'le texte anglais des conditions']);
});

// ─── Corrections après la relecture ───
test('français personnalisé, anglais vide : le formulaire et les refus servent le texte français aux visiteurs en anglais', async () => {
  const lien = require('../api/lien');
  const proposition = require('../api/proposition');
  const b = banc({ reglages: { contributionsOuvertes: false, messageFerme: 'De retour en janvier.', conditions: 'Mes conditions.' } });
  const deps = { ...b.deps, limites: { ...b.deps.limites, async autoriserLien() { return true; } } };
  const appeler = async (g, req) => { const r = { code: null, corps: null, setHeader() {}, status(c) { this.code = c; return this; }, json(o) { this.corps = o; return this; } }; await g(req, r); return r; };
  const etat = await appeler(proposition.creerGestionnaire(deps), { method: 'GET', query: { etat: '1', langue: 'en' }, headers: { host: 'carto.exemple' } });
  assert.deepEqual(etat.corps, { ouvertes: false, message: 'De retour en janvier.', messageEn: 'De retour en janvier.', conditions: 'Mes conditions.', conditionsEn: 'Mes conditions.' });
  const refus = await appeler(lien.creerGestionnaire(deps), { method: 'POST', query: {}, headers: { host: 'carto.exemple' }, body: { courriel: 'pat@exemple.org', but: 'proposer', langue: 'en' } });
  assert.deepEqual([refus.code, refus.corps], [403, { code: 'contributions-fermees', erreur: 'De retour en janvier.', messages: { fr: 'De retour en janvier.', en: 'De retour en janvier.' } }]);
  // Dès que l'équipe écrit l'anglais, c'est lui.
  assert.equal((await b.envoyer('enregistrer-reglages', { messageFermeEn: 'Back in January.', conditionsEn: 'My terms.' })).code, 200);
  const apres = await appeler(proposition.creerGestionnaire(deps), { method: 'GET', query: { etat: '1' }, headers: { host: 'carto.exemple' } });
  assert.deepEqual([apres.corps.messageEn, apres.corps.conditionsEn, apres.corps.message, apres.corps.conditions], ['Back in January.', 'My terms.', 'De retour en janvier.', 'Mes conditions.']);
});

test('reglages : le « Modifié par » d\'une version anglaise est un nom, jamais un courriel', async () => {
  const b = banc({ reglages: { conditionsEn: 'My terms.', messageFermeEn: 'Back in January.' } });
  const vue = (await b.lire('reglages')).corps;
  for (const cle of ['conditionsEn', 'messageFermeEn']) {
    assert.deepEqual([vue[cle].modifie, vue[cle].modifiePar, vue[cle].modifieLe], [true, 'Tess Berthier', '2026-11-20T10:00:00.000Z'], cle);
  }
  assert.ok(!/@exemple/.test(JSON.stringify([vue.conditionsEn, vue.messageFermeEn])));
});

test('enregistrer-reglages : au-delà de la taille lue par la route, une version anglaise n\'est même pas examinée', async () => {
  const b = banc();
  const trop = await b.envoyer('enregistrer-reglages', { conditionsEn: 'y'.repeat(20001) });
  assert.deepEqual([trop.code, trop.corps], [400, { erreur: 'Demande illisible.' }]);
  // À la borne, la demande est lue, puis refusée par la validation avec son message.
  const borne = await b.envoyer('enregistrer-reglages', { conditionsEn: 'y'.repeat(20000) });
  assert.deepEqual([borne.code, borne.corps.code, Object.keys(borne.corps.erreurs)], [400, 'invalide', ['conditionsEn']]);
  const message = await b.envoyer('enregistrer-reglages', { messageFermeEn: 'y'.repeat(2001) });
  assert.deepEqual([message.code, message.corps], [400, { erreur: 'Demande illisible.' }]);
  assert.equal((await b.envoyer('enregistrer-reglages', { messageFermeEn: 'y'.repeat(2000) })).corps.code, 'invalide');
  assert.equal(b.ecritures(), 0);
});

test('écran Réglages : français modifié sans version anglaise, un avertissement sous le champ anglais ; il disparaît dès qu\'un anglais existe', async () => {
  const AVIS = 'Le texte français a été modifié et il n’y a pas de version anglaise : les visiteurs en anglais voient le texte français.';
  assert.deepEqual([RG.conditions.sansAnglais, RG.contributions.sansAnglais], [AVIS, AVIS]);
  // L'avertissement est toujours dans la page, caché tant qu'il n'a pas lieu d'être : seuls les visibles comptent.
  const combien = (html) => html.split(`role="status">${AVIS}`).length - 1;
  const caches = (html) => html.split(`role="status" hidden>${AVIS}`).length - 1;
  // Les deux textes français personnalisés, aucun anglais.
  const p = await page({ reponses: { reglages: () => ({ code: 200, donnees: vueReglages({ conditions: texteRegle('Mes conditions.', ORIGINE.conditions), messageFerme: texteRegle('Pause.', ORIGINE.messageFerme) }) }) } });
  let html = p.html('#gbody');
  assert.equal(combien(html), 2);
  assert.match(html, /id="rgConditionsEn" lang="en" maxlength="2000" placeholder="Mes conditions\."><\/textarea>/, 'le champ anglais est vide ; son indice montre ce que les visiteurs voient');
  assert.match(html, /id="rgMessageEn" lang="en" maxlength="300" value="" placeholder="Pause\."/);
  assert.match(html, /<div class="note warn" id="gSansAnglaisConditions" role="status">/);
  // L'aide du champ anglais dit la règle.
  assert.ok(html.includes(RG.conditions.aideEn) && /texte français/.test(RG.conditions.aideEn) && /texte anglais d’origine/.test(RG.conditions.aideEn));
  assert.ok(html.includes(RG.contributions.messageEnAide) && /message français/.test(RG.contributions.messageEnAide));
  // Dès qu'on écrit dans le champ anglais, son avertissement se cache ; vidé, il revient.
  await p.saisir('rgConditionsEn', 'My terms.');
  assert.deepEqual([p.element('#gSansAnglaisConditions').hidden, p.element('#gSansAnglaisMessage').hidden], [true, false]);
  await p.saisir('rgConditionsEn', '  ');
  assert.equal(p.element('#gSansAnglaisConditions').hidden, false);
  // Un seul des deux personnalisé.
  const q = await page({ reponses: { reglages: () => ({ code: 200, donnees: vueReglages({ conditions: texteRegle('Mes conditions.', ORIGINE.conditions) }) }) } });
  assert.equal(combien(q.html('#gbody')), 1);
  // Français d'origine : pas d'avertissement, et l'indice montre l'anglais d'origine.
  const r = await page({ reponses: { reglages: () => ({ code: 200, donnees: vueReglages() }) } });
  html = r.html('#gbody');
  assert.deepEqual([combien(html), caches(html)], [0, 2]);
  assert.ok(html.includes(`placeholder="${ORIGINE.conditionsEn}"></textarea>`));
  // Français personnalisé avec son anglais : pas d'avertissement.
  const s = await page({ reponses: { reglages: () => ({ code: 200, donnees: vueReglages({ conditions: texteRegle('Mes conditions.', ORIGINE.conditions), conditionsEn: texteRegle('My terms.', ORIGINE.conditionsEn), messageFerme: texteRegle('Pause.', ORIGINE.messageFerme), messageFermeEn: texteRegle('On pause.', ORIGINE.messageFermeEn) }) }) } });
  assert.equal(combien(s.html('#gbody')), 0);
  // L'anglais d'origine enregistré exprès compte comme une version anglaise.
  const t = await page({ reponses: { reglages: () => ({ code: 200, donnees: vueReglages({ conditions: texteRegle('Mes conditions.', ORIGINE.conditions), conditionsEn: texteRegle(ORIGINE.conditionsEn, ORIGINE.conditionsEn, { modifie: true }) }) }) } });
  assert.equal(combien(t.html('#gbody')), 0);
  assert.ok(t.html('#gbody').includes(`>${ORIGINE.conditionsEn}</textarea>`));
});
