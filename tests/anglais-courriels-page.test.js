/**
 * L'écran Courriels du panneau, depuis les deux langues : pour les quatre courriels aux proposants,
 * deux objets et deux textes (français, anglais). Le panneau, lui, reste en français.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { TEXTES } = require('../public/js/texte.js');

const lirePublic = (...morceaux) => fs.readFileSync(path.join(__dirname, '..', 'public', ...morceaux), 'utf8');

test('la page : deux objets et deux textes pour les courriels bilingues, chacun avec ses repères et son « Rétablir »', () => {
  const source = lirePublic('js', 'admin.js');
  // Quatre champs, chacun avec son identifiant ; les deux champs anglais sont marqués lang="en".
  assert.match(source, /const ID_DE = \{ objet: 'mSubj', texte: 'mBody', objetEn: 'mSubjEn', texteEn: 'mBodyEn' \}/);
  assert.match(source, /c\.bilingue \? `\$\{blocLangue\(c, s, 'fr', options\)\}\$\{blocLangue\(c, s, 'en', options\)\}` : blocLangue\(c, s, 'fr', options\)/);
  assert.match(source, /<fieldset class="langue-courriel"><legend>\$\{e\(CO\.langues\[langue\]\)\}<\/legend>/);
  assert.match(source, /const ecrit = langue === 'en' \? ' lang="en"' : ''/);
  // Les quatre champs partent ensemble, à l'enregistrement comme à l'essai.
  assert.match(source, /'enregistrer-courriel', \{ id: c\.id, \.\.\.gabarit \}/);
  assert.match(source, /'essai-courriel', gabarit \? \{ id: c\.id, \.\.\.gabarit \} : \{ id: c\.id \}/);
  // Rétablir une langue : la langue part avec la demande, après confirmation.
  assert.match(source, /'retablir-courriel', \{ id: c\.id, langue \}/);
  assert.match(source, /data-act="c-demander-retablir" data-langue="\$\{langue\}"/);
  // Les repères s'insèrent dans le bloc de leur langue.
  assert.match(source, /data-act="c-repere" data-langue="\$\{langue\}"/);
  // L'aperçu : le message bilingue complet, fait par les fonctions partagées.
  assert.match(source, /Gabarits\.rendre\(c\.id, s, ex\.valeurs, ex\)/);
  assert.match(source, /Gabarits\.enveloppe\(rendu\.corps, rendu\)/);
  // Le panneau reste en français : les titres des deux blocs et l'avis viennent du jeu français.
  const CO = TEXTES.panneau.courriels;
  assert.deepEqual([CO.langues.fr, CO.langues.en], ['Français', 'Anglais']);
  for (const cle of ['bilingue', 'anglaisDOrigine']) assert.ok(typeof CO[cle] === 'string' && CO[cle].length > 20 && source.includes(`CO.${cle}`), cle);
  assert.match(CO.retablir.questionLangue('Proposition reçue', 'en'), /anglais/);
  assert.match(CO.retablir.questionLangue('Proposition reçue', 'fr'), /français/);
  // Une saisie en anglais est protégée comme une saisie en français.
  assert.match(source, /const CHAMPS_GABARIT = \['objet', 'texte', 'objetEn', 'texteEn'\]/);
});

// ─── L'écran, essayé sur une fausse page : le vrai script, de fausses réponses du serveur ───
const { faussePage } = require('./aides/fausse-page');
const { creerCourriels } = require('../lib/courriels');
const G = require('../public/js/gabarits.js');

const CO = TEXTES.panneau.courriels;
const moi = (role) => () => ({ code: 200, donnees: { nom: 'Tess Berthier', courriel: 'tess@exemple.ca', role, permis: { decider: role !== 'lecture', administrer: role === 'administration' } } });
// La liste telle que le vrai module la rend ; change : { id: { champ: valeur } } pour simuler un texte enregistré.
async function vueCourriels(change = {}) {
  const { liste } = await creerCourriels({ env: {}, journal() {} }).lister();
  return {
    reglages: { actifs: true, lus: true }, service: true,
    essai: { actif: false, source: 'vercel', adresseDefinie: true, modifieLe: null, modifiePar: null },
    courriels: liste.map((c) => ({ ...c, quand: c.quand.replace('{jour}', 'lundi'), ...(change[c.id] || {}) })),
  };
}
async function page({ role = 'administration', change = {}, reponses = {} } = {}) {
  const vue = await vueCourriels(change);
  const p = faussePage({ hash: '#courriels', reponses: { moi: moi(role), courriels: () => ({ code: 200, donnees: vue }), ...reponses } });
  await p.repos();
  return p;
}
// Le contenu du cadre de l'aperçu, tel que le navigateur le lira.
const apercu = (html) => {
  const m = /srcdoc="([^"]*)"/.exec(html);
  assert.ok(m, 'le cadre de l\'aperçu');
  return m[1].replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
};

test('écran Courriels : un courriel aux proposants montre deux blocs, Français et Anglais, et l\'aperçu du message bilingue complet', async () => {
  const p = await page();
  const html = p.html('#cbody');
  const o = G.origine('lien');
  assert.equal(html.split('<fieldset class="langue-courriel">').length, 3, 'deux blocs');
  assert.ok(html.indexOf('<legend>Français</legend>') > 0 && html.indexOf('<legend>Français</legend>') < html.indexOf('<legend>Anglais</legend>'));
  for (const id of ['mSubj', 'mBody', 'mSubjEn', 'mBodyEn']) assert.equal(html.split(`id="${id}"`).length, 2, id);
  assert.ok(html.includes(`id="mSubjEn" maxlength="200" value="${o.objetEn}" autocomplete="off" lang="en"`));
  assert.ok(html.includes(`<textarea id="mBodyEn" maxlength="5000" lang="en">${o.texteEn}</textarea>`));
  assert.ok(html.includes(`<textarea id="mBody" maxlength="5000">${o.texte.replace(/'/g, '&#39;')}</textarea>`));
  // Chaque bloc a ses repères.
  for (const langue of ['fr', 'en']) assert.equal(html.split(`data-act="c-repere" data-langue="${langue}"`).length, 3, `${langue} : les deux repères du courriel`);
  assert.ok(html.includes(CO.bilingue));
  // Rien n'est modifié : aucun « Rétablir », aucun avis.
  assert.ok(!html.includes('c-demander-retablir') && !html.includes(CO.anglaisDOrigine));
  // L'aperçu : l'objet double, et le message entier, fait par la fonction qui sert à l'envoi.
  assert.ok(html.includes('Votre lien pour modifier la fiche CARTaGENE / Your link to edit the entry CARTaGENE'));
  assert.match(html, /<iframe class="apercu-courriel" data-langues="2"[^>]*sandbox=""/);
  const cadre = apercu(html);
  const ex = G.exemple('lien', 'https://carto.exemple');
  const rendu = G.rendre('lien', o, ex.valeurs, ex);
  assert.ok(cadre.includes(G.enveloppe(rendu.corps, rendu)), 'le même HTML que le courriel');
  assert.ok(cadre.includes('English version below') && cadre.includes('dashed') && cadre.includes('Open the form') && cadre.includes('jeton=exemple&amp;lang=en'));
});

test('écran Courriels : un courriel à l\'équipe garde un seul objet et un seul texte, sans bloc de langue', async () => {
  const p = await page();
  await p.cliquer('c-choisir', { id: 'panneau' });
  const html = p.html('#cbody');
  assert.ok(html.includes('id="mSubj"') && html.includes('id="mBody"'));
  assert.ok(!html.includes('mSubjEn') && !html.includes('mBodyEn') && !html.includes('langue-courriel') && !html.includes(CO.bilingue));
  assert.match(html, /<iframe class="apercu-courriel" data-langues="1"/);
  assert.ok(!apercu(html).includes('English version below') && !apercu(html).includes('lang=en'));
  assert.equal(html.split('data-act="c-repere" data-langue="fr"').length, 3);
});

test('écran Courriels : la saisie en anglais est gardée, l\'aperçu suit, et les quatre champs partent ensemble', async () => {
  const o = G.origine('recue');
  const enregistre = { ...o, objetEn: 'Got it', texteEn: 'Thanks {nom}.' };
  const p = await page({ reponses: {
    'enregistrer-courriel': (corps) => ({ code: 200, donnees: { ok: true, courriel: { id: 'recue', bilingue: true, boutonEn: null, nom: 'Proposition reçue', quand: 'Dès que le formulaire est envoyé', aQui: 'À la personne qui propose', bouton: null, reperes: [{ repere: '{nom}', aide: 'le nom', requis: false }], objet: corps.objet, texte: corps.texte, objetEn: corps.objetEn, texteEn: corps.texteEn, origine: o, anglaisDOrigine: false, modifie: true, ignore: null, modifieLe: '2026-11-30T15:00:00.000Z', modifiePar: 'Tess Berthier' } } }),
    'essai-courriel': () => ({ code: 200, donnees: { ok: true, envoye: true, simule: false } }),
  } });
  await p.cliquer('c-choisir', { id: 'recue' });
  await p.saisir('mSubjEn', 'Got it');
  await p.saisir('mBodyEn', 'Thanks {nom}.');
  // Essayer un brouillon : les quatre champs partent.
  await p.cliquer('c-essayer');
  assert.deepEqual(p.appels.find((a) => a.action === 'essai-courriel').corps, { id: 'recue', ...enregistre });
  await p.cliquer('c-enregistrer');
  assert.deepEqual(p.appels.find((a) => a.action === 'enregistrer-courriel').corps, { id: 'recue', ...enregistre });
  assert.equal(p.toast(), CO.enregistre('Proposition reçue'));
  const html = p.html('#cbody');
  assert.ok(html.includes('value="Got it"') && html.includes('>Thanks {nom}.</textarea>'));
  assert.ok(html.includes('Proposition reçue / Got it'), 'l\'aperçu montre l\'objet double');
  assert.ok(apercu(html).includes('<div lang="en"><p>Thanks Sandrine.</p></div>'));
  // L'anglais réécrit a son « Rétablir » ; le français, resté d'origine, n'en a pas.
  assert.ok(html.includes('data-act="c-demander-retablir" data-langue="en"') && !html.includes('data-act="c-demander-retablir" data-langue="fr"'));
  assert.ok(html.includes(CO.retablir.boutonLangue('en')));
});

test('écran Courriels : un anglais fautif est refusé sur place, avec son message sous son champ, et rien ne part', async () => {
  const p = await page();
  await p.cliquer('c-choisir', { id: 'approuvee' });
  await p.saisir('mBodyEn', 'Approved, but the link is gone.');
  await p.cliquer('c-enregistrer');
  assert.ok(!p.appels.some((a) => a.action === 'enregistrer-courriel'));
  assert.equal(p.toast(), CO.aCorriger);
  const html = p.html('#cbody');
  assert.match(html, /<textarea id="mBodyEn"[^>]*aria-invalid="true"[^>]*>Approved, but the link is gone\.<\/textarea><\/label><span class="err" role="alert">[^<]*\{lien\}/);
  assert.ok(!/<textarea id="mBody"[^>]*aria-invalid/.test(html), 'le français, lui, est bon');
  await p.cliquer('c-essayer');
  assert.ok(!p.appels.some((a) => a.action === 'essai-courriel'), 'un brouillon fautif ne s\'essaie pas non plus');
});

test('écran Courriels : « Rétablir » d\'une langue demande confirmation, envoie la langue, et garde ce qui s\'écrit dans l\'autre', async () => {
  const o = G.origine('recue');
  const change = { recue: { objet: 'Reçu', texte: 'Merci {nom}.', objetEn: 'Got it', texteEn: 'Thanks {nom}.', modifie: true, modifieLe: '2026-11-20T10:00:00.000Z', modifiePar: 'Tess Berthier' } };
  const vue = (await vueCourriels(change)).courriels.find((c) => c.id === 'recue');
  const p = await page({ change, reponses: {
    'retablir-courriel': () => ({ code: 200, donnees: { ok: true, retabli: true, langue: 'en', courriel: { ...vue, objetEn: o.objetEn, texteEn: o.texteEn, anglaisDOrigine: true } } }),
  } });
  await p.cliquer('c-choisir', { id: 'recue' });
  let html = p.html('#cbody');
  for (const langue of ['fr', 'en']) assert.ok(html.includes(`data-act="c-demander-retablir" data-langue="${langue}"`), langue);
  assert.ok(!/data-act="c-demander-retablir"(?! data-langue)/.test(html), 'pas de bouton d\'ensemble pour un courriel bilingue');
  await p.saisir('mSubj', 'Bien reçu');
  await p.cliquer('c-demander-retablir', { langue: 'en' });
  html = p.html('#cbody');
  assert.ok(html.includes(CO.retablir.questionLangue('Proposition reçue', 'en')));
  assert.ok(!p.appels.some((a) => a.action === 'retablir-courriel'), 'rien ne part avant la confirmation');
  await p.cliquer('c-retablir');
  assert.deepEqual(p.appels.find((a) => a.action === 'retablir-courriel').corps, { id: 'recue', langue: 'en' });
  assert.equal(p.toast(), CO.retabliLangue('Proposition reçue', 'en'));
  html = p.html('#cbody');
  assert.ok(html.includes(`value="${o.objetEn}"`), 'l\'anglais d\'origine est revenu');
  assert.ok(html.includes('value="Bien reçu"'), 'le français en cours d\'écriture est toujours là');
  assert.ok(html.includes(CO.anglaisDOrigine), 'l\'écran signale un français réécrit sur un anglais d\'origine');
  assert.ok(html.includes('data-act="c-demander-retablir" data-langue="fr"') && !html.includes('data-act="c-demander-retablir" data-langue="en"'));
});

test('écran Courriels : un repère cliqué dans le bloc anglais s\'insère dans le texte anglais', async () => {
  const p = await page();
  await p.cliquer('c-choisir', { id: 'recue' });
  const zone = p.element('#mBodyEn'); zone.id = 'mBodyEn'; zone.value = 'Hello';
  zone.selectionStart = 5; zone.selectionEnd = 5;
  await p.cliquer('c-repere', { r: ' {nom}', langue: 'en' });
  assert.equal(zone.value, 'Hello {nom}');
  await p.cliquer('c-choisir', { id: 'recue' });
  const html = p.html('#cbody');
  assert.ok(html.includes('<textarea id="mBodyEn" maxlength="5000" lang="en">Hello {nom}</textarea>'), 'gardé comme une saisie');
  assert.ok(html.includes(`>${G.origine('recue').texte.split('\n')[0]}`), 'le texte français n\'a pas bougé');
});

test('écran Courriels, Lecture seule : les deux langues se lisent, rien ne se modifie', async () => {
  const p = await page({ role: 'lecture' });
  const html = p.html('#cbody');
  assert.equal(html.split(' readonly>').length - 1, 4, 'les quatre champs sont en lecture seule');
  assert.ok(!html.includes('c-enregistrer') && !html.includes('c-essayer') && !html.includes('c-demander-retablir'));
  assert.equal((html.match(/data-act="c-repere"[^>]* disabled/g) || []).length, 4);
});
