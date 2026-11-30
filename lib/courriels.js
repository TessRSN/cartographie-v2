/**
 * Courriels de la cartographie, envoyés par Resend.
 * Chaque courriel est un gabarit (public/js/gabarits.js) : le texte d'origine, ou celui que
 * l'Administration a enregistré dans le panneau (réglage « courriel.<id> »). Un texte enregistré
 * mais invalide ou illisible est ignoré au profit du texte d'origine : un courriel ne part jamais
 * sans son lien.
 * - Deux langues : les quatre courriels aux personnes qui proposent partent en UN message, le français
 *   puis l'anglais, objet « français / anglais » (réglage { objet, texte, objetEn, texteEn }). Un réglage
 *   ancien, sans anglais, prend le texte anglais d'origine. Les deux courriels à l'équipe restent en
 *   français. Aucune version texte brut.
 * - Mode d'essai : décidé à chaque envoi (lib/reglages.js) : la valeur du panneau, sinon
 *   EMAIL_TEST_MODE. Tout part alors vers l'adresse d'essai, et l'objet nomme le destinataire
 *   d'origine ; sans adresse d'essai, l'envoi est annulé.
 * - L'adresse d'essai : celle que l'Administration a réglée dans le panneau (réglage « adresseEssai »),
 *   sinon EMAIL_TEST_RECIPIENT. Elle ne sort du module que pour une personne en Administration : le
 *   rôle est relu ici, pas seulement par la route du panneau.
 * - Une seule exception à la redirection du mode d'essai : « M'envoyer un essai », qui part toujours
 *   à la personne qui essaie. Aucun des six courriels normaux ne peut la demander.
 * - Sans RESEND_API_KEY : rien ne part, l'objet et le lien sont écrits au journal (utile en local).
 * Une panne d'envoi ou de lecture des réglages ne lève jamais : l'appelant reçoit { envoye: false }
 * ou le texte d'origine, et continue.
 */
const { echapper } = require('../public/js/texte.js');
const { COURRIELS, REPERES, REPONSE, courrielDe, origine, valider, gabaritEnVigueur, rendre, enveloppe, exemple, nombreDePropositions, butDuLien } = require('../public/js/gabarits.js');
const { lireModeEssai, cleCourriel, adresseEssaiValide, adresseEssaiEnVigueur, memeInstant, CLES } = require('./reglages');
const { normaliserCourriel } = require('./jetons');

function envoyeurResend(cle) {
  let client;
  return async (message) => {
    if (!client) { const { Resend } = require('resend'); client = new Resend(cle); }
    const { error } = await client.emails.send(message);
    if (error) throw new Error(error.message || 'Envoi refusé par Resend');
  };
}

// L'adresse d'expédition quand RESEND_FROM_EMAIL n'est pas réglée.
const ADRESSE_EXPEDITION = 'cartographie@cartographie.rsn.quebec';
const uneLigne = (texte) => String(texte === null || texte === undefined ? '' : texte).replace(/[\r\n]+/g, ' ').trim();
// « Modification : CARTaGENE » → « CARTaGENE ».
const sansPrefixe = (titre) => String(titre || '').replace(/^[^:]{1,40} : /, '');
// Les champs d'un gabarit, et ceux de chaque langue. Un champ anglais absent des deux côtés se vaut.
const CHAMPS_GABARIT = ['objet', 'texte', 'objetEn', 'texteEn'];
const CHAMPS_LANGUE = { fr: ['objet', 'texte'], en: ['objetEn', 'texteEn'] };
const memeGabarit = (a, b) => !!a && !!b && typeof a === 'object' && typeof b === 'object' && CHAMPS_GABARIT.every((cle) => a[cle] === b[cle]);
const ADRESSE_INVALIDE = 'Écrivez une seule adresse courriel, par exemple essais@exemple.org.';

// roleDe : async (courriel) → le rôle de cette personne si elle est inscrite et active, sinon null.
// Sans lui, personne ne voit ni ne change l'adresse d'essai.
function creerCourriels({ envoyeur, env = process.env, journal = console.log, reglages = null, roleDe = null } = {}) {
  const expediteur = `${env.RESEND_FROM_NAME || 'Cartographie du RSN'} <${env.RESEND_FROM_EMAIL || ADRESSE_EXPEDITION}>`;
  const envoyer = envoyeur || (env.RESEND_API_KEY ? envoyeurResend(env.RESEND_API_KEY) : null);
  const baseReglee = () => { try { return !!(reglages && reglages.active()); } catch (err) { return false; } };

  // Un réglage, sans jamais lever : une lecture impossible vaut « inconnu ».
  async function lireReglage(cle) {
    if (!reglages) return { etat: 'absent' };
    try { return (await reglages.lire(cle)) || { etat: 'inconnu' }; } catch (err) {
      journal('[courriel] réglages illisibles :', err && err.message);
      return { etat: 'inconnu' };
    }
  }
  // Le mode d'essai en vigueur : { actif, source }.
  const modeEssai = () => lireModeEssai(reglages, env);
  // L'adresse d'essai en vigueur : { adresse, source, ecartee }. Ne lève jamais.
  const adresseEssai = async () => adresseEssaiEnVigueur(await lireReglage(CLES.adresseEssai), env);
  const administre = async (par) => {
    if (!par || typeof roleDe !== 'function') return false;
    return (await roleDe(par)) === 'administration';
  };

  // aLaPersonne : l'envoi ne suit pas le mode d'essai et part à « a ». Réservé à « M'envoyer un essai ».
  // bilingue : l'enveloppe porte son titre et son pied dans les deux langues.
  async function expedier({ a, objet, corps, lien, bilingue = false }, { aLaPersonne = false } = {}) {
    const destinataires = (Array.isArray(a) ? a : [a]).filter(Boolean);
    let sujet = uneLigne(objet);
    if (!destinataires.length) return { envoye: false };
    if (!envoyer) {
      journal(`[courriel simulé] à ${destinataires.join(', ')} | ${sujet}${lien ? ` | ${lien}` : ''}`);
      return { envoye: false, simule: true };
    }
    let vers = destinataires;
    const essai = aLaPersonne === true ? false : (await modeEssai()).actif;
    if (essai) {
      const { adresse } = await adresseEssai();
      if (!adresse) {
        journal("[courriel] mode d'essai sans adresse d'essai (ni dans le panneau, ni EMAIL_TEST_RECIPIENT) : envoi annulé");
        return { envoye: false };
      }
      sujet = `[TEST → ${destinataires.join(', ')}] ${sujet}`;
      vers = [adresse];
    }
    try {
      await envoyer({ from: expediteur, to: vers, subject: sujet, html: enveloppe(corps, { bilingue }), replyTo: REPONSE });
      return essai ? { envoye: true, essai: true } : { envoye: true };
    } catch (err) {
      journal(`[courriel] envoi impossible (${sujet}) : ${err.message}`);
      return { envoye: false };
    }
  }

  // Le gabarit qui part pour un courriel : celui du panneau s'il est valide, sinon le texte d'origine.
  async function enVigueur(id) {
    const v = gabaritEnVigueur(id, await lireReglage(cleCourriel(id)));
    if (v.ignore) journal(`[courriel] le texte enregistré pour « ${id} » est ${v.ignore} : le texte d'origine est utilisé`);
    return v.gabarit;
  }
  // Un brouillon venu du panneau, prêt à vérifier. Pour un courriel bilingue dont la demande ne dit
  // rien de l'anglais (une page ouverte avant les deux langues), l'anglais en vigueur est gardé : il
  // ne disparaît pas en silence. Pour un courriel d'équipe, l'anglais n'existe pas.
  async function avecAnglais(c, { objet, texte, objetEn, texteEn }) {
    if (!c.bilingue) return { objet, texte };
    if (objetEn !== undefined || texteEn !== undefined) return { objet, texte, objetEn: objetEn === undefined ? null : objetEn, texteEn: texteEn === undefined ? null : texteEn };
    const actuel = await enVigueur(c.id);
    return { objet, texte, objetEn: actuel.objetEn, texteEn: actuel.texteEn };
  }
  // Remplit un gabarit et l'envoie. « gabarit » : un texte à essayer à la place de celui en vigueur.
  // « options » va tel quel à expedier : seul « essai » en donne.
  // valeursEn : pour la partie anglaise d'un courriel bilingue, ce qui se dit autrement qu'en français.
  async function envoyerGabarit(id, { a, valeurs, valeursEn, propositions, gabarit = null, prefixe = '' }, options = undefined) {
    const lien = valeurs['{lien}'] ? String(valeurs['{lien}']).trim() : '';
    let rendu = rendre(id, gabarit || await enVigueur(id), valeurs, { propositions, valeursEn });
    // Dernier garde-fou : un courriel à lien dont le lien aurait disparu repart du texte d'origine.
    // Dans un message bilingue, chaque partie doit porter le sien.
    const lienPerdu = (r) => (r.bilingue
      ? !r.parties.fr.includes(echapper(lien)) || !r.lienEn || !r.parties.en.includes(echapper(r.lienEn))
      : !r.corps.includes(echapper(lien)));
    if (lien && lienPerdu(rendu)) {
      journal(`[courriel] le texte de « ${id} » a perdu son lien : le texte d'origine est utilisé`);
      rendu = rendre(id, origine(id), valeurs, { propositions, valeursEn });
    }
    return expedier({ a, objet: `${prefixe}${rendu.objet}`, corps: rendu.corps, lien: lien || undefined, bilingue: rendu.bilingue === true }, options);
  }

  return {
    // « destinataire » : le nom de la personne qui reçoit le courriel, quand il est connu ({nom}).
    lienProposer({ a, lien, nomFiche }) {
      return envoyerGabarit('lien', { a, valeurs: { '{but du lien}': butDuLien(nomFiche, 'fr'), '{lien}': lien }, valeursEn: { '{but du lien}': butDuLien(nomFiche, 'en') } });
    },
    propositionRecue({ a, titre, destinataire }) {
      return envoyerGabarit('recue', { a, valeurs: { '{nom}': destinataire, '{proposition}': titre, '{ressource}': sansPrefixe(titre) } });
    },
    // Une fois par semaine, à chaque approbateur : ce qui attend dans le panneau. Rien ne part s'il n'y a rien.
    resumeHebdomadaire({ a, propositions, lienPanneau, destinataire }) {
      const liste = (propositions || []).filter((x) => x && x.titre);
      if (!liste.length) return Promise.resolve({ envoye: false });
      return envoyerGabarit('resume', { a, propositions: liste, valeurs: { '{nom}': destinataire, '{nombre de propositions}': nombreDePropositions(liste.length), '{lien}': lienPanneau } });
    },
    approuvee({ a, nom, lienFiche, destinataire }) {
      return envoyerGabarit('approuvee', { a, valeurs: { '{nom}': destinataire, '{ressource}': nom, '{lien}': lienFiche } });
    },
    refusee({ a, titre, commentaire, destinataire }) {
      return envoyerGabarit('refusee', { a, valeurs: { '{nom}': destinataire, '{proposition}': titre, '{ressource}': sansPrefixe(titre), '{commentaire}': commentaire } });
    },
    lienPanneau({ a, lien, destinataire }) {
      return envoyerGabarit('panneau', { a, valeurs: { '{nom}': destinataire, '{lien}': lien } });
    },

    // ─── Pour l'écran « Courriels » du panneau ───
    modeEssai,

    // Ce qui est vrai des envois, sans aucune valeur : ni clé, ni adresse d'essai.
    async etat() {
      return { service: !!envoyer, essai: await modeEssai(), adresseEssai: !!(await adresseEssai()).adresse };
    },

    // L'adresse d'essai en vigueur, pour une personne en Administration et elle seule :
    // { ok: true, adresse, source, ecartee, modifieLe, modifiePar, vu }, ou { ok: false, code: 'role' }.
    // source : 'panneau', 'vercel' ou null ; ecartee : le panneau a un réglage qui ne vaut rien ;
    // vu : la date de la ligne lue (null sans ligne), que la page renvoie avec ce qu'elle enregistre.
    async adresseEssaiPour({ par } = {}) {
      if (!(await administre(par))) return { ok: false, code: 'role' };
      const lecture = await lireReglage(CLES.adresseEssai);
      const v = adresseEssaiEnVigueur(lecture, env);
      const duPanneau = v.source === 'panneau' || v.ecartee;
      return { ok: true, ...v, modifieLe: (duPanneau && lecture.modifieLe) || null, modifiePar: (duPanneau && lecture.modifiePar) || null, vu: lecture.modifieLe || null };
    },

    /**
     * Enregistre l'adresse d'essai, au nom de « par » (Administration seulement). Une adresse vide
     * retire le réglage : la variable de l'hébergeur reprend.
     * vu : la date que l'écran avait lue pour ce réglage (null : aucune ligne), exigée ; si la base a
     * changé depuis, ou sans « vu », rien n'est écrit.
     * Renvoie { ok: true } (avec retiree ou inchange), ou { ok: false, code } : 'role', 'invalide'
     * (avec erreurs), 'reglages-absents' ou 'conflit'. Une panne de Notion remonte en erreur.
     */
    async reglerAdresseEssai({ adresse, vu, par } = {}) {
      if (!(await administre(par))) return { ok: false, code: 'role' };
      const invalide = { ok: false, code: 'invalide', erreurs: { adresse: ADRESSE_INVALIDE } };
      if (typeof adresse !== 'string') return invalide;
      const vide = !adresse.trim();
      const voulue = vide ? null : adresseEssaiValide(adresse);
      if (!vide && !voulue) return invalide;
      if (!baseReglee()) return { ok: false, code: 'reglages-absents' };
      // Relu dans la base, pas dans la mémoire de l'instance. Illisible : on n'écrit pas par-dessus
      // ce qu'on ne peut pas lire.
      reglages.vider();
      const tous = await reglages.lireTous();
      if (!tous || tous.etat !== 'lus' || tous.perime) throw new Error('la base « Réglages » ne peut pas être lue');
      const entree = Object.hasOwn(tous.reglages || {}, CLES.adresseEssai) ? tous.reglages[CLES.adresseEssai] : null;
      // « vu » est exigé : sans lui, rien ne dit ce que l'écran avait lu. Les dates se comparent à la
      // minute (memeInstant) : Notion ne les rend pas sous la forme où le serveur les écrit.
      if (vu === undefined || !memeInstant(entree && entree.modifieLe, vu)) return { ok: false, code: 'conflit' };
      if (vide) {
        const retour = await reglages.retirer(CLES.adresseEssai, par);
        if (!retour.ok) return { ok: false, code: 'reglages-absents' };
        return { ok: true, retiree: true, ...(retour.inchange ? { inchange: true } : {}) };
      }
      if (entree && !entree.illisible && entree.valeur === voulue) return { ok: true, inchange: true };
      const retour = await reglages.ecrire(CLES.adresseEssai, voulue, par);
      return retour.ok ? { ok: true } : { ok: false, code: 'reglages-absents' };
    },

    // Les six courriels : le texte en vigueur, le texte d'origine, modifié ou non, par qui et quand.
    // base : la base « Réglages » est réglée ; lus : elle a pu être lue (ou n'existe pas).
    async lister() {
      let tous = { etat: 'absente', reglages: {} };
      if (reglages) {
        try { tous = await reglages.lireTous(); } catch (err) { tous = { etat: 'inconnu', reglages: {} }; }
      }
      const lectureDe = (cle) => {
        const entree = Object.hasOwn(tous.reglages || {}, cle) ? tous.reglages[cle] : null;
        if (!entree) return { etat: tous.etat === 'inconnu' ? 'inconnu' : 'absent' };
        return { ...entree, etat: entree.illisible ? 'illisible' : 'present' };
      };
      return {
        base: baseReglee(),
        lus: tous.etat !== 'inconnu',
        liste: COURRIELS.map((c) => {
          const lecture = lectureDe(cleCourriel(c.id));
          const v = gabaritEnVigueur(c.id, lecture);
          return {
            id: c.id, nom: c.nom, quand: c.quand, aQui: c.aQui, bouton: c.bouton,
            reperes: c.reperes.map((r) => ({ repere: r, aide: REPERES[r].aide, requis: c.requis.includes(r) })),
            objet: v.gabarit.objet, texte: v.gabarit.texte, origine: origine(c.id),
            // Un courriel bilingue : son anglais en vigueur, et si le français a été réécrit sans lui.
            ...(c.bilingue ? { bilingue: true, boutonEn: c.boutonEn, objetEn: v.gabarit.objetEn, texteEn: v.gabarit.texteEn, anglaisDOrigine: v.anglaisDOrigine } : {}),
            modifie: v.modifie, ignore: v.ignore,
            modifieLe: v.modifie || v.ignore ? lecture.modifieLe || null : null,
            modifiePar: v.modifie || v.ignore ? lecture.modifiePar || null : null,
          };
        }),
      };
    },

    // Enregistre le texte d'un courriel, après l'avoir vérifié. Le texte d'origine, enregistré tel
    // quel, retire le réglage. Une panne de Notion remonte en erreur.
    // objetEn, texteEn : l'anglais d'un courriel bilingue, vérifié comme le français. Une demande qui
    // n'en porte pas ne touche pas à l'anglais : celui qui est en vigueur reste.
    async enregistrer({ id, objet, texte, objetEn, texteEn, par }) {
      const c = courrielDe(id);
      if (!c) return { ok: false, code: 'introuvable' };
      const brouillon = await avecAnglais(c, { objet, texte, objetEn, texteEn });
      const v = valider(id, brouillon);
      if (!v.ok) return { ok: false, code: 'invalide', erreurs: v.erreurs };
      if (!baseReglee()) return { ok: false, code: 'reglages-absents' };
      const cle = cleCourriel(id);
      if (memeGabarit(v.gabarit, origine(id))) {
        const retour = await reglages.retirer(cle, par);
        if (!retour.ok) return { ok: false, code: 'reglages-absents' };
        return { ok: true, nom: c.nom, retabli: true, ...(retour.inchange ? { inchange: true } : {}) };
      }
      // Relu dans la base, pas dans la mémoire de l'instance : une autre a pu changer ce texte entre-temps.
      if (typeof reglages.vider === 'function') reglages.vider();
      const lecture = await lireReglage(cle);
      if (lecture.etat === 'present' && memeGabarit(gabaritEnVigueur(id, lecture).gabarit, v.gabarit) && (!c.bilingue || typeof lecture.valeur.texteEn === 'string')) return { ok: true, nom: c.nom, inchange: true };
      const retour = await reglages.ecrire(cle, v.gabarit, par);
      return retour.ok ? { ok: true, nom: c.nom } : { ok: false, code: 'reglages-absents' };
    },

    // Rétablit le texte d'origine d'un courriel.
    // langue ('fr' ou 'en', pour un courriel bilingue) : seuls l'objet et le texte de cette langue
    // reviennent à l'origine, l'autre langue reste ; si plus rien ne diffère, le réglage est retiré.
    async retablir({ id, par, langue }) {
      const c = courrielDe(id);
      if (!c) return { ok: false, code: 'introuvable' };
      if (langue !== undefined && (!c.bilingue || !Object.hasOwn(CHAMPS_LANGUE, langue))) return { ok: false, code: 'invalide' };
      if (!baseReglee()) return { ok: false, code: 'reglages-absents' };
      if (langue !== undefined) {
        // Relu dans la base, pas dans la mémoire de l'instance.
        if (typeof reglages.vider === 'function') reglages.vider();
        const lecture = await lireReglage(cleCourriel(id));
        const actuel = gabaritEnVigueur(id, lecture).gabarit;
        const depart = origine(id);
        const voulu = { ...actuel, ...Object.fromEntries(CHAMPS_LANGUE[langue].map((cle) => [cle, depart[cle]])) };
        const suite = { ok: true, nom: c.nom, retabli: true, langue };
        if (memeGabarit(voulu, depart)) {
          const retour = await reglages.retirer(cleCourriel(id), par);
          if (!retour.ok) return { ok: false, code: 'reglages-absents' };
          return { ...suite, ...(retour.inchange ? { inchange: true } : {}) };
        }
        if (memeGabarit(voulu, actuel) && lecture.etat === 'present' && typeof lecture.valeur.texteEn === 'string') return { ...suite, inchange: true };
        const retour = await reglages.ecrire(cleCourriel(id), voulu, par);
        return retour.ok ? suite : { ok: false, code: 'reglages-absents' };
      }
      const retour = await reglages.retirer(cleCourriel(id), par);
      if (!retour.ok) return { ok: false, code: 'reglages-absents' };
      return { ok: true, nom: c.nom, retabli: true, ...(retour.inchange ? { inchange: true } : {}) };
    },

    // « M'envoyer un essai » : le courriel rempli de valeurs d'exemple, « [ESSAI] » dans l'objet.
    // Il part toujours à « a », que le mode d'essai soit actif ou non : c'est le seul envoi qui ne
    // suit pas sa redirection. « a » est une seule adresse, donnée par le serveur (la personne
    // connectée), jamais par la page.
    // objet et texte : un brouillon à essayer avant de l'enregistrer ; sans eux, le texte en vigueur.
    // site : l'adresse du site, pour les liens d'exemple.
    // Réservé à l'Administration : le rôle de « a » est relu ici, pas seulement par la route.
    async essai({ id, a, objet, texte, objetEn, texteEn, site }) {
      const c = courrielDe(id);
      if (!c) return { ok: false, code: 'introuvable' };
      const personne = normaliserCourriel(a);
      if (!personne) return { ok: false, code: 'envoi' };
      if (!(await administre(personne))) return { ok: false, code: 'role' };
      let gabarit = null;
      if (objet !== undefined || texte !== undefined) {
        const v = valider(id, await avecAnglais(c, { objet, texte, objetEn, texteEn }));
        if (!v.ok) return { ok: false, code: 'invalide', erreurs: v.erreurs };
        gabarit = v.gabarit;
      }
      const ex = exemple(id, site || undefined);
      const envoi = await envoyerGabarit(id, { a: personne, valeurs: ex.valeurs, valeursEn: ex.valeursEn, propositions: ex.propositions, gabarit, prefixe: '[ESSAI] ' }, { aLaPersonne: true });
      if (!envoi.envoye && !envoi.simule) return { ok: false, code: 'envoi' };
      return { ok: true, envoye: !!envoi.envoye, simule: !!envoi.simule };
    },
  };
}

module.exports = { creerCourriels, ADRESSE_EXPEDITION };
