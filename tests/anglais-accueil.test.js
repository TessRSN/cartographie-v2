/**
 * L'accueil dans les deux langues, essayé sur un faux document : les vrais scripts de la page
 * (app.js, carte.js, graphe.js et ce qu'ils chargent) y tournent, avec un faux export et un faux
 * Leaflet. Ce n'est pas un navigateur : rien n'est affiché, et le graphe (vis-network) n'est pas
 * construit. Cela vérifie que la page se dessine et change de langue sans erreur, et ce qu'elle écrit.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const lirePublic = (...morceaux) => fs.readFileSync(path.join(__dirname, '..', 'public', ...morceaux), 'utf8');
const SCRIPTS = ['mots-cles.js', 'libelles-sujets.js', 'texte.js', 'recherche.js', 'fiche.js', 'connexions.js', 'app.js', 'carte.js', 'graphe.js'];

// Un faux élément : il garde ce qu'on y écrit et ce qu'on y ajoute, et accepte tout le reste.
function fauxElement(id = '') {
  const classes = new Set();
  const el = {
    id, children: [], dataset: {}, style: {}, attributs: {}, ecouteurs: {}, value: '', checked: false, disabled: false, hidden: false, open: false, title: '', className: '', scrollTop: 0, htmlFor: '', type: '',
    classList: { add: (...c) => c.forEach((x) => classes.add(x)), remove: (...c) => c.forEach((x) => classes.delete(x)), toggle: (c, force) => { const mettre = force === undefined ? !classes.has(c) : !!force; if (mettre) classes.add(c); else classes.delete(c); return mettre; }, contains: (c) => classes.has(c) },
    setAttribute(nom, valeur) { this.attributs[nom] = String(valeur); }, getAttribute(nom) { return Object.prototype.hasOwnProperty.call(this.attributs, nom) ? this.attributs[nom] : null; }, removeAttribute(nom) { delete this.attributs[nom]; },
    addEventListener(nom, f) { (this.ecouteurs[nom] = this.ecouteurs[nom] || []).push(f); },
    append(...ajouts) { for (const a of ajouts) this.children.push(a); }, appendChild(a) { this.children.push(a); return a; }, insertBefore(a) { this.children.push(a); return a; }, replaceChildren(...ajouts) { this.children = ajouts; this.ecrit = ''; },
    // Recherche parmi les descendants : « .classe », « input[type="checkbox"] », « input:checked ». Tout autre sélecteur : rien de connu.
    descendants() { return this.children.filter((c) => typeof c !== 'string').flatMap((c) => [c, ...c.descendants()]); },
    trouver(selecteur) {
      const classe = /^\.([\w-]+)$/.exec(selecteur);
      if (classe) return this.descendants().filter((d) => String(d.className).split(/\s+/).includes(classe[1]) || d.classList.contains(classe[1]));
      if (selecteur === 'input[type="checkbox"]') return this.descendants().filter((d) => d.type === 'checkbox');
      if (selecteur === 'input:checked') return this.descendants().filter((d) => d.type === 'checkbox' && d.checked);
      return [];
    },
    querySelector(selecteur) { return this.trouver(selecteur)[0] || fauxElement(); }, querySelectorAll(selecteur) { return this.trouver(selecteur); }, closest() { return null; }, contains() { return false; },
    focus() {}, click() {}, remove() {}, scrollIntoView() {}, showModal() { this.open = true; }, close() { this.open = false; for (const f of this.ecouteurs.close || []) f({}); },
    getBoundingClientRect() { return { left: 0, right: 0, top: 0, bottom: 0, width: 0, height: 0 }; },
    ecrit: '',
  };
  Object.defineProperty(el, 'textContent', { get() { return this.ecrit + this.children.map((c) => (typeof c === 'string' ? c : c.textContent)).join(''); }, set(v) { this.ecrit = String(v); this.children = []; } });
  Object.defineProperty(el, 'innerHTML', { get() { return this.ecrit; }, set(v) { this.ecrit = String(v); this.children = []; } });
  Object.defineProperty(el, 'previousElementSibling', { get() { return fauxElement(); } });
  Object.defineProperty(el, 'parentElement', { get() { return fauxElement(); } });
  Object.defineProperty(el, 'firstElementChild', { get() { return this.children[0] || fauxElement(); } });
  return el;
}
// Tout ce qu'un élément et ses descendants disent : textes, et libellés pour lecteur d'écran.
function dit(el) {
  if (typeof el === 'string') return el;
  const propres = [el.ecrit, el.attributs['aria-label'] ? `[${el.attributs['aria-label']}]` : '', el.title ? `{${el.title}}` : ''].join('');
  return propres + el.children.map(dit).join('|');
}

const FICHE = (nom, extra = {}) => ({
  nom, adresse: nom.toLowerCase().replace(/[^a-z0-9]+/g, '-'), autresNoms: '', typePrincipal: 'Logiciel ou application', secondType: null, phrase: `Phrase de ${nom}.`, description: '',
  motsCles: [], normes: [], outils: [], lien: 'https://exemple.org', autresLiens: '', etat: 'Actif', verifieeLe: '2026-11-24', langues: ['Français'], modesAcces: ['Ouvert'], commentAcceder: null, frais: 'Non',
  environnementSecurise: false, reserveA: '', responsable: '', profilResponsable: null, contact: null, portee: 'Le Québec', financePar: [], population: '', periode: '', typesDonnees: [], collecte: null,
  jumelage: false, dictionnaire: null, depotCode: null, licence: '', porteurs: [{ nom: 'Mila' }], lieu: { porteur: 'Mila', latitude: 45.53, longitude: -73.61 }, liens: [], logo: null, ...extra,
});
const RESSOURCES = () => [
  FICHE('CBRAIN', { typePrincipal: 'Plateforme ou infrastructure', motsCles: ['neuro-imagerie', 'calcul de haute performance'], normes: ['BIDS'], modesAcces: ['Sur inscription'], portee: 'International', langues: ['Français', 'Anglais'], porteurs: [{ nom: 'Université McGill' }], lieu: { porteur: 'Université McGill', latitude: 45.5, longitude: -73.57 } }),
  FICHE('Écho', { motsCles: ['neuro-imagerie', 'épidémiologie'], normes: ['BIDS'] }),
  FICHE('CARTaGENE', { typePrincipal: 'Jeu de données, cohorte ou biobanque', motsCles: ['épidémiologie', 'génomique'], modesAcces: ['Sur demande évaluée'], typesDonnees: ['génomique'], collecte: 'En cours', porteurs: [{ nom: 'CHU Sainte-Justine' }], lieu: null }),
  FICHE('Atlas', { motsCles: ['génomique', 'neuro-imagerie'], etat: 'Archivé', liens: [{ nature: 'fait partie de', adresse: 'cbrain', nom: 'CBRAIN' }] }),
];

// Un faux Leaflet : il retient les marqueurs et leurs fenêtres, rien de plus.
function fauxLeaflet() {
  const marqueurs = [];
  const carte = { fermetures: 0, setView() { return carte; }, on() {}, addLayer() {}, removeLayer() {}, closePopup() { carte.fermetures += 1; }, invalidateSize() {}, fitBounds() {}, scrollWheelZoom: { enable() {}, disable() {} } };
  const L = {
    marqueurs, carte,
    map: () => carte, control: { zoom: () => ({ addTo() {} }) }, tileLayer: () => ({ addTo() {} }), divIcon: () => ({}), point: () => ({}),
    markerClusterGroup: () => { const couches = []; return { addLayer(m) { couches.push(m); }, getLayers: () => couches, getBounds: () => ({ pad: () => ({}) }), getAllChildMarkers: () => couches }; },
    circleMarker: (position, options) => { const m = { options, bindPopup(contenu) { m.fenetre = contenu; }, bindTooltip(texte) { m.infobulle = texte; } }; marqueurs.push(m); return m; },
  };
  return L;
}

// Un faux vis-network : il garde les points et les traits qu'on lui donne, et se dit « placé » tout de suite.
function fauxVis() {
  const vis = { reseaux: [] };
  vis.DataSet = class {
    constructor(elements) { this.parId = new Map((elements || []).map((x) => [x.id, { ...x }])); }
    get(id) { return this.parId.get(id); } getIds() { return [...this.parId.keys()]; } forEach(f) { this.parId.forEach((x) => f(x)); }
    update(majs) { for (const m of [].concat(majs)) this.parId.set(m.id, { ...(this.parId.get(m.id) || {}), ...m }); }
    clear() { this.parId.clear(); } add(elements) { for (const x of elements) this.parId.set(x.id, { ...x }); }
    tous() { return [...this.parId.values()]; }
  };
  vis.Network = class {
    constructor(conteneur, donnees) { this.noeuds = donnees.nodes; this.liens = donnees.edges; this.detruit = false; this.physics = { options: { forceAtlas2Based: {} }, stabilized: false }; vis.reseaux.push(this); }
    once(nom, f) { if (nom === 'stabilizationIterationsDone') setTimeout(f, 0); } on() {}
    setOptions() {} getScale() { return 1; } getPositions() { return {}; } fit() {} moveTo() {} setSize() {} redraw() {} destroy() { this.detruit = true; }
    unselectAll() {} selectNodes() {} focus() {} stabilize() {} startSimulation() {} stopSimulation() {}
  };
  return vis;
}

function fausseAccueil({ recherche = '', retenue = null, chemin = '/', contributions = true, panne = false, leaflet = true, graphe = false, ressources = RESSOURCES() } = {}) {
  const elements = new Map();
  const element = (id) => { if (!elements.has(id)) elements.set(id, fauxElement(id)); return elements.get(id); };
  const garde = retenue ? { 'rsn-lang': retenue } : {};
  // Les éléments marqués data-texte* du gabarit, avec leur identifiant quand ils en ont un.
  const marques = [];
  for (const m of lirePublic('gabarit.html').matchAll(/<(\w+)([^>]*\sdata-texte[^>]*)>/g)) {
    const id = (/\sid="([^"]+)"/.exec(m[2]) || [])[1];
    const el = id ? element(id) : fauxElement();
    for (const a of m[2].matchAll(/data-texte(-[a-z]+)?="([^"]+)"/g)) el.dataset[`texte${a[1] ? a[1][1].toUpperCase() + a[1].slice(2) : ''}`] = a[2];
    marques.push(el);
  }
  const selections = [fauxElement('selectionHaut'), fauxElement('selectionListe')];
  const racine = fauxElement('html');
  racine.lang = 'fr'; racine.attributs['data-theme'] = 'light';
  const document = {
    documentElement: racine, body: fauxElement('body'), readyState: 'complete', title: 'Cartographie des ressources en santé numérique | RSN', activeElement: null, hidden: false, ecouteurs: {},
    getElementById: (id) => element(id), createElement: () => fauxElement(), contains: () => false,
    addEventListener(nom, f) { (this.ecouteurs[nom] = this.ecouteurs[nom] || []).push(f); },
    querySelector: (selecteur) => (/ficheStatique/.test(selecteur) ? null : fauxElement()),
    querySelectorAll: (selecteur) => {
      if (selecteur === '.js-selection') return selections;
      const m = /^\[data-([a-z-]+)\]$/.exec(selecteur);
      if (!m || !/^texte/.test(m[1])) return [];
      const cle = m[1].replace(/-([a-z])/g, (_, c) => c.toUpperCase());
      return marques.filter((el) => el.dataset[cle] !== undefined);
    },
  };
  const location = { search: recherche, pathname: chemin, hash: '', origin: 'https://carto.exemple' };
  const historique = { state: null, replaceState(etat, titre, adresse) { this.state = etat; const [p, q] = String(adresse).split('?'); location.pathname = p; location.search = q ? `?${q}` : ''; }, pushState(etat, titre, adresse) { this.replaceState(etat, titre, adresse); }, go() {} };
  const appels = [];
  const fetch = async (adresse, options = {}) => {
    appels.push({ adresse, corps: options.body ? JSON.parse(options.body) : undefined });
    if (String(adresse).startsWith('/api/export')) return panne ? { ok: false, status: 502, json: async () => ({}) } : { ok: true, status: 200, json: async () => ({ ressources, porteurs: [], carte: { cle: '' }, contributions }) };
    return { ok: false, status: 403, json: async () => ({ code: 'contributions-fermees', erreur: garde['rsn-lang'] === 'en' ? 'Back in January.' : 'De retour en janvier.', messages: { fr: 'De retour en janvier.', en: 'Back in January.' } }) };
  };
  const ecouteursFenetre = {};
  const erreurs = [];
  const fenetre = {
    document, location, fetch, history: historique, navigator: {}, URLSearchParams, URL, JSON, Math, Date, Object, Number, String, Array, Set, Map, Promise, RegExp, Error, Intl,
    console: { error: (...a) => erreurs.push(a.map((x) => (x && x.stack) || String(x)).join(' ')), log() {}, warn() {} },
    localStorage: { getItem: (cle) => (Object.prototype.hasOwnProperty.call(garde, cle) ? garde[cle] : null), setItem: (cle, v) => { garde[cle] = String(v); } },
    matchMedia: () => ({ matches: false }), addEventListener: (nom, f) => { (ecouteursFenetre[nom] = ecouteursFenetre[nom] || []).push(f); },
    scrollY: 0, defilements: [], scrollTo(...args) { this.defilements.push(args); },
    setTimeout: (f, ms) => { const m = setTimeout(f, Math.min(ms || 0, 5)); if (m && m.unref) m.unref(); return m; }, clearTimeout, setInterval: () => 0, clearInterval() {},
    getComputedStyle: () => ({ getPropertyValue: () => '' }), prompt() {},
  };
  if (leaflet) fenetre.L = fauxLeaflet();
  if (graphe) { fenetre.vis = fauxVis(); fenetre.requestAnimationFrame = (f) => setTimeout(f, 0); }
  fenetre.window = fenetre; fenetre.globalThis = fenetre;
  const contexte = vm.createContext(fenetre);
  for (const script of SCRIPTS) vm.runInContext(lirePublic('js', script), contexte, { filename: script });
  const repos = async () => { for (let i = 0; i < 8; i += 1) await new Promise((suite) => setTimeout(suite, 2)); };
  const declencher = async (el, nom, evenement = {}) => { for (const f of el.ecouteurs[nom] || []) await f({ preventDefault() {}, stopPropagation() {}, ...evenement }); await repos(); };
  return {
    repos, element, garde, document, location, appels, erreurs, selections, fenetre, L: fenetre.L, vis: fenetre.vis,
    C: fenetre.Cartographie,
    langue: () => declencher(element('boutonLangue'), 'click'),
    clic: (id) => declencher(element(id), 'click'),
    soumettre: (id) => declencher(element(id), 'submit'),
    revenir: async () => { for (const f of ecouteursFenetre.pageshow || []) await f({ persisted: true }); await repos(); },
    texte: (id) => dit(element(id)),
    marque: (cle) => marques.find((el) => el.dataset.texte === cle || el.dataset.texteAria === cle || el.dataset.texteIndice === cle),
  };
}

test('accueil : en français par défaut, tout se dessine sans erreur', async () => {
  const p = fausseAccueil();
  await p.repos();
  assert.deepEqual(p.erreurs, []);
  assert.equal(p.document.documentElement.lang, 'fr');
  assert.equal(p.document.title, 'Cartographie des ressources en santé numérique | RSN');
  for (const attendu of ['Voir la fiche', 'Voir ses connexions', 'Accès : Sur inscription', 'Portée : International', '<span>Plateforme</span>', 'Visiter le site ↗']) assert.ok(p.texte('cartes').includes(attendu), attendu);
  assert.equal(p.texte('compteListe'), '4 ressources');
  assert.equal(p.element('compte').textContent, '4 ressources affichées');
  assert.ok(p.texte('resumePortrait').includes('ressources') && p.texte('resumePortrait').includes('porteurs'));
  assert.ok(p.texte('legendeGraphe').includes('Jeu de données') && p.texte('legendeTypes').includes('Logiciel'));
  for (const attendu of ['Logiciel ou application', 'Jeu de données, cohorte ou biobanque']) assert.ok(p.texte('filtreType').includes(attendu), attendu);
  assert.ok(p.texte('filtreModeAcces').includes('Sur demande évaluée') && p.texte('filtreEtat').includes('Archivé') && p.texte('filtrePortee').includes('Le Québec') && p.texte('filtreLangue').includes('Anglais'));
  assert.equal(p.texte('compteCarte'), '3 ressources sur la carte');
  assert.equal(p.texte('texteHorsCarte'), 'En ligne ou hors Québec : 1');
  assert.ok(p.texte('sujetsPrincipaux').includes('neuro-imagerie'));
  assert.deepEqual([p.element('codeLangue').textContent, p.element('boutonLangue').attributs.lang], ['EN', 'en']);
  assert.equal(p.element('boutonTheme').attributs['aria-label'], 'Passer au mode sombre');
});

test('accueil : le bouton passe toute la page en anglais sans la recharger, et retient le choix', async () => {
  const p = fausseAccueil();
  await p.repos();
  const exports = p.appels.length;
  await p.langue();
  assert.deepEqual(p.erreurs, []);
  assert.equal(p.appels.length, exports, 'aucun rechargement des données');
  assert.equal(p.garde['rsn-lang'], 'en');
  assert.equal(p.document.documentElement.lang, 'en');
  assert.equal(p.document.title, 'Digital Health Resource Map | RSN');
  // Les textes du gabarit.
  assert.equal(p.marque('titre').textContent, 'Digital Health Resource Map');
  assert.equal(p.marque('reseau').textContent, 'Digital Health Network (RSN)');
  assert.equal(p.marque('recherche').attributs.placeholder, 'Search resources, topics, lead organizations…');
  assert.equal(p.marque('filtres.modeAcces').textContent, 'Access type');
  assert.equal(p.marque('liste.triNom').textContent, 'Name (A to Z)');
  assert.equal(p.marque('pied.financement').textContent, 'Funded by the Fonds de recherche du Québec, Health sector');
  assert.equal(p.element('boutonTheme').attributs['aria-label'], 'Switch to dark mode');
  assert.deepEqual([p.element('codeLangue').textContent, p.element('boutonLangue').attributs.lang, p.element('boutonLangue').attributs['aria-label']], ['FR', 'fr', 'Passer au français']);
  // La liste, les compteurs, le portrait, la légende.
  for (const attendu of ['View entry', 'See its connections', 'Access: Registration required', 'Scope: International', '<span>Platform</span>', 'Visit the website ↗']) assert.ok(p.texte('cartes').includes(attendu), attendu);
  for (const francais of ['Voir la fiche', 'Accès :', 'Portée :', 'Plateforme<']) assert.ok(!p.texte('cartes').includes(francais), `resté en français : ${francais}`);
  assert.equal(p.texte('compteListe'), '4 resources');
  assert.equal(p.element('compte').textContent, '4 resources shown');
  assert.ok(p.texte('resumePortrait').includes('resources') && p.texte('resumePortrait').includes('lead organizations'));
  assert.ok(p.texte('legendeGraphe').includes('Dataset') && !p.texte('legendeGraphe').includes('Jeu de données'));
  assert.ok(p.texte('legendeTypes').includes('Software') && p.texte('listeTypes').includes('Tools, applications'));
  assert.equal(p.texte('texteIntroConnexions').startsWith('Each dot is a resource.'), true);
  // Les sujets regroupés du portrait passent en anglais (lot 1), le nom des porteurs non.
  assert.ok(p.texte('sujetsPrincipaux').includes('neuroimaging') && !p.texte('sujetsPrincipaux').includes('neuro-imagerie'));
  // Les filtres : libellés et en-têtes en anglais ; porteurs et normes tels quels.
  for (const attendu of ['Software or application', 'Dataset, cohort or biobank', '[Type]']) assert.ok(p.texte('filtreType').includes(attendu), attendu);
  assert.ok(!p.texte('filtreType').includes('Logiciel'));
  assert.ok(p.texte('filtreModeAcces').includes('Application required') && p.texte('filtreModeAcces').includes('[Access type]'));
  assert.ok(p.texte('filtreEtat').includes('Archived') && p.texte('filtrePortee').includes('Quebec') && p.texte('filtreLangue').includes('English'));
  assert.ok(p.texte('filtrePorteur').includes('Université McGill') && p.texte('filtreNorme').includes('BIDS'));
  // La carte : compteurs redits, sans redessiner.
  assert.equal(p.texte('compteCarte'), '3 resources on the map');
  assert.equal(p.texte('texteHorsCarte'), 'Online or outside Quebec: 1');
  // Retour au français : tout revient.
  await p.langue();
  assert.deepEqual(p.erreurs, []);
  assert.equal(p.garde['rsn-lang'], 'fr');
  assert.equal(p.document.title, 'Cartographie des ressources en santé numérique | RSN');
  assert.ok(p.texte('cartes').includes('Voir la fiche') && p.texte('filtreType').includes('Logiciel ou application') && p.texte('legendeGraphe').includes('Jeu de données'));
  assert.equal(p.texte('compteCarte'), '3 ressources sur la carte');
  assert.ok(p.texte('sujetsPrincipaux').includes('neuro-imagerie'));
});

test('accueil : les filtres cochés restent cochés au changement de langue, et les étiquettes de sélection sont redites', async () => {
  const p = fausseAccueil();
  await p.repos();
  p.C.definirFiltre('type', ['Logiciel ou application']);
  p.C.definirFiltre('etat', ['Actif']);
  p.C.definirFiltre('porteur', ['Mila']);
  await p.repos();
  // Array.from : les tableaux de la page viennent d'un autre contexte d'exécution.
  const avant = Array.from(p.C.etat.visibles.map((r) => r.nom));
  assert.deepEqual(avant, ['Écho']);
  for (const boite of p.selections) for (const attendu of ['Type : Logiciel', 'État : Actif', 'Porteur : Mila', 'Tout réinitialiser', '[Retirer : Type : Logiciel]']) assert.ok(dit(boite).includes(attendu), attendu);
  await p.langue();
  assert.deepEqual(p.erreurs, []);
  // Les valeurs françaises restent les clés : la sélection et les fiches retenues n'ont pas bougé.
  assert.deepEqual(JSON.parse(JSON.stringify(p.C.etat.filtres)), { type: ['Logiciel ou application'], modeAcces: [], porteur: ['Mila'], etat: ['Actif'], portee: [], langue: [], norme: [], horsCarte: false });
  assert.deepEqual(Array.from(p.C.etat.visibles.map((r) => r.nom)), avant);
  for (const boite of p.selections) {
    for (const attendu of ['Type: Software', 'Status: Active', 'Lead organization: Mila', 'Reset all', '[Remove: Type: Software]', '{Software or application}']) assert.ok(dit(boite).includes(attendu), attendu);
    for (const francais of ['Logiciel', 'État', 'Porteur', 'Tout réinitialiser', ' : ']) assert.ok(!dit(boite).includes(francais), `resté en français : ${francais}`);
  }
  assert.equal(p.texte('compteListe'), '1 of 4');
  assert.equal(p.element('compte').textContent, '1 resource shown');
});

test('accueil : la fiche ouverte est redite dans la langue, avec le titre de l\'onglet ; son contenu ne change pas', async () => {
  const p = fausseAccueil();
  await p.repos();
  assert.equal(p.C.ouvrirFiche('atlas'), true);
  assert.equal(p.document.title, 'Atlas | Cartographie du RSN');
  for (const attendu of ['Y accéder', '>Archivé<', 'Fait partie de : <a', 'Fiche vérifiée le 24 novembre 2026.', 'Phrase de Atlas.']) assert.ok(p.texte('contenuFiche').includes(attendu), attendu);
  assert.ok(dit(p.element('contenuFiche')).includes('Phrase de Atlas.'));
  // La fenêtre est modale : le bouton du bandeau est hors d'atteinte tant qu'elle est ouverte. Le cas réel est le
  // retour arrière sur une page gardée, après un changement de langue ailleurs.
  p.garde['rsn-lang'] = 'en';
  await p.revenir();
  assert.deepEqual(p.erreurs, []);
  assert.equal(p.document.title, 'Atlas | RSN Resource Map');
  for (const attendu of ['>Access<', '>Archived<', 'Is part of: <a', 'Entry verified on November 24, 2026.', 'Phrase de Atlas.']) assert.ok(p.texte('contenuFiche').includes(attendu), attendu);
  assert.ok(!p.texte('contenuFiche').includes('Y accéder'));
  p.C.fermerFiche();
  assert.equal(p.document.title, 'Digital Health Resource Map | RSN');
});

test('accueil : la fenêtre « proposer » suit la langue, y compris le message de fermeture de l\'équipe', async () => {
  const p = fausseAccueil();
  await p.repos();
  await p.clic('boutonProposer');
  assert.equal(p.texte('titreLien'), 'Proposer une ressource');
  assert.ok(p.texte('explicationLien').startsWith('Entrez votre courriel'));
  await p.langue();
  assert.equal(p.texte('titreLien'), 'Suggest a resource');
  assert.ok(p.texte('explicationLien').startsWith('Enter your email address'));
  assert.equal(p.texte('envoyerLien'), 'Send me the link');
  // Une adresse mal formée : le message de la page, redit au changement de langue.
  p.element('courrielLien').value = 'pas un courriel';
  await p.soumettre('formulaireLien');
  assert.equal(p.texte('messageLien'), 'This email address is not in the right format.');
  await p.langue();
  assert.equal(p.texte('messageLien'), "Cette adresse courriel n'a pas la bonne forme.");
  // L'envoi annonce la langue ; fermé par l'équipe, son message arrive dans les deux langues.
  p.element('courrielLien').value = 'pat@exemple.org';
  await p.soumettre('formulaireLien');
  const envoi = p.appels.find((a) => a.adresse === '/api/lien');
  assert.deepEqual(envoi.corps, { courriel: 'pat@exemple.org', but: 'proposer', adresse: '', site: '', langue: 'fr' });
  assert.equal(p.texte('messageLien'), 'De retour en janvier.');
  await p.langue();
  assert.equal(p.texte('messageLien'), 'Back in January.');
  assert.deepEqual(p.erreurs, []);
});

test('accueil : la langue retenue, ou ?lang=en, vaut dès l\'arrivée ; une valeur inconnue est ignorée', async () => {
  const retenue = fausseAccueil({ retenue: 'en' });
  await retenue.repos();
  assert.deepEqual(retenue.erreurs, []);
  assert.equal(retenue.document.documentElement.lang, 'en');
  assert.ok(retenue.texte('cartes').includes('View entry') && retenue.texte('filtreType').includes('Software or application') && retenue.texte('legendeGraphe').includes('Dataset'));
  assert.equal(retenue.document.title, 'Digital Health Resource Map | RSN');
  const forcee = fausseAccueil({ recherche: '?lang=en&q=irm', retenue: 'fr' });
  await forcee.repos();
  assert.equal(forcee.garde['rsn-lang'], 'en');
  assert.ok(forcee.texte('cartes') !== undefined && forcee.document.documentElement.lang === 'en');
  // Au bouton, l'adresse perd son « lang= » et garde la recherche.
  await forcee.langue();
  assert.equal(forcee.location.search, '?q=irm');
  assert.equal(forcee.document.documentElement.lang, 'fr');
  const inconnue = fausseAccueil({ recherche: '?lang=es' });
  await inconnue.repos();
  assert.equal(inconnue.document.documentElement.lang, 'fr');
  assert.equal(inconnue.garde['rsn-lang'], undefined);
});

test('accueil : la fenêtre d\'un lieu de la carte est écrite à son ouverture, dans la langue du moment', async () => {
  const p = fausseAccueil();
  await p.repos();
  const [marqueur] = p.L.marqueurs.filter((m) => /Mila/.test(m.infobulle));
  assert.equal(typeof marqueur.fenetre, 'function');
  assert.ok(marqueur.fenetre().includes('Voir les fiches de ce porteur') && marqueur.fenetre().includes('Logiciel') && marqueur.fenetre().includes('<span>ressources</span>'));
  const fermetures = p.L.carte.fermetures;
  const dessines = p.L.marqueurs.length;
  await p.langue();
  assert.equal(p.L.carte.fermetures, fermetures + 1, 'la fenêtre ouverte se referme : elle serait restée dans l\'ancienne langue');
  assert.equal(p.L.marqueurs.length, dessines, 'la carte n\'est pas redessinée : ni ronds, ni zoom ne bougent');
  assert.ok(marqueur.fenetre().includes('See the entries for this organization') && marqueur.fenetre().includes('Software') && marqueur.fenetre().includes('<span>resources</span>'));
  assert.ok(marqueur.fenetre().includes('data-porteur="Mila"'), 'le porteur reste la clé du filtre');
  assert.deepEqual(p.erreurs, []);
});

test('accueil : panne de l\'export ou carte indisponible, le message suit la langue', async () => {
  const p = fausseAccueil({ panne: true });
  await p.repos();
  assert.equal(p.texte('texteChargement'), 'Les données ne sont pas disponibles pour le moment.');
  await p.langue();
  assert.equal(p.texte('texteChargement'), 'The data is not available at the moment.');
  assert.equal(p.document.title, 'Digital Health Resource Map | RSN');
  // Avant l'arrivée des données, la légende du graphe suit quand même.
  assert.ok(p.texte('legendeGraphe').includes('Dataset'));
  const sansCarte = fausseAccueil({ leaflet: false, retenue: 'en' });
  await sansCarte.repos();
  assert.ok(dit(sansCarte.element('carte')).includes('The map could not be loaded.'));
  assert.deepEqual(sansCarte.erreurs, []);
});

test('accueil : le graphe est reconstruit dans la nouvelle langue (copie gardée oubliée), points, traits et sujets', async () => {
  // Un sujet ne relie deux fiches que s'il est rare : il faut assez de fiches pour que « épidémiologie », partagé par deux, le soit.
  const autres = Array.from({ length: 10 }, (_, i) => FICHE(`Outil ${i}`, { motsCles: [`sujet propre ${i}`] }));
  const p = fausseAccueil({ graphe: true, ressources: RESSOURCES().concat(autres) });
  await p.repos();
  p.C.definirVue('connexions');
  await p.repos(); await p.repos();
  assert.deepEqual(p.erreurs, []);
  assert.equal(p.vis.reseaux.length, 1);
  const dernier = () => p.vis.reseaux[p.vis.reseaux.length - 1];
  const titres = () => dernier().noeuds.tous().map((n) => n.title);
  const traits = () => dernier().liens.tous().map((l) => l.title);
  assert.ok(titres().includes('CBRAIN · Plateforme · Université McGill'), titres().join(' / '));
  assert.ok(traits().some((t) => /^Sujets communs : .*épidémiologie/.test(t)), traits().join(' / '));
  assert.equal(p.element('compteConnexions').textContent.includes('ressources'), true);
  await p.langue();
  await p.repos(); await p.repos();
  assert.deepEqual(p.erreurs, []);
  assert.equal(p.vis.reseaux.length, 2, 'le graphe est reconstruit');
  assert.equal(p.vis.reseaux[0].detruit, true);
  assert.ok(titres().includes('CBRAIN · Platform · Université McGill'), titres().join(' / '));
  assert.ok(traits().some((t) => /^Shared topics: .*epidemiology/.test(t)) && !traits().some((t) => /Sujets communs|épidémiologie/.test(t)), traits().join(' / '));
  assert.ok(/resources, \d+ connections? shown/.test(p.element('compteConnexions').textContent), p.element('compteConnexions').textContent);
  // Graphe caché (vue Carte) au changement de langue : il est reconstruit à son retour.
  p.C.definirVue('carte');
  await p.langue();
  assert.equal(p.vis.reseaux.length, 2);
  p.C.definirVue('connexions');
  await p.repos(); await p.repos();
  assert.equal(p.vis.reseaux.length, 3);
  assert.ok(titres().includes('CBRAIN · Plateforme · Université McGill'));
  assert.deepEqual(p.erreurs, []);
});

// ─── Corrections après l'essai au navigateur et la relecture ───
const cases = (p, id) => p.element(id).querySelectorAll('input[type="checkbox"]');

test('accueil : les cases cochées d\'un filtre sont réellement cochées après une bascule, les autres non', async () => {
  const p = fausseAccueil();
  await p.repos();
  p.C.definirFiltre('type', ['Logiciel ou application']);
  p.C.definirFiltre('langue', ['Anglais']);
  await p.repos();
  const cochees = (id) => cases(p, id).filter((c) => c.checked).map((c) => c.value);
  assert.ok(cases(p, 'filtreType').length >= 3);
  assert.deepEqual(cochees('filtreType'), ['Logiciel ou application']);
  const avant = cases(p, 'filtreType')[0];
  await p.langue();
  assert.notEqual(cases(p, 'filtreType')[0], avant, 'le menu est reconstruit dans la nouvelle langue');
  assert.deepEqual(cochees('filtreType'), ['Logiciel ou application'], 'la valeur française reste la clé de la case');
  assert.deepEqual(cochees('filtreLangue'), ['Anglais']);
  assert.deepEqual(cochees('filtreEtat'), []);
  // Le libellé du bouton du filtre dit la valeur cochée dans la langue.
  assert.equal(p.element('filtreType').querySelector('.ms-label').textContent, 'Software or application');
  assert.equal(p.element('filtreLangue').querySelector('.ms-label').textContent, 'English');
  await p.langue();
  assert.deepEqual(cochees('filtreType'), ['Logiciel ou application']);
  assert.equal(p.element('filtreType').querySelector('.ms-label').textContent, 'Logiciel ou application');
});

test('accueil : six bascules, toujours un seul écouteur de clavier par boîte de filtre', async () => {
  const p = fausseAccueil();
  await p.repos();
  for (let i = 0; i < 6; i += 1) await p.langue();
  for (const id of ['filtreType', 'filtreModeAcces', 'filtrePorteur', 'filtreEtat', 'filtrePortee', 'filtreLangue', 'filtreNorme']) {
    assert.equal((p.element(id).ecouteurs.keydown || []).length, 1, id);
  }
  assert.deepEqual(p.erreurs, []);
});

test('accueil : dans le portrait en anglais, une norme porte son nom anglais (« ICD-10 »), et reste la clé du filtre', async () => {
  const ressources = RESSOURCES().map((r, i) => ({ ...r, normes: i < 3 ? ['CIM-10', 'BIDS'] : ['BIDS'] }));
  const p = fausseAccueil({ ressources });
  await p.repos();
  assert.ok(p.texte('normesPrincipales').includes('<span>CIM-10</span>'));
  await p.langue();
  assert.ok(p.texte('normesPrincipales').includes('<span>ICD-10</span>') && !p.texte('normesPrincipales').includes('<span>CIM-10</span>'), p.texte('normesPrincipales'));
  assert.ok(p.texte('normesPrincipales').includes('data-valeur="CIM-10"'), 'le filtre garde la valeur de la fiche');
  assert.ok(p.texte('normesPrincipales').includes('<span>BIDS</span>'));
  // Le filtre « Normes et formats », lui, n'est pas traduit.
  assert.ok(p.texte('filtreNorme').includes('CIM-10'));
});

test('accueil : le bouton de langue de la fenêtre de fiche retraduit la fiche sans la fermer', async () => {
  const p = fausseAccueil();
  await p.repos();
  const bouton = p.element('langueFiche');
  assert.deepEqual([p.element('codeLangueFiche').textContent, bouton.attributs.lang, bouton.attributs['aria-label'], bouton.title], ['EN', 'en', 'Switch to English', 'Switch to English']);
  p.C.ouvrirFiche('atlas');
  let focus = 0;
  p.element('fermerFiche').focus = () => { focus += 1; };
  await p.clic('langueFiche');
  assert.deepEqual(p.erreurs, []);
  assert.equal(p.element('fenetreFiche').open, true, 'la fiche reste ouverte');
  assert.equal(focus, 0, 'le focus ne quitte pas le bouton de langue');
  assert.ok(p.texte('contenuFiche').includes('>Access<') && p.texte('contenuFiche').includes('Is part of: <a'));
  assert.equal(p.document.title, 'Atlas | RSN Resource Map');
  assert.equal(p.garde['rsn-lang'], 'en');
  assert.deepEqual([p.element('codeLangueFiche').textContent, bouton.attributs.lang, bouton.attributs['aria-label']], ['FR', 'fr', 'Passer au français']);
  assert.deepEqual([p.element('codeLangue').textContent, p.element('boutonLangue').attributs.lang], ['FR', 'fr'], 'le bouton du bandeau suit');
  await p.clic('langueFiche');
  assert.ok(p.texte('contenuFiche').includes('Y accéder'));
  // Dans le gabarit : dans la fenêtre de fiche, avant le bouton « Modifier », sans texte visible autre que le code.
  const html = lirePublic('gabarit.html');
  const fenetre = html.slice(html.indexOf('id="fenetreFiche"'), html.indexOf('id="contenuFiche"'));
  assert.match(fenetre, /<button type="button" class="fiche-langue" id="langueFiche" lang="en" aria-label="Switch to English" title="Switch to English"><span id="codeLangueFiche" aria-hidden="true">EN<\/span><\/button>/);
  assert.ok(fenetre.indexOf('id="langueFiche"') < fenetre.indexOf('id="modifierFiche"'));
  // Sur téléphone, l'en-tête de la fiche laisse la place aux boutons, avec ou sans « Modifier ».
  const css = lirePublic('css', 'styles.css');
  assert.match(css, /\.fiche-outils \{[^}]*position: absolute[^}]*display: flex/);
  assert.match(css, /@media \(max-width: 520px\) \{ \.fenetre-fiche \.fiche-entete \{ padding-right: 2\.2rem; padding-top: 2\.4rem; \}/);
});

test('accueil : un type hors des cinq connus se dit « Autre » (« Other ») partout, sauf sur la fiche elle-même', async () => {
  const ressources = RESSOURCES().concat([FICHE('Regroupement Z', { typePrincipal: 'Initiative ou regroupement', lieu: null }), FICHE('Regroupement Y', { typePrincipal: 'Initiative ou regroupement' })]);
  const p = fausseAccueil({ ressources, graphe: true });
  await p.repos();
  p.C.definirFiltre('type', ['Initiative ou regroupement']);
  p.C.definirFiltre('horsCarte', true);
  await p.repos();
  assert.ok(dit(p.selections[0]).includes('Type : Autre') && !dit(p.selections[0]).includes('Type : Initiative'));
  assert.ok(p.texte('listeHorsCarte').includes('Mila · Autre'), p.texte('listeHorsCarte'));
  assert.ok(p.texte('legendeTypes').includes('Autre'));
  const marqueur = p.L.marqueurs.filter((m) => /Mila/.test(m.infobulle)).pop();
  assert.ok(marqueur.fenetre().includes('<small>Autre</small>'));
  p.C.definirFiltre('horsCarte', false);
  p.C.definirVue('connexions');
  await p.repos(); await p.repos();
  const titres = () => p.vis.reseaux[p.vis.reseaux.length - 1].noeuds.tous().map((n) => n.title);
  assert.ok(titres().includes('Regroupement Z · Autre · Mila'), titres().join(' / '));
  await p.langue();
  await p.repos(); await p.repos();
  assert.ok(dit(p.selections[0]).includes('Type: Other'));
  assert.ok(titres().includes('Regroupement Z · Other · Mila'), titres().join(' / '));
  assert.ok(p.texte('legendeTypes').includes('Other'));
  // La carte de la fiche, comme avant, donne le nom complet du type.
  assert.ok(p.texte('cartes').includes('<span>Initiative or consortium</span>'));
  assert.deepEqual(p.erreurs, []);
});

test('accueil : la bascule ne fait pas défiler la page, et le graphe affiché ne disparaît pas le temps d\'être refait', async () => {
  const p = fausseAccueil({ graphe: true });
  await p.repos();
  p.C.definirVue('connexions');
  await p.repos(); await p.repos();
  const zone = p.element('zoneConnexions');
  assert.equal(zone.classList.contains('hidden'), false);
  const caches = [];
  const ajouter = zone.classList.add;
  zone.classList.add = (...classes) => { caches.push(...classes); ajouter(...classes); };
  p.fenetre.scrollY = 640;
  p.fenetre.defilements.length = 0;
  await p.langue();
  await p.repos(); await p.repos();
  assert.ok(!caches.includes('hidden'), 'la zone du graphe garde sa hauteur : la page ne remonte pas');
  assert.equal(p.vis.reseaux.length, 2, 'le graphe est bien refait');
  assert.deepEqual(JSON.parse(JSON.stringify(p.fenetre.defilements)), [[0, 640]], 'la position de défilement est remise telle quelle');
  assert.equal(p.texte('texteIntroConnexions').startsWith('Each dot'), true);
  assert.deepEqual(p.erreurs, []);
});

test('accueil : « Connexions de : X » se dit « Connections for X »', async () => {
  const p = fausseAccueil({ graphe: true });
  await p.repos();
  p.C.definirVue('connexions');
  p.C.etat.centree = 'atlas';
  p.C.rafraichir();
  assert.ok(dit(p.selections[0]).includes('Connexions de : Atlas'));
  await p.langue();
  assert.ok(dit(p.selections[0]).includes('Connections for Atlas') && !dit(p.selections[0]).includes('Connections for:'));
});
