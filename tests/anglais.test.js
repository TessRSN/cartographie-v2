/**
 * Le site en anglais : le jeu de textes anglais, la langue courante, les libellés des listes,
 * les dates, les pluriels et les messages de validation.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../public/js/texte.js');
const { TEXTES, TEXTES_EN, LIBELLES_EN, textes, texteDe, libelleDe, definirLangue, langueCourante, lireLangue, langueRetenue, langueDeLAdresse,
  rechercheSansLangue, langueDemandee, localeDeTri, dateLongue, CLES_TYPE, CLES_ACCES, CLES_ETAT, cleType, cleAcces, cleEtat, filtrer, comptesDeFiltre } = T;
const { htmlFiche, htmlCarteFiche } = require('../public/js/fiche.js');
const { MESSAGES_PAR_LANGUE, CHAMPS, nettoyer } = require('../public/js/champs.js');

const enAnglais = (faire) => { definirLangue('en'); try { return faire(); } finally { definirLangue('fr'); } };
const objet = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const nature = (v) => (Array.isArray(v) ? 'tableau' : typeof v);
// Arguments d'essai d'une fonction de texte : des nombres (pluriels) et un nom.
const ESSAIS = [[0, 0, 0], [1, 1, 1], [2, 5, 3], ['Ouvert', 4, 0], ['CARTaGENE', 2, 1]];
const sorties = (fn) => ESSAIS.map((args) => String(fn(...args)));

// Valeurs anglaises identiques au français, voulues : noms propres, sigles, mots communs aux deux langues.
const IDENTIQUES = new Set([
  'filtres.type', 'typesCourts.catalogue', 'typesCourts.service', 'liste.triType', 'liste.page',
  // « Licence » : l'orthographe canadienne du nom.
  'fiche.contact', 'fiche.population', 'fiche.doi', 'fiche.licence', 'contribuer.champs.licence.libelle',
  'contribuer.champs.description.libelle', 'contribuer.champs.doi.libelle', 'contribuer.champs.logo.libelle', 'contribuer.champs.population.libelle',
  'contribuer.types.jeu.exemples.0', 'contribuer.adresseQuestions', 'proposer.contact',
]);

// Parcourt le jeu français (sans le panneau) et rend les écarts du jeu anglais.
function ecarts(fr, en, chemin, sortie) {
  for (const cle of Object.keys(fr)) {
    const ici = chemin ? `${chemin}.${cle}` : cle;
    if (ici === 'panneau') continue;
    if (!en || !Object.prototype.hasOwnProperty.call(en, cle)) { sortie.push(`${ici} : absent du jeu anglais`); continue; }
    const a = fr[cle]; const b = en[cle];
    if (nature(a) !== nature(b)) { sortie.push(`${ici} : ${nature(a)} en français, ${nature(b)} en anglais`); continue; }
    if (objet(a)) ecarts(a, b, ici, sortie);
    else if (Array.isArray(a)) {
      if (a.length !== b.length) sortie.push(`${ici} : ${a.length} éléments en français, ${b.length} en anglais`);
      else ecarts(Object.assign({}, a), Object.assign({}, b), ici, sortie);
    } else if (typeof a === 'function') {
      if (a.length !== b.length) sortie.push(`${ici} : ${a.length} arguments en français, ${b.length} en anglais`);
      const anglaises = sorties(b);
      if (anglaises.some((t) => t.includes('—'))) sortie.push(`${ici} : tiret cadratin`);
      const francaises = sorties(a);
      if (anglaises.some((t, i) => /undefined|NaN|\[object/.test(t) && !/undefined|NaN|\[object/.test(francaises[i]))) sortie.push(`${ici} : sortie anglaise mal formée`);
      if (!IDENTIQUES.has(ici) && francaises.every((t, i) => t === anglaises[i])) sortie.push(`${ici} : même sortie dans les deux langues`);
    } else if (typeof a === 'string') {
      if (!b.trim()) sortie.push(`${ici} : texte anglais vide`);
      if (b.includes('—')) sortie.push(`${ici} : tiret cadratin`);
      if (a === b && !IDENTIQUES.has(ici)) sortie.push(`${ici} : identique au français (« ${a} »)`);
      if (a !== b && IDENTIQUES.has(ici)) sortie.push(`${ici} : dans la liste des identiques, mais traduit`);
      // Les espaces de bord comptent : certains textes sont collés à ce qui suit.
      if (/\s$/.test(a) !== /\s$/.test(b) && ici !== 'deuxPoints') sortie.push(`${ici} : espace final différent`);
    }
  }
  return sortie;
}

test('parité : toute clé publique française a sa clé anglaise, de même nature, traduite, sans tiret cadratin', () => {
  assert.deepEqual(ecarts(TEXTES, TEXTES_EN, '', []), []);
});

test('parité : le jeu anglais ne porte aucune clé inconnue du français, et rien du panneau', () => {
  const orphelines = [];
  const parcourir = (en, fr, chemin) => {
    for (const cle of Object.keys(en)) {
      const ici = chemin ? `${chemin}.${cle}` : cle;
      if (!fr || !Object.prototype.hasOwnProperty.call(fr, cle)) orphelines.push(ici);
      else if (objet(en[cle])) parcourir(en[cle], fr[cle], ici);
    }
  };
  parcourir(TEXTES_EN, TEXTES, '');
  assert.deepEqual(orphelines, []);
  assert.equal(TEXTES_EN.panneau, undefined);
});

test('parité : une clé retirée du jeu anglais est signalée (le filet contre l\'oubli)', () => {
  const troue = { ...TEXTES_EN, fiche: { ...TEXTES_EN.fiche } };
  delete troue.fiche.visiter;
  delete troue.chargement;
  assert.deepEqual(ecarts(TEXTES, troue, '', []), ['chargement : absent du jeu anglais', 'fiche.visiter : absent du jeu anglais']);
  assert.ok(ecarts(TEXTES, { ...TEXTES_EN, oui: 'Oui' }, '', []).some((e) => e.startsWith('oui : identique')));
  assert.ok(ecarts(TEXTES, { ...TEXTES_EN, compte: 'x' }, '', []).some((e) => e.startsWith('compte : function en français, string')));
});

test('textes() rend le jeu de la langue courante ; une clé absente en anglais retombe sur le français', () => {
  assert.equal(textes(), TEXTES, 'le français par défaut');
  assert.equal(textes('fr'), TEXTES);
  assert.equal(textes('en').fiche.visiter, 'Visit the website');
  assert.equal(textes('xx'), TEXTES, 'une langue inconnue : la langue courante');
  // Le panneau n'a pas de version anglaise : il retombe sur le français, tel quel.
  assert.equal(textes('en').panneau, TEXTES.panneau);
  enAnglais(() => {
    assert.equal(langueCourante(), 'en');
    assert.equal(textes().liste.titre, 'Resources');
    assert.equal(texteDe('filtres.portee'), 'Scope');
    assert.equal(texteDe('filtres.portee', 'fr'), 'Portée');
    assert.equal(texteDe('compte'), null, 'une fonction n\'est pas un texte à poser');
  });
  assert.equal(langueCourante(), 'fr');
  assert.equal(definirLangue('de'), 'fr', 'une langue inconnue vaut le français');
});

// ─── La langue retenue ───
const stockageDe = (depart = {}) => {
  const garde = { ...depart };
  return { garde, getItem: (cle) => (Object.prototype.hasOwnProperty.call(garde, cle) ? garde[cle] : null), setItem: (cle, valeur) => { garde[cle] = String(valeur); } };
};
const stockageRefuse = { getItem() { throw new Error('refusé'); }, setItem() { throw new Error('refusé'); } };

test('langue : le français par défaut, sans regarder le navigateur', () => {
  assert.equal(lireLangue('', stockageDe()), 'fr');
  assert.equal(lireLangue('?q=irm', stockageDe()), 'fr');
});

test('langue : celle que le navigateur a retenue (clé rsn-lang, comme le bottin)', () => {
  assert.equal(T.CLE_LANGUE, 'rsn-lang');
  assert.equal(lireLangue('', stockageDe({ 'rsn-lang': 'en' })), 'en');
  assert.equal(lireLangue('', stockageDe({ 'rsn-lang': 'fr' })), 'fr');
  assert.equal(langueRetenue(stockageDe({ 'rsn-lang': 'en' })), 'en');
});

test('langue : ?lang= force la langue et la retient', () => {
  const vide = stockageDe();
  assert.equal(lireLangue('?lang=en', vide), 'en');
  assert.equal(vide.garde['rsn-lang'], 'en');
  const anglais = stockageDe({ 'rsn-lang': 'en' });
  assert.equal(lireLangue('?jeton=abc&lang=fr', anglais), 'fr');
  assert.equal(anglais.garde['rsn-lang'], 'fr');
  assert.equal(langueDeLAdresse('?fiche=cbrain&lang=en&jeton=x'), 'en');
});

test('langue : une valeur inconnue est ignorée, dans l\'adresse comme dans le navigateur', () => {
  const anglais = stockageDe({ 'rsn-lang': 'en' });
  for (const recherche of ['?lang=de', '?lang=EN', '?lang=', '?lang=en-CA', '?lang=fr%20']) {
    assert.equal(lireLangue(recherche, anglais), 'en', recherche);
    assert.equal(lireLangue(recherche, stockageDe()), 'fr', recherche);
  }
  assert.equal(anglais.garde['rsn-lang'], 'en', 'rien n\'est retenu d\'une valeur inconnue');
  assert.equal(lireLangue('', stockageDe({ 'rsn-lang': 'de' })), 'fr');
  assert.equal(langueRetenue(stockageDe({ 'rsn-lang': 'EN' })), null);
});

test('langue : sans localStorage, le français, ou la langue de l\'adresse', () => {
  for (const stockage of [null, undefined, stockageRefuse]) {
    assert.equal(lireLangue('', stockage), 'fr');
    assert.equal(lireLangue('?lang=en', stockage), 'en');
    assert.equal(langueRetenue(stockage), null);
    assert.equal(T.retenirLangue('en', stockage), false);
  }
});

test('langue : au bouton, l\'adresse perd son « lang= » et garde le reste', () => {
  assert.equal(rechercheSansLangue('?lang=en'), '');
  assert.equal(rechercheSansLangue('?jeton=abc&lang=en'), '?jeton=abc');
  assert.equal(rechercheSansLangue('?fiche=cbrain&lang=fr&jeton=a.b-c'), '?fiche=cbrain&jeton=a.b-c');
  assert.equal(rechercheSansLangue('?q=irm'), '?q=irm', 'sans « lang= », l\'adresse n\'est pas réécrite');
  assert.equal(rechercheSansLangue(''), '');
});

test('langue : changerDeLangue retient le choix et nettoie l\'adresse ; amorcerLangue lit la page', () => {
  const stockage = stockageDe();
  const remplacements = [];
  const fenetre = {
    localStorage: stockage,
    location: { search: '?jeton=abc&lang=en', pathname: '/proposer', hash: '' },
    history: { state: { a: 1 }, replaceState: (etat, titre, adresse) => remplacements.push([etat, adresse]) },
  };
  try {
    assert.equal(T.amorcerLangue(fenetre), 'en');
    assert.equal(langueCourante(), 'en');
    assert.equal(T.changerDeLangue(fenetre, 'fr'), 'fr');
    assert.equal(stockage.garde['rsn-lang'], 'fr');
    assert.deepEqual(remplacements, [[{ a: 1 }, '/proposer?jeton=abc']]);
    // Un navigateur qui refuse l'accès à localStorage : la langue change quand même, pour la visite.
    const refus = { get localStorage() { throw new Error('refusé'); }, location: { search: '', pathname: '/', hash: '' }, history: { state: null, replaceState() {} } };
    assert.equal(T.amorcerLangue(refus), 'fr');
    assert.equal(T.changerDeLangue(refus, 'en'), 'en');
    assert.equal(T.langueAReprendre(refus), null);
    // Retour sur une page gardée : la langue retenue ailleurs est à reprendre.
    assert.equal(T.langueAReprendre({ localStorage: stockage }), 'fr');
    assert.equal(T.langueAReprendre({ localStorage: stockageDe({ 'rsn-lang': 'en' }) }), null);
  } finally { definirLangue('fr'); }
});

test('langue annoncée au serveur : « en », sinon le français', () => {
  assert.equal(langueDemandee('en'), 'en');
  for (const v of ['fr', 'EN', 'de', '', null, undefined, 1, ['en'], { en: 1 }]) assert.equal(langueDemandee(v), 'fr');
});

// ─── Listes fermées : les valeurs réelles du schéma de Notion (sauvegarde du 25 novembre 2026) ───
const LISTES = {
  type: ['Jeu de données ou cohorte ou biobanque', 'Jeu de données, cohorte ou biobanque', 'Catalogue ou entrepôt de données', 'Plateforme ou infrastructure', 'Logiciel ou application', 'Service ou accompagnement', 'Initiative ou regroupement'],
  modeAcces: ['Ouvert', 'Sur inscription', 'Sur demande évaluée', 'Réservé ou interne', 'Non précisé par la ressource', 'Sans objet'],
  portee: ['Une région', 'Le Québec', 'Le Canada', 'International'],
  langue: ['Français', 'Anglais'],
  etat: ['Actif', 'En développement', 'Non confirmé', 'Archivé'],
  frais: ['Oui', 'Non', 'Non précisé'],
  collecte: ['En cours', 'Terminée'],
  typesDonnees: ['imagerie', 'clinique', 'échantillons biologiques', 'questionnaire', 'administrative', 'tissus', 'génomique', 'environnementale'],
  nature: ['fait partie de', 'repose sur', 'donne accès à', 'remplace'],
};

test('listes : chaque valeur d\'une liste fermée a un libellé anglais', () => {
  for (const [genre, valeurs] of Object.entries(LISTES)) {
    for (const valeur of valeurs) {
      assert.ok(Object.prototype.hasOwnProperty.call(LIBELLES_EN[genre] || {}, valeur), `${genre} : « ${valeur} » sans libellé anglais`);
      const libelle = libelleDe(genre, valeur, 'en');
      assert.ok(typeof libelle === 'string' && libelle.trim() && !/[àâçéèêëîïôùûü—]/i.test(libelle), `${genre} : « ${libelle} »`);
      assert.equal(libelleDe(genre, valeur, 'fr'), valeur, 'en français, la valeur est son propre libellé');
    }
    assert.deepEqual(Object.keys(LIBELLES_EN[genre]).sort(), [...valeurs].sort(), `${genre} : la table ne porte que les valeurs du schéma`);
  }
  assert.deepEqual(Object.keys(LIBELLES_EN).sort(), Object.keys(LISTES).sort());
});

test('listes : les natures de liens de lib/fiches.js sont celles de la table', () => {
  const source = require('node:fs').readFileSync(require('node:path').join(__dirname, '../lib/fiches.js'), 'utf8');
  const natures = [...source.matchAll(/\['(?:faitPartieDe|reposeSur|donneAccesA|remplace)', '([^']+)'\]/g)].map((m) => m[1]);
  assert.deepEqual(natures, LISTES.nature);
});

test('listes : une valeur sans traduction s\'affiche en français ; les champs et les filtres trouvent leur table', () => {
  assert.equal(libelleDe('modeAcces', 'Sur invitation', 'en'), 'Sur invitation');
  assert.equal(libelleDe('porteur', 'Mila', 'en'), 'Mila');
  assert.equal(libelleDe('norme', 'CIM-10', 'en'), 'CIM-10');
  assert.equal(libelleDe('etat', 'toString', 'en'), 'toString');
  assert.equal(libelleDe('etat', null, 'en'), null);
  assert.equal(libelleDe('typePrincipal', 'Logiciel ou application', 'en'), 'Software or application');
  assert.equal(libelleDe('secondType', 'Service ou accompagnement', 'en'), 'Service or support');
  assert.equal(libelleDe('modesAcces', 'Ouvert', 'en'), 'Open');
  assert.equal(libelleDe('langues', 'Anglais', 'en'), 'English');
  assert.equal(libelleDe('etat', 'Actif'), 'Actif', 'sans langue donnée : la langue courante');
  enAnglais(() => assert.equal(libelleDe('etat', 'Actif'), 'Active'));
});

test('listes : chaque type a son nom court et son aide en anglais', () => {
  for (const cle of [...Object.values(CLES_TYPE), 'autre']) assert.ok(TEXTES_EN.typesCourts[cle], cle);
  for (const cle of Object.values(CLES_TYPE)) {
    assert.ok(TEXTES_EN.typesAides[cle], cle);
    assert.ok(TEXTES_EN.contribuer.types[cle].definition && TEXTES_EN.contribuer.types[cle].exemples.length === TEXTES.contribuer.types[cle].exemples.length, cle);
  }
});

const fiche = (nom, props = {}) => ({
  nom, adresse: nom.toLowerCase(), autresNoms: '', typePrincipal: 'Logiciel ou application', secondType: null,
  phrase: '', description: '', motsCles: [], lien: null, autresLiens: '', etat: null, verifieeLe: null, verifieePar: null,
  langues: [], modesAcces: [], commentAcceder: null, frais: null, environnementSecurise: false, reserveA: '',
  responsable: '', profilResponsable: null, contact: null, portee: null, financePar: [], population: '', periode: '',
  typesDonnees: [], collecte: null, jumelage: false, dictionnaire: null, depotCode: null, licence: '',
  porteurs: [], lieu: null, liens: [], normes: [], outils: [], ...props,
});

test('les valeurs restent les clés : filtres, comptes et couleurs donnent le même résultat dans les deux langues', () => {
  const liste = [
    fiche('A', { typePrincipal: 'Plateforme ou infrastructure', secondType: 'Logiciel ou application', modesAcces: ['Ouvert'], etat: 'Actif', portee: 'Le Québec', langues: ['Français', 'Anglais'], porteurs: [{ nom: 'Mila' }] }),
    fiche('B', { typePrincipal: 'Jeu de données, cohorte ou biobanque', modesAcces: ['Sur demande évaluée'], etat: 'Archivé', portee: 'Le Canada', langues: ['Anglais'], normes: ['CIM-10'] }),
    fiche('C', { typePrincipal: 'Service ou accompagnement', modesAcces: ['Sur inscription', 'Ouvert'], etat: 'En développement', portee: 'International', langues: ['Français'] }),
  ];
  const filtres = [{ type: 'Logiciel ou application' }, { modeAcces: ['Ouvert'] }, { etat: 'Archivé' }, { portee: ['Le Québec', 'International'] }, { langue: 'Anglais' }, { norme: 'CIM-10' }, {}];
  const mesurer = () => ({
    filtres: filtres.map((f) => filtrer(liste, f).map((r) => r.nom)),
    comptes: comptesDeFiltre(liste),
    types: Object.keys(CLES_TYPE).map(cleType), acces: Object.keys(CLES_ACCES).map(cleAcces), etats: Object.keys(CLES_ETAT).map(cleEtat),
    inconnus: [cleType('Dataset, cohort or biobank'), cleAcces('Open'), cleEtat('Active')],
  });
  const enFrancais = mesurer();
  assert.deepEqual(enAnglais(mesurer), enFrancais);
  assert.deepEqual(enFrancais.filtres[0], ['A']);
  assert.deepEqual(enFrancais.inconnus, ['autre', 'neutre', 'autre'], 'un libellé anglais n\'est jamais une clé');
  assert.deepEqual([CLES_TYPE['Logiciel ou application'], CLES_ACCES['Ouvert'], CLES_ETAT['Actif']], ['logiciel', 'ouvert', 'actif']);
});

// ─── Dates, tris, pluriels ───
test('dates : « 24 novembre 2026 » en français, « November 24, 2026 » en anglais', () => {
  assert.equal(dateLongue('2026-11-24'), '24 novembre 2026');
  assert.equal(dateLongue('2026-11-24', 'fr'), '24 novembre 2026');
  assert.equal(dateLongue('2026-11-24', 'en'), 'November 24, 2026');
  assert.equal(dateLongue('2026-03-01', 'fr'), '1er mars 2026');
  assert.equal(dateLongue('2026-03-01', 'en'), 'March 1, 2026');
  assert.equal(dateLongue('2026-08-09T15:00:00.000Z', 'en'), 'August 9, 2026');
  assert.equal(enAnglais(() => dateLongue('2026-12-31')), 'December 31, 2026');
  for (const langue of ['fr', 'en']) for (const invalide of ['', null, 'hier', '2026-13-01', '2026-00-10']) assert.equal(dateLongue(invalide, langue), '');
});

test('tris alphabétiques : selon la langue', () => {
  assert.equal(localeDeTri('fr'), 'fr');
  assert.equal(localeDeTri('en'), 'en');
  assert.equal(localeDeTri(), 'fr');
  assert.equal(enAnglais(() => localeDeTri()), 'en');
});

test('pluriels anglais : 0, 1 et 2', () => {
  const E = TEXTES_EN;
  const trois = (fn) => [0, 1, 2].map((n) => fn(n));
  assert.deepEqual(trois(E.compte), ['No entries', '1 entry', '2 entries']);
  assert.deepEqual(trois(E.affichees), ['resources shown', 'resource shown', 'resources shown']);
  assert.deepEqual(trois(E.autresSujets), ['0 more topics', '1 more topic', '2 more topics']);
  assert.deepEqual(trois(E.autresPorteurs), ['0 more lead organizations', '1 more lead organization', '2 more lead organizations']);
  assert.deepEqual(trois(E.carte.surLaCarte), ['No resources on the map', '1 resource on the map', '2 resources on the map']);
  assert.deepEqual(trois(E.carte.ressources), ['resources', 'resource', 'resources']);
  assert.deepEqual(trois(E.portrait.ressources), ['resources', 'resource', 'resources']);
  assert.deepEqual(trois(E.portrait.porteurs), ['lead organizations', 'lead organization', 'lead organizations']);
  assert.deepEqual(trois(E.fiche.sujetsCommuns), ['0 shared topics', '1 shared topic', '2 shared topics']);
  assert.deepEqual(trois(E.graphe.relieeA), ['Linked to 0 resources by shared topics', 'Linked to 1 resource by shared topics', 'Linked to 2 resources by shared topics']);
  assert.deepEqual(trois(E.graphe.ressourcesDuSujet), ['0 resources cover this topic', '1 resource covers this topic', '2 resources cover this topic']);
  assert.deepEqual(trois(E.graphe.porteSur), ['Covers 0 of these topics', 'Covers 1 of these topics', 'Covers 2 of these topics']);
  assert.equal(E.graphe.compte(0, 0), '0 resources, 0 connections shown');
  assert.equal(E.graphe.compte(1, 1), '1 resource, 1 connection shown');
  assert.equal(E.graphe.compte(2, 3), '2 resources, 3 connections shown');
  assert.equal(E.graphe.compteSujets(1, 1, 0), '1 resource, 1 topic');
  assert.equal(E.graphe.compteSujets(12, 3, 2), '12 resources, 3 topics; 2 with none of these topics');
  assert.equal(E.liste.compte(0, 0), '0 resources');
  assert.equal(E.liste.compte(1, 1), '1 resource');
  assert.equal(E.liste.compte(2, 2), '2 resources');
  assert.equal(E.liste.compte(3, 140), '3 of 140');
  assert.equal(E.portrait.pourcent(41.6), '42%');
  assert.equal(E.contribuer.etape(2, 3), 'Step 2 of 3');
});

test('étiquette d\'accès : le libellé anglais du mode, la valeur française restant la clé', () => {
  assert.equal(TEXTES.acces('Ouvert'), 'Accès : Ouvert');
  assert.equal(TEXTES.acces('Non précisé par la ressource'), 'Accès : non précisé par la ressource');
  assert.equal(TEXTES_EN.acces('Ouvert'), 'Access: Open');
  assert.equal(TEXTES_EN.acces('Non précisé par la ressource'), 'Access: not specified by the resource');
  assert.equal(TEXTES_EN.acces('Sur invitation'), 'Access: Sur invitation', 'une valeur sans traduction reste en français');
});

// ─── Messages de validation ───
test('validation : les messages existent dans les deux langues, de même nature', () => {
  const { fr, en } = MESSAGES_PAR_LANGUE;
  assert.deepEqual(Object.keys(en).sort(), Object.keys(fr).sort());
  for (const cle of Object.keys(fr)) {
    assert.equal(typeof en[cle], typeof fr[cle], cle);
    const [a, b] = [fr, en].map((m) => (typeof m[cle] === 'function' ? m[cle](300) : m[cle]));
    assert.ok(b && a !== b && !b.includes('—'), cle);
  }
});

test('validation : nettoyer rend ses erreurs dans la langue demandée, le français par défaut', () => {
  const options = { typePrincipal: ['Logiciel ou application'], modesAcces: ['Ouvert'] };
  const saisie = { nom: '', typePrincipal: 'Autre chose', phrase: 'x'.repeat(301), lien: 'exemple.org', doi: 'https://exemple.org/10.1', contact: 'pas un courriel', modesAcces: ['Fermé'], motsCles: ['a,b'], jumelage: 'oui' };
  const fr = nettoyer(saisie, { options, genre: 'nouvelle' }).erreurs;
  const en = nettoyer(saisie, { options, genre: 'nouvelle', langue: 'en' }).erreurs;
  assert.deepEqual(Object.keys(en).sort(), Object.keys(fr).sort());
  assert.deepEqual(fr, {
    nom: 'Ce champ est obligatoire.', typePrincipal: 'Cette valeur ne fait pas partie des choix possibles.', phrase: 'Ce champ dépasse 300 caractères.',
    lien: 'Cette adresse doit commencer par http:// ou https://.', doi: 'Le DOI doit commencer par https://doi.org/.', contact: "Cette adresse courriel n'a pas la bonne forme.",
    modesAcces: 'Cette valeur ne fait pas partie des choix possibles.', motsCles: 'Une valeur ne peut pas contenir de virgule.', jumelage: 'Ce champ se coche ou se décoche.',
  });
  assert.deepEqual(en, {
    nom: 'This field is required.', typePrincipal: 'This value is not one of the available choices.', phrase: 'This field is longer than 300 characters.',
    lien: 'This address must start with http:// or https://.', doi: 'The DOI must start with https://doi.org/.', contact: 'This email address is not in the right format.',
    modesAcces: 'This value is not one of the available choices.', motsCles: 'A value cannot contain a comma.', jumelage: 'This field is either checked or unchecked.',
  });
  assert.deepEqual(nettoyer(saisie, { options, genre: 'nouvelle', langue: 'de' }).erreurs, fr, 'une langue inconnue vaut le français');
  assert.equal(nettoyer(null, { langue: 'en' }).erreurs._, 'The suggestion could not be read.');
  // Sur le serveur, la langue courante de la page ne compte pas : seule la langue donnée compte.
  assert.deepEqual(enAnglais(() => nettoyer(saisie, { options, genre: 'nouvelle' }).erreurs), fr);
  // Les valeurs nettoyées ne dépendent pas de la langue.
  const bonne = { nom: ' CBRAIN ', typePrincipal: 'Logiciel ou application', phrase: 'Une phrase.', lien: 'https://cbrain.ca' };
  assert.deepEqual(nettoyer(bonne, { options, genre: 'nouvelle', langue: 'en' }), nettoyer(bonne, { options, genre: 'nouvelle' }));
  assert.ok(CHAMPS.length > 30);
});

// ─── La fiche et la carte de fiche ───
test('fiche : les libellés suivent la langue, le contenu de la fiche ne change pas', () => {
  const f = fiche('CARTaGENE', {
    typePrincipal: 'Jeu de données, cohorte ou biobanque', secondType: 'Initiative ou regroupement', etat: 'Actif', phrase: 'Une cohorte de la population du Québec.', description: 'Description en français.',
    modesAcces: ['Sur demande évaluée', 'Non précisé par la ressource'], frais: 'Non précisé', portee: 'Le Québec', langues: ['Français', 'Anglais'],
    typesDonnees: ['imagerie', 'génomique'], collecte: 'En cours', jumelage: true, motsCles: ['épidémiologie'], normes: ['CIM-10'], outils: ['REDCap'], financePar: ['Génome Québec'],
    porteurs: [{ nom: 'CHU Sainte-Justine' }], verifieeLe: '2026-11-24', autresNoms: 'CaG', lien: 'https://cartagene.qc.ca',
    liens: [{ nature: 'fait partie de', adresse: 'cptp', nom: 'CanPath' }, { nature: 'nature inconnue', adresse: 'x', nom: 'X' }],
  });
  const fr = htmlFiche(f);
  const en = enAnglais(() => htmlFiche(f));
  for (const attendu of ['Y accéder', 'Sur demande évaluée', 'Non précisé', 'Le Québec', 'Français, Anglais', '>imagerie<', 'En cours', 'Fait partie de : <a', 'Fiche vérifiée le 24 novembre 2026.', 'Aussi appelé : CaG', '>Actif<', 'title="Jeu de données, cohorte ou biobanque"', 'Initiative ou regroupement', '>Oui<']) {
    assert.ok(fr.includes(attendu), `français : ${attendu}`);
  }
  for (const attendu of ['>Access<', 'Application required', 'Not specified by the resource', 'Not specified', '>Quebec<', 'French, English', '>imaging<', '>genomic<', 'Ongoing', 'Is part of: <a', 'Nature inconnue: <a', 'Entry verified on November 24, 2026.', 'Also known as: CaG', '>Active<', 'title="Dataset, cohort or biobank"', 'Initiative or consortium', '>Yes<', 'Visit the website', 'Related resources', '>Topics<']) {
    assert.ok(en.includes(attendu), `anglais : ${attendu}`);
  }
  // Le contenu n'est pas traduit, et les classes de couleur viennent toujours des valeurs françaises.
  for (const garde of ['Une cohorte de la population du Québec.', 'Description en français.', 'épidémiologie', 'CIM-10', 'REDCap', 'Génome Québec', 'CHU Sainte-Justine', 'type-jeu', 'etat-actif', 'acces-demande', 'acces-neutre', 'data-mot-cle="épidémiologie"', 'href="/ressource/cptp"']) {
    assert.ok(fr.includes(garde) && en.includes(garde), garde);
  }
  for (const francais of ['Y accéder', 'Sur demande évaluée', 'Fiche vérifiée', 'Aussi appelé', 'Le Québec<', 'Mode d', 'Sujets<', ' : ']) assert.ok(!en.includes(francais), `resté en français : ${francais}`);
  assert.ok(enAnglais(() => htmlFiche(fiche('X'))).includes('Entry prepared by the RSN team from public sources.'));
});

test('carte de fiche : libellés anglais, valeurs et liens inchangés', () => {
  const r = fiche('CBRAIN', { typePrincipal: 'Plateforme ou infrastructure', modesAcces: ['Sur inscription'], portee: 'International', motsCles: ['a', 'b', 'c', 'd'], porteurs: [{ nom: 'McGill' }, { nom: 'Mila' }, { nom: 'ISQ' }], lien: 'https://cbrain.ca' });
  const fr = htmlCarteFiche(r);
  const en = enAnglais(() => htmlCarteFiche(r));
  for (const attendu of ['<span>Plateforme</span>', 'Accès : Sur inscription', 'Portée : International', 'Voir la fiche', 'Voir ses connexions', '2 autres sujets', '2 autres porteurs', 'Visiter le site ↗', 'title="Plateforme ou infrastructure"']) assert.ok(fr.includes(attendu), `français : ${attendu}`);
  for (const attendu of ['<span>Platform</span>', 'Access: Registration required', 'Scope: International', 'View entry', 'See its connections', '2 more topics', '2 more lead organizations', 'Visit the website ↗', 'title="Platform or infrastructure"', '<span class="visually-hidden">: CBRAIN</span>']) assert.ok(en.includes(attendu), `anglais : ${attendu}`);
  for (const garde of ['type-plateforme', 'acces-inscription', 'href="/ressource/cbrain"', 'data-fiche="cbrain"', 'data-graphe="cbrain"']) assert.ok(fr.includes(garde) && en.includes(garde), garde);
  // Un type inconnu de la table s'affiche tel quel, dans les deux langues.
  assert.ok(enAnglais(() => htmlCarteFiche(fiche('Y', { typePrincipal: 'Observatoire' }))).includes('<span>Observatoire</span>'));
});

// ─── La bascule : le code public, le gabarit, les pages servies ───
const fs = require('node:fs');
const path = require('node:path');
const lirePublic = (...morceaux) => fs.readFileSync(path.join(__dirname, '..', 'public', ...morceaux), 'utf8');
const PAGES_PUBLIQUES = ['gabarit.html', 'proposer.html'];
const SCRIPTS_PUBLICS = ['app.js', 'fiche.js', 'carte.js', 'graphe.js', 'proposer.js'];
// Le code sans ses commentaires : un commentaire peut nommer TEXTES, pas le code.
const sansCommentaires = (source) => source.replace(/\/\*[\s\S]*?\*\//g, '').split('\n').map((ligne) => ligne.replace(/(^|\s)\/\/.*$/, '')).join('\n');

test('garde contre le français en dur : le code public ne lit jamais TEXTES directement', () => {
  for (const script of SCRIPTS_PUBLICS) {
    const code = sansCommentaires(lirePublic('js', script));
    const fautes = code.split('\n').filter((ligne) => /\bTEXTES\b/.test(ligne) || /\bMESSAGES_PAR_LANGUE\b/.test(ligne));
    assert.deepEqual(fautes, [], `${script} : passer par textes()`);
    assert.ok(/\btextes\(\)/.test(code), `${script} : lit les textes de la langue courante`);
    // Ni tri ni date figés en français.
    assert.ok(!/localeCompare\([^)]*'fr'/.test(code), `${script} : tri figé en français`);
    assert.ok(!/toLocale(?:Date)?String\('fr/.test(code), `${script} : date figée en français`);
  }
  // La garde voit bien une lecture directe.
  assert.ok(/\bTEXTES\b/.test(sansCommentaires('const T = TEXTES.fiche; // TEXTES')));
  assert.ok(!/\bTEXTES\b/.test(sansCommentaires('const T = textes().fiche; // jamais TEXTES\n/* TEXTES */')));
});

test('garde : aucun libellé séparé par « : » écrit en dur dans le code public', () => {
  // « Portée : Le Québec » en français, « Scope: Quebec » en anglais : le séparateur vient de textes().deuxPoints.
  for (const script of ['app.js', 'fiche.js', 'carte.js', 'graphe.js']) {
    const code = sansCommentaires(lirePublic('js', script));
    const fautes = code.split('\n').filter((ligne) => /\}\s:\s\$\{|\)\}\s:\s</.test(ligne));
    assert.deepEqual(fautes, [], script);
  }
});

test('la langue du graphe et du portrait est la langue courante du site', () => {
  const { langueDuSite } = require('../public/js/libelles-sujets.js');
  assert.equal(langueDuSite(), 'fr');
  assert.equal(enAnglais(() => langueDuSite()), 'en');
  const app = lirePublic('js', 'app.js');
  const graphe = lirePublic('js', 'graphe.js');
  // Au changement de langue, les trois copies gardées sont refaites ou oubliées.
  const bascule = app.slice(app.indexOf('function appliquerLangue()'), app.indexOf('function basculerLangue()'));
  assert.match(bascule, /chiffres = statistiquesBandeau\(etat\.ressources, 6, langueDuSite\(\)\)/);
  assert.match(bascule, /connexionsGardees = null/);
  assert.match(bascule, /prevenir\('langue'\)/);
  const suite = graphe.slice(graphe.indexOf('function changerLangue(etat)'), graphe.indexOf('function suivre(etat, motif)'));
  assert.match(suite, /\bg = null;/);
  assert.match(graphe, /calculerSujets\(etat\.ressources, undefined, langueDuSite\(\)\)/);
  assert.equal((graphe.match(/calculerConnexions\([^;]*langueDuSite\(\)\)/g) || []).length, 2);
  assert.match(app, /calculerConnexions\(etat\.ressources, undefined, langueDuSite\(\)\)/);
  assert.match(app, /suggestions\(etat\.ressources, \$\('champRecherche'\)\.value, langueDuSite\(\)\)/);
});

test('la bascule traite tout ce qui est à l\'écran, et le retour arrière', () => {
  const app = lirePublic('js', 'app.js');
  const bascule = app.slice(app.indexOf('function appliquerLangue()'), app.indexOf('function basculerLangue()'));
  for (const geste of ['poserLesTextes()', 'majDemandeLien()', 'remplirFiltres()', 'rafraichir({ garderPage: true })', 'afficherSuggestions()', 'remplirFiche(ouverte, { garderPosition: true })', 'document.title = titreDeLaPage()']) {
    assert.ok(bascule.includes(geste), geste);
  }
  // rafraichir() redessine la liste, le compte, les étiquettes de sélection et le portrait.
  const rafraichir = app.slice(app.indexOf('function rafraichir('), app.indexOf('function nombrePages()'));
  for (const geste of ['afficherListe()', 'afficherCompte()', 'afficherSelection()', 'afficherPortrait()']) assert.ok(rafraichir.includes(geste), geste);
  assert.match(app, /amorcerLangue\(window\);/);
  assert.match(app, /addEventListener\('pageshow'/);
  assert.match(app, /\$\('boutonLangue'\)\.addEventListener\('click', basculerLangue\)/);
  // Les cases gardent la valeur française ; seul le libellé est traduit.
  assert.match(app, /case_\.value = valeur;/);
  assert.match(app, /nom\.textContent = libelleDe\(cle, valeur\)/);
  assert.match(app, /data-valeur="\$\{echapper\(t\.type\)\}" title="\$\{echapper\(libelleDe\('type', t\.type\)\)\}"/);
  // La carte et le graphe suivent le motif « langue ».
  assert.match(lirePublic('js', 'carte.js'), /if \(motif === 'langue'\) \{ changerLangue\(etat\); return; \}/);
  assert.match(lirePublic('js', 'graphe.js'), /if \(motif === 'langue'\) \{ changerLangue\(etat\); return; \}/);
  assert.match(lirePublic('js', 'carte.js'), /bindPopup\(\(\) => htmlFenetre\(porteur, ressources\)/);
});

// Une page réduite à ce que poserTextes() touche.
function fausseFeuille(elements) {
  const page = {
    documentElement: { lang: 'fr' },
    querySelectorAll: (selecteur) => elements.filter((el) => {
      const m = /^\[data-([a-z-]+)\]$/.exec(selecteur);
      const cle = m[1].replace(/-([a-z])/g, (_, c) => c.toUpperCase());
      return el.dataset[cle] !== undefined;
    }),
    getElementById: (id) => elements.find((el) => el.id === id) || null,
  };
  return page;
}
const fauxElement = (proprietes) => ({ dataset: {}, textContent: '', attributs: {}, setAttribute(nom, valeur) { this.attributs[nom] = valeur; }, ...proprietes });

test('poserTextes : textes, attributs, langue de la page et bouton de langue', () => {
  const titre = fauxElement({ dataset: { texte: 'titre' } });
  const champ = fauxElement({ dataset: { texteIndice: 'recherche', texteAria: 'rechercheNom' } });
  const logo = fauxElement({ dataset: { texteAlt: 'logo', texteTitre: 'siteReseau' } });
  const inconnu = fauxElement({ dataset: { texte: 'cle.absente' }, textContent: 'inchangé' });
  const fonction = fauxElement({ dataset: { texte: 'compte' }, textContent: 'inchangé' });
  const bouton = fauxElement({ id: 'boutonLangue' });
  const code = fauxElement({ id: 'codeLangue' });
  const page = fausseFeuille([titre, champ, logo, inconnu, fonction, bouton, code]);
  T.poserTextes(page);
  assert.equal(page.documentElement.lang, 'fr');
  assert.equal(titre.textContent, 'Cartographie des ressources en santé numérique');
  assert.deepEqual(champ.attributs, { placeholder: 'Rechercher une ressource, un sujet, un porteur…', 'aria-label': 'Rechercher une ressource' });
  // Sur la page française, le bouton mène à l'anglais et le dit en anglais.
  assert.deepEqual([code.textContent, bouton.attributs.lang, bouton.attributs['aria-label'], bouton.title], ['EN', 'en', 'Switch to English', 'Switch to English']);
  enAnglais(() => T.poserTextes(page));
  assert.equal(page.documentElement.lang, 'en');
  assert.equal(titre.textContent, 'Digital Health Resource Map');
  assert.deepEqual(champ.attributs, { placeholder: 'Search resources, topics, lead organizations…', 'aria-label': 'Search for a resource' });
  assert.deepEqual(logo.attributs, { alt: 'RSN logo', title: 'Open the Digital Health Network website' });
  assert.deepEqual([code.textContent, bouton.attributs.lang, bouton.attributs['aria-label'], bouton.title], ['FR', 'fr', 'Passer au français', 'Passer au français']);
  assert.deepEqual([inconnu.textContent, fonction.textContent], ['inchangé', 'inchangé']);
  T.poserTextes(page);
  assert.equal(titre.textContent, 'Cartographie des ressources en santé numérique');
});

test('gabarits : chaque clé data-texte* existe dans les deux langues, et le texte écrit dans la page est le français', () => {
  for (const fichier of PAGES_PUBLIQUES) {
    const html = lirePublic(fichier);
    const cles = [...html.matchAll(/data-texte(?:-aria|-titre|-indice|-alt)?="([^"]+)"/g)].map((m) => m[1]);
    assert.ok(cles.length >= 5, `${fichier} : ${cles.length} clés`);
    for (const cle of new Set(cles)) {
      assert.equal(typeof texteDe(cle, 'fr'), 'string', `${fichier} : ${cle}`);
      assert.equal(typeof texteDe(cle, 'en'), 'string', `${fichier} : ${cle}`);
    }
    // Le texte servi sans JavaScript est celui du jeu français.
    for (const m of html.matchAll(/<(\w+)[^>]*\sdata-texte="([^"]+)"[^>]*>([^<]*)</g)) assert.equal(m[3], texteDe(m[2], 'fr'), `${fichier} : ${m[2]}`);
    assert.match(html, /<html lang="fr">/);
  }
});

test('gabarits : le bouton de langue est dans le bandeau de l\'accueil, des fiches et du formulaire', () => {
  for (const fichier of PAGES_PUBLIQUES) {
    const html = lirePublic(fichier);
    const bandeau = html.slice(html.indexOf('<header'), html.indexOf('</header>'));
    const bouton = /<button type="button" class="header-btn header-langue" id="boutonLangue" lang="en" aria-label="Switch to English" title="Switch to English">[\s\S]*?<\/button>/.exec(bandeau);
    assert.ok(bouton, `${fichier} : bouton de langue dans le bandeau`);
    assert.match(bouton[0], /<span id="codeLangue" aria-hidden="true">EN<\/span>/);
    assert.match(bouton[0], /<svg[^>]*aria-hidden="true"/);
    assert.equal((html.match(/id="boutonLangue"/g) || []).length, 1);
    // texte.js est chargé avant le script de la page.
    const rang = (nom) => html.indexOf(`/js/${nom}.js`);
    assert.ok(rang('texte') > 0 && rang('texte') < rang(fichier === 'gabarit.html' ? 'app' : 'proposer'));
  }
  assert.ok(!lirePublic('admin.html').includes('boutonLangue'), 'le panneau reste en français, sans bouton');
});

test('pages servies : og:locale fr_CA et son alternative en_CA, sans hreflang ni adresse par langue', () => {
  const { rendrePage, rendreAccueil, rendreIntrouvable } = require('../lib/page-publique');
  const gabarit = lirePublic('gabarit.html');
  const f = fiche('CBRAIN', { phrase: 'Une plateforme.', etat: 'Actif', modesAcces: ['Ouvert'] });
  const pages = [enAnglais(() => rendrePage(gabarit, f, { origine: 'https://carto.exemple', indexation: true }).html), rendreAccueil(gabarit, { origine: 'https://carto.exemple', indexation: true }), rendreIntrouvable(gabarit, { origine: 'https://carto.exemple' })];
  for (const html of pages) {
    assert.equal((html.match(/<meta property="og:locale" content="fr_CA">/g) || []).length, 1);
    assert.equal((html.match(/<meta property="og:locale:alternate" content="en_CA">/g) || []).length, 1);
    assert.ok(!/hreflang/i.test(html) && !html.includes('/en/'));
    assert.match(html, /<html lang="fr">/);
  }
  // La page servie reste en français, même si une langue courante traînait dans le processus.
  assert.ok(pages[0].includes('>Actif<') && pages[0].includes('Y accéder') && pages[0].includes('>Ouvert<') && !pages[0].includes('>Active<'));
  // Le lien de retour et le message d'une adresse inconnue portent leur clé : la page les repasse en anglais.
  assert.match(pages[0], /<a class="bouton" href="\/" data-texte="fiche\.retour">Voir toutes les ressources<\/a>/);
  assert.match(pages[2], /<p data-texte="fiche\.introuvable">Cette ressource n&#39;existe pas ou n&#39;est plus dans la cartographie\.<\/p>/);
  assert.match(rendreIntrouvable(gabarit, { origine: '', message: TEXTES.indisponible, cle: 'indisponible' }), /<p data-texte="indisponible">Les données ne sont pas disponibles pour le moment\.<\/p>/);
  assert.match(rendreIntrouvable(gabarit, { origine: '', message: 'Autre message' }), /<p>Autre message<\/p>/);
});

// ─── Corrections après la relecture de l'anglais ───
test('vocabulaire anglais : « entry » ne désigne que la fiche, « lead » que le porteur', () => {
  const E = TEXTES_EN;
  // La saisie gardée dans le navigateur n'est pas une « entry ».
  for (const texte of [E.contribuer.indisponible, E.contribuer.lienExpire]) {
    assert.ok(!/entr(y|ies)/i.test(texte), texte);
    assert.ok(/What you entered has been kept/.test(texte), texte);
  }
  // Le graphe par sujets : pas de « common topic », qui se lirait « sujet en commun ».
  assert.equal(E.graphe.compteSujets(12, 3, 17), '12 resources, 3 topics; 17 with none of these topics');
  assert.deepEqual([1, 2].map((n) => E.graphe.porteSur(n)), ['Covers 1 of these topics', 'Covers 2 of these topics']);
  assert.ok(!/common topic/.test(JSON.stringify(E, (cle, v) => (typeof v === 'function' ? v(2, 3, 4) : v))));
  // « accessed », pas « consulted ».
  assert.equal(E.contribuer.champs.environnementSecurise.libelle, 'The data is accessed in a secure environment');
  assert.equal(E.fiche.environnementSecuriseOui, 'The data is accessed in a secure environment, without downloading.');
  // La personne responsable n'est pas « Lead » : ce mot est réservé au porteur.
  assert.equal(E.fiche.responsable, 'Contact person');
  assert.equal(E.contribuer.champs.responsable.libelle, 'Contact person');
  assert.equal(E.contribuer.champs.profilResponsable.libelle, 'Profile of the contact person');
  assert.ok(!/\blead\b(?! organization)/i.test([E.contribuer.champs.responsable.aide, E.contribuer.champs.profilResponsable.aide].join(' ')));
  assert.deepEqual([E.filtres.porteur, E.fiche.portePar], ['Lead organization', 'Led by']);
  // Le portrait : un même mot pour les trois listes.
  assert.deepEqual([E.portrait.sujets, E.portrait.porteursTitre, E.portrait.normesTitre], ['Main topics', 'Main lead organizations', 'Main standards']);
  // « Connexions de : X » → « Connections for X ».
  assert.equal(TEXTES.selection.connexions('Atlas'), 'Connexions de : Atlas');
  assert.equal(E.selection.connexions('Atlas'), 'Connections for Atlas');
});

test('fiche : un état ou un type inconnu qui contient du HTML est échappé, dans les deux langues', () => {
  const PIEGE = '<img src=x onerror=alert(1)>"\'';
  const f = fiche('X', { etat: PIEGE, typePrincipal: PIEGE, secondType: `Autre ${PIEGE}`, portee: PIEGE, frais: PIEGE, collecte: PIEGE, langues: [PIEGE], typesDonnees: [PIEGE], modesAcces: [PIEGE], liens: [{ nature: PIEGE, adresse: 'y', nom: PIEGE }] });
  for (const html of [htmlFiche(f), enAnglais(() => htmlFiche(f)), htmlCarteFiche(f), enAnglais(() => htmlCarteFiche(f))]) {
    assert.ok(!html.includes('<img src=x'), 'aucune balise venue des données');
    assert.ok(!/title="[^"]*<img/.test(html) && !/"'"/.test(html.replace(/&quot;|&#39;/g, '')), 'ni dans un attribut');
    assert.ok(html.includes('&lt;img src=x onerror=alert(1)&gt;&quot;&#39;'));
  }
  const en = enAnglais(() => htmlFiche(f));
  assert.match(en, /<span class="card-tag etat-autre">&lt;img/);
  assert.match(en, /<span class="card-tag type-autre" title="&lt;img[^"]*">/);
});
