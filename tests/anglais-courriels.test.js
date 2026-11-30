/**
 * Les courriels dans les deux langues : les quatre courriels aux proposants partent en un seul
 * message (le français, un trait pointillé, l'anglais) ; les deux courriels à l'équipe restent en
 * français. Les gabarits, l'envoi, l'enregistrement et la route du panneau (l'écran Courriels :
 * anglais-courriels-page.test.js).
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const G = require('../public/js/gabarits.js');
const { echapper } = require('../public/js/texte.js');
const { creerCourriels } = require('../lib/courriels');
const { creerReglages, COLONNES } = require('../lib/reglages');
const { fauxNotion } = require('./aides/faux-notion');
const { banc, TESS } = require('./aides/banc-lot4b');

// Les courriels qui vont à l'équipe : les seuls à rester en français seulement.
const EQUIPE = ['panneau', 'resume'];
const PROPOSANTS = ['lien', 'recue', 'approuvee', 'refusee'];
const TRAIT = '<hr style="border:none;border-top:1px dashed #cbd5e0;margin:2rem 0">';
const ANNONCE = 'English version below ↓';
const lisible = (html) => html.replace(/&#39;/g, "'");
const reperesDe = (texte) => [...new Set(texte.match(/\{[^{}\n]*\}/g) || [])].sort();
// Les deux parties d'un message bilingue, de part et d'autre du trait pointillé.
function parties(html) {
  const morceaux = html.split(TRAIT);
  assert.equal(morceaux.length, 2, 'un seul trait pointillé');
  return { fr: morceaux[0], en: morceaux[1] };
}
const hrefs = (html) => [...html.matchAll(/<a href="([^"]*)"/g)].map((m) => m[1]).filter((h) => !h.startsWith('mailto:'));

// ─── Les gabarits ───
test('chaque courriel qui ne va pas à l\'équipe a son texte anglais d\'origine, valide, avec les mêmes repères que le français', () => {
  assert.deepEqual(G.COURRIELS.filter((c) => !EQUIPE.includes(c.id)).map((c) => c.id), PROPOSANTS);
  // Un cinquième courriel ajouté sans anglais échoue ici.
  for (const c of G.COURRIELS.filter((x) => !EQUIPE.includes(x.id))) {
    assert.equal(c.bilingue, true, c.id);
    const o = G.origine(c.id);
    assert.deepEqual(Object.keys(o), ['objet', 'texte', 'objetEn', 'texteEn'], c.id);
    assert.ok(o.objetEn.length > 5 && o.texteEn.length > 40, `${c.id} : un vrai texte anglais`);
    assert.notEqual(o.objetEn, o.objet, c.id);
    assert.notEqual(o.texteEn, o.texte, c.id);
    assert.ok(!/—/.test(o.objetEn + o.texteEn), `${c.id} : pas de tiret cadratin`);
    assert.ok(!/[àâçéèêëîïôùûœ]/i.test(o.objetEn + o.texteEn), `${c.id} : pas de français dans l'anglais`);
    // L'anglais dit la même chose : mêmes repères, dans l'objet comme dans le texte.
    assert.deepEqual(reperesDe(o.objetEn), reperesDe(o.objet), `${c.id} : objet`);
    assert.deepEqual(reperesDe(o.texteEn), reperesDe(o.texte), `${c.id} : texte`);
    assert.equal(o.texteEn.split('\n\n').length, o.texte.split('\n\n').length, `${c.id} : autant de paragraphes`);
    const v = G.valider(c.id, o);
    assert.deepEqual([v.ok, v.gabarit], [true, o], c.id);
    // Un bouton français a son bouton anglais, et seulement lui.
    assert.equal(typeof c.boutonEn, c.bouton ? 'string' : 'object', c.id);
    if (c.bouton) assert.notEqual(c.boutonEn, c.bouton);
  }
  // Le vocabulaire du lot 2.
  const tout = PROPOSANTS.map((id) => `${G.origine(id).objetEn}\n${G.origine(id).texteEn}`).join('\n');
  assert.match(tout, /RSN resource map/);
  assert.ok(!/\b(mapping|cartography|record|listing|proposal)\b/i.test(tout));
  assert.equal(G.courrielDe('approuvee').boutonEn, 'View the entry');
});

test('les deux courriels à l\'équipe restent en français seulement : ni texte anglais, ni message double', () => {
  for (const id of EQUIPE) {
    const c = G.courrielDe(id);
    assert.ok(!c.bilingue && !('objetEn' in c) && !('texteEn' in c) && !('boutonEn' in c), id);
    assert.deepEqual(Object.keys(G.origine(id)), ['objet', 'texte'], id);
    const ex = G.exemple(id, 'https://site');
    assert.ok(!('valeursEn' in ex), id);
    const rendu = G.rendre(id, G.origine(id), ex.valeurs, ex);
    assert.ok(!rendu.bilingue && !rendu.parties, id);
    assert.ok(!rendu.objet.includes(' / '), id);
    const html = G.enveloppe(rendu.corps, rendu);
    assert.equal(html, G.enveloppe(rendu.corps), id);
    assert.ok(!html.includes(ANNONCE) && !html.includes('dashed') && !html.includes('lang=en') && !html.includes('lang="en"') && !/Digital Health Network/.test(html), id);
    // Un anglais glissé dans un réglage d'équipe est laissé de côté.
    assert.deepEqual(G.valider(id, { ...G.origine(id), objetEn: 'Hello', texteEn: 'Hello\n\n{lien}' }).gabarit, G.origine(id), id);
  }
  // Mot pour mot ce qui partait avant ce lot.
  const panneau = G.rendre('panneau', G.origine('panneau'), { '{lien}': 'https://site/admin?jeton=abc' });
  assert.equal(panneau.objet, "Votre lien vers le panneau d'approbation");
  assert.ok(panneau.corps.includes('href="https://site/admin?jeton=abc"') && panneau.corps.includes('Entrer dans le panneau') && panneau.corps.includes('Si le bouton ne fonctionne pas'));
  const resume = G.rendre('resume', G.origine('resume'), { '{nombre de propositions}': G.nombreDePropositions(2), '{lien}': 'https://site/admin' }, { propositions: [{ titre: 'Nouvelle : X', proposeLe: '2026-11-20T15:00:00.000Z' }] });
  assert.equal(resume.objet, '2 propositions à examiner dans la cartographie');
  assert.ok(resume.corps.includes('(reçue le 20 novembre)'));
});

test('l\'adresse de la partie anglaise : la même, avec « lang=en » ajouté proprement', () => {
  const cas = [
    ['https://site/proposer?jeton=abc', 'https://site/proposer?jeton=abc&lang=en'],
    ['https://site/proposer?fiche=cartagene&jeton=a.b-c_d', 'https://site/proposer?fiche=cartagene&jeton=a.b-c_d&lang=en'],
    ['https://site/ressource/outil-x', 'https://site/ressource/outil-x?lang=en'],
    ['https://site', 'https://site?lang=en'],
    ['https://site/', 'https://site/?lang=en'],
    ['https://site/x?lang=fr&jeton=abc', 'https://site/x?jeton=abc&lang=en'],
    ['https://site/x?lang=en', 'https://site/x?lang=en'],
    ['https://site/x?jeton=abc#haut', 'https://site/x?jeton=abc&lang=en#haut'],
    ['https://site/x?', 'https://site/x?lang=en'],
    ['', ''],
  ];
  for (const [lien, attendu] of cas) assert.equal(G.lienEnAnglais(lien), attendu, lien);
});

test('message bilingue : le français, un trait pointillé, l\'anglais ; un bouton par partie, « lang=en » dans l\'anglais seulement', () => {
  const lien = 'https://site/proposer?fiche=cartagene&jeton=abc';
  const rendu = G.rendre('lien', G.origine('lien'), { '{but du lien}': 'modifier la fiche CARTaGENE', '{lien}': lien }, { valeursEn: { '{but du lien}': 'edit the entry CARTaGENE' } });
  assert.equal(rendu.bilingue, true);
  assert.equal(rendu.objet, 'Votre lien pour modifier la fiche CARTaGENE / Your link to edit the entry CARTaGENE');
  assert.equal(rendu.lienEn, `${lien}&lang=en`);
  const { fr, en } = parties(rendu.corps);
  assert.deepEqual(rendu.parties, { fr: fr.slice(fr.indexOf('<p>Bonjour')), en });
  // En tête, avant tout le reste : l'annonce de la version anglaise.
  assert.ok(fr.startsWith('<p ') && fr.indexOf(ANNONCE) < fr.indexOf('Bonjour') && fr.indexOf(ANNONCE) > 0);
  assert.equal(rendu.corps.split(ANNONCE).length, 2, 'une seule annonce');
  // La partie française : celle d'avant ce lot, mot pour mot.
  const seul = G.rendre('panneau', { objet: 'O', texte: G.origine('lien').texte.replace('{but du lien}', 'modifier la fiche CARTaGENE') }, { '{lien}': lien }).corps.replace('Entrer dans le panneau', 'Ouvrir le formulaire');
  assert.equal(rendu.parties.fr, seul);
  assert.deepEqual(hrefs(fr), [lien.replace(/&/g, '&amp;')]);
  assert.ok(fr.includes('>Ouvrir le formulaire</a>') && fr.includes('Si le bouton ne fonctionne pas') && fr.includes('24 heures'));
  assert.ok(!fr.includes('lang=en') && !/Hello|Open the form/.test(fr));
  // La partie anglaise : marquée comme telle, son bouton, la même adresse avec lang=en.
  assert.ok(en.startsWith('<div lang="en">') && en.endsWith('</div>'));
  assert.deepEqual(hrefs(en), [`${lien}&lang=en`.replace(/&/g, '&amp;')]);
  assert.ok(en.includes('>Open the form</a>') && en.includes('If the button does not work') && en.includes('24 hours'));
  assert.ok(en.includes('<p>Hello,</p><p>Here is your link to edit the entry CARTaGENE in the RSN resource map.</p>'));
  assert.ok(en.includes(echapper(`${lien}&lang=en`)), 'l\'adresse en clair porte aussi lang=en');
  assert.ok(!/Bonjour|Ouvrir|Si le bouton|modifier la fiche/.test(en));
  assert.equal(rendu.corps.split('lang=en').length, 3, 'lang=en : le bouton anglais et son adresse en clair, rien d\'autre');
  // Un texte après le bouton reste en petit dans les deux parties.
  for (const partie of [fr, en]) assert.equal((partie.match(/font-size:0\.85rem;color:#718096">/g) || []).length, 2);
});

test('message bilingue : les quatre courriels aux proposants, avec leurs valeurs d\'exemple, sans repère oublié', () => {
  const objets = {
    lien: 'Votre lien pour modifier la fiche CARTaGENE / Your link to edit the entry CARTaGENE',
    recue: 'Proposition reçue / Suggestion received',
    approuvee: 'Proposition approuvée : CARTaGENE / Suggestion approved: CARTaGENE',
    refusee: 'Proposition non retenue : Modification : CARTaGENE / Suggestion not accepted: Edit: CARTaGENE',
  };
  for (const id of PROPOSANTS) {
    const ex = G.exemple(id, 'https://carto.exemple/');
    const rendu = G.rendre(id, G.origine(id), ex.valeurs, ex);
    assert.equal(rendu.objet, objets[id], id);
    assert.ok(!/\{[^{}]*\}/.test(rendu.objet + rendu.corps), `${id} : aucun repère ne reste`);
    const { fr, en } = parties(rendu.corps);
    const c = G.courrielDe(id);
    assert.equal(hrefs(fr).length, c.bouton ? 1 : 0, id);
    assert.equal(hrefs(en).length, c.bouton ? 1 : 0, id);
    if (c.bouton) {
      assert.equal(hrefs(en)[0], echapper(G.lienEnAnglais(ex.valeurs['{lien}'])), id);
      assert.ok(en.includes(`>${c.boutonEn}</a>`) && !fr.includes(c.boutonEn) && !en.includes(`>${c.bouton}</a>`), id);
    }
    assert.ok(/^<p>Hello,<\/p>/.test(en.replace('<div lang="en">', '')), id);
  }
});

test('les repères calculés suivent la langue de leur partie : le but du lien, le titre de la proposition', () => {
  assert.equal(G.butDuLien('', 'fr'), 'proposer une ressource');
  assert.equal(G.butDuLien('', 'en'), 'suggest a resource');
  assert.equal(G.butDuLien('CARTaGENE', 'fr'), 'modifier la fiche CARTaGENE');
  assert.equal(G.butDuLien('CARTaGENE', 'en'), 'edit the entry CARTaGENE');
  assert.equal(G.propositionEnAnglais('Nouvelle : Outil X'), 'New: Outil X');
  assert.equal(G.propositionEnAnglais('Modification : CARTaGENE'), 'Edit: CARTaGENE');
  assert.equal(G.propositionEnAnglais('À remplir : Outil Y'), 'To be completed: Outil Y');
  assert.equal(G.propositionEnAnglais('Nouvelle : Modification : X'), 'New: Modification : X', 'seul le préfixe est traduit');
  assert.equal(G.propositionEnAnglais('Un titre sans préfixe connu'), 'Un titre sans préfixe connu');
  const recue = G.rendre('recue', G.origine('recue'), { '{proposition}': 'Nouvelle : Outil X', '{ressource}': 'Outil X' });
  const { fr, en } = parties(recue.corps);
  assert.ok(fr.includes('<strong>Nouvelle : Outil X</strong>') && !fr.includes('New:'));
  assert.ok(en.includes('<strong>New: Outil X</strong>') && !en.includes('Nouvelle'));
  // Le nom de la fiche, lui, n'est jamais traduit.
  const approuvee = G.rendre('approuvee', G.origine('approuvee'), { '{ressource}': 'Entrepôt de données', '{lien}': 'https://site/ressource/x' });
  assert.ok(parties(approuvee.corps).en.includes('Your suggestion for <strong>Entrepôt de données</strong> has been approved.'));
});

test('le commentaire d\'un refus est repris tel quel dans les deux parties', () => {
  const commentaire = 'Le lien proposé ne mène nulle part.\nPouvez-vous le vérifier ?';
  const rendu = G.rendre('refusee', G.origine('refusee'), { '{nom}': 'Pat', '{proposition}': 'Modification : CARTaGENE', '{ressource}': 'CARTaGENE', '{commentaire}': commentaire });
  const { fr, en } = parties(rendu.corps);
  const attendu = '<em>Le lien proposé ne mène nulle part.<br>Pouvez-vous le vérifier ?</em>';
  assert.ok(fr.includes(`Commentaire de la personne qui l&#39;a examinée :<br>${attendu}`));
  assert.ok(en.includes(`Comment from the person who reviewed it:<br>${attendu}`));
  assert.equal(rendu.corps.split(attendu).length, 3, 'une fois par partie');
});

test('tout reste échappé dans les deux parties : le texte des gabarits comme les valeurs', () => {
  const mechant = '<img src=x onerror=alert(1)> & "guillemets"';
  const gabarit = { objet: 'Objet <b>', texte: 'Bonjour <script>fr</script>\n\n{ressource}\n\n{lien}', objetEn: 'Subject <i>', texteEn: 'Hello <script>en</script>\n\n{ressource}\n\n{lien}' };
  const lien = 'https://site/ressource/x?a=1&b="><script>';
  const rendu = G.rendre('approuvee', gabarit, { '{ressource}': mechant, '{lien}': lien });
  const { fr, en } = parties(rendu.corps);
  for (const [partie, langue] of [[fr, 'fr'], [en, 'en']]) {
    assert.ok(!/<script|<img|<b>|<i>/.test(partie), langue);
    assert.ok(partie.includes(`&lt;script&gt;${langue}&lt;/script&gt;`), langue);
    assert.ok(partie.includes(`<strong>${echapper(mechant)}</strong>`), langue);
    assert.equal(hrefs(partie).length, 1, langue);
    assert.ok(!hrefs(partie)[0].includes('"') && !hrefs(partie)[0].includes('<'), langue);
  }
  assert.equal(hrefs(en)[0], echapper(G.lienEnAnglais(lien)));
  // L'objet est du texte brut : rien n'y est interprété, et il reste sur une ligne.
  assert.equal(G.rendre('approuvee', gabarit, { '{ressource}': 'A\nB', '{lien}': lien }).objet, 'Objet <b> / Subject <i>');
  // Une valeur n'est jamais relue, dans aucune des deux parties.
  const accolades = G.rendre('approuvee', G.origine('approuvee'), { '{ressource}': '{lien} {nom}', '{lien}': 'https://site/x' });
  for (const partie of Object.values(parties(accolades.corps))) assert.ok(partie.includes('<strong>{lien} {nom}</strong>'));
});

test('l\'enveloppe d\'un message bilingue : en-tête et pied dans les deux langues, sans version texte', () => {
  const html = G.enveloppe('<p>CORPS</p>', { bilingue: true });
  assert.ok(html.indexOf('Cartographie du Réseau santé numérique') < html.indexOf('Resource Map of the Digital Health Network'));
  assert.ok(html.indexOf('Resource Map of the Digital Health Network') < html.indexOf('<p>CORPS</p>'));
  const pied = html.slice(html.indexOf('<p>CORPS</p>'));
  assert.ok(pied.includes('Réseau santé numérique (RSN)') && pied.includes('Digital Health Network (RSN)') && pied.includes(`mailto:${G.REPONSE}`));
  assert.equal(html.split('<h2').length, 2, 'un seul titre');
  assert.ok(!html.includes('dashed'), 'le trait pointillé sépare les deux parties, pas le pied');
  // Sans l'option : l'enveloppe d'avant, pour les courriels de l'équipe.
  assert.ok(!G.enveloppe('<p>CORPS</p>').includes('Digital Health Network'));
});

test('valider vaut pour chaque langue : le lien requis doit être dans les deux textes', () => {
  const o = G.origine('approuvee');
  const cas = [
    [{ texteEn: 'Hello,\n\nApproved, without a link.' }, 'texteEn', /\{lien\}/],
    [{ texteEn: 'Hello, here it is: {lien}' }, 'texteEn', /seul sur sa ligne/],
    [{ texteEn: 'Hello {commentaire}\n\n{lien}' }, 'texteEn', /\{commentaire\}/],
    [{ texteEn: '   ' }, 'texteEn', /texte/],
    [{ texteEn: `${'t'.repeat(G.TEXTE_MAX)}\n\n{lien}` }, 'texteEn', /5 000/],
    [{ objetEn: ' ' }, 'objetEn', /objet/],
    [{ objetEn: 'Approved {lien}' }, 'objetEn', /\{lien\}/],
    [{ objetEn: 'Approved {inconnu}' }, 'objetEn', /\{inconnu\}/],
    [{ objetEn: 'o'.repeat(G.OBJET_MAX + 1) }, 'objetEn', /200/],
    [{ texte: 'Bonjour, sans lien.' }, 'texte', /\{lien\}/],
  ];
  for (const [change, champ, attendu] of cas) {
    const v = G.valider('approuvee', { ...o, ...change });
    assert.deepEqual([v.ok, v.gabarit, Object.keys(v.erreurs)], [false, null, [champ]], JSON.stringify(change).slice(0, 50));
    assert.match(v.erreurs[champ], attendu);
  }
  // Le commentaire d'un refus est requis dans les deux langues.
  assert.match(G.valider('refusee', { ...G.origine('refusee'), texteEn: 'Not accepted.' }).erreurs.texteEn, /\{commentaire\}/);
  // Les deux langues fautives : chacune a son message.
  assert.deepEqual(Object.keys(G.valider('approuvee', { objet: '', texte: 'x', objetEn: '', texteEn: 'x' }).erreurs).sort(), ['objet', 'objetEn', 'texte', 'texteEn']);
  // Rangé comme le français : espaces, retours de ligne, caractères de commande.
  assert.deepEqual(G.valider('approuvee', { ...o, objetEn: '  Online:\n {ressource} ', texteEn: 'Great. \r\n\r\n{lien}\r\n\u0007' }).gabarit, { ...o, objetEn: 'Online: {ressource}', texteEn: 'Great.\n\n{lien}' });
  // Un anglais d'une autre nature qu'un texte : illisible.
  for (const autre of [12, null, ['x'], {}]) assert.equal(G.valider('approuvee', { ...o, texteEn: autre }).ok, false);
});

test('un réglage ancien, sans anglais, prend le texte anglais d\'origine', () => {
  const ancien = { objet: 'En ligne : {ressource}', texte: 'Bravo {nom} !\n\n{lien}' };
  const o = G.origine('approuvee');
  const attendu = { ...ancien, objetEn: o.objetEn, texteEn: o.texteEn };
  assert.deepEqual(G.valider('approuvee', ancien), { ok: true, gabarit: attendu, erreurs: {} });
  assert.deepEqual(G.gabaritEnVigueur('approuvee', { etat: 'present', valeur: ancien }), { gabarit: attendu, modifie: true, ignore: null, anglaisDOrigine: true });
  // Un seul des deux champs anglais manque : lui seul prend le texte d'origine.
  assert.deepEqual(G.valider('approuvee', { ...ancien, objetEn: 'Online' }).gabarit, { ...ancien, objetEn: 'Online', texteEn: o.texteEn });
  // Les quatre champs enregistrés : ils valent tous.
  const complet = { ...ancien, objetEn: 'Online: {ressource}', texteEn: 'Great!\n\n{lien}' };
  assert.deepEqual(G.gabaritEnVigueur('approuvee', { etat: 'present', valeur: complet }), { gabarit: complet, modifie: true, ignore: null, anglaisDOrigine: false });
  // L'anglais réécrit, le français d'origine : rien à signaler.
  assert.equal(G.gabaritEnVigueur('approuvee', { etat: 'present', valeur: { ...o, texteEn: 'Great!\n\n{lien}' } }).anglaisDOrigine, false);
  // Un anglais enregistré qui ne vaut plus rien : tout le texte d'origine, comme pour le français.
  assert.deepEqual(G.gabaritEnVigueur('approuvee', { etat: 'present', valeur: { ...ancien, objetEn: 'Online', texteEn: 'No link' } }), { gabarit: o, modifie: false, ignore: 'invalide', anglaisDOrigine: false });
  assert.deepEqual(G.gabaritEnVigueur('approuvee', { etat: 'absent' }), { gabarit: o, modifie: false, ignore: null, anglaisDOrigine: false });
  // Le message : le français du panneau, puis l'anglais d'origine.
  const rendu = G.rendre('approuvee', attendu, { '{nom}': 'Pat', '{ressource}': 'Outil X', '{lien}': 'https://site/ressource/outil-x' });
  assert.equal(rendu.objet, 'En ligne : Outil X / Suggestion approved: Outil X');
  assert.ok(rendu.parties.fr.includes('<p>Bravo Pat !</p>') && rendu.parties.en.includes('has been approved. Thank you!'));
});

// ─── L'envoi ───
const BASE = 'base-reglages';
function bancReglages({ reglages = {}, env = {} } = {}) {
  const faux = fauxNotion({});
  const complet = { RESEND_API_KEY: 'cle', NOTION_DB_REGLAGES: BASE, ...env };
  const envois = []; const lignes = [];
  const journal = (...a) => lignes.push(a.join(' '));
  for (const [cle, valeur] of Object.entries(reglages)) {
    const id = `ligne-${cle}`;
    faux.pages.set(id, { id, parent: { database_id: BASE }, properties: { [COLONNES.cle]: { title: [{ type: 'text', text: { content: cle } }] }, [COLONNES.modifieLe]: { date: { start: '2026-11-20T10:00:00.000Z' } }, [COLONNES.modifiePar]: { email: 'tess@exemple.ca' } } });
    faux.blocs.set(id, [{ id: `${id}-bloc`, type: 'code', code: { rich_text: [{ type: 'text', text: { content: JSON.stringify(valeur) } }], language: 'json' } }]);
  }
  const socle = creerReglages(faux.client, complet, { journal });
  const roleDe = async (courriel) => (courriel === 'tess@exemple.ca' ? 'administration' : null);
  const courriels = creerCourriels({ envoyeur: async (m) => { envois.push(m); }, env: complet, journal, reglages: socle, roleDe });
  return { courriels, envois, lignes, faux, socle };
}
const ENVOIS = {
  lien: (c) => c.lienProposer({ a: 'p@exemple.org', lien: 'https://site/proposer?fiche=cartagene&jeton=abc', nomFiche: 'CARTaGENE' }),
  recue: (c) => c.propositionRecue({ a: 'p@exemple.org', titre: 'Nouvelle : Outil X', destinataire: 'Pat' }),
  approuvee: (c) => c.approuvee({ a: 'p@exemple.org', nom: 'Outil X', lienFiche: 'https://site/ressource/outil-x', destinataire: 'Pat' }),
  refusee: (c) => c.refusee({ a: 'p@exemple.org', titre: 'Modification : Outil X', commentaire: 'Le lien ne mène nulle part.', destinataire: 'Pat' }),
  panneau: (c) => c.lienPanneau({ a: 'm@exemple.org', lien: 'https://site/admin?jeton=abc', destinataire: 'Maxime' }),
  resume: (c) => c.resumeHebdomadaire({ a: 'm@exemple.org', propositions: [{ titre: 'Nouvelle : Outil X', proposeLe: '2026-11-20T15:00:00.000Z' }], lienPanneau: 'https://site/admin', destinataire: 'Maxime' }),
};

test('envoi : chaque courriel à un proposant part en UN message, objet double, les deux parties, sans version texte', async () => {
  const attendus = {
    lien: { objet: 'Votre lien pour modifier la fiche CARTaGENE / Your link to edit the entry CARTaGENE', fr: ['modifier la fiche CARTaGENE', 'Ouvrir le formulaire', '24 heures'], en: ['edit the entry CARTaGENE', 'Open the form', '24 hours'], lien: 'https://site/proposer?fiche=cartagene&jeton=abc' },
    recue: { objet: 'Proposition reçue / Suggestion received', fr: ['<strong>Nouvelle : Outil X</strong>', 'sera examinée'], en: ['<strong>New: Outil X</strong>', 'will review it'] },
    approuvee: { objet: 'Proposition approuvée : Outil X / Suggestion approved: Outil X', fr: ['<strong>Outil X</strong>', 'Voir la fiche', 'quelques minutes'], en: ['<strong>Outil X</strong>', 'View the entry', 'a few minutes'], lien: 'https://site/ressource/outil-x' },
    refusee: { objet: 'Proposition non retenue : Modification : Outil X / Suggestion not accepted: Edit: Outil X', fr: ['<strong>Modification : Outil X</strong>', '<em>Le lien ne mène nulle part.</em>', 'répondre à ce courriel'], en: ['<strong>Edit: Outil X</strong>', '<em>Le lien ne mène nulle part.</em>', 'reply to this email'] },
  };
  for (const id of PROPOSANTS) {
    const b = bancReglages();
    assert.deepEqual(await ENVOIS[id](b.courriels), { envoye: true }, id);
    assert.equal(b.envois.length, 1, `${id} : un seul message`);
    const m = b.envois[0];
    assert.deepEqual(Object.keys(m).sort(), ['from', 'html', 'replyTo', 'subject', 'to'], `${id} : pas de version texte brut`);
    assert.equal(m.subject, attendus[id].objet, id);
    assert.ok(m.html.indexOf(ANNONCE) > 0 && m.html.indexOf(ANNONCE) < m.html.indexOf('Bonjour'), id);
    assert.ok(m.html.includes('Resource Map of the Digital Health Network') && m.html.includes('Digital Health Network (RSN)'), `${id} : en-tête et pied dans les deux langues`);
    const { fr, en } = parties(m.html);
    for (const morceau of attendus[id].fr) assert.ok(lisible(fr).includes(morceau), `${id} (fr) : ${morceau}`);
    for (const morceau of attendus[id].en) assert.ok(lisible(en).includes(morceau), `${id} (en) : ${morceau}`);
    if (attendus[id].lien) {
      // Le lien est dans les deux parties ; lang=en seulement dans l'anglaise.
      assert.deepEqual(hrefs(fr), [echapper(attendus[id].lien)], id);
      assert.deepEqual(hrefs(en), [echapper(G.lienEnAnglais(attendus[id].lien))], id);
      assert.ok(!fr.includes('lang=en'), id);
    } else assert.ok(!m.html.includes('lang=en'), id);
  }
  // Sans nom de fiche : proposer une ressource, dans les deux langues.
  const b = bancReglages();
  await b.courriels.lienProposer({ a: 'p@exemple.org', lien: 'https://site/proposer?jeton=abc' });
  assert.equal(b.envois[0].subject, 'Votre lien pour proposer une ressource / Your link to suggest a resource');
  assert.ok(parties(b.envois[0].html).en.includes('href="https://site/proposer?jeton=abc&amp;lang=en"'));
});

test('envoi : les deux courriels à l\'équipe partent comme avant, en français seulement', async () => {
  const attendus = { panneau: "Votre lien vers le panneau d'approbation", resume: '1 proposition à examiner dans la cartographie' };
  for (const id of EQUIPE) {
    const b = bancReglages();
    await ENVOIS[id](b.courriels);
    const m = b.envois[0];
    assert.equal(m.subject, attendus[id], id);
    const ex = { panneau: { '{nom}': 'Maxime', '{lien}': 'https://site/admin?jeton=abc' }, resume: { '{nom}': 'Maxime', '{nombre de propositions}': '1 proposition', '{lien}': 'https://site/admin' } }[id];
    const rendu = G.rendre(id, G.origine(id), ex, { propositions: [{ titre: 'Nouvelle : Outil X', proposeLe: '2026-11-20T15:00:00.000Z' }] });
    assert.equal(m.html, G.enveloppe(rendu.corps), id);
    assert.ok(!m.html.includes(ANNONCE) && !m.html.includes('dashed') && !m.html.includes('lang=en') && !/Hello|Digital Health/.test(m.html), id);
  }
});

test('envoi : un réglage ancien (français seul) part avec l\'anglais d\'origine ; un réglage complet part tel quel', async () => {
  const b = bancReglages({ reglages: {
    'courriel.approuvee': { objet: 'En ligne : {ressource}', texte: 'Bravo {nom} !\n\n{lien}' },
    'courriel.refusee': { objet: 'Refus', texte: 'Motif :\n{commentaire}', objetEn: 'Declined', texteEn: 'Reason:\n{commentaire}' },
  } });
  await ENVOIS.approuvee(b.courriels);
  assert.equal(b.envois[0].subject, 'En ligne : Outil X / Suggestion approved: Outil X');
  let p = parties(b.envois[0].html);
  assert.ok(p.fr.includes('<p>Bravo Pat !</p>') && !p.fr.includes('quelques minutes'));
  assert.ok(p.en.includes('has been approved. Thank you!') && p.en.includes('href="https://site/ressource/outil-x?lang=en"'));
  await ENVOIS.refusee(b.courriels);
  assert.equal(b.envois[1].subject, 'Refus / Declined');
  p = parties(b.envois[1].html);
  assert.ok(p.fr.includes('<p>Motif :<br><em>Le lien ne mène nulle part.</em></p>'));
  assert.ok(p.en.includes('<p>Reason:<br><em>Le lien ne mène nulle part.</em></p>'));
  // Un anglais enregistré sans son lien : tout le texte d'origine repart, avec ses deux liens.
  const c = bancReglages({ reglages: { 'courriel.approuvee': { objet: 'O', texte: 'Bravo.\n\n{lien}', objetEn: 'O', texteEn: 'No link here.' } } });
  await ENVOIS.approuvee(c.courriels);
  assert.equal(c.envois[0].subject, 'Proposition approuvée : Outil X / Suggestion approved: Outil X');
  assert.equal(hrefs(c.envois[0].html).length, 2);
  assert.ok(c.lignes.some((l) => l.includes('« approuvee »') && l.includes("texte d'origine")));
});

test('envoi en mode d\'essai : le message bilingue va à l\'adresse d\'essai, l\'objet nomme le destinataire', async () => {
  const b = bancReglages({ env: { EMAIL_TEST_MODE: 'true', EMAIL_TEST_RECIPIENT: 'essais@exemple.org' } });
  await ENVOIS.recue(b.courriels);
  assert.deepEqual(b.envois[0].to, ['essais@exemple.org']);
  assert.equal(b.envois[0].subject, '[TEST → p@exemple.org] Proposition reçue / Suggestion received');
});

test('« M\'envoyer un essai » envoie le message bilingue complet, y compris un brouillon dans les deux langues', async () => {
  const b = bancReglages();
  assert.deepEqual(await b.courriels.essai({ id: 'lien', a: 'tess@exemple.ca', site: 'https://carto.exemple' }), { ok: true, envoye: true, simule: false });
  assert.equal(b.envois[0].subject, '[ESSAI] Votre lien pour modifier la fiche CARTaGENE / Your link to edit the entry CARTaGENE');
  let p = parties(b.envois[0].html);
  assert.deepEqual(hrefs(p.fr), ['https://carto.exemple/proposer?fiche=cartagene&amp;jeton=exemple']);
  assert.deepEqual(hrefs(p.en), ['https://carto.exemple/proposer?fiche=cartagene&amp;jeton=exemple&amp;lang=en']);
  const brouillon = { id: 'refusee', a: 'tess@exemple.ca', objet: 'Refus', texte: 'Motif : {commentaire}', objetEn: 'Declined', texteEn: 'Reason: {commentaire}' };
  assert.equal((await b.courriels.essai(brouillon)).ok, true);
  assert.equal(b.envois[1].subject, '[ESSAI] Refus / Declined');
  p = parties(b.envois[1].html);
  assert.ok(p.fr.includes('Motif : <em>') && p.en.includes('Reason: <em>'));
  // Un brouillon dont l'anglais est fautif ne part pas.
  const refus = await b.courriels.essai({ ...brouillon, texteEn: 'No reason.' });
  assert.deepEqual([refus.ok, refus.code, Object.keys(refus.erreurs)], [false, 'invalide', ['texteEn']]);
  assert.equal(b.envois.length, 2);
  assert.equal(b.faux.de('pages.create').length, 0, 'essayer n\'enregistre rien');
});

// ─── L'enregistrement ───
test('enregistrer : les quatre champs sont validés et rangés ; l\'anglais fautif est refusé avec son message', async () => {
  const b = bancReglages();
  const bon = { id: 'approuvee', objet: 'En ligne : {ressource}', texte: 'Bravo.\n\n{lien}', objetEn: '  Online: {ressource} ', texteEn: 'Great.\r\n\r\n{lien}\r\n', par: 'tess@exemple.ca' };
  const refus = await b.courriels.enregistrer({ ...bon, texteEn: 'Great, no link.' });
  assert.deepEqual([refus.ok, refus.code, Object.keys(refus.erreurs)], [false, 'invalide', ['texteEn']]);
  assert.equal(b.faux.de('pages.create').length, 0);
  assert.deepEqual(await b.courriels.enregistrer(bon), { ok: true, nom: 'Proposition approuvée' });
  const range = { objet: 'En ligne : {ressource}', texte: 'Bravo.\n\n{lien}', objetEn: 'Online: {ressource}', texteEn: 'Great.\n\n{lien}' };
  assert.deepEqual((await b.socle.lire('courriel.approuvee')).valeur, range);
  await ENVOIS.approuvee(b.courriels);
  assert.equal(b.envois[0].subject, 'En ligne : Outil X / Online: Outil X');
  // La liste du panneau : les quatre champs en vigueur, et les quatre d'origine.
  const vue = (await b.courriels.lister()).liste.find((c) => c.id === 'approuvee');
  assert.deepEqual([vue.bilingue, vue.boutonEn, vue.objet, vue.texte, vue.objetEn, vue.texteEn, vue.modifie, vue.anglaisDOrigine], [true, 'View the entry', range.objet, range.texte, range.objetEn, range.texteEn, true, false]);
  assert.deepEqual(vue.origine, G.origine('approuvee'));
  // Une demande sans anglais (une page restée ouverte pendant la mise en ligne) garde l'anglais en vigueur.
  assert.deepEqual(await b.courriels.enregistrer({ id: 'approuvee', objet: 'Publié : {ressource}', texte: 'Bravo.\n\n{lien}', par: 'tess@exemple.ca' }), { ok: true, nom: 'Proposition approuvée' });
  assert.deepEqual((await b.socle.lire('courriel.approuvee')).valeur, { ...range, objet: 'Publié : {ressource}' });
  // Les quatre textes d'origine, enregistrés tels quels : le réglage est retiré.
  assert.deepEqual(await b.courriels.enregistrer({ ...G.origine('approuvee'), id: 'approuvee', par: 'tess@exemple.ca' }), { ok: true, nom: 'Proposition approuvée', retabli: true });
  assert.equal((await b.socle.lire('courriel.approuvee')).etat, 'absent');
  // Le français d'origine avec un anglais réécrit : c'est un réglage, il reste.
  assert.deepEqual(await b.courriels.enregistrer({ ...G.origine('approuvee'), objetEn: 'Online: {ressource}', id: 'approuvee', par: 'tess@exemple.ca' }), { ok: true, nom: 'Proposition approuvée' });
  assert.equal((await b.socle.lire('courriel.approuvee')).valeur.objetEn, 'Online: {ressource}');
  // Un courriel d'équipe ne stocke jamais d'anglais.
  await b.courriels.enregistrer({ id: 'panneau', objet: 'Entrée', texte: '{lien}', objetEn: 'Entry', texteEn: '{lien}', par: 'tess@exemple.ca' });
  assert.deepEqual((await b.socle.lire('courriel.panneau')).valeur, { objet: 'Entrée', texte: '{lien}' });
  const equipe = (await b.courriels.lister()).liste.find((c) => c.id === 'panneau');
  assert.ok(!equipe.bilingue && !('objetEn' in equipe) && !('texteEn' in equipe) && !('boutonEn' in equipe));
});

test('la liste du panneau signale un français réécrit dont l\'anglais est encore celui d\'origine', async () => {
  const b = bancReglages({ reglages: { 'courriel.recue': { objet: 'Reçu', texte: 'Merci {nom}.' } } });
  const liste = (await b.courriels.lister()).liste;
  const recue = liste.find((c) => c.id === 'recue');
  assert.deepEqual([recue.modifie, recue.anglaisDOrigine, recue.objetEn, recue.texteEn], [true, true, G.origine('recue').objetEn, G.origine('recue').texteEn]);
  assert.ok(liste.filter((c) => c.id !== 'recue').every((c) => !c.anglaisDOrigine));
});

test('rétablir une seule langue : l\'autre reste ; les deux rétablies, le réglage est retiré', async () => {
  const complet = { objet: 'Reçu', texte: 'Merci {nom}.', objetEn: 'Received', texteEn: 'Thanks {nom}.' };
  const b = bancReglages({ reglages: { 'courriel.recue': complet } });
  const o = G.origine('recue');
  assert.deepEqual(await b.courriels.retablir({ id: 'recue', langue: 'en', par: 'tess@exemple.ca' }), { ok: true, nom: 'Proposition reçue', retabli: true, langue: 'en' });
  assert.deepEqual((await b.socle.lire('courriel.recue')).valeur, { ...complet, objetEn: o.objetEn, texteEn: o.texteEn });
  // Déjà d'origine : rien à faire.
  assert.deepEqual(await b.courriels.retablir({ id: 'recue', langue: 'en', par: 'tess@exemple.ca' }), { ok: true, nom: 'Proposition reçue', retabli: true, langue: 'en', inchange: true });
  assert.deepEqual(await b.courriels.retablir({ id: 'recue', langue: 'fr', par: 'tess@exemple.ca' }), { ok: true, nom: 'Proposition reçue', retabli: true, langue: 'fr' });
  assert.equal((await b.socle.lire('courriel.recue')).etat, 'absent');
  // Le français seul rétabli : l'anglais réécrit reste.
  const c = bancReglages({ reglages: { 'courriel.recue': complet } });
  await c.courriels.retablir({ id: 'recue', langue: 'fr', par: 'tess@exemple.ca' });
  assert.deepEqual((await c.socle.lire('courriel.recue')).valeur, { ...complet, objet: o.objet, texte: o.texte });
  // Sans langue : tout le réglage est retiré, comme avant.
  const d = bancReglages({ reglages: { 'courriel.recue': complet } });
  assert.deepEqual(await d.courriels.retablir({ id: 'recue', par: 'tess@exemple.ca' }), { ok: true, nom: 'Proposition reçue', retabli: true });
  assert.equal((await d.socle.lire('courriel.recue')).etat, 'absent');
  // Une langue inconnue, ou une langue pour un courriel d'équipe : refusé.
  assert.deepEqual(await d.courriels.retablir({ id: 'recue', langue: 'es', par: 'tess@exemple.ca' }), { ok: false, code: 'invalide' });
  assert.deepEqual(await d.courriels.retablir({ id: 'panneau', langue: 'en', par: 'tess@exemple.ca' }), { ok: false, code: 'invalide' });
});

// ─── La route du panneau ───
test('route du panneau : la liste donne les deux langues ; enregistrer, essayer et rétablir les portent', async () => {
  const b = banc();
  const liste = (await b.lire('courriels')).corps.courriels;
  for (const c of liste) {
    if (EQUIPE.includes(c.id)) { assert.ok(!c.bilingue && !('texteEn' in c), c.id); continue; }
    assert.deepEqual([c.bilingue, c.objetEn, c.texteEn, c.origine.texteEn], [true, G.origine(c.id).objetEn, G.origine(c.id).texteEn, G.origine(c.id).texteEn], c.id);
  }
  const bon = { id: 'approuvee', objet: 'En ligne : {ressource}', texte: 'Bravo {nom} !\n\n{lien}', objetEn: 'Online: {ressource}', texteEn: 'Well done {nom}!\n\n{lien}' };
  const refus = await b.envoyer('enregistrer-courriel', { ...bon, texteEn: 'Well done, no link.' });
  assert.deepEqual([refus.code, refus.corps.code, Object.keys(refus.corps.erreurs)], [400, 'invalide', ['texteEn']]);
  for (const corps of [{ ...bon, objetEn: 4 }, { ...bon, texteEn: ['x'] }, { ...bon, texteEn: 't'.repeat(20001) }, { ...bon, objetEn: 'o'.repeat(1001) }, { ...bon, objetEn: undefined }, { ...bon, texteEn: undefined }]) {
    assert.equal((await b.envoyer('enregistrer-courriel', corps)).code, 400, 'un anglais sans forme, démesuré ou donné à moitié : illisible');
  }
  assert.equal(b.ecritures(), 0);
  const res = await b.envoyer('enregistrer-courriel', bon);
  assert.equal(res.code, 200);
  assert.deepEqual([res.corps.courriel.objetEn, res.corps.courriel.texteEn, res.corps.courriel.modifie], [bon.objetEn, bon.texteEn, true]);
  const { id, ...range } = bon;
  assert.deepEqual(b.reglagesEcrits(), { 'courriel.approuvee': range });
  assert.ok(!JSON.stringify(b.journalEcrit()).includes('Well done'), 'le texte anglais n\'est pas recopié au journal');
  // L'essai d'un brouillon dans les deux langues.
  const essai = await b.envoyer('essai-courriel', { ...bon, objetEn: 'Draft: {ressource}' });
  assert.equal(essai.code, 200);
  assert.equal(b.envois.at(-1).subject, '[ESSAI] En ligne : CARTaGENE / Draft: CARTaGENE');
  assert.deepEqual(b.envois.at(-1).to, [TESS]);
  // Rétablir l'anglais seul, puis le français : le réglage disparaît.
  const en = await b.envoyer('retablir-courriel', { id: 'approuvee', langue: 'en' });
  assert.deepEqual([en.code, en.corps.retabli, en.corps.langue, en.corps.courriel.objetEn, en.corps.courriel.objet, en.corps.courriel.modifie], [200, true, 'en', G.origine('approuvee').objetEn, bon.objet, true]);
  assert.deepEqual(b.journalEcrit().at(-1), { geste: 'Courriel rétabli', par: TESS, sur: 'Proposition approuvée', phrase: 'a rétabli le texte anglais d\'origine du courriel « Proposition approuvée »' });
  const fr = await b.envoyer('retablir-courriel', { id: 'approuvee', langue: 'fr' });
  assert.deepEqual([fr.code, fr.corps.courriel.modifie], [200, false]);
  assert.deepEqual(b.journalEcrit().at(-1).phrase, 'a rétabli le texte français d\'origine du courriel « Proposition approuvée »');
  assert.deepEqual(b.reglagesEcrits(), {});
  for (const corps of [{ id: 'approuvee', langue: 'es' }, { id: 'approuvee', langue: 3 }, { id: 'panneau', langue: 'en' }]) assert.equal((await b.envoyer('retablir-courriel', corps)).code, 400);
});
