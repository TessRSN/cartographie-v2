/**
 * Les six courriels de la cartographie, en gabarits : un objet et un texte avec des repères entre
 * accolades, remplacés au moment de l'envoi. Fonctions pures, partagées par le serveur (l'envoi) et
 * par le panneau (l'aperçu) : l'aperçu est fait du même code que le courriel.
 *
 * Deux langues : les courriels qui vont aux personnes qui proposent (« bilingue ») ont un objet et un
 * texte français, et un objet et un texte anglais (objetEn, texteEn). Ils partent en UN message : le
 * français, un trait pointillé, l'anglais ; l'objet est « français / anglais ». Les repères portent le
 * même nom dans les deux langues. Les courriels à l'équipe restent en français seulement.
 *
 * Règles de rendu :
 * - des paragraphes séparés par une ligne vide ; un retour de ligne simple est gardé ;
 * - TOUT est échappé, le texte du gabarit comme les valeurs insérées : aucun HTML saisi ne passe ;
 * - un repère {lien} seul sur sa ligne devient le bouton du courriel ; ailleurs, l'adresse est
 *   écrite en clair, sans balise de lien ; ce qui suit le bouton s'affiche en plus petit ;
 * - l'objet reste sur une ligne, et {lien} n'y est jamais remplacé ;
 * - une valeur n'est jamais relue : des accolades dans un nom de fiche restent des accolades ;
 * - dans la partie anglaise, le bouton mène à la même adresse avec « lang=en », et les repères
 *   calculés par le code (le but du lien, le titre de la proposition) sont en anglais ; ce qu'une
 *   personne a écrit (nom de fiche, commentaire d'un refus) est repris tel quel.
 */
(function (racine) {
'use strict';

const { echapper } = (typeof module !== 'undefined' && module.exports) ? require('./texte.js') : racine;

const REPONSE = 'rsn.gestion@rimuhc.ca';
const OBJET_MAX = 200;
const TEXTE_MAX = 5000;
const LISTE_MAX = 30;
const FORME_REPERE = /\{[^{}\n]*\}/g;

// Chaque repère, avec ce qu'il devient. « forme » : la balise que le code pose autour de la valeur.
const REPERES = {
  '{nom}': { aide: 'le nom de la personne qui reçoit le courriel, quand il est connu (sinon rien)' },
  '{ressource}': { aide: 'le nom de la ressource', forme: 'strong' },
  '{proposition}': { aide: 'le titre de la proposition, par exemple « Modification : CARTaGENE »', forme: 'strong' },
  '{commentaire}': { aide: 'le commentaire écrit au moment du refus', forme: 'em' },
  '{nombre de propositions}': { aide: 'le compte des propositions en attente, par exemple « 3 propositions »' },
  '{but du lien}': { aide: '« proposer une ressource », ou « modifier la fiche » suivi du nom de la fiche' },
  '{lien}': { aide: 'le lien ; seul sur sa ligne, il devient le bouton du courriel' },
};

// Les six courriels, dans l'ordre de l'écran. « requis » : les repères sans lesquels le texte est refusé.
// « bouton » : le libellé du bouton que devient {lien}. « quand » : {jour} est le jour du résumé.
// « bilingue » : le courriel va à une personne qui propose, il porte aussi son texte anglais
// (objetEn, texteEn, boutonEn). Tout nouveau courriel hors de l'équipe doit l'avoir : un essai y veille.
const COURRIELS = [
  {
    id: 'lien', nom: 'Lien pour proposer', aQui: 'À la personne qui propose',
    quand: 'Quand une personne donne son adresse pour proposer une ressource ou modifier une fiche',
    bouton: 'Ouvrir le formulaire', reperes: ['{but du lien}', '{lien}'], requis: ['{lien}'],
    objet: 'Votre lien pour {but du lien}',
    texte: "Bonjour,\n\nVoici votre lien pour {but du lien} dans la cartographie du RSN.\n\n{lien}\n\nCe lien est valable 24 heures et sert pour une seule proposition. Si vous n'avez pas fait cette demande, ignorez ce courriel.",
    bilingue: true, boutonEn: 'Open the form',
    objetEn: 'Your link to {but du lien}',
    texteEn: 'Hello,\n\nHere is your link to {but du lien} in the RSN resource map.\n\n{lien}\n\nThis link is valid for 24 hours and can be used for one suggestion only. If you did not request it, please ignore this email.',
  },
  {
    id: 'recue', nom: 'Proposition reçue', aQui: 'À la personne qui propose',
    quand: 'Dès que le formulaire est envoyé',
    bouton: null, reperes: ['{nom}', '{proposition}', '{ressource}'], requis: [],
    objet: 'Proposition reçue',
    texte: "Bonjour,\n\nNous avons bien reçu votre proposition : {proposition}.\n\nElle sera examinée par une personne de l'équipe. Vous recevrez un courriel dès qu'une décision sera prise.\n\nMerci de contribuer à la cartographie,\nL'équipe du RSN",
    bilingue: true, boutonEn: null,
    objetEn: 'Suggestion received',
    texteEn: 'Hello,\n\nWe have received your suggestion: {proposition}.\n\nA member of the team will review it. You will receive an email as soon as a decision is made.\n\nThank you for contributing to the resource map,\nThe RSN team',
  },
  {
    id: 'approuvee', nom: 'Proposition approuvée', aQui: 'À la personne qui propose',
    quand: 'À l’approbation',
    bouton: 'Voir la fiche', reperes: ['{nom}', '{ressource}', '{lien}'], requis: ['{lien}'],
    objet: 'Proposition approuvée : {ressource}',
    texte: 'Bonjour,\n\nVotre proposition pour {ressource} a été approuvée. Merci !\n\n{lien}\n\nLe changement apparaît sur le site en quelques minutes.',
    bilingue: true, boutonEn: 'View the entry',
    objetEn: 'Suggestion approved: {ressource}',
    texteEn: 'Hello,\n\nYour suggestion for {ressource} has been approved. Thank you!\n\n{lien}\n\nThe change will appear on the site within a few minutes.',
  },
  {
    id: 'refusee', nom: 'Proposition refusée', aQui: 'À la personne qui propose',
    quand: 'Au refus, avec le commentaire',
    bouton: null, reperes: ['{nom}', '{proposition}', '{ressource}', '{commentaire}'], requis: ['{commentaire}'],
    objet: 'Proposition non retenue : {proposition}',
    texte: "Bonjour,\n\nVotre proposition {proposition} n'a pas été retenue.\n\nCommentaire de la personne qui l'a examinée :\n{commentaire}\n\nVous pouvez répondre à ce courriel pour en discuter, ou faire une nouvelle proposition.",
    bilingue: true, boutonEn: null,
    objetEn: 'Suggestion not accepted: {proposition}',
    texteEn: 'Hello,\n\nYour suggestion {proposition} was not accepted.\n\nComment from the person who reviewed it:\n{commentaire}\n\nYou can reply to this email to discuss it, or make a new suggestion.',
  },
  {
    id: 'panneau', nom: 'Lien d’entrée du panneau', aQui: 'À la personne de l’équipe',
    quand: 'Quand une personne de l’équipe demande à entrer, ou vient d’être invitée',
    bouton: 'Entrer dans le panneau', reperes: ['{nom}', '{lien}'], requis: ['{lien}'],
    objet: "Votre lien vers le panneau d'approbation",
    texte: "Bonjour,\n\nVoici votre lien pour entrer dans le panneau d'approbation de la cartographie.\n\n{lien}\n\nCe lien est valable 1 heure. Si vous n'avez pas fait cette demande, ignorez ce courriel.",
  },
  {
    id: 'resume', nom: 'Résumé hebdomadaire', aQui: 'Aux personnes de l’équipe qui le reçoivent',
    quand: 'Chaque {jour}, s’il y a des propositions en attente',
    bouton: 'Ouvrir le panneau', reperes: ['{nom}', '{nombre de propositions}', '{lien}'], requis: ['{lien}'],
    // La liste des propositions est ajoutée par le code, juste avant le bouton.
    liste: true,
    objet: '{nombre de propositions} à examiner dans la cartographie',
    texte: "Bonjour,\n\n{nombre de propositions} en attente d'une décision dans le panneau de la cartographie :\n\n{lien}\n\nCe résumé est envoyé une fois par semaine, seulement quand des propositions attendent. Pour ne plus le recevoir, écrivez à l'équipe du RSN.",
  },
];
const PAR_ID = Object.fromEntries(COURRIELS.map((c) => [c.id, c]));
const possede = (o, cle) => Object.prototype.hasOwnProperty.call(o, cle);
const courrielDe = (id) => (typeof id === 'string' && possede(PAR_ID, id) ? PAR_ID[id] : null);
// Le texte d'origine d'un courriel : celui qui part tant que le panneau n'en a pas enregistré un autre.
// Pour un courriel bilingue : avec son objet et son texte anglais.
const origine = (id) => {
  const c = courrielDe(id);
  if (!c) return null;
  return c.bilingue ? { objet: c.objet, texte: c.texte, objetEn: c.objetEn, texteEn: c.texteEn } : { objet: c.objet, texte: c.texte };
};

const MESSAGES = {
  forme: 'Ce texte n’a pas pu être lu.',
  inconnu: 'Ce courriel n’existe pas.',
  objetVide: 'Donnez un objet au courriel.',
  objetLong: `L’objet ne peut pas dépasser ${OBJET_MAX} caractères.`,
  texteVide: 'Écrivez le texte du courriel.',
  texteLong: 'Le texte ne peut pas dépasser 5 000 caractères.',
  reperesInconnus: (liste) => `${liste.length > 1 ? 'Ces repères n’existent pas' : 'Ce repère n’existe pas'} pour ce courriel : ${liste.join(', ')}. Retirez les accolades, ou choisissez un repère de la liste.`,
  lienSeul: 'Mettez le repère {lien} seul sur sa ligne : c’est lui qui devient le bouton du courriel.',
  lienDansObjet: 'Le repère {lien} ne va pas dans l’objet : mettez-le dans le texte.',
  requis: {
    '{lien}': 'Le texte doit garder le repère {lien} : sans lui, le courriel partirait sans son lien.',
    '{commentaire}': 'Le texte doit garder le repère {commentaire} : sans lui, la personne ne saurait pas pourquoi sa proposition est refusée.',
  },
};

const uneLigne = (texte) => String(texte === null || texte === undefined ? '' : texte).replace(/\s+/g, ' ').trim();
const sansCommandes = (texte) => texte.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '');
const reperesDe = (texte) => [...new Set(texte.match(FORME_REPERE) || [])];

/**
 * Vérifie un gabarit avant de l'enregistrer, et à chaque envoi. Renvoie
 * { ok, gabarit rangé (ou null), erreurs }. Un courriel d'équipe : gabarit { objet, texte }, erreurs
 * { objet, texte }. Un courriel bilingue : gabarit { objet, texte, objetEn, texteEn }, et les mêmes
 * règles pour chaque langue (erreurs objetEn, texteEn) : un repère requis doit être dans les deux textes.
 * Un champ anglais absent (un réglage d'avant les deux langues) prend le texte anglais d'origine.
 */
function valider(id, brut) {
  const c = courrielDe(id);
  if (!c) return { ok: false, gabarit: null, erreurs: { texte: MESSAGES.inconnu } };
  const illisible = { ok: false, gabarit: null, erreurs: { texte: MESSAGES.forme } };
  if (!brut || typeof brut !== 'object' || Array.isArray(brut) || typeof brut.objet !== 'string' || typeof brut.texte !== 'string') return illisible;
  const lu = { objet: brut.objet, texte: brut.texte };
  if (c.bilingue) {
    for (const cle of ['objetEn', 'texteEn']) {
      lu[cle] = brut[cle] === undefined ? c[cle] : brut[cle];
      if (typeof lu[cle] !== 'string') return illisible;
    }
  }
  const erreurs = {}; const gabarit = {};
  const inconnus = (zone) => reperesDe(zone).filter((r) => !c.reperes.includes(r));
  for (const [cleObjet, cleTexte] of c.bilingue ? [['objet', 'texte'], ['objetEn', 'texteEn']] : [['objet', 'texte']]) {
    const objet = uneLigne(sansCommandes(lu[cleObjet]));
    const texte = sansCommandes(lu[cleTexte].replace(/\r\n?/g, '\n')).replace(/[ \t]+$/gm, '').trim();
    if (!objet) erreurs[cleObjet] = MESSAGES.objetVide;
    else if (objet.length > OBJET_MAX) erreurs[cleObjet] = MESSAGES.objetLong;
    else if (inconnus(objet).length) erreurs[cleObjet] = MESSAGES.reperesInconnus(inconnus(objet));
    else if (objet.includes('{lien}')) erreurs[cleObjet] = MESSAGES.lienDansObjet;
    const manquant = c.requis.find((r) => !texte.includes(r));
    if (!texte) erreurs[cleTexte] = MESSAGES.texteVide;
    else if (texte.length > TEXTE_MAX) erreurs[cleTexte] = MESSAGES.texteLong;
    else if (inconnus(texte).length) erreurs[cleTexte] = MESSAGES.reperesInconnus(inconnus(texte));
    else if (manquant) erreurs[cleTexte] = MESSAGES.requis[manquant];
    else if (c.bouton && c.requis.includes('{lien}') && !texte.split('\n').some((ligne) => ligne.trim() === '{lien}')) erreurs[cleTexte] = MESSAGES.lienSeul;
    gabarit[cleObjet] = objet; gabarit[cleTexte] = texte;
  }
  const ok = !Object.keys(erreurs).length;
  return { ok, gabarit: ok ? gabarit : null, erreurs };
}

/**
 * Le gabarit qui part : celui du panneau s'il existe et qu'il est valide, sinon le texte d'origine.
 * « lecture » : ce que rend la lecture du réglage « courriel.<id> ».
 * ignore : 'invalide' ou 'illisible' quand un texte enregistré a dû être écarté.
 * anglaisDOrigine : le français a été réécrit dans le panneau et l'anglais est encore celui
 * d'origine (un réglage d'avant les deux langues, par exemple) : les deux parties du message
 * peuvent ne plus dire la même chose, et l'écran le signale.
 */
function gabaritEnVigueur(id, lecture) {
  const depart = origine(id);
  const etat = lecture && lecture.etat;
  if (etat === 'present') {
    const v = valider(id, lecture.valeur);
    if (!v.ok) return { gabarit: depart, modifie: false, ignore: 'invalide', anglaisDOrigine: false };
    const g = v.gabarit;
    const anglaisDOrigine = 'texteEn' in g && g.objetEn === depart.objetEn && g.texteEn === depart.texteEn && (g.objet !== depart.objet || g.texte !== depart.texte);
    return { gabarit: g, modifie: true, ignore: null, anglaisDOrigine };
  }
  return { gabarit: depart, modifie: false, ignore: etat === 'illisible' ? 'illisible' : null, anglaisDOrigine: false };
}

// ─── Rendu ───
const paragraphe = (html) => `<p>${html}</p>`;
const petit = (html) => `<p style="font-size:0.85rem;color:#718096">${html}</p>`;
const SECOURS = { fr: 'Si le bouton ne fonctionne pas, copiez cette adresse dans votre navigateur :', en: 'If the button does not work, copy this address into your browser:' };
function bouton(lien, libelle, langue = 'fr') {
  return `<div style="text-align:center;margin:2rem 0"><a href="${echapper(lien)}" style="display:inline-block;padding:0.75rem 2rem;background:#0c2e53;color:#ffffff;text-decoration:none;border-radius:0.5rem;font-weight:600">${echapper(libelle)}</a></div>`
    + petit(`${SECOURS[langue]}<br>${echapper(lien)}`);
}

// ─── La partie anglaise d'un message bilingue ───
const ANNONCE_ANGLAIS = '<p lang="en" style="text-align:center;color:#718096;font-size:0.85rem;margin:0 0 1.5rem;font-style:italic">English version below ↓</p>';
const TRAIT_POINTILLE = '<hr style="border:none;border-top:1px dashed #cbd5e0;margin:2rem 0">';
// La même adresse, avec « lang=en » : la page s'ouvre en anglais. L'adresse peut déjà porter des
// paramètres (« ?jeton=… ») ou une ancre ; un « lang » déjà là est remplacé.
function lienEnAnglais(lien) {
  const adresse = String(lien === null || lien === undefined ? '' : lien).trim();
  if (!adresse) return '';
  const diese = adresse.indexOf('#');
  const ancre = diese < 0 ? '' : adresse.slice(diese);
  const sans = diese < 0 ? adresse : adresse.slice(0, diese);
  const question = sans.indexOf('?');
  const chemin = question < 0 ? sans : sans.slice(0, question);
  const parametres = (question < 0 ? '' : sans.slice(question + 1)).split('&').filter((x) => x && !/^lang(=|$)/.test(x));
  return `${chemin}?${[...parametres, 'lang=en'].join('&')}${ancre}`;
}
// Ce que dit {but du lien}, dans une langue.
function butDuLien(nomFiche, langue = 'fr') {
  if (langue === 'en') return nomFiche ? `edit the entry ${nomFiche}` : 'suggest a resource';
  return nomFiche ? `modifier la fiche ${nomFiche}` : 'proposer une ressource';
}
// Le titre d'une proposition est fait par le code (api/proposition.js) : « Modification : CARTaGENE ».
// En anglais, seul ce préfixe change ; le nom de la fiche reste tel qu'il est écrit.
const PREFIXES_EN = { Nouvelle: 'New', Modification: 'Edit', 'À remplir': 'To be completed' };
function propositionEnAnglais(titre) {
  const texte = String(titre === null || titre === undefined ? '' : titre);
  const m = /^([^:]{1,40}) : /.exec(texte);
  return m && possede(PREFIXES_EN, m[1]) ? `${PREFIXES_EN[m[1]]}: ${texte.slice(m[0].length)}` : texte;
}

const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
// « 2026-11-20T15:00:00.000Z » → « 20 novembre », à l'heure du Québec.
function jourEnClair(iso) {
  const d = new Date(iso || '');
  if (Number.isNaN(d.getTime())) return '';
  const [annee, mois, jour] = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Toronto', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d).split('-');
  return annee ? `${Number(jour) === 1 ? '1er' : Number(jour)} ${MOIS[Number(mois) - 1]}` : '';
}
const nombreDePropositions = (n) => `${Number(n) || 0} proposition${Number(n) > 1 ? 's' : ''}`;
// La liste des propositions en attente du résumé hebdomadaire : trente lignes au plus.
function listePropositions(propositions) {
  const liste = (propositions || []).filter((x) => x && x.titre);
  if (!liste.length) return '';
  const lignes = liste.slice(0, LISTE_MAX).map((x) => {
    const quand = jourEnClair(x.proposeLe);
    return `<li style="margin:0 0 6px;">${echapper(x.titre)}${quand ? ` <span style="color:#64748b;">(reçue le ${echapper(quand)})</span>` : ''}</li>`;
  }).join('');
  return `<ul style="margin:0 0 16px;padding-left:20px;">${lignes}</ul>${liste.length > LISTE_MAX ? paragraphe(`… et ${liste.length - LISTE_MAX} autres.`) : ''}`;
}

// Remplace les repères d'un morceau de texte. valeurDe(repère) rend la valeur prête à écrire, ou
// null si le repère reste tel quel ; litteral() traite tout ce qui n'est pas une valeur.
// Une valeur vide emporte l'espace qui la précède : « Bonjour {nom}, » devient « Bonjour, ».
function remplir(texte, valeurDe, litteral) {
  let sortie = ''; let dernier = 0;
  for (const m of texte.matchAll(FORME_REPERE)) {
    let avant = texte.slice(dernier, m.index);
    const rendu = valeurDe(m[0]);
    if (rendu === null) sortie += litteral(avant + m[0]);
    else {
      if (rendu === '') avant = avant.replace(/[ \t ]+$/, '');
      sortie += litteral(avant) + rendu;
    }
    dernier = m.index + m[0].length;
  }
  return sortie + litteral(texte.slice(dernier));
}

// Remplit l'objet et le texte d'une langue : { objet (texte brut, sur une ligne), corps (HTML) }.
function rendrePartie(c, objetGabarit, texteGabarit, v, { langue, libelle, propositions }) {
  const brut = (r) => (c.reperes.includes(r) && possede(v, r) && v[r] !== null && v[r] !== undefined ? String(v[r]) : '');
  const connu = (r) => c.reperes.includes(r);

  // Dans l'objet, une valeur venue du public perd ses caractères de commande et de sens d'écriture.
  const objet = uneLigne(remplir(String(objetGabarit || ''), (r) => (connu(r) && r !== '{lien}' ? uneLigne(sansCommandes(brut(r)).replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '')) : null), (x) => x));

  const enHtml = (r) => {
    if (!connu(r)) return null;
    const valeur = brut(r).trim();
    if (!valeur) return '';
    const sur = echapper(valeur).replace(/\r?\n/g, '<br>');
    const forme = REPERES[r] && REPERES[r].forme;
    return forme ? `<${forme}>${sur}</${forme}>` : sur;
  };
  const lien = brut('{lien}').trim();
  const avecBouton = !!(libelle && connu('{lien}') && lien);
  const blocs = []; let lignes = []; let apresBouton = false;
  const clore = () => {
    const html = lignes.map((l) => remplir(l, enHtml, echapper)).filter((l) => l.trim()).join('<br>');
    lignes = [];
    if (html) blocs.push({ html: apresBouton ? petit(html) : paragraphe(html) });
  };
  for (const ligne of String(texteGabarit || '').replace(/\r\n?/g, '\n').split('\n')) {
    if (!ligne.trim()) clore();
    else if (avecBouton && ligne.trim() === '{lien}') { clore(); blocs.push({ bouton: true, html: bouton(lien, libelle, langue) }); apresBouton = true; }
    else lignes.push(ligne.trim());
  }
  clore();
  const liste = c.liste ? listePropositions(propositions) : '';
  if (liste) {
    const place = blocs.findIndex((b) => b.bouton);
    blocs.splice(place < 0 ? blocs.length : place, 0, { html: liste });
  }
  return { objet, corps: blocs.map((b) => b.html).join('') };
}

/**
 * Remplit un gabarit. valeurs : { '{repère}': texte }. propositions : la liste du résumé hebdomadaire.
 * Renvoie { objet (texte brut, sur une ligne), corps (HTML, à mettre dans l'enveloppe) }.
 *
 * Un courriel bilingue rend UN message : l'objet « français / anglais », et dans le corps l'annonce
 * « English version below », la partie française, un trait pointillé, la partie anglaise. S'ajoutent
 * alors : bilingue (true), objets { fr, en }, parties { fr, en } (le HTML de chaque partie) et lienEn (l'adresse du
 * bouton anglais). La partie anglaise prend les mêmes valeurs, sauf {lien} (avec « lang=en »),
 * {proposition} (préfixe en anglais) et ce que donne valeursEn (par exemple {but du lien}).
 */
function rendre(id, gabarit, valeurs, { propositions, valeursEn } = {}) {
  const c = courrielDe(id);
  if (!c) throw new Error('courriel inconnu');
  const v = valeurs || {};
  const fr = rendrePartie(c, gabarit.objet, gabarit.texte, v, { langue: 'fr', libelle: c.bouton, propositions });
  if (!c.bilingue) return fr;
  const lienEn = possede(v, '{lien}') ? lienEnAnglais(v['{lien}']) : '';
  const enAnglais = {
    ...v,
    ...(possede(v, '{lien}') ? { '{lien}': lienEn } : {}),
    ...(possede(v, '{proposition}') ? { '{proposition}': propositionEnAnglais(v['{proposition}']) } : {}),
    ...(valeursEn || {}),
  };
  // Un gabarit sans anglais (jamais passé par valider) prend le texte anglais d'origine.
  const texteDe = (cle) => (typeof gabarit[cle] === 'string' ? gabarit[cle] : c[cle]);
  const en = rendrePartie(c, texteDe('objetEn'), texteDe('texteEn'), enAnglais, { langue: 'en', libelle: c.boutonEn });
  const partieEn = `<div lang="en">${en.corps}</div>`;
  return {
    objet: `${fr.objet} / ${en.objet}`,
    corps: `${ANNONCE_ANGLAIS}${fr.corps}${TRAIT_POINTILLE}${partieEn}`,
    bilingue: true, objets: { fr: fr.objet, en: en.objet }, parties: { fr: fr.corps, en: partieEn }, lienEn: String(enAnglais['{lien}'] || '').trim(),
  };
}

// L'enveloppe commune à tous les courriels : le titre, le corps, le pied avec l'adresse de réponse.
// bilingue : le titre et le pied sont dans les deux langues (les courriels aux personnes qui proposent).
function enveloppe(corps, { bilingue = false } = {}) {
  const titre = bilingue
    ? `<h2 style="color:#0c2e53;margin:0 0 0.25rem;text-align:center;font-size:1.15rem">Cartographie du Réseau santé numérique</h2>
<p lang="en" style="color:#0c2e53;margin:0 0 1.5rem;text-align:center;font-size:0.95rem;font-weight:600">Resource Map of the Digital Health Network</p>`
    : '<h2 style="color:#0c2e53;margin:0 0 1.5rem;text-align:center;font-size:1.15rem">Cartographie du Réseau santé numérique</h2>';
  return `<div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:560px;margin:0 auto;padding:2rem;color:#1a202c">
${titre}
${corps}
<hr style="border:none;border-top:1px solid #e2e8f0;margin:1.5rem 0">
<p style="font-size:0.75rem;color:#718096;text-align:center">Réseau santé numérique (RSN) · ${bilingue ? '<span lang="en">Digital Health Network (RSN)</span> · ' : ''}<a href="mailto:${REPONSE}" style="color:#718096">${REPONSE}</a></p>
</div>`;
}

// Des valeurs d'exemple, pour l'aperçu du panneau et pour « M'envoyer un essai ».
function exemple(id, site = 'https://cartographie.rsn.quebec') {
  const c = courrielDe(id);
  if (!c) return null;
  const base = String(site || '').replace(/\/+$/, '');
  const equipe = id === 'panneau' || id === 'resume';
  const propositions = [
    { titre: 'Nouvelle : Entrepôt de données d’exemple', proposeLe: '2026-11-20T15:00:00.000Z' },
    { titre: 'Modification : CARTaGENE', proposeLe: '2026-11-23T15:00:00.000Z' },
  ];
  const toutes = {
    '{nom}': equipe ? 'Maxime' : 'Sandrine',
    '{ressource}': 'CARTaGENE',
    '{proposition}': 'Modification : CARTaGENE',
    '{commentaire}': 'Le lien proposé ne mène pas à la ressource. Pouvez-vous le vérifier ?',
    '{nombre de propositions}': nombreDePropositions(propositions.length),
    '{but du lien}': butDuLien('CARTaGENE', 'fr'),
    '{lien}': `${base}${{ lien: '/proposer?fiche=cartagene&jeton=exemple', approuvee: '/ressource/cartagene', panneau: '/admin?jeton=exemple', resume: '/admin' }[id] || '/'}`,
  };
  // Pour la partie anglaise d'un courriel bilingue : ce que le code qui envoie donne en anglais.
  const valeursEn = c.bilingue && c.reperes.includes('{but du lien}') ? { '{but du lien}': butDuLien('CARTaGENE', 'en') } : {};
  return { valeurs: Object.fromEntries(c.reperes.map((r) => [r, toutes[r]])), ...(c.liste ? { propositions } : {}), ...(c.bilingue ? { valeursEn } : {}) };
}

const api = { COURRIELS, REPERES, REPONSE, OBJET_MAX, TEXTE_MAX, courrielDe, origine, valider, gabaritEnVigueur, rendre, enveloppe, exemple, nombreDePropositions, jourEnClair, lienEnAnglais, butDuLien, propositionEnAnglais };
if (typeof module !== 'undefined' && module.exports) module.exports = api;
else racine.Gabarits = api;
})(typeof window !== 'undefined' ? window : globalThis);
