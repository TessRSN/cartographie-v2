/**
 * Les routes publiques des contributions (api/lien.js, api/proposition.js) : la page annonce sa
 * langue, le serveur répond dans cette langue pour ce que le public lit, en français sinon.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const lien = require('../api/lien');
const proposition = require('../api/proposition');
const { signer } = require('../lib/jetons');
const { creerReglages, COLONNES } = require('../lib/reglages');
const { verifierImage } = require('../lib/images');
const { refusPour } = require('../lib/contributions');
const { TEXTES, TEXTES_EN, textes, langueCourante, texteDe } = require('../public/js/texte.js');
const { fauxNotion } = require('./aides/faux-notion');

const secret = 'secret-d-essai';
const ENV = { CONTRIBUTIONS: 'oui', JWT_SECRET: secret, SITE_URL: 'https://carto.exemple', NOTION_DB_REGLAGES: 'base-reglages' };
const OPTIONS = { typePrincipal: ['Logiciel ou application'], secondType: ['Service ou accompagnement'], portee: ['Le Québec', 'International'], modesAcces: ['Ouvert', 'Sur inscription'], langues: ['Français', 'Anglais'], frais: ['Oui', 'Non'], motsCles: ['cancer'], normes: [], outils: [], financePar: [], etat: [] };
const NOUVELLE = { nom: 'Outil X', typePrincipal: 'Logiciel ou application', phrase: 'Une phrase.', lien: 'https://x.org' };

function reponse() {
  return { code: null, corps: null, entetes: {}, setHeader(k, v) { this.entetes[k] = v; }, status(c) { this.code = c; return this; }, json(o) { this.corps = o; return this; }, send(o) { this.corps = o; return this; } };
}
const requete = (method, { body, query = {}, headers = {} } = {}) => ({ method, body, query, headers: { host: 'carto.exemple', 'x-real-ip': '10.0.0.1', ...headers } });
const jeton = (sorte, charge) => signer(sorte, charge, { secret });

function banc({ env = ENV, reglages = {}, brut = {}, pannes = {}, panneNotion = false } = {}) {
  const faux = fauxNotion({ pannes });
  const poser = (cle, json) => {
    const id = `ligne-${cle}`;
    faux.pages.set(id, { id, parent: { database_id: 'base-reglages' }, properties: { [COLONNES.cle]: { title: [{ type: 'text', text: { content: cle } }] }, [COLONNES.modifieLe]: { date: { start: '2026-11-20T10:00:00.000Z' } } } });
    faux.blocs.set(id, [{ id: `${id}-bloc`, type: 'code', code: { rich_text: [{ type: 'text', text: { content: json } }], language: 'json' } }]);
  };
  for (const [cle, valeur] of Object.entries(reglages)) poser(cle, JSON.stringify(valeur));
  for (const [cle, texte] of Object.entries(brut)) poser(cle, texte);
  const socle = creerReglages(faux.client, env, { journal: () => {} });
  const appels = [];
  const noter = (nom, args) => { appels.push({ nom, args }); };
  const deps = {
    env, journal: () => {}, reglages: socle,
    limites: { async autoriserLien(a) { noter('autoriserLien', a); return true; }, async consommerJeton(j) { noter('consommerJeton', j); return true; }, async libererJeton() {} },
    courriels: {
      async lienProposer(m) { noter('lienProposer', m); return { envoye: true }; },
      async lienPanneau(m) { noter('lienPanneau', m); return { envoye: true }; },
      async propositionRecue(m) { noter('propositionRecue', m); return { envoye: true }; },
    },
    propositions: {
      async estApprobateur(c) { return c === 'tess@exemple.ca'; },
      async equipe() { return [{ courriel: 'tess@exemple.ca', nom: 'Tess Berthier', role: 'administration' }]; },
      async enAttenteSur() { return false; },
      async creerProposition(p) { noter('creerProposition', p); return 'prop-1'; },
    },
    notion: {
      async lireFiche(id) { return id === 'fiche-1' ? { id: 'fiche-1', nom: 'Cohorte X', phrase: 'Une phrase.', statutFiche: 'Publiée', porteurIds: [] } : null; },
      async lireOptions() { if (panneNotion) throw new Error('Notion en panne'); return OPTIONS; },
      async lirePorteurs() { return []; },
    },
    source: async () => ({ ressources: [{ nom: 'Cohorte X', adresse: 'cohorte-x' }], porteurs: [], idParAdresse: { 'cohorte-x': 'fiche-1' } }),
    fichiers: { async deposer() { return 'depot-1'; } },
  };
  const de = (nom) => appels.filter((a) => a.nom === nom).map((a) => a.args);
  const appeler = async (g, req) => { const res = reponse(); await g(req, res); return res; };
  return {
    de, appels,
    lien: (body, extra) => appeler(lien.creerGestionnaire(deps), requete('POST', { body, ...extra })),
    lireFormulaire: (query) => appeler(proposition.creerGestionnaire(deps), requete('GET', { query })),
    proposer: (body, extra) => appeler(proposition.creerGestionnaire(deps), requete('POST', { body, ...extra })),
    brut: (nom, req) => appeler((nom === 'lien' ? lien : proposition).creerGestionnaire(deps), req),
    route: (nom, methode, extra) => appeler((nom === 'lien' ? lien : proposition).creerGestionnaire(deps), requete(methode, extra)),
  };
}
const ENVOI = (j, extra = {}) => ({ jeton: j, genre: 'nouvelle', valeurs: NOUVELLE, nomProposant: 'Pat', lienAvecRessource: 'aucun', conditions: true, ...extra });
const FERME = { contributionsOuvertes: false, messageFerme: 'De retour en janvier.', messageFermeEn: 'Back in January.' };
const S = { fr: TEXTES.serveur, en: TEXTES_EN.serveur };

// ─── /api/lien ───
test('/api/lien : une adresse mal formée est refusée dans la langue annoncée, le français par défaut', async () => {
  const b = banc();
  assert.deepEqual((await b.lien({ courriel: 'pas un courriel', but: 'proposer' })).corps, { erreur: "Cette adresse courriel n'a pas la bonne forme." });
  assert.deepEqual((await b.lien({ courriel: 'pas un courriel', but: 'proposer', langue: 'fr' })).corps, { erreur: S.fr.courrielInvalide });
  assert.deepEqual((await b.lien({ courriel: 'pas un courriel', but: 'proposer', langue: 'en' })).corps, { erreur: 'This email address is not in the right format.' });
  assert.deepEqual((await b.lien({ courriel: 'a@b.org', but: 'autre', langue: 'en' })).corps, { erreur: S.en.illisible });
  // Une langue inconnue vaut le français.
  for (const langue of ['de', 'EN', '', null, 1, ['en'], { en: true }]) {
    assert.deepEqual((await b.lien({ courriel: 'pas un courriel', but: 'proposer', langue })).corps, { erreur: S.fr.courrielInvalide }, JSON.stringify(langue));
  }
});

test('/api/lien : la langue ne change rien à l\'envoi du lien ni à la réponse muette', async () => {
  const b = banc();
  const res = await b.lien({ courriel: 'pat@exemple.org', but: 'proposer', langue: 'en' });
  assert.deepEqual([res.code, res.corps], [200, { ok: true }]);
  assert.equal(b.de('lienProposer').length, 1);
  assert.ok(b.de('lienProposer')[0].lien.startsWith('https://carto.exemple/proposer?jeton='));
  assert.deepEqual((await b.lien({ courriel: 'x@exemple.org', but: 'proposer', site: 'robot', langue: 'en' })).corps, { ok: true });
});

test('/api/lien : le lien du panneau répond toujours en français', async () => {
  const b = banc();
  assert.deepEqual((await b.lien({ courriel: 'pas un courriel', but: 'panneau', langue: 'en' })).corps, { erreur: S.fr.courrielInvalide });
  assert.equal((await b.lien({ courriel: 'tess@exemple.ca', but: 'panneau', langue: 'en' })).code, 200);
  assert.equal(b.de('lienPanneau').length, 1);
});

test('/api/lien : fermé, le message de l\'équipe dans la langue annoncée, et les deux versions pour la page', async () => {
  const b = banc({ reglages: FERME });
  const fr = await b.lien({ courriel: 'pat@exemple.org', but: 'proposer' });
  const en = await b.lien({ courriel: 'pat@exemple.org', but: 'modifier', adresse: 'cohorte-x', langue: 'en' });
  const messages = { fr: 'De retour en janvier.', en: 'Back in January.' };
  assert.deepEqual([fr.code, fr.corps], [403, { code: 'contributions-fermees', erreur: 'De retour en janvier.', messages }]);
  assert.deepEqual([en.code, en.corps], [403, { code: 'contributions-fermees', erreur: 'Back in January.', messages }]);
  assert.equal(b.de('lienProposer').length, 0);
});

test('routes : méthode refusée, demande d\'un autre site ou installation fermée, avant toute lecture du corps', async () => {
  const b = banc();
  // Ces refus tombent avant la lecture du corps : aucune page ne les montre, ils restent en français.
  assert.deepEqual((await b.route('lien', 'GET', { query: { langue: 'en' } })).corps, { erreur: 'Méthode non permise.' });
  assert.deepEqual((await b.lien({ courriel: 'a@b.org', but: 'proposer', langue: 'en' }, { headers: { origin: 'https://ailleurs.exemple' } })).corps, { erreur: 'Demande refusée.' });
  assert.deepEqual((await b.route('proposition', 'PUT', { body: { langue: 'en' } })).corps, { erreur: 'Méthode non permise.' });
  assert.deepEqual((await b.proposer(ENVOI(jeton('proposer', { courriel: 'p@exemple.org' }), { langue: 'en' }), { headers: { origin: 'https://ailleurs.exemple' } })).corps, { erreur: 'Demande refusée.' });
  const ferme = banc({ env: { ...ENV, CONTRIBUTIONS: '' } });
  assert.deepEqual((await ferme.lien({ courriel: 'a@b.org', but: 'proposer', langue: 'en' })).corps, { erreur: 'Introuvable.' });
  assert.deepEqual((await ferme.lireFormulaire({ jeton: 'x' })).corps, { erreur: 'Introuvable.' });
});

// ─── /api/proposition ───
test('/api/proposition : la lecture du formulaire donne les conditions dans les deux langues', async () => {
  const b = banc();
  const j = jeton('proposer', { courriel: 'pat@exemple.org' });
  for (const query of [{ jeton: j }, { jeton: j, langue: 'en' }]) {
    const lu = await b.lireFormulaire(query);
    assert.equal(lu.code, 200);
    assert.deepEqual([lu.corps.conditions, lu.corps.conditionsEn], [TEXTES.contribuer.conditions, TEXTES_EN.contribuer.conditions]);
    // Les options restent les valeurs françaises : ce sont les clés, la page en traduit le libellé.
    assert.deepEqual(lu.corps.options.portee, ['Le Québec', 'International']);
  }
  const etat = await b.lireFormulaire({ etat: '1', langue: 'en' });
  assert.deepEqual(etat.corps, { ouvertes: true, message: null, messageEn: null, conditions: TEXTES.contribuer.conditions, conditionsEn: TEXTES_EN.contribuer.conditions });
});

test('/api/proposition : lien expiré, fiche disparue, dans la langue annoncée', async () => {
  const b = banc();
  assert.deepEqual((await b.lireFormulaire({ jeton: 'faux' })).corps, { code: 'lien-expire', erreur: "Ce lien n'est plus valable." });
  assert.deepEqual((await b.lireFormulaire({ jeton: 'faux', langue: 'en' })).corps, { code: 'lien-expire', erreur: 'This link is no longer valid.' });
  assert.deepEqual((await b.proposer({ jeton: 'faux', langue: 'en' })).corps, { code: 'lien-expire', erreur: 'This link is no longer valid.' });
  const disparue = jeton('modifier', { courriel: 'pat@exemple.org', ficheId: 'fiche-9' });
  assert.deepEqual((await b.lireFormulaire({ jeton: disparue })).corps, { code: 'fiche-introuvable', erreur: "Cette fiche n'est plus dans la cartographie." });
  assert.deepEqual((await b.lireFormulaire({ jeton: disparue, langue: 'en' })).corps, { code: 'fiche-introuvable', erreur: 'This entry is no longer in the resource map.' });
  const envoi = await b.proposer({ jeton: disparue, genre: 'modification', valeurs: { phrase: 'Autre phrase.' }, conditions: true, langue: 'en' });
  assert.deepEqual([envoi.code, envoi.corps], [410, { code: 'fiche-introuvable', erreur: 'This entry is no longer in the resource map.' }]);
});

test('/api/proposition : les erreurs de saisie reviennent dans la langue annoncée', async () => {
  const b = banc();
  const j = () => jeton('proposer', { courriel: 'pat@exemple.org' });
  const mauvaises = { nom: '', typePrincipal: 'Logiciel ou application', phrase: 'x'.repeat(301), lien: 'x.org' };
  const fr = await b.proposer(ENVOI(j(), { valeurs: mauvaises }));
  const en = await b.proposer(ENVOI(j(), { valeurs: mauvaises, langue: 'en' }));
  assert.deepEqual([fr.code, fr.corps], [400, { erreurs: { nom: 'Ce champ est obligatoire.', phrase: 'Ce champ dépasse 300 caractères.', lien: 'Cette adresse doit commencer par http:// ou https://.' } }]);
  assert.deepEqual([en.code, en.corps], [400, { erreurs: { nom: 'This field is required.', phrase: 'This field is longer than 300 characters.', lien: 'This address must start with http:// or https://.' } }]);
  assert.deepEqual((await b.proposer(ENVOI(j(), { valeurs: mauvaises, langue: 'de' }))).corps, fr.corps, 'une langue inconnue vaut le français');
  // Les conditions non cochées, une demande illisible, rien de modifié.
  assert.deepEqual((await b.proposer(ENVOI(j(), { conditions: false }))).corps, { erreurs: { conditions: 'Veuillez accepter les conditions de contribution.' } });
  assert.deepEqual((await b.proposer(ENVOI(j(), { conditions: false, langue: 'en' }))).corps, { erreurs: { conditions: 'Please accept the contribution terms.' } });
  assert.deepEqual((await b.proposer(ENVOI(j(), { genre: 'autre', langue: 'en' }))).corps, { erreur: 'The request could not be read.' });
  const modifier = jeton('modifier', { courriel: 'pat@exemple.org', ficheId: 'fiche-1' });
  const rien = await b.proposer({ jeton: modifier, genre: 'modification', valeurs: { phrase: 'Une phrase.' }, conditions: true, langue: 'en' });
  assert.deepEqual([rien.code, rien.corps], [400, { code: 'aucun-changement', erreur: 'You have not changed anything.' }]);
  assert.equal(b.de('creerProposition').length, 0);
});

test('/api/proposition : un logo refusé l\'est dans la langue annoncée', async () => {
  const b = banc();
  const j = () => jeton('proposer', { courriel: 'pat@exemple.org' });
  const texte = { nom: 'logo.png', donnees: Buffer.from('ceci n\'est pas une image, juste du texte').toString('base64') };
  assert.deepEqual((await b.proposer(ENVOI(j(), { logoFichier: texte }))).corps, { erreurs: { logo: "Ce fichier n'est pas une image PNG, JPEG, WebP ou SVG." } });
  assert.deepEqual((await b.proposer(ENVOI(j(), { logoFichier: texte, langue: 'en' }))).corps, { erreurs: { logo: 'This file is not a PNG, JPEG, WebP or SVG image.' } });
  // Chaque message d'image existe dans les deux langues ; sans langue, le français (le panneau s'en sert aussi).
  assert.equal(verifierImage(null).erreur, S.fr.image.absente);
  assert.equal(verifierImage(null, 'en').erreur, S.en.image.absente);
  assert.equal(verifierImage({ donnees: 'A'.repeat(3 * 1024 * 1024) }, 'en').erreur, S.en.image.tropGrosse);
  const svg = (contenu) => ({ donnees: Buffer.from(contenu).toString('base64') });
  assert.equal(verifierImage(svg('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'), 'en').erreur, S.en.image.svgActif);
  assert.equal(verifierImage(svg('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>')).erreur, S.fr.image.svgActif);
  assert.equal(verifierImage(svg(`<svg xmlns="http://www.w3.org/2000/svg">${'<g></g>'.repeat(80000)}</svg>`), 'en').erreur, S.en.image.svgTropGros);
});

test('/api/proposition : une proposition envoyée en anglais est enregistrée comme les autres', async () => {
  const b = banc();
  const res = await b.proposer(ENVOI(jeton('proposer', { courriel: 'pat@exemple.org' }), { langue: 'en' }));
  assert.deepEqual([res.code, res.corps], [200, { ok: true, approuvee: false, courriel: true }]);
  const [creee] = b.de('creerProposition');
  // Ce qui va au panneau reste en français, et les valeurs ne changent pas avec la langue.
  assert.equal(creee.titre, 'Nouvelle : Outil X');
  assert.deepEqual(creee.contenu.propose.typePrincipal, { apres: 'Logiciel ou application' });
});

test('/api/proposition : panne, le message dans la langue annoncée', async () => {
  const b = banc({ panneNotion: true });
  const j = () => jeton('proposer', { courriel: 'pat@exemple.org' });
  assert.deepEqual((await b.proposer(ENVOI(j()))).corps, { erreur: 'Le service est indisponible pour le moment. Réessayez dans quelques minutes.' });
  assert.deepEqual((await b.proposer(ENVOI(j(), { langue: 'en' }))).corps, { erreur: 'The service is unavailable at the moment. Please try again in a few minutes.' });
  assert.equal((await b.lireFormulaire({ jeton: j(), langue: 'en' })).corps.erreur, S.en.indisponible);
});

test('/api/proposition : fermé ou indisponible, le message dans la langue annoncée et les deux versions', async () => {
  const b = banc({ reglages: FERME });
  const j = jeton('proposer', { courriel: 'pat@exemple.org' });
  const messages = { fr: 'De retour en janvier.', en: 'Back in January.' };
  assert.deepEqual((await b.lireFormulaire({ jeton: j, langue: 'en' })).corps, { code: 'contributions-fermees', erreur: 'Back in January.', messages });
  assert.deepEqual((await b.proposer(ENVOI(j, { langue: 'en' }))).corps, { code: 'contributions-fermees', erreur: 'Back in January.', messages });
  assert.deepEqual((await b.proposer(ENVOI(j))).corps, { code: 'contributions-fermees', erreur: 'De retour en janvier.', messages });
  assert.deepEqual((await b.lireFormulaire({ etat: '1' })).corps, { ouvertes: false, message: 'De retour en janvier.', messageEn: 'Back in January.', conditions: TEXTES.contribuer.conditions, conditionsEn: TEXTES_EN.contribuer.conditions });
  // Par précaution (réglage illisible) : « indisponibles », dans les deux langues.
  const doute = banc({ brut: { contributionsOuvertes: 'pas du json' } });
  const precaution = { fr: TEXTES.contribuer.indisponibles, en: TEXTES_EN.contribuer.indisponibles };
  const l = await doute.lien({ courriel: 'pat@exemple.org', but: 'proposer', langue: 'en' });
  assert.deepEqual([l.code, l.corps], [503, { code: 'contributions-indisponibles', erreur: precaution.en, messages: precaution }]);
  assert.deepEqual((await doute.lien({ courriel: 'pat@exemple.org', but: 'proposer' })).corps, { code: 'contributions-indisponibles', erreur: precaution.fr, messages: precaution });
});

test('refusPour : ouvert, rien ; fermé, la langue annoncée ; une langue inconnue vaut le français', () => {
  assert.equal(refusPour({ ouvertes: true, source: 'defaut', message: null, messageEn: null }), null);
  const ferme = { ouvertes: false, source: 'panneau', message: 'Fermé.', messageEn: 'Closed.' };
  assert.deepEqual(refusPour(ferme), { statut: 403, corps: { code: 'contributions-fermees', erreur: 'Fermé.', messages: { fr: 'Fermé.', en: 'Closed.' } } });
  assert.equal(refusPour(ferme, 'en').corps.erreur, 'Closed.');
  assert.equal(refusPour(ferme, 'de').corps.erreur, 'Fermé.');
  // Un état ancien, sans version anglaise : le français partout plutôt que rien.
  assert.deepEqual(refusPour({ ouvertes: false, source: 'precaution', message: 'Indisponible.' }, 'en'), { statut: 503, corps: { code: 'contributions-indisponibles', erreur: 'Indisponible.', messages: { fr: 'Indisponible.', en: 'Indisponible.' } } });
});

test('le serveur ne touche jamais à la langue courante du processus', async () => {
  const b = banc();
  await b.lien({ courriel: 'pas un courriel', but: 'proposer', langue: 'en' });
  await b.proposer(ENVOI(jeton('proposer', { courriel: 'pat@exemple.org' }), { valeurs: { nom: '' }, langue: 'en' }));
  assert.equal(langueCourante(), 'fr');
  assert.equal(textes().serveur.illisible, 'Demande illisible.');
  for (const fichier of ['api/lien.js', 'api/proposition.js', 'lib/contributions.js', 'lib/images.js']) {
    assert.ok(!/definirLangue|amorcerLangue/.test(fs.readFileSync(path.join(__dirname, '..', fichier), 'utf8')), fichier);
  }
});

// ─── Corrections après la relecture ───
test('le corps n\'est lu qu\'après les contrôles : une demande au JSON invalide reçoit la même réponse qu\'avant', async () => {
  // Chez l'hébergeur, lire « body » lève quand le JSON est invalide.
  let lectures = 0;
  const casse = (method, extra = {}) => ({ method, query: {}, headers: { host: 'carto.exemple', 'x-real-ip': '10.0.0.1' }, get body() { lectures += 1; throw new Error('JSON invalide'); }, ...extra });
  const avecOrigine = (method) => { const req = casse(method); req.headers = { ...req.headers, origin: 'https://ailleurs.exemple' }; return req; };
  const b = banc();
  const ferme = banc({ env: { ...ENV, CONTRIBUTIONS: '' } });
  // Refusées avant toute lecture du corps, comme avant : installation fermée, méthode, autre site.
  for (const nom of ['lien', 'proposition']) {
    assert.deepEqual([(await ferme.brut(nom, casse('POST'))).code, (await ferme.brut(nom, casse('POST'))).corps], [404, { erreur: 'Introuvable.' }], nom);
    assert.deepEqual((await b.brut(nom, casse('PUT'))).corps, { erreur: 'Méthode non permise.' }, nom);
    assert.deepEqual([(await b.brut(nom, avecOrigine('POST'))).code, (await b.brut(nom, avecOrigine('POST'))).corps], [403, { erreur: 'Demande refusée.' }], nom);
  }
  assert.equal(lectures, 0, 'aucun de ces refus ne lit le corps');
  // Une lecture du formulaire (GET) ne lit jamais le corps.
  const lu = await b.brut('proposition', casse('GET', { query: { jeton: jeton('proposer', { courriel: 'pat@exemple.org' }), langue: 'en' } }));
  assert.equal(lu.code, 200);
  assert.equal(lectures, 0);
  // Un envoi illisible : /api/proposition répond 502 en français, /api/lien laisse remonter l'erreur, comme avant.
  const envoi = await b.brut('proposition', casse('POST'));
  assert.deepEqual([envoi.code, envoi.corps], [502, { erreur: 'Le service est indisponible pour le moment. Réessayez dans quelques minutes.' }]);
  await assert.rejects(b.brut('lien', casse('POST')), /JSON invalide/);
  assert.equal(b.appels.length, 0);
});
