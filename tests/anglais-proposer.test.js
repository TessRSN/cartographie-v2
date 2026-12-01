/**
 * La page /proposer dans les deux langues, essayée sur un faux document : ce n'est pas un navigateur
 * (rien n'est affiché), mais le vrai script y tourne, avec de fausses réponses du serveur.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { TEXTES, TEXTES_EN, texteDe } = require('../public/js/texte.js');

const OPTIONS = { typePrincipal: ['Logiciel ou application'], secondType: ['Service ou accompagnement'], portee: ['Le Québec', 'International'], modesAcces: ['Ouvert', 'Sur inscription'], langues: ['Français', 'Anglais'], frais: ['Oui', 'Non'] };
const lirePublic = (...morceaux) => fs.readFileSync(path.join(__dirname, '..', 'public', ...morceaux), 'utf8');

// ─── La page /proposer, sur un faux document ───
function fauxElement(id) {
  const ecouteurs = {};
  return {
    id, innerHTML: '', textContent: '', value: '', checked: false, disabled: false, hidden: false, title: '', dataset: {}, attributs: {}, ecouteurs,
    setAttribute(nom, valeur) { this.attributs[nom] = String(valeur); }, getAttribute(nom) { return Object.prototype.hasOwnProperty.call(this.attributs, nom) ? this.attributs[nom] : null; }, removeAttribute(nom) { delete this.attributs[nom]; },
    addEventListener(nom, f) { (ecouteurs[nom] = ecouteurs[nom] || []).push(f); },
    focus() {}, click() {}, scrollIntoView() {}, querySelector() { return null; }, querySelectorAll() { return []; },
    classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
  };
}

// reponses : (methode, chemin, query, corps) => { code, donnees }. recherche : la partie « ?… » de l'adresse.
function faussePage({ recherche = '', retenue = null, reponses, sansStockage = false }) {
  const elements = new Map();
  const element = (id) => { if (!elements.has(id)) elements.set(id, fauxElement(id)); return elements.get(id); };
  const appels = [];
  const garde = retenue ? { 'rsn-lang': retenue } : {};
  const marques = [];  // éléments marqués data-texte* dans proposer.html
  const html = lirePublic('proposer.html');
  for (const m of html.matchAll(/<(\w+)([^>]*\sdata-texte[^>]*)>/g)) {
    const el = fauxElement('');
    for (const a of m[2].matchAll(/data-texte(-[a-z]+)?="([^"]+)"/g)) el.dataset[`texte${a[1] ? a[1][1].toUpperCase() + a[1].slice(2) : ''}`] = a[2];
    marques.push(el);
  }
  const racineHtml = fauxElement('html');
  racineHtml.lang = 'fr';
  racineHtml.attributs['data-theme'] = 'light';
  const document = {
    documentElement: racineHtml, title: 'Proposer une ressource | Cartographie du RSN',
    getElementById: (id) => element(id),
    querySelectorAll: (selecteur) => {
      const m = /^\[data-([a-z-]+)\]$/.exec(selecteur);
      if (!m) return [];
      const cle = m[1].replace(/-([a-z])/g, (_, c) => c.toUpperCase());
      return marques.filter((el) => el.dataset[cle] !== undefined);
    },
  };
  const location = { search: recherche, pathname: '/proposer', hash: '' };
  const remplacements = [];
  const stockage = { getItem: (cle) => (Object.prototype.hasOwnProperty.call(garde, cle) ? garde[cle] : null), setItem: (cle, v) => { garde[cle] = String(v); }, removeItem: (cle) => { delete garde[cle]; } };
  const fetch = async (adresse, options = {}) => {
    const url = new URL(adresse, 'https://carto.exemple');
    const corps = options.body ? JSON.parse(options.body) : undefined;
    const query = Object.fromEntries(url.searchParams);
    appels.push({ methode: options.method || 'GET', chemin: url.pathname, query, corps });
    const r = (await reponses(options.method || 'GET', url.pathname, query, corps)) || { code: 404, donnees: {} };
    return { status: r.code, ok: r.code >= 200 && r.code < 300, json: async () => JSON.parse(JSON.stringify(r.donnees)) };
  };
  const ecouteursFenetre = {};
  const fenetre = {
    document, location, fetch, console, URL, URLSearchParams, JSON, Math, Date, Object, Number, String, Array, Set, Map, Promise, RegExp, Error,
    history: { state: null, replaceState: (etat, titre, adresse) => { remplacements.push(adresse); location.search = adresse.includes('?') ? adresse.slice(adresse.indexOf('?')) : ''; } },
    addEventListener: (nom, f) => { (ecouteursFenetre[nom] = ecouteursFenetre[nom] || []).push(f); }, defilements: [], scrollTo(...args) { this.defilements.push(args); },
  };
  if (sansStockage) Object.defineProperty(fenetre, 'localStorage', { get() { throw new Error('refusé'); } });
  else fenetre.localStorage = stockage;
  fenetre.window = fenetre; fenetre.globalThis = fenetre;
  const contexte = vm.createContext(fenetre);
  for (const script of ['texte.js', 'champs.js', 'proposer.js']) vm.runInContext(lirePublic('js', script), contexte, { filename: script });
  const repos = async () => { for (let i = 0; i < 6; i += 1) await new Promise((suite) => setTimeout(suite, 0)); };
  const racine = element('proposer');
  const declencher = async (el, nom, evenement) => { for (const f of el.ecouteurs[nom] || []) await f(evenement); await repos(); };
  return {
    repos, appels, garde, remplacements, document, location, marques, element,
    html: () => racine.innerHTML,
    langue: () => declencher(element('boutonLangue'), 'click', {}),
    cliquer: (bouton) => declencher(racine, 'click', { target: { closest: () => ({ type: 'button', id: '', dataset: {}, ...bouton }) } }),
    soumettre: () => declencher(racine, 'submit', { target: { id: 'formulaire' }, preventDefault() {} }),
    // L'écran « Recevoir un lien ». Sans attendre la réponse : pour agir pendant l'envoi.
    demanderLien: () => { const fini = declencher(racine, 'submit', { target: { id: 'demandeLien' }, preventDefault() {} }); return { fini }; },
    racine, fenetre,
    saisir: (cible) => declencher(racine, 'input', { target: { dataset: {}, ...cible } }),
    revenir: async () => { for (const f of ecouteursFenetre.pageshow || []) await f({ persisted: true }); await repos(); },
    codeLangue: () => [element('codeLangue').textContent, element('boutonLangue').attributs.lang, element('boutonLangue').attributs['aria-label']],
  };
}
const FORMULAIRE = (extra = {}) => ({ genre: 'nouvelle', fiche: null, options: { typePrincipal: OPTIONS.typePrincipal, secondType: OPTIONS.secondType, portee: OPTIONS.portee, modesAcces: OPTIONS.modesAcces, langues: OPTIONS.langues, frais: OPTIONS.frais, typesDonnees: [], collecte: [] }, existantes: { motsCles: ['cancer'], normes: [], outils: [], financePar: [], porteurs: ['CHUM'] }, dejaEnAttente: false, conditions: TEXTES.contribuer.conditions, conditionsEn: TEXTES_EN.contribuer.conditions, ...extra });
const ouvert = (extra = {}) => (methode, chemin, query) => {
  if (chemin === '/api/proposition' && methode === 'GET' && query.etat) return { code: 200, donnees: { ouvertes: true, message: null, messageEn: null, conditions: TEXTES.contribuer.conditions, conditionsEn: TEXTES_EN.contribuer.conditions } };
  if (chemin === '/api/proposition' && methode === 'GET') return { code: 200, donnees: FORMULAIRE(extra) };
  if (chemin === '/api/proposition') return { code: 200, donnees: { ok: true, approuvee: false } };
  return { code: 200, donnees: { ok: true } };
};

test('page /proposer : en français par défaut ; le bouton passe tout en anglais, sans rechargement, et retient le choix', async () => {
  const p = faussePage({ reponses: ouvert() });
  await p.repos();
  assert.equal(p.document.documentElement.lang, 'fr');
  assert.ok(p.html().includes('Recevoir un lien par courriel') && p.html().includes('Retour à la cartographie') && p.html().includes('Une question ? Écrivez-nous à'));
  assert.equal(p.document.title, 'Proposer une ressource | Cartographie du RSN');
  assert.deepEqual(p.codeLangue(), ['EN', 'en', 'Switch to English']);
  await p.langue();
  assert.equal(p.document.documentElement.lang, 'en');
  assert.equal(p.garde['rsn-lang'], 'en');
  for (const attendu of ['Receive a link by email', 'To suggest a resource, enter your email address', 'Your email address', 'Send me the link', 'Back to the resource map', 'Have a question? Write to us at']) assert.ok(p.html().includes(attendu), attendu);
  for (const francais of ['Recevoir', 'Retour', 'Votre', 'Une question']) assert.ok(!p.html().includes(francais), `resté en français : ${francais}`);
  assert.equal(p.document.title, 'Suggest a resource | RSN Resource Map');
  assert.deepEqual(p.codeLangue(), ['FR', 'fr', 'Passer au français']);
  // Les textes du bandeau (data-texte*) suivent.
  const bandeau = Object.fromEntries(p.marques.map((el) => [el.dataset.texte || el.dataset.texteAria || el.dataset.texteAlt, el.textContent || el.attributs['aria-label'] || el.attributs.alt]));
  assert.equal(bandeau.titre, 'Digital Health Resource Map');
  assert.equal(bandeau['contribuer.retourCarte'], 'Back to the resource map');
  assert.equal(bandeau.accueil, 'Back to the resource map home page');
  assert.equal(bandeau.logo, 'RSN logo');
  assert.equal(p.element('boutonTheme').attributs['aria-label'], 'Switch to dark mode');
  await p.langue();
  assert.equal(p.document.documentElement.lang, 'fr');
  assert.ok(p.html().includes('Recevoir un lien par courriel'));
  assert.equal(p.garde['rsn-lang'], 'fr');
});

test('page /proposer : la langue retenue par le navigateur vaut dès l\'arrivée, et part avec chaque demande', async () => {
  const p = faussePage({ recherche: '?jeton=abc', retenue: 'en', reponses: ouvert() });
  await p.repos();
  assert.equal(p.document.documentElement.lang, 'en');
  assert.deepEqual(p.appels[0], { methode: 'GET', chemin: '/api/proposition', query: { jeton: 'abc', langue: 'en' }, corps: undefined });
  for (const attendu of ['Suggest a resource', 'Step 1 of 2', 'What type of resource is it?', 'Software or application', 'Something you install or use.', 'For example: an image analysis tool, a patient app.', 'I would rather have the RSN team fill in the entry']) assert.ok(p.html().includes(attendu), attendu);
  // La carte d'un type garde la valeur française : c'est elle qui part au serveur.
  assert.ok(p.html().includes('data-type="Logiciel ou application"'));
  assert.ok(!/Étape|Proposer|Par exemple|Logiciel ou application<\/strong>/.test(p.html()));
  await p.cliquer({ dataset: { type: 'Logiciel ou application' } });
  for (const attendu of ['Step 2 of 3', 'The essentials', 'Name of the resource', 'required', '<option value="Le Québec" >Quebec</option>', '<option value="International" >International</option>', 'data-option="Sur inscription" >Registration required', 'data-option="Anglais" >English', 'Type, then press Enter', 'Continue', 'Choose…']) assert.ok(p.html().includes(attendu), attendu);
  // Rien de rempli : les erreurs sont en anglais.
  await p.soumettre();
  assert.ok(p.html().includes('Some fields need to be corrected before you continue.') && p.html().includes('This field is required.'));
  // Changement de langue en cours de saisie : étape gardée, saisie gardée, erreurs redites en français.
  await p.saisir({ dataset: { cle: 'autresNoms' }, value: 'OX' });
  await p.langue();
  for (const attendu of ['Étape 2 sur 3', 'Nom de la ressource', 'Ce champ est obligatoire.', 'Certains champs sont à corriger avant de continuer.', '<option value="Le Québec" >Le Québec</option>', 'value="OX"']) assert.ok(p.html().includes(attendu), attendu);
  assert.ok(!/This field|Step 2|Quebec</.test(p.html()));
  assert.equal(p.garde['rsn-lang'], 'fr');
});

test('page /proposer : ?lang=en force l\'anglais et le retient ; au bouton, l\'adresse perd son « lang= » et garde le jeton', async () => {
  const p = faussePage({ recherche: '?fiche=cohorte-x&jeton=abc&lang=en', retenue: 'fr', reponses: ouvert({ genre: 'modification', fiche: { nom: 'Cohorte X', adresse: 'cohorte-x', valeurs: { nom: 'Cohorte X', typePrincipal: 'Logiciel ou application', phrase: 'Une phrase.', lien: 'https://x.org', portee: 'Le Québec', modesAcces: ['Ouvert'] } } }) });
  await p.repos();
  assert.equal(p.garde['rsn-lang'], 'en');
  assert.equal(p.appels[0].query.langue, 'en');
  assert.ok(p.html().includes('Edit the entry: Cohorte X') && p.html().includes('<option value="Le Québec" selected>Quebec</option>'));
  assert.equal(p.document.title, 'Edit the entry: Cohorte X | RSN Resource Map');
  await p.langue();
  assert.deepEqual(p.remplacements, ['/proposer?fiche=cohorte-x&jeton=abc']);
  assert.ok(p.html().includes('Modifier la fiche Cohorte X') && p.html().includes('<option value="Le Québec" selected>Le Québec</option>'));
  assert.equal(p.document.title, 'Modifier la fiche Cohorte X | Cartographie du RSN');
  // Une valeur inconnue de « lang » est ignorée.
  const q = faussePage({ recherche: '?lang=de', reponses: ouvert() });
  await q.repos();
  assert.equal(q.document.documentElement.lang, 'fr');
  assert.equal(q.garde['rsn-lang'], undefined);
});

test('page /proposer : l\'envoi annonce la langue, les erreurs du serveur s\'affichent, puis le merci dans la langue', async () => {
  let envois = 0;
  const reponses = (methode, chemin, query, corps) => {
    if (methode === 'POST' && chemin === '/api/proposition') { envois += 1; return envois === 1 ? { code: 400, donnees: { erreurs: { lien: 'This address must start with http:// or https://.' } } } : { code: 200, donnees: { ok: true, approuvee: false } }; }
    return ouvert()(methode, chemin, query, corps);
  };
  const p = faussePage({ recherche: '?jeton=abc', retenue: 'en', reponses });
  await p.repos();
  await p.cliquer({ dataset: { type: 'Logiciel ou application' } });
  for (const [cle, value] of [['nom', 'Outil X'], ['phrase', 'Une phrase.'], ['lien', 'https://x.org']]) await p.saisir({ dataset: { cle }, value });
  await p.soumettre();
  assert.ok(p.html().includes('Step 3 of 3') && p.html().includes('About you') && p.html().includes(TEXTES_EN.contribuer.conditions) && p.html().includes('Send suggestion'));
  // Sans la case cochée : « Required. », rien ne part.
  await p.soumettre();
  assert.ok(p.html().includes('Required.'));
  assert.equal(envois, 0);
  await p.saisir({ id: 'conditions', checked: true });
  await p.soumettre();
  const envoi = p.appels.find((a) => a.methode === 'POST');
  assert.equal(envoi.corps.langue, 'en');
  assert.deepEqual(envoi.corps.valeurs, { nom: 'Outil X', typePrincipal: 'Logiciel ou application', phrase: 'Une phrase.', lien: 'https://x.org' });
  assert.ok(p.html().includes('This address must start with http:// or https://.') && p.html().includes('Step 2 of 3'));
  await p.soumettre(); await p.soumettre();
  assert.ok(p.html().includes('Thank you, your suggestion has been sent') && p.html().includes('A member of the team will review it.'));
  await p.langue();
  assert.ok(p.html().includes('Merci, votre proposition est envoyée') && !p.html().includes('Thank you'));
});

test('page /proposer : le texte des conditions réglé par l\'équipe, dans la langue de la page', async () => {
  const p = faussePage({ recherche: '?jeton=abc', reponses: ouvert({ genre: 'modification', fiche: { nom: 'Cohorte X', adresse: 'cohorte-x', valeurs: { nom: 'Cohorte X', typePrincipal: 'Service ou accompagnement', phrase: 'Une phrase.', lien: 'https://x.org' } }, conditions: 'Conditions de l\'équipe.', conditionsEn: 'Terms set by the team.' }) });
  await p.repos();
  assert.ok(p.html().includes('<span class="f-conditions">Conditions de l&#39;équipe.</span>'));
  await p.langue();
  assert.ok(p.html().includes('<span class="f-conditions">Terms set by the team.</span>') && !p.html().includes('Conditions de l'));
  // Un serveur qui ne donne pas la version anglaise : le texte anglais d'origine, jamais le français.
  const q = faussePage({ recherche: '?jeton=abc', retenue: 'en', reponses: ouvert({ genre: 'modification', fiche: { nom: 'Cohorte X', adresse: 'cohorte-x', valeurs: { nom: 'Cohorte X', typePrincipal: 'Service ou accompagnement', phrase: 'Une phrase.', lien: 'https://x.org' } }, conditions: 'Conditions de l\'équipe.', conditionsEn: undefined }) });
  await q.repos();
  assert.ok(q.html().includes(`<span class="f-conditions">${TEXTES_EN.contribuer.conditions}</span>`));
});

test('page /proposer : contributions fermées, le message de l\'équipe suit la langue', async () => {
  const fermees = (methode, chemin, query) => (query.etat ? { code: 200, donnees: { ouvertes: false, message: 'De retour en janvier.', messageEn: 'Back in January.' } } : { code: 403, donnees: { code: 'contributions-fermees', erreur: query.langue === 'en' ? 'Back in January.' : 'De retour en janvier.', messages: { fr: 'De retour en janvier.', en: 'Back in January.' } } });
  const p = faussePage({ reponses: fermees });
  await p.repos();
  assert.ok(p.html().includes('De retour en janvier.') && !p.html().includes('<form'));
  await p.langue();
  assert.ok(p.html().includes('Back in January.') && !p.html().includes('De retour') && p.html().includes('Back to the resource map'));
  // Avec un lien : le refus du serveur, puis l'autre version au changement de langue.
  const q = faussePage({ recherche: '?jeton=abc', retenue: 'en', reponses: fermees });
  await q.repos();
  assert.ok(q.html().includes('Back in January.'));
  await q.langue();
  assert.ok(q.html().includes('De retour en janvier.') && !q.html().includes('Back in'));
});

test('page /proposer : lien expiré, fiche disparue et panne, dans la langue de la page', async () => {
  const cas = (code, donnees) => faussePage({ recherche: '?jeton=abc', retenue: 'en', reponses: () => ({ code, donnees }) });
  const expire = cas(401, { code: 'lien-expire' });
  await expire.repos();
  assert.ok(expire.html().includes('This link is no longer valid: it lasts 24 hours') && expire.html().includes('Receive a link by email'));
  await expire.langue();
  assert.ok(expire.html().includes('Ce lien n&#39;est plus valable') && !expire.html().includes('This link'));
  const disparue = cas(410, { code: 'fiche-introuvable' });
  await disparue.repos();
  assert.ok(disparue.html().includes('This entry is no longer in the resource map.'));
  const panne = cas(502, {});
  await panne.repos();
  assert.ok(panne.html().includes('The service is unavailable at the moment.'));
  await panne.langue();
  assert.ok(panne.html().includes('Le service est indisponible pour le moment.'));
});

test('page /proposer : sans localStorage, le français, et le bouton marche pour la visite', async () => {
  const p = faussePage({ reponses: ouvert(), sansStockage: true });
  await p.repos();
  assert.equal(p.document.documentElement.lang, 'fr');
  assert.ok(p.html().includes('Recevoir un lien par courriel'));
  await p.langue();
  assert.equal(p.document.documentElement.lang, 'en');
  assert.ok(p.html().includes('Receive a link by email'));
});

test('page /proposer : au retour arrière, la langue changée ailleurs est reprise', async () => {
  const p = faussePage({ reponses: ouvert() });
  await p.repos();
  p.garde['rsn-lang'] = 'en';
  await p.revenir();
  assert.equal(p.document.documentElement.lang, 'en');
  assert.ok(p.html().includes('Receive a link by email'));
  assert.deepEqual(p.codeLangue(), ['FR', 'fr', 'Passer au français']);
});

test('proposer.html : textes marqués pour les deux langues, bouton de langue, message sans JavaScript dans les deux langues', () => {
  const html = lirePublic('proposer.html');
  for (const cle of ['accueil', 'logo', 'titre', 'contribuer.retourCarte', 'contribuer.chargement']) {
    assert.ok(html.includes(`"${cle}"`), cle);
    assert.ok(texteDe(cle, 'en') && texteDe(cle, 'en') !== texteDe(cle, 'fr'), cle);
  }
  assert.match(html, /<noscript>[\s\S]*Ce formulaire a besoin de JavaScript\.[\s\S]*<span lang="en">This form requires JavaScript\.<\/span>[\s\S]*<\/noscript>/);
  // Le lien de retour n'est pas le premier bouton du bandeau à être caché sur téléphone à la place du bouton de langue.
  const controles = html.slice(html.indexOf('<div class="header-controls">'), html.indexOf('</header>'));
  assert.ok(controles.indexOf('contribuer.retourCarte') < controles.indexOf('boutonLangue') && controles.indexOf('boutonLangue') < controles.indexOf('boutonTheme'));
});

// ─── Corrections après l'essai au navigateur et la relecture ───
test('page /proposer : avec des erreurs affichées, la bascule ne déplace ni le focus ni la page', async () => {
  const p = faussePage({ recherche: '?jeton=abc', reponses: ouvert() });
  await p.repos();
  await p.cliquer({ dataset: { type: 'Logiciel ou application' } });
  // Le premier champ fautif, tel que le formulaire le cherche pour y poser le focus.
  const gestes = [];
  const fautif = { focus() { gestes.push('focus'); }, scrollIntoView() { gestes.push('defilement'); } };
  p.racine.querySelector = (selecteur) => (/en-erreur/.test(selecteur) ? fautif : null);
  await p.soumettre();
  assert.deepEqual(gestes, ['focus', 'defilement'], 'après un envoi refusé, le focus va au champ à corriger');
  gestes.length = 0; p.fenetre.defilements.length = 0;
  let titre = 0;
  p.element('titreEtape').focus = () => { titre += 1; };
  await p.langue();
  assert.ok(p.html().includes('This field is required.'), 'les erreurs sont redites');
  assert.deepEqual(gestes, [], 'le focus reste sur le bouton de langue');
  assert.deepEqual([titre, p.fenetre.defilements.length], [0, 0], 'la page ne défile pas');
});

test('page /proposer : une valeur écrite dans une liste sans être ajoutée n\'est pas perdue à la bascule', async () => {
  const p = faussePage({ recherche: '?jeton=abc', reponses: ouvert() });
  await p.repos();
  await p.cliquer({ dataset: { type: 'Logiciel ou application' } });
  // Ce que la personne a tapé dans « Mots-clés » et « Normes », sans appuyer sur Entrée.
  p.racine.querySelectorAll = (selecteur) => (selecteur === '[data-ajout]' ? [{ dataset: { ajout: 'motsCles' }, value: 'irm de diffusion' }, { dataset: { ajout: 'normes' }, value: '' }] : []);
  p.element('c-motsCles').value = '';
  await p.langue();
  assert.equal(p.element('c-motsCles').value, 'irm de diffusion');
  assert.ok(p.html().includes('Keywords'));
  // Rien n'est ajouté à la saisie pour autant : la valeur attend toujours.
  assert.ok(!p.html().includes('irm de diffusion'));
});

test('page /proposer, « Recevoir un lien » : basculer pendant l\'envoi ne réactive pas le bouton et ne double pas l\'envoi', async () => {
  let repondre;
  const attente = new Promise((suite) => { repondre = suite; });
  const reponses = (methode, chemin, query) => (chemin === '/api/lien' ? attente : ouvert()(methode, chemin, query));
  const p = faussePage({ reponses });
  await p.repos();
  p.element('courrielLien').value = 'pat@exemple.org';
  const envoi = p.demanderLien();
  await p.repos();
  assert.match(p.html(), /<button type="submit" class="f-bouton principal droite" disabled>Recevoir le lien<\/button>/);
  await p.langue();
  assert.match(p.html(), /<button type="submit" class="f-bouton principal droite" disabled>Send me the link<\/button>/, 'le bouton reste inactif pendant l\'envoi');
  assert.ok(p.html().includes('value="pat@exemple.org"'), 'l\'adresse écrite reste dans le champ');
  // Un second envoi pendant le premier ne part pas.
  await p.demanderLien().fini;
  assert.equal(p.appels.filter((a) => a.chemin === '/api/lien').length, 1);
  assert.deepEqual(p.appels.find((a) => a.chemin === '/api/lien').corps, { courriel: 'pat@exemple.org', but: 'proposer', site: '', langue: 'fr' });
  repondre({ code: 200, donnees: { ok: true } });
  await envoi.fini;
  await p.repos();
  assert.ok(p.html().includes('If this address is valid, a link has just been sent to you.'), 'la suite arrive dans la langue du moment');
});

test('page /proposer, « Recevoir un lien » : le message affiché (adresse mal formée, panne) survit à la bascule, dans la nouvelle langue', async () => {
  const reponses = (methode, chemin, query) => (chemin === '/api/lien' ? { code: 500, donnees: {} } : ouvert()(methode, chemin, query));
  const p = faussePage({ reponses });
  await p.repos();
  p.element('courrielLien').value = 'pas un courriel';
  await p.demanderLien().fini;
  assert.ok(p.html().includes('<p class="erreur" id="erreurLien" role="alert">Cette adresse courriel n&#39;a pas la bonne forme.</p>'));
  await p.langue();
  assert.ok(p.html().includes('<p class="erreur" id="erreurLien" role="alert">This email address is not in the right format.</p>'));
  assert.ok(p.html().includes('value="pas un courriel"'));
  assert.equal(p.appels.filter((a) => a.chemin === '/api/lien').length, 0);
  // Une panne : le message, puis le bouton de nouveau actif ; la bascule garde l'un et l'autre.
  p.element('courrielLien').value = 'pat@exemple.org';
  await p.demanderLien().fini;
  assert.ok(p.html().includes('id="erreurLien" role="alert">The service is unavailable at the moment.'));
  assert.match(p.html(), /<button type="submit" class="f-bouton principal droite" >Send me the link<\/button>/);
  await p.langue();
  assert.ok(p.html().includes('id="erreurLien" role="alert">Le service est indisponible pour le moment.'));
});

test('page /proposer, « Recevoir un lien » : le libellé du champ piège suit la langue, sans changer le piège', () => {
  assert.equal(TEXTES.contribuer.piege, 'Laisser ce champ vide');
  assert.equal(TEXTES_EN.contribuer.piege, 'Leave this field empty');
  const source = lirePublic('js', 'proposer.js');
  assert.ok(!source.includes('Laisser ce champ vide'), 'le libellé ne reste pas écrit en français dans le script');
  // Le piège lui-même ne bouge pas : même classe, même champ, hors de la tabulation et des lecteurs d'écran.
  assert.match(source, /<div class="f-piege" aria-hidden="true"><label>\$\{e\(T\.piege\)\}<input type="text" id="siteLien" name="rsn-verification" tabindex="-1" autocomplete="off"><\/label><\/div>/);
});
