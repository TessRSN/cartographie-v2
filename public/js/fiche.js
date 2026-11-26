/**
 * Rendu HTML d'une fiche et d'une carte de fiche, identique dans le navigateur
 * et dans la page publique servie aux moteurs de recherche.
 * Fonctions pures : elles renvoient une chaîne, sans accès à la page.
 * Tout texte venu de Notion passe par echapper() ; toute adresse par adresseSure().
 * Les libellés suivent la langue courante (textes(), libelleDe()) ; le contenu de la fiche n'est pas
 * traduit, et les valeurs françaises des listes restent les clés des classes de couleur.
 * Les classes sont celles du bottin (card-top, avatar, card-tag, card-detail, card-link…).
 */
(function (racine) {
'use strict';

const o = (typeof module !== 'undefined' && module.exports) ? require('./texte.js') : racine;

const ICONE_GRAPHE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="6" cy="6" r="2"/><circle cx="18" cy="6" r="2"/><circle cx="12" cy="18" r="2"/><path d="M7 7.8l4 8.4M17 7.8l-4 8.4M8 6h8"/></svg>';

function lienExterne(adresse, libelle, classe) {
  const sure = o.adresseSure(adresse);
  if (!sure) return '';
  return `<a class="${classe || 'lien'}" href="${o.echapper(sure)}" target="_blank" rel="noopener noreferrer">${o.echapper(libelle)}</a>`;
}

// DOI : un lien vers doi.org, écrit sans le préfixe. Toute autre adresse est ignorée.
function lienDoi(adresse) {
  const m = /^https:\/\/doi\.org\/(10\.\d{4,9}\/\S+)$/.exec(String(adresse || ''));
  return m ? lienExterne(adresse, m[1]) : '';
}

function ligne(libelle, valeurHtml) {
  return valeurHtml ? `<div class="card-detail"><dt class="dl">${o.echapper(libelle)}</dt><dd>${valeurHtml}</dd></div>` : '';
}

function details(lignesHtml) {
  return lignesHtml ? `<dl class="card-details">${lignesHtml}</dl>` : '';
}

function section(titre, contenuHtml, classe) {
  return contenuHtml ? `<section class="fiche-section${classe ? ' ' + classe : ''}"><h3>${o.echapper(titre)}</h3>${contenuHtml}</section>` : '';
}

function puces(valeurs, classe) {
  return (valeurs || []).filter(Boolean).map((v) => `<span class="${classe || 'axe-chip'}">${o.echapper(v)}</span>`).join('');
}

// Étiquettes des modes d'accès, une teinte par mode ; avecLibelle écrit « Accès : … » (cartes de fiche).
function pucesAcces(modes, avecLibelle) {
  return (modes || []).filter(Boolean).map((m) =>
    `<span class="axe-chip acces acces-${o.cleAcces(m)}">${o.echapper(avecLibelle ? o.textes().acces(m) : o.libelleDe('modeAcces', m))}</span>`).join('');
}

function puceSujet(m) {
  return `<a class="axe-chip mot-cle" href="/?q=${encodeURIComponent(m)}" data-mot-cle="${o.echapper(m)}">${o.echapper(m)}</a>`;
}

// Pastille du type : nom court, nom complet en infobulle.
function pastilleType(type) {
  if (!type) return '';
  const cle = o.cleType(type);
  const court = cle === 'autre' ? o.libelleDe('type', type) : o.textes().typesCourts[cle];
  return `<span class="card-tag type-${cle}" title="${o.echapper(o.libelleDe('type', type))}">${o.iconeType(cle)}${o.echapper(court)}</span>`;
}

// Logo de la ressource dans un cadre de taille fixe. Sans logo, ou si l'image
// ne se charge pas : une pastille ronde avec les initiales, de la couleur du type.
function htmlLogo(f, classe) {
  const logo = o.adresseLogo(f.logo);
  const image = logo
    ? `<img src="${o.echapper(logo)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.parentNode.classList.remove('avec-logo');this.remove()">`
    : '';
  return `<span class="avatar type-${o.cleType(f.typePrincipal)}${logo ? ' avec-logo' : ''}${classe ? ' ' + classe : ''}" aria-hidden="true">${o.echapper(o.initiales(f.nom))}${image}</span>`;
}

// Carte d'une ressource dans la liste de l'accueil.
function htmlCarteFiche(r) {
  const e = o.echapper;
  const T = o.textes().liste;
  const deuxPoints = o.textes().deuxPoints;
  const porteurs = (r.porteurs || []).map((p) => p.nom).filter(Boolean);
  // Un seul porteur sur une ligne, les autres comptés (« +2 ») ; le texte complet est dans l'infobulle.
  const porteursHtml = porteurs.length
    ? `<span class="card-porteur">${e(porteurs[0])}</span>`
      + (porteurs.length > 1 ? `<span class="card-plus">+${porteurs.length - 1}<span class="visually-hidden"> (${e(o.textes().autresPorteurs(porteurs.length - 1))})</span></span>` : '')
    : '';
  // Une information par rangée : l'accès, puis la portée, puis les sujets, puis les normes et outils.
  const acces = pucesAcces(r.modesAcces, true);
  const portee = r.portee ? `<span class="axe-chip portee">${e(o.textes().filtres.portee)}${e(deuxPoints)}${e(o.libelleDe('portee', r.portee))}</span>` : '';
  // Bouton vers le site de la ressource, quand son adresse est sûre.
  const site = lienExterne(r.lien, `${o.textes().fiche.visiter} ↗`, 'card-site');
  // Deux sujets au plus, cliquables comme dans la fiche ; les autres sont comptés.
  const tousSujets = (r.motsCles || []).filter(Boolean);
  const sujets = tousSujets.slice(0, 2).map(puceSujet).join('')
    + (tousSujets.length > 2 ? `<span class="chip-more" title="${e(tousSujets.slice(2).join(' · '))}">+${tousSujets.length - 2}<span class="visually-hidden"> (${e(o.textes().autresSujets(tousSujets.length - 2))})</span></span>` : '');
  // Normes, formats et outils : visibles d'un coup d'œil, dans une autre couleur que les sujets. Quatre au plus, le reste compté.
  const tousReperes = (r.normes || []).filter(Boolean).map((v) => ['norme', v]).concat((r.outils || []).filter(Boolean).map((v) => ['outil', v]));
  const reperes = tousReperes.slice(0, 4).map(([genre, v]) => `<span class="axe-chip ${genre}">${e(v)}</span>`).join('')
    + (tousReperes.length > 4 ? `<span class="chip-more" title="${e(tousReperes.slice(4).map((x) => x[1]).join(' · '))}">+${tousReperes.length - 4}</span>` : '');
  // Bandeau de type sur toute la largeur, en teinte douce ; l'icône est dans un rond de la couleur du type.
  const cleDuType = r.typePrincipal ? o.cleType(r.typePrincipal) : null;
  const bandeau = cleDuType
    ? `<div class="card-bandeau type-${cleDuType}" title="${e(o.libelleDe('type', r.typePrincipal))}">${o.puceType(cleDuType)}<span>${e(cleDuType === 'autre' ? o.libelleDe('type', r.typePrincipal) : o.textes().typesCourts[cleDuType])}</span></div>` : '';
  return `<article class="member-card">
    ${bandeau}
    <div class="card-top">${htmlLogo(r)}<div class="card-id"><h3 class="card-name" title="${e(r.nom)}">${e(r.nom)}</h3>${porteursHtml ? `<div class="card-institution" title="${e(porteurs.join(' · '))}">${porteursHtml}</div>` : ''}</div></div>
    ${r.phrase ? `<p class="card-themes">${e(r.phrase)}</p>` : ''}
    ${acces ? `<div class="card-chips-row card-acces">${acces}</div>` : ''}
    ${portee ? `<div class="card-chips-row card-portee">${portee}</div>` : ''}
    ${sujets ? `<div class="card-chips-row card-sujets">${sujets}</div>` : ''}
    ${reperes ? `<div class="card-chips-row card-reperes">${reperes}</div>` : ''}
    ${site ? `<div class="card-liens">${site}</div>` : ''}
    <div class="card-foot">
      <a class="card-action principale" href="/ressource/${e(r.adresse)}" data-fiche="${e(r.adresse)}"><span class="plus" aria-hidden="true">+</span>${e(T.voirFiche)}<span class="visually-hidden">${e(deuxPoints)}${e(r.nom)}</span></a>
      <button type="button" class="card-action" data-graphe="${e(r.adresse)}">${ICONE_GRAPHE}${e(T.voirConnexions)}<span class="visually-hidden">${e(deuxPoints)}${e(r.nom)}</span></button>
    </div>
  </article>`;
}

function htmlFiche(f) {
  const T = o.textes().fiche;
  const deuxPoints = o.textes().deuxPoints;
  const e = o.echapper;
  const types = [f.typePrincipal, f.secondType].filter(Boolean).map(pastilleType).join('');
  const etat = f.etat ? `<span class="card-tag etat-${o.cleEtat(f.etat)}">${e(o.libelleDe('etat', f.etat))}</span>` : '';
  const porteurs = (f.porteurs || []).map((p) => e(p.nom)).join('<br>');

  const entete = `<header class="fiche-entete card-top">
    ${htmlLogo(f, 'avatar-lg')}
    <div class="card-id">
      <h2 class="fiche-nom card-name">${e(f.nom)}</h2>
      ${porteurs ? `<p class="fiche-porteurs card-institution">${porteurs}</p>` : ''}
      ${f.autresNoms ? `<p class="fiche-autres-noms">${e(T.autresNoms)}${e(deuxPoints)}${e(f.autresNoms)}</p>` : ''}
    </div>
  </header>
  ${types || etat ? `<p class="fiche-pastilles">${types}${etat}</p>` : ''}`;

  const presentation = `${f.phrase ? `<p class="fiche-phrase">${e(f.phrase)}</p>` : ''}${f.description ? `<p class="fiche-description">${e(f.description)}</p>` : ''}`;

  const acces = [
    ligne(T.modeAcces, pucesAcces(f.modesAcces, false)),
    ligne(T.frais, f.frais ? e(o.libelleDe('frais', f.frais)) : ''),
    ligne(T.environnementSecurise, f.environnementSecurise ? e(T.environnementSecuriseOui) : ''),
    ligne(T.reserveA, f.reserveA ? e(f.reserveA) : ''),
  ].join('');
  const boutons = [
    lienExterne(f.commentAcceder, T.commentAcceder, 'card-link'),
    lienExterne(f.lien, T.visiter, 'card-link card-link-second'),
  ].join('');
  const contactHtml = f.contact && /^[^@\s<>"']+@[^@\s<>"']+$/.test(f.contact)
    ? `<a class="lien" href="mailto:${e(f.contact)}">${e(f.contact)}</a>` : '';
  const responsableHtml = f.responsable
    ? (o.adresseSure(f.profilResponsable) ? lienExterne(f.profilResponsable, f.responsable) : e(f.responsable)) : '';
  // Autres liens : le texte est toujours montré ; seule une adresse en http(s) devient un lien.
  const autresLiens = o.decouperAutresLiens(f.autresLiens)
    .map((l) => `<li>${l.adresse ? lienExterne(l.adresse, l.libelle) : e(l.libelle)}</li>`).join('');
  const blocAcces = section(T.acces,
    details(acces)
    + (boutons ? `<p class="card-links">${boutons}</p>` : '')
    + details(ligne(T.contact, contactHtml) + ligne(T.responsable, responsableHtml)
      + ligne(T.autresLiens, autresLiens ? `<ul class="fiche-liste">${autresLiens}</ul>` : '')),
    'fiche-acces');

  const jeu = [
    ligne(T.population, f.population ? e(f.population) : ''),
    ligne(T.periode, f.periode ? e(f.periode) : ''),
    ligne(T.typesDonnees, puces((f.typesDonnees || []).filter(Boolean).map((v) => o.libelleDe('typesDonnees', v)))),
    ligne(T.collecte, f.collecte ? e(o.libelleDe('collecte', f.collecte)) : ''),
    ligne(T.jumelage, f.jumelage ? e(o.textes().oui) : ''),
    ligne(T.dictionnaire, lienExterne(f.dictionnaire, f.dictionnaire)),
  ].join('');
  const code = [
    ligne(T.depotCode, lienExterne(f.depotCode, f.depotCode)),
    ligne(T.licence, f.licence ? e(f.licence) : ''),
  ].join('');
  const bref = [
    ligne(T.financePar, puces(f.financePar)),
    ligne(T.portee, f.portee ? e(o.libelleDe('portee', f.portee)) : ''),
    ligne(T.langues, (f.langues || []).map((l) => e(o.libelleDe('langue', l))).join(', ')),
    ligne(T.doi, lienDoi(f.doi)),
    ligne(T.normes, puces(f.normes, 'axe-chip norme')),
    ligne(T.outils, puces(f.outils, 'axe-chip outil')),
  ].join('');

  // La nature d'un lien (« fait partie de ») est une valeur de liste : son libellé suit la langue.
  const nature = (l) => { const n = String(o.libelleDe('nature', String(l.nature || '')) || ''); return n.charAt(0).toUpperCase() + n.slice(1); };
  const liens = (f.liens || []).map((l) =>
    `<li>${e(nature(l))}${e(deuxPoints)}<a class="lien" href="/ressource/${e(l.adresse)}" data-fiche="${e(l.adresse)}">${e(l.nom)}</a></li>`).join('');
  const motsCles = (f.motsCles || []).filter(Boolean).map(puceSujet).join('');

  const verification = f.verifieeLe && o.dateLongue(f.verifieeLe)
    ? `<p class="fiche-verification">${e(T.verifieeLe)} ${e(o.dateLongue(f.verifieeLe))}.</p>`
    : `<p class="fiche-verification">${e(T.nonConfirmee)}</p>`;

  return `<article class="fiche">${entete}${presentation}${blocAcces}`
    + section(T.detailsJeu, details(jeu))
    + section(T.detailsLogiciel, details(code))
    + section(T.enBref, details(bref))
    + section(T.liens, liens ? `<ul class="fiche-liste">${liens}</ul>` : '')
    + section(T.motsCles, motsCles ? `<p class="card-chips-row">${motsCles}</p>` : '')
    + `${verification}</article>`;
}

const api = { htmlFiche, htmlCarteFiche, htmlLogo, ICONE_GRAPHE };
if (typeof module !== 'undefined' && module.exports) module.exports = api;
else Object.assign(racine, api);
})(typeof window !== 'undefined' ? window : globalThis);
