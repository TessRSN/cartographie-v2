/**
 * Textes de l'interface, échappement et filtres.
 * Chargé par <script> dans le navigateur et par require() côté serveur et dans les essais.
 */
(function (racine) {
'use strict';

// Tous les textes de l'interface, en français. Le jeu anglais (TEXTES_EN, plus bas) a la même forme
// pour toute la partie publique ; le panneau d'administration (section « panneau ») reste en français.
// Le code public ne lit jamais TEXTES directement : il passe par textes(), qui rend le jeu de la langue courante.
// Dans gabarit.html, un élément marqué data-texte="chemin.de.la.cle" reçoit le texte correspondant.
const TEXTES = {
  nomSite: 'Cartographie du RSN',
  titre: 'Cartographie des ressources en santé numérique',
  titreOnglet: (nom) => `${nom} | Cartographie du RSN`,
  titreAccueil: 'Cartographie des ressources en santé numérique | RSN',
  // Ce qui sépare un libellé de sa valeur (« Portée : Le Québec »).
  deuxPoints: ' : ',
  // Le bouton de langue montre la langue vers laquelle on va : son libellé est écrit dans cette langue.
  langue: { code: 'EN', nom: 'Switch to English', attribut: 'en' },
  reseau: 'Réseau santé numérique',
  sousTitre: 'Jeux de données, catalogues, plateformes, logiciels, et services ouverts aux équipes du Québec.',
  recherche: 'Rechercher une ressource, un sujet, un porteur…',
  rechercheNom: 'Rechercher une ressource',
  effacerRecherche: 'Effacer la recherche',
  accueil: "Retour à l'accueil de la cartographie",
  logo: 'Logo du RSN',
  siteReseau: 'Ouvrir le site du Réseau santé numérique',
  siteBottin: 'Ouvrir le bottin des membres du réseau',
  theme: { sombre: 'Passer au mode sombre', clair: 'Passer au mode clair' },
  oui: 'Oui',
  filtres: {
    type: 'Type', modeAcces: "Mode d'accès", porteur: 'Porteur', etat: 'État', portee: 'Portée', langue: 'Langue', norme: 'Normes et formats',
    tous: 'Tous', effacer: 'Tout réinitialiser', retirer: 'Retirer', horsCarte: 'En ligne ou hors Québec',
  },
  // Étiquettes de la sélection en cours, affichées sur la carte ou le graphe et au-dessus de la liste.
  selection: { titre: 'Sélection en cours', recherche: 'Recherche', connexions: (nom) => `Connexions de : ${nom}` },
  // Étiquette d'accès d'une carte de fiche : « Accès : Ouvert », « Accès : non précisé par la ressource ».
  acces: (mode) => `Accès : ${/^non précisé/i.test(mode) ? mode.charAt(0).toLowerCase() + mode.slice(1) : mode}`,
  autresSujets: (n) => (n > 1 ? `${n} autres sujets` : '1 autre sujet'),
  autresPorteurs: (n) => (n > 1 ? `${n} autres porteurs` : '1 autre porteur'),
  // Nom court de chaque type, pour les pastilles, la légende et le bandeau.
  typesCourts: { jeu: 'Jeu de données', catalogue: 'Catalogue', plateforme: 'Plateforme', logiciel: 'Logiciel', service: 'Service', autre: 'Autre' },
  // Ce qu'on trouve sous chaque type, en quelques mots (panneau des types).
  typesAides: { jeu: 'Cohortes, biobanques', catalogue: 'Portails, entrepôts', plateforme: 'Calcul, analyse, stockage', logiciel: 'Outils, applications', service: 'Équipes, guichets' },
  compte: (n) => (n === 0 ? 'Aucune fiche' : n === 1 ? '1 fiche' : `${n} fiches`),
  affichees: (n) => (n > 1 ? 'ressources affichées' : 'ressource affichée'),
  aucunResultat: 'Aucune ressource ne correspond à cette recherche.',
  aucunResultatAide: 'Essayez de modifier la recherche ou les filtres.',
  indisponible: 'Les données ne sont pas disponibles pour le moment.',
  chargement: 'Chargement des ressources…',
  vues: { choisir: 'Choisir la vue', carte: 'Carte', connexions: 'Connexions', recentrer: 'Recentrer' },
  carte: {
    titre: 'Carte',
    surLaCarte: (n) => (n === 0 ? 'Aucune ressource sur la carte' : n === 1 ? '1 ressource sur la carte' : `${n} ressources sur la carte`),
    horsCarte: (n) => `En ligne ou hors Québec : ${n}`,
    horsCarteTitre: 'En ligne ou hors Québec',
    horsCarteAide: 'Ces ressources ne sont pas placées sur la carte du Québec.',
    horsCarteFermer: 'Fermer et revenir à la carte',
    ressources: (n) => (n > 1 ? 'ressources' : 'ressource'),
    voirFiches: 'Voir les fiches de ce porteur',
    indisponible: "La carte n'a pas pu être chargée. Vérifiez votre connexion et rechargez la page.",
    aide: 'Chaque ressource est placée chez son porteur.',
  },
  graphe: {
    titre: 'Connexions',
    intro: 'Chaque point est une ressource. Un trait relie deux ressources qui partagent des sujets distinctifs ; plus il est épais, plus la proximité est forte. Cliquez sur un point pour voir ce qui le relie aux autres.',
    aideBouton: 'Comment sont calculées les connexions ?',
    calcul: 'Calcul des connexions…',
    densite: 'Liens : tous ↔ les plus forts',
    masquerIsoles: 'Masquer les ressources sans lien',
    compte: (n, l) => `${n} ${n > 1 ? 'ressources' : 'ressource'}, ${l} ${l > 1 ? 'connexions affichées' : 'connexion affichée'}`,
    sujetsCommuns: 'Sujets communs',
    // Panneau des liens d'une ressource, ouvert au clic sur un point.
    relieeA: (n) => (n > 1 ? `Reliée à ${n} ressources par leurs sujets communs` : 'Reliée à une ressource par leurs sujets communs'),
    sansLien: "Cette ressource n'a de sujet distinctif en commun avec aucune autre.",
    fermerLiens: 'Fermer et revenir à la vue d’ensemble',
    // Deux façons de relier : des traits entre ressources, ou chaque ressource rattachée à ses sujets.
    relier: 'Relier',
    modeRessources: 'Entre ressources',
    modeSujets: 'Par sujets',
    introSujets: "Chaque étiquette est un sujet partagé par au moins cinq ressources ; chaque point est une ressource, rattachée à ses sujets. Cliquez sur un sujet ou sur un point pour voir ce qui s'y rattache.",
    compteSujets: (n, s, k) => `${n} ${n > 1 ? 'ressources' : 'ressource'}, ${s} ${s > 1 ? 'sujets' : 'sujet'}${k ? ` ; ${k} sans sujet fréquent` : ''}`,
    ressourcesDuSujet: (n) => (n > 1 ? `${n} ressources portent sur ce sujet` : 'Une ressource porte sur ce sujet'),
    porteSur: (n) => (n > 1 ? `Porte sur ${n} sujets fréquents` : 'Porte sur un sujet fréquent'),
    vide: 'Aucun lien entre les ressources affichées.',
    indisponible: "Le graphe n'a pas pu être chargé. Vérifiez votre connexion et rechargez la page.",
    aide: 'Deux ressources sont reliées quand elles partagent des sujets distinctifs.',
  },
  aide: {
    titre: 'Comment sont calculées les connexions ?',
    chapeau: 'Aucune intelligence artificielle : un calcul déterministe, refait dans votre navigateur à partir des sujets inscrits dans les fiches.',
    sections: [
      ["D'où viennent les sujets", "Des sujets (mots-clés) de chaque fiche, auxquels s'ajoutent ses normes et formats. Un sujet est pris en entier : « imagerie par résonance magnétique » compte comme une seule expression. Un dictionnaire rapproche le français et l'anglais, pour qu'« intelligence artificielle » et « artificial intelligence » comptent comme un même sujet."],
      ['Quels sujets comptent', "Un sujet présent dans plus de 20 % des fiches ne distingue aucune ressource ; un sujet présent dans une seule fiche ne peut relier personne. Ces sujets sont ignorés. Parmi les autres, un sujet rare pèse plus qu'un sujet courant."],
      ['Quels liens sont affichés', "Les liens au-dessus du seuil du curseur, puis les 4 voisines les plus proches de chaque ressource, avec un maximum de 10 liens par ressource pour éviter les étoiles illisibles. L'épaisseur du trait suit le score."],
      ['Lire le graphe', "Cliquez sur un point pour voir ce qui le relie aux autres. « Par sujets » montre les sujets partagés par au moins cinq ressources."],
      ['Les ●●● dans « Ressources proches »', '●●● proximité forte, plusieurs sujets rares en commun. ●●○ moyenne. ●○○ faible. Le classement suit le score, pas le nombre de sujets.'],
      ['Limites', "Une fiche qui porte peu de sujets, ou des sujets très généraux, aura peu de liens : la qualité du graphe dépend de la précision des sujets inscrits dans les fiches."],
    ],
  },
  // Formulaire « proposer une ressource ou une modification » (page /proposer).
  contribuer: {
    titreNouvelle: 'Proposer une ressource',
    titreModification: (nom) => `Modifier la fiche ${nom}`,
    intro: "Votre proposition sera examinée par une personne de l'équipe avant d'être publiée.",
    regle: 'La cartographie recense des ressources numériques en santé : jeux de données, catalogues, plateformes, logiciels et services. Elle ne recense pas les organismes de financement ou de concertation.',
    dejaEnAttente: 'Une autre proposition est déjà en attente pour cette fiche. Vous pouvez quand même envoyer la vôtre : la personne qui examine verra les deux.',
    etapes: { type: 'Le type', commun: "L'essentiel", propre: 'Les détails', rsn: 'La ressource' },
    etape: (n, total) => `Étape ${n} sur ${total}`,
    questionType: 'De quel type de ressource s’agit-il ?',
    exemples: 'Par exemple',
    types: {
      jeu: { definition: "Une collection précise de données ou d'échantillons.", exemples: ['CARTaGENE', 'une cohorte de naissance'] },
      catalogue: { definition: 'Plusieurs jeux de données recensés ou détenus au même endroit.', exemples: ['un portail de données', "un lac de données d'hôpital"] },
      plateforme: { definition: "Un environnement où l'on calcule, stocke ou analyse.", exemples: ["un environnement d'analyse sécurisé", 'une grappe de calcul'] },
      logiciel: { definition: "Quelque chose qu'on installe ou qu'on utilise.", exemples: ["un outil d'analyse d'images", 'une application pour patients'] },
      service: { definition: "Une équipe à qui l'on fait une demande.", exemples: ["un guichet d'accès aux données", 'une équipe de biostatistique'] },
    },
    rsnTitre: "Je préfère que l'équipe du RSN remplisse la fiche",
    rsnAide: 'Donnez le nom de la ressource, son site et quelques mots : nous nous occupons du reste.',
    rsnRetour: 'Finalement, je remplis la fiche moi-même',
    groupes: {
      identite: 'La ressource', liens: 'Où la trouver', porteur: 'Qui la porte', acces: 'Comment y accéder',
      portee: 'Portée et langues', sujets: 'Sujets, normes et outils', contact: 'À qui écrire',
      donnees: 'Les données', logiciel: 'Le logiciel',
    },
    champs: {
      typePrincipal: { libelle: 'Type principal' },
      secondType: { libelle: 'Second type', aide: 'Seulement si la ressource est aussi autre chose.' },
      nom: { libelle: 'Nom de la ressource' },
      autresNoms: { libelle: 'Sigle et autres noms', aide: 'Sigle, ancien nom, nom en anglais.' },
      phrase: { libelle: 'En une phrase', aide: 'Ce que la ressource permet de faire, en 300 caractères au plus.' },
      description: { libelle: 'Description', aide: 'Quelques paragraphes, en langage simple.' },
      lien: { libelle: 'Lien principal', aide: 'Le site de la ressource, avec https://' },
      autresLiens: { libelle: 'Autres liens', aide: 'Un lien par ligne : documentation, publication, tutoriel.' },
      porteurs: { libelle: 'Porté par', aide: "L'établissement ou l'organisme responsable. Choisissez dans la liste ou ajoutez-en un." },
      modesAcces: { libelle: "Mode d'accès" },
      commentAcceder: { libelle: 'Comment y accéder', aide: "Le lien vers la page qui explique l'accès ou la demande." },
      frais: { libelle: 'Frais' },
      reserveA: { libelle: 'Réservé à', aide: "Si l'accès est limité à certaines personnes." },
      environnementSecurise: { libelle: 'Les données se consultent dans un environnement sécurisé' },
      portee: { libelle: 'Portée' },
      langues: { libelle: 'Langues' },
      motsCles: { libelle: 'Mots-clés', aide: 'Les sujets couverts. Choisissez dans la liste ou ajoutez-en.' },
      normes: { libelle: 'Normes et formats', aide: 'Par exemple HL7 FHIR, OMOP CDM, DICOM, BIDS.' },
      outils: { libelle: 'Outils et environnements', aide: 'Par exemple REDCap, Docker, R.' },
      financePar: { libelle: 'Financé par' },
      doi: { libelle: 'DOI', aide: 'Sous la forme https://doi.org/…' },
      contact: { libelle: 'Courriel de contact', aide: 'Une adresse publique, affichée sur la fiche.' },
      responsable: { libelle: 'Responsable', aide: 'Le nom de la personne responsable, affiché sur la fiche.' },
      profilResponsable: { libelle: 'Profil du responsable', aide: 'Un lien vers son profil universitaire ou sa page du bottin. Le nom du responsable y mènera.' },
      logo: { libelle: 'Logo', aide: 'Déposez une image, ou donnez son adresse sur le Web.' },
      population: { libelle: 'Population', aide: 'Qui est décrit par les données.' },
      periode: { libelle: 'Période couverte', aide: 'Par exemple 2009 à aujourd’hui.' },
      typesDonnees: { libelle: 'Types de données' },
      collecte: { libelle: 'Collecte' },
      jumelage: { libelle: "Les données peuvent être jumelées à d'autres sources" },
      dictionnaire: { libelle: 'Dictionnaire ou catalogue détaillé', aide: 'Le lien vers la liste des variables.' },
      depotCode: { libelle: 'Dépôt de code', aide: 'Par exemple une adresse GitHub.' },
      licence: { libelle: 'Licence', aide: 'Par exemple MIT, GPL-3.0.' },
    },
    rsnDescription: { libelle: 'Quelques mots sur la ressource', aide: 'Ce que c’est, à qui ça sert.' },
    logoChoisir: 'Choisir une image', logoChanger: 'Changer d’image', logoRetirer: 'Retirer',
    logoFormats: 'PNG, JPEG, WebP ou SVG, 2 Mo au plus.',
    logoOu: 'ou son adresse :',
    logoTropGros: "L'image dépasse 2 Mo. Choisissez un fichier plus léger.",
    logoIllisible: "L'image n'a pas pu être lue. Choisissez un autre fichier.",
    logoPerdu: "Après un rechargement de la page, l'image est à choisir de nouveau.",
    choisir: 'Choisir…',
    ajouter: 'Ajouter',
    indiceListe: 'Écrivez puis appuyez sur Entrée',
    retirer: (valeur) => `Retirer ${valeur}`,
    nouveauPorteur: (nom) => `« ${nom} » n'est pas encore dans la cartographie. Son adresse postale, pour le placer sur la carte :`,
    obligatoire: 'obligatoire',
    vousTitre: 'Et vous ?',
    nomProposant: { libelle: 'Votre nom', aide: "Facultatif. Vu seulement par l'équipe, jamais affiché sur le site." },
    lienQuestion: 'Quel est votre lien avec cette ressource ?',
    liens: { responsable: "J'en suis responsable", 'jy-travaille': "J'y travaille", aucun: 'Aucun' },
    conditions: "Je confirme que ces renseignements sont publics et exacts à ma connaissance, et j'accepte qu'ils soient publiés dans la cartographie du RSN après examen.",
    // Le message montré au public quand l'équipe a fermé les contributions sans écrire le sien.
    fermees: 'Les contributions sont fermées pour le moment. Merci de votre intérêt : revenez un peu plus tard.',
    // Quand l'état des contributions ne peut pas être lu : rien n'est ouvert dans le doute.
    indisponibles: 'Les contributions sont momentanément indisponibles. Réessayez dans quelques minutes.',
    precedent: 'Retour', suivant: 'Continuer', envoyer: 'Envoyer la proposition', envoiEnCours: 'Envoi en cours…',
    erreursEnHaut: 'Certains champs sont à corriger avant de continuer.',
    aucunChangement: "Vous n'avez rien modifié pour l'instant.",
    indisponible: 'Le service est indisponible pour le moment. Votre saisie est gardée : réessayez dans quelques minutes.',
    merciTitre: 'Merci, votre proposition est envoyée',
    merci: "Une personne de l'équipe va l'examiner. Vous recevrez un courriel dès qu'une décision sera prise.",
    merciApprouvee: 'Votre proposition est approuvée. Le changement apparaît sur le site en quelques minutes.',
    retourCarte: 'Retour à la cartographie',
    // Le champ caché de « Recevoir un lien », que seuls les robots remplissent.
    piege: 'Laisser ce champ vide',
    lienTitre: 'Recevoir un lien par courriel',
    lienIntro: 'Pour proposer une ressource, donnez votre adresse courriel : nous vous envoyons un lien vers le formulaire.',
    lienExpire: "Ce lien n'est plus valable : il dure 24 heures et sert une seule fois. Demandez-en un nouveau : votre saisie est gardée dans ce navigateur.",
    ficheIntrouvable: "Cette fiche n'est plus dans la cartographie.",
    courriel: 'Votre adresse courriel',
    recevoir: 'Recevoir le lien',
    lienEnvoye: 'Si cette adresse est valide, un lien vient de vous être envoyé. Il est valable 24 heures.',
    chargement: 'Chargement…',
    courrielInvalide: "Cette adresse courriel n'a pas la bonne forme.",
    question: 'Une question ? Écrivez-nous à',
    adresseQuestions: 'rsn.gestion@rimuhc.ca',
  },
  panneau: {
    titre: 'Panneau de la cartographie',
    sousTitre: 'Administration de la cartographie',
    entreeIntro: 'Cette page est réservée à l’équipe de la cartographie. Donnez votre adresse courriel pour recevoir un lien d’entrée.',
    courriel: 'Votre adresse courriel',
    recevoir: 'Recevoir un lien',
    lienEnvoye: "Si cette adresse est celle d'une personne de l'équipe, un lien vient de lui être envoyé. Il est valable une heure.",
    lienExpire: "Ce lien n'est plus valable : il dure une heure et sert une seule fois. Demandez-en un nouveau.",
    courrielInvalide: "Cette adresse courriel n'a pas la bonne forme.",
    indisponible: 'Le service ne répond pas pour le moment. Réessayez dans un instant.',
    chargement: 'Chargement…',
    reessayer: 'Réessayer',
    deconnexion: 'Fermer la session',
    modeClair: 'Mode clair', modeSombre: 'Mode sombre',
    roles: { administration: 'Administration', approbation: 'Approbation', lecture: 'Lecture seule' },
    routes: { accueil: 'Accueil', propositions: 'Propositions', ressources: 'Ressources', porteurs: 'Porteurs', qualite: 'Qualité des données', equipe: 'Équipe', courriels: 'Courriels', reglages: 'Réglages', sauvegardes: 'Sauvegardes' },
    vide: 'vide', sansNom: 'Sans nom', anonyme: 'Nom non donné', inconnue: 'une personne inconnue', typeAChoisir: 'Type à choisir', aucun: 'Aucun',
    oui: 'Oui', non: 'Non',
    genres: { nouvelle: 'Nouvelle ressource', modification: 'Modification', rsn: 'À remplir par le RSN', equipe: 'Équipe' },
    etats: { attente: 'Nouvelle', verification: 'En vérification', approuvee: 'Approuvée', refusee: 'Refusée' },
    colonnes: { attente: 'Nouvelles', verification: 'En vérification', approuvee: 'Approuvées', refusee: 'Refusées' },
    liens: { responsable: 'En est responsable', 'jy-travaille': 'Y travaille', aucun: 'Aucun lien avec la ressource' },
    aHeure: (jour, heure, minutes) => `${jour}, ${heure} h ${minutes}`,
    le: (jour) => `le ${jour}`,

    // Accueil
    bonjour: (prenom) => (prenom ? `Bonjour ${prenom}` : 'Bonjour'),
    accueilIntro: 'Ce qui attend une décision de l’équipe, et ce qui s’est passé récemment.',
    tuiles: {
      nouvelles: { une: 'nouvelle proposition', plusieurs: 'nouvelles propositions', aide: 'à approuver, à corriger ou à refuser' },
      verification: { une: 'proposition en vérification', plusieurs: 'propositions en vérification', aide: 'un second regard est demandé' },
    },
    activite: {
      titre: 'Activité récente', aucune: 'Rien pour le moment.', quelquun: 'Une personne',
      objets: { modification: (nom) => `une modification de ${nom}`, nouvelle: (nom) => `la nouvelle ressource ${nom}`, rsn: (nom) => `la fiche à remplir ${nom}`, equipe: (nom) => `une modification de l’équipe sur ${nom}` },
      recue: (objet) => `a proposé ${objet}`,
      verification: (objet) => `Second regard demandé sur ${objet}`,
      avis: (sens, objet) => `a donné un avis ${sens === 'favorable' ? 'favorable' : 'défavorable'} sur ${objet}`,
      approuvee: (objet) => `a approuvé ${objet}`,
      refusee: (objet) => `a refusé ${objet}`,
    },
    envois: {
      titre: 'Envois',
      resume: 'Résumé hebdomadaire à l’équipe',
      resumeDetail: (jour, n) => `Chaque ${jour}, à ${n} ${n > 1 ? 'personnes' : 'personne'}. Rien ne part s’il n’y a aucune proposition en attente.`,
      contributions: 'Contributions du public', ouvertes: 'Ouvertes', fermees: 'Fermées',
      sauvegarde: 'Dernière copie de sauvegarde complète', sauvegardeVoir: 'Voir les sauvegardes',
      sauvegardeAJour: 'À jour', sauvegardeAVerifier: 'À vérifier', sauvegardeInconnue: 'Inconnue',
      sauvegardeAncienne: 'Elle a plus de huit jours : la copie de la semaine n’a pas été faite, ou elle est incomplète.',
      sauvegardeAucune: 'Aucune copie complète pour le moment.',
      sauvegardeIllisible: 'La liste des copies n’a pas pu être lue pour le moment.',
      essai: 'Mode d’essai des courriels', essaiDetail: 'Tous les courriels vont à une adresse d’essai, pas aux personnes.', actif: 'Actif', arrete: 'Arrêté',
    },

    // Propositions
    propositionsIntro: 'Tout ce que le public propose arrive ici : une nouvelle ressource, une modification, ou une fiche à remplir par l’équipe. Les modifications de fiches faites par une personne en Approbation y arrivent aussi, avec la pastille « Équipe ». Rien ne change sur le site avant une approbation.',
    chercher: 'Chercher une ressource, une personne, un courriel', chercherNom: 'Chercher une proposition',
    tousGenres: 'Tous les genres', tousTypes: 'Tous les types', typeDeRessource: 'Type de ressource',
    affichage: 'Affichage', enColonnes: 'Colonnes', enListe: 'Liste',
    aucunResultat: 'Aucune proposition ne correspond. Effacez la recherche ou les filtres pour tout revoir.',
    aucuneProposition: 'Aucune proposition pour le moment.',
    anciennes: {
      rangees: (n) => `${n} ${n > 1 ? 'propositions tranchées' : 'proposition tranchée'} depuis plus de 30 jours ${n > 1 ? 'ne sont pas montrées' : 'n’est pas montrée'}.`,
      voir: 'Voir les plus anciennes', ranger: 'Ne montrer que les 30 derniers jours',
    },
    colonneVerificationAide: 'Un second regard est demandé au reste de l’équipe.',
    rienIci: 'Rien ici.',
    aideColonnes: 'Glissez une carte d’une colonne à l’autre, ou utilisez les boutons. Cliquez une carte pour comparer la version actuelle et la version proposée.',
    aideColonnesLecture: 'Cliquez une carte pour comparer la version actuelle et la version proposée. Votre rôle est en lecture seule.',
    tableau: { ressource: 'Ressource', genre: 'Genre', type: 'Type', par: 'Proposée par', recue: 'Reçue le', champs: 'Champs', avis: 'Avis', etat: 'État', aucunAvis: 'aucun' },
    recueLe: (jour) => `Reçue le ${jour}`,
    champTouche: 'champ touché', champsTouches: 'champs touchés',
    enVerificationDepuis: (jour) => `En vérification depuis le ${jour}`,
    decision: (statut, par, quand, corrige) => `${statut === 'approuvee' ? 'Approuvée' : 'Refusée'} par ${par || 'une personne inconnue'}${quand ? `, le ${quand}` : ''}${corrige ? ', avec corrections' : ''}`,
    secondRegard: 'Second regard', demanderSecondRegard: 'Demander un second regard',
    secondRegardDemande: (jour) => `Second regard demandé. Le reste de l’équipe le verra ici${jour ? ` et dans le résumé du ${jour}` : ''}.`,
    approuver: 'Approuver',
    approuverCorrige: (n) => `Approuver avec mes corrections (${n})`,
    refuser: 'Refuser', annuler: 'Annuler', fermer: 'Fermer', enCours: 'Un instant…',
    neSeDeplacePlus: 'Une proposition approuvée ou refusée ne se déplace plus.',
    pasDeRetour: 'Une proposition en vérification ne revient pas dans les nouvelles : approuvez-la ou refusez-la.',
    confirmerSecondRegard: (nom) => `Demander un second regard sur « ${nom} » ? Elle ne pourra plus revenir dans les nouvelles.`,

    // Fenêtre d'une proposition
    fenetre: (nom) => `Proposition : ${nom}`,
    proposeePar: 'Proposée par', lienAvecRessource: 'Lien avec la ressource', recue: 'Reçue le',
    marqueraVerifiee: 'l’approbation marquera la fiche « vérifiée »',
    approuveePar: 'Approuvée par', refuseePar: 'Refusée par', ficheVisee: 'Fiche visée',
    commentaireEnvoye: 'Commentaire envoyé à la personne',
    ficheDisparue: "La fiche visée n'est plus dans la cartographie : cette proposition ne peut plus être approuvée.",
    illisible: "Une partie de cette proposition n'a pas pu être lue. Vérifiez les champs avant d'approuver, ou refusez-la.",
    rsn: { titre: 'La personne a demandé que l’équipe remplisse la fiche.', aide: 'Complétez au moins le type, la phrase et le lien avant d’approuver. La fiche portera la mention « préparée par l’équipe du RSN ».' },
    ressemble: {
      pastille: 'Ressemble à une fiche existante', titre: 'Ressemble à une fiche existante.',
      aide: (nom) => `« ${nom} » a le même nom ou le même lien principal. Si c’est la même ressource, refusez en invitant la personne à proposer une modification.`,
      ouvrir: 'Ouvrir la fiche existante',
    },
    vue: 'Vue', ongletComparaison: 'Comparaison', ongletChamps: 'Champs proposés',
    legende: { retire: 'retiré', ajoute: 'ajouté', reste: 'Le reste ne change pas.' },
    colonnesComparaison: { champ: 'Champ', actuelle: 'Version actuelle', proposee: 'Version proposée', propose: 'Proposé', avant: 'Avant', applique: 'Appliqué', publie: 'Publié', surLaFiche: 'Sur la fiche', refuse: 'Proposé, puis refusé' },
    rienAMontrer: 'Cette proposition ne touche aucun champ lisible.',
    bouscule: {
      pastille: 'A changé depuis', titre: 'Ce champ a changé depuis cette proposition.',
      avant: 'Quand la proposition a été faite', maintenant: 'Sur la fiche maintenant', propose: 'Proposé',
      aide: 'Approuver remplace la valeur d’aujourd’hui par la valeur proposée. Corrigez-la si elle n’est plus juste.',
    },
    corriger: 'Corriger', completer: 'Compléter', garderCorrection: 'Garder ma correction',
    corrigeParVous: 'Corrigé par vous', annulerCorrection: 'Annuler la correction', ajouteParVous: 'Ajouté par vous',
    corrigePar: (nom) => `Corrigé par ${nom || 'une personne inconnue'}`,
    nouvelleValeur: '(nouveau)',
    autreChamp: 'Compléter un autre champ', autreChampAide: 'Ce que vous ajoutez ici est appliqué en même temps que la proposition.',
    ficheInconnue: 'Choisissez une fiche de la liste.',
    champs: { etat: { libelle: 'État' }, faitPartieDe: { libelle: 'Fait partie de' }, reposeSur: { libelle: 'Repose sur' }, donneAccesA: { libelle: 'Donne accès à' }, remplace: { libelle: 'Remplace' } },
    natures: { faitPartieDe: 'fait partie de', reposeSur: 'repose sur', donneAccesA: 'donne accès à', remplace: 'remplace' },
    logo: { titre: 'Logo déposé', ecarter: 'Ne pas reprendre cette image', reprendre: 'Reprendre cette image', ecarte: 'Écarté par vous' },
    porteurNouveau: {
      titre: (nom) => `Nouveau porteur : ${nom}`,
      aide: 'Il n’existe pas encore dans le catalogue. Il sera créé à l’approbation et placé sur la carte d’après son adresse.',
      adresse: 'Adresse du porteur',
    },
    apercu: {
      onglet: 'Aperçu sur le site', titre: 'Aperçu de la fiche sur le site',
      modification: 'La fiche telle qu’elle apparaîtra sur le site si la proposition est approuvée. Le reste de la fiche ne bouge pas.',
      nouvelle: 'La fiche telle qu’elle apparaîtra sur le site si la proposition est approuvée.',
      logoPropose: 'Le logo proposé n’est pas montré ici : il le sera après l’approbation.',
    },
    refus: {
      libelle: 'Pourquoi cette proposition est refusée', aide: 'obligatoire, envoyé à la personne par courriel',
      confirmer: 'Confirmer le refus', requis: 'Un commentaire est nécessaire pour refuser.',
      ecrire: 'Écrivez un commentaire pour refuser : il est envoyé à la personne.',
      aideEquipe: 'obligatoire, lu par l’équipe dans le panneau',
      ecrireEquipe: 'Écrivez un commentaire pour refuser : l’équipe le lira dans le panneau.',
    },
    definitif: (courriel) => `Un courriel sera envoyé à ${courriel || 'la personne'}. Cette décision ne pourra pas être annulée.`,
    // Une modification de l'équipe : faite dans le panneau par une personne en Approbation, tranchée par l'Administration, sans courriel.
    deLEquipe: 'Personne de l’équipe',
    equipeReservee: 'Seule une personne en Administration approuve ou refuse une modification de l’équipe. Vous pouvez donner votre avis ou demander un second regard.',
    definitifEquipe: 'Aucun courriel ne part. Cette décision ne pourra pas être annulée.',
    commentaireRefus: 'Commentaire du refus',
    ouvrirLaFiche: 'Ouvrir la fiche',
    confirmerApprobation: {
      titre: 'Approuver cette proposition ?', aide: 'Vérifiez ce qui est proposé ci-dessus. La fiche change sur le site dès l’approbation, et la personne est prévenue par courriel.',
      aideEquipe: 'Vérifiez ce qui est proposé ci-dessus. La fiche change sur le site dès l’approbation.',
    },
    avis: {
      titre: 'Avis de l’équipe', aucun: 'Aucun avis pour l’instant.', aucunCarte: 'Aucun avis pour l’instant', sansCommentaire: 'sans commentaire',
      infobulle: (nom, sens, commentaire) => `${nom} : ${sens === 'favorable' ? 'favorable' : 'défavorable'}${commentaire ? `. ${commentaire}` : ''}`,
      leVotre: { favorable: 'Votre avis : favorable', defavorable: 'Votre avis : défavorable' },
      modifier: 'Modifier', indice: 'Commentaire pour l’équipe, facultatif', commentaire: 'Commentaire de votre avis',
      favorable: 'Favorable', defavorable: 'Défavorable',
      aide: 'Un avis ne décide rien : la proposition attend jusqu’à ce qu’une personne approuve ou refuse. Les avis restent visibles par toute l’équipe.',
      enregistre: 'Avis enregistré. La proposition attend toujours une décision.',
    },

    // Messages
    quitter: 'Ce que vous avez écrit n’est pas enregistré. Quitter quand même ?',
    erreursEnHaut: 'Certains champs sont à corriger.',
    dejaTranchee: "Cette proposition vient d'être tranchée par quelqu'un d'autre.",
    occupee: 'Un autre geste est en cours sur cette proposition. Réessayez dans une minute : votre saisie est toujours là.',
    occupeeCourt: 'Un autre geste est en cours sur cette proposition. Réessayez dans une minute.',
    sessionExpiree: 'Votre session a expiré. Demandez un nouveau lien et ouvrez-le dans un autre onglet, puis revenez ici et réessayez : votre saisie est toujours là.',
    roleInsuffisant: 'Votre rôle ne permet pas ce geste.',
    reserveAdministration: 'Ce geste est réservé au rôle Administration.',
    doublon: 'Une fiche du même nom avec le même lien existe déjà dans la cartographie.',
    introuvable: 'Cette proposition est introuvable.',
    approuvee: (courriel, historique = true) => `Proposition approuvée. Le changement apparaît sur le site en quelques minutes.${courriel ? '' : " Le courriel d'avis n'a pas pu partir."}${historique ? '' : " L'historique des versions n'a pas pu être écrit."}`,
    refusee: (courriel) => `Proposition refusée.${courriel ? '' : " Le courriel d'avis n'a pas pu partir."}`,
    approuveeEquipe: (historique = true) => `Modification de l’équipe approuvée. Le changement apparaît sur le site en quelques minutes. Aucun courriel n’est parti.${historique ? '' : " L'historique des versions n'a pas pu être écrit."}`,
    refuseeEquipe: 'Modification de l’équipe refusée. Aucun courriel n’est parti.',

    // Ressources : le tableau des fiches, la fenêtre d'une fiche, l'historique des versions
    // Porteurs
    porteurs: {
      intro: 'Les organismes qui portent une ressource. Leur adresse donne les repères de la carte du site. Un porteur peut être lié à une institution du bottin.',
      ajouter: 'Ajouter un porteur',
      fenetre: (nom) => `Porteur : ${nom}`,
      colonnes: { aPlacer: 'À placer sur la carte', places: 'Placés sur la carte' },
      aucun: 'Aucun porteur dans le catalogue.',
      aideColonnes: 'Cliquez une carte pour modifier le porteur, voir où tombe son adresse et le fusionner avec un doublon.',
      aideColonnesLecture: 'Cliquez une carte pour voir le porteur et les ressources qu’il porte.',
      sansAdresse: 'Aucune adresse : ses ressources apparaissent sous « En ligne ou hors Québec ».',
      portees: (n, ecartees) => `${n} ${n > 1 ? 'ressources portées' : 'ressource portée'}${ecartees ? `, et ${ecartees} ${ecartees > 1 ? 'fiches écartées' : 'fiche écartée'}` : ''}`,
      lieBottin: 'Lié à une institution du bottin', bottin: (nom) => `Bottin : ${nom}`,
      bottinAide: 'Ce lien se règle dans Notion pour le moment.',
      placer: 'Placer sur la carte',
      tableau: { porteur: 'Porteur', adresse: 'Adresse', carte: 'Carte', bottin: 'Bottin', ressources: 'Ressources' },
      aucune: 'aucune', place: 'Placé', aPlacer: 'À placer', lie: 'Lié',
      placeSurLaCarte: 'Placé sur la carte', aPlacerSurLaCarte: 'À placer sur la carte',
      nom: 'Nom', adresse: 'Adresse', latitude: 'Latitude', longitude: 'Longitude',
      chercher: 'Chercher un porteur ou une adresse', aucunTrouve: 'Aucun porteur ne correspond à la recherche.',
      retrouver: 'Retrouver l’adresse sur la carte',
      retrouverAide: 'ou cliquez sur la carte pour déplacer le repère.',
      retrouverSous: 'Remplit la latitude et la longitude à partir de l’adresse.',
      carteAide: 'Vous pouvez aussi cliquer sur la carte pour déplacer le repère.',
      retrouverAideSansCarte: 'ou entrez la latitude et la longitude en chiffres.',
      carteTitre: 'Carte : la place du porteur',
      carteChargement: 'Chargement de la carte…',
      carteAbsente: 'La carte ne s’est pas chargée. Le volet reste utilisable : retrouvez l’adresse, ou entrez les coordonnées en chiffres.',
      enregistrer: 'Enregistrer', creer: 'Créer le porteur',
      ressourcesPortees: (n) => `${n} ${n > 1 ? 'ressources rattachées' : 'ressource rattachée'}`,
      aucuneRessource: 'Aucune ressource n’y est rattachée.',
      renommerAide: 'Renommer le porteur change le nom affiché sur toutes ces fiches, sans les réécrire. Leur historique garde l’ancien nom.',
      ecartee: 'Écartée',
      fusion: {
        titre: 'Doublon ?', garder: 'Porteur à garder', choisir: 'Fusionner dans…', bouton: 'Fusionner',
        choisirDabord: 'Choisissez d’abord le porteur à garder.',
        confirmer: (de, vers, n, ecartees) => `Fusionner « ${de} » dans « ${vers} » ? ${n > 1 ? `${n} fiches seront rattachées` : n === 1 ? '1 fiche sera rattachée' : 'Aucune fiche ne sera rattachée'} à « ${vers} »${ecartees ? ` (dont ${ecartees} ${ecartees > 1 ? 'écartées' : 'écartée'})` : ''}, puis « ${de} » ira à la corbeille de Notion, où il reste récupérable trente jours.`,
        aide: 'La fusion rattache toutes les ressources au porteur gardé, laisse une version dans l’historique de chaque fiche, puis retire le doublon du catalogue.',
        faite: (n, vers, historique) => `Porteurs fusionnés : ${n} ${n > 1 ? 'fiches rattachées' : 'fiche rattachée'} à ${vers}.${historique ? '' : ' L’historique n’a pas pu être écrit.'}`,
        arretee: (faites, restantes) => `La fusion s’est arrêtée en route : ${faites} ${faites > 1 ? 'fiches faites' : 'fiche faite'}, ${restantes} ${restantes > 1 ? 'restent' : 'reste'}. Le doublon est toujours là et rien n’est perdu : relancez la fusion pour continuer.`,
        sansVersion: ' Une fiche a changé sans que son historique ait pu être écrit.',
      },
      messages: {
        cree: 'Porteur ajouté au catalogue.',
        enregistrePlace: 'Porteur enregistré : il est placé sur la carte.',
        enregistreAPlacer: 'Porteur enregistré. Il reste à placer sur la carte.',
        inchange: 'Le porteur porte déjà ces valeurs : rien n’a été enregistré.',
        rien: 'Vous n’avez rien modifié pour l’instant.',
        nomRequis: 'Un porteur doit avoir un nom.',
        coordonnees: 'Les coordonnées vont par deux, en chiffres : une latitude entre -90 et 90, une longitude entre -180 et 180. Videz les deux pour retirer le porteur de la carte.',
        adresseDabord: 'Entrez d’abord une adresse.',
        adresseRetrouvee: 'Adresse retrouvée : le repère est placé. Enregistrez pour le garder.',
        adresseIntrouvable: 'Cette adresse n’a pas été retrouvée. Précisez-la, cliquez sur la carte ou entrez les coordonnées.',
        introuvable: 'Ce porteur est introuvable : il a peut-être été fusionné. La liste est rechargée.',
        occupee: 'Un autre changement est en cours sur ce porteur. Réessayez dans une minute : votre saisie est toujours là.',
      },
    },

    // Qualité des données
    qualite: {
      intro: 'Ce que le panneau a repéré dans les fiches publiées. Chaque ligne mène à sa correction.',
      rien: 'Rien à corriger : les fiches sont complètes et à jour.',
      tout: 'Tout', filtrer: 'Filtrer par sujet', titreTout: 'Fiches incomplètes', chercher: 'Chercher une fiche',
      colonnes: { fiche: 'Fiche', manque: 'Ce qui manque' },
      aucuneFiche: 'Aucune fiche ne correspond à la recherche.', rienIci: 'Rien à corriger ici.',
      filtres: {
        aRevoir: 'À revoir', sansContact: 'Sans contact', sansPorteur: 'Sans porteur', sansLogo: 'Sans logo', liens: 'Lien à vérifier', aVerifier: 'À vérifier',
        doublons: 'Doublons', porteursDoubles: 'Porteurs en double', valeursNouvelles: 'Valeurs nouvelles',
      },
      manque: {
        aRevoir: (note) => (note ? `À revoir : ${note}` : 'À revoir'),
        sansContact: 'Contact', sansPorteur: 'Porteur', sansLogo: 'Logo', logoPropose: 'Logo (une proposition en apporte un)',
        liens: (jour) => `Lien à vérifier depuis le ${jour}`, jamais: 'Jamais vérifiée', ancienne: (jour) => `Vérifiée le ${jour}`,
      },
      sujets: {
        aRevoir: 'Fiches marquées à revoir par l’équipe',
        sansContact: 'Fiches sans contact', sansPorteur: 'Fiches sans porteur', sansLogo: 'Fiches sans logo',
        liens: 'Lien principal qui ne répond pas à notre vérification',
        aVerifier: 'Fiches jamais vérifiées, ou vérifiées depuis plus d’un an',
        doublons: 'Mots-clés ou normes en double', porteursDoubles: 'Porteurs peut-être en double',
        valeursNouvelles: 'Valeurs nouvelles apportées par des propositions',
      },
      aVerifierAide: 'Une fiche est vérifiée quand une personne de la ressource l’a confirmée, ou quand l’équipe la marque vérifiée. Ce groupe n’est pas compté dans la pastille.',
      liensAide: 'La vérification passe une fois par semaine. Un site qui bloque les robots peut être signalé à tort : ouvrez le lien avant de conclure.',
      sansContact: (nom) => `${nom} n’a aucun courriel de contact : personne à qui écrire depuis la fiche.`,
      sansPorteur: (nom) => `${nom} n’est rattachée à aucun porteur : elle n’apparaît pas sur la carte.`,
      sansLogo: (nom, proposition) => `${nom} n’a pas de logo.${proposition ? ' Une proposition en attente en apporte un.' : ''}`,
      lien: (nom, lien, jour) => `Le lien de ${nom} (${lien}) ne répond pas à notre vérification depuis le ${jour} : à vérifier.`,
      jamais: (nom) => `${nom} n’a jamais été vérifiée par une personne de la ressource.`,
      ancienne: (nom, jour) => `${nom} a été vérifiée le ${jour}, il y a plus d’un an.`,
      ecriture: (valeur, n) => `« ${valeur} » (${n} ${n > 1 ? 'fiches' : 'fiche'})`,
      doublon: (liste, a, b) => `${liste} : ${a} et ${b} disent la même chose.`,
      proche: (liste, a, b) => `${liste} : ${a} et ${b} se ressemblent. Ce sont peut-être deux normes différentes : vérifiez avant de n’en garder qu’une.`,
      porteurs: (a, b) => `« ${a} » ressemble à « ${b} ».`,
      valeur: (valeur, liste, nom) => `« ${valeur} » n’existe pas encore dans ${liste}. Proposée pour ${nom} : elle entrera dans la liste commune à l’approbation.`,
      ouvrirFiche: 'Ouvrir la fiche', voirProposition: 'Voir la proposition', verifier: 'Marquer vérifiée aujourd’hui',
      garder: (valeur) => `Garder « ${valeur} »`, ouvrirPorteur: 'Ouvrir pour fusionner', revisiter: 'Essayer de nouveau',
      confirmer: (de, vers, n) => `Remplacer « ${de} » par « ${vers} » dans ${n} ${n > 1 ? 'fiches' : 'fiche'}, fiches écartées comprises ? Chaque fiche touchée garde une version dans son historique.`,
      remplacer: 'Remplacer',
      fusionnee: (de, vers, n, historique) => `« ${de} » remplacé par « ${vers} » dans ${n} ${n > 1 ? 'fiches' : 'fiche'}.${historique ? '' : ' L’historique n’a pas pu être écrit.'}`,
      arretee: (faites, restantes) => `Le remplacement s’est arrêté en route : ${faites} ${faites > 1 ? 'fiches faites' : 'fiche faite'}, ${restantes} ${restantes > 1 ? 'restent' : 'reste'}. Rien n’est perdu : relancez-le pour continuer.`,
      sansVersion: ' Une fiche a changé sans que son historique ait pu être écrit.',
      verifiee: 'Fiche marquée vérifiée aujourd’hui.',
      lienRevenu: 'Le lien répond de nouveau : la ligne est retirée.',
      lienToujours: 'Le lien ne répond toujours pas à notre vérification. Ouvrez la fiche pour le corriger, ou vérifiez-le à la main.',
      lienIgnore: 'Ce lien ne peut pas être vérifié par le panneau : vérifiez-le à la main.',
      occupee: 'Un autre changement est en cours sur cette fiche. Réessayez dans une minute.',
      introuvable: 'Cette fiche est introuvable : la liste est rechargée.',
    },

    ressources: {
      intro: (publiees, ecartees) => `Toutes les fiches du catalogue : ${publiees} ${publiees > 1 ? 'publiées' : 'publiée'} et ${ecartees} ${ecartees > 1 ? 'écartées' : 'écartée'}. Ouvrez une fiche pour la modifier et voir l’historique de ses versions.`,
      introCourte: 'Toutes les fiches du catalogue. Ouvrez une fiche pour la modifier et voir l’historique de ses versions.',
      exporter: 'Exporter en CSV', ajouter: 'Ajouter une ressource',
      chercher: 'Chercher un nom, un porteur, un mot-clé, un courriel', chercherNom: 'Chercher une ressource',
      statut: 'Statut', tousStatuts: 'Tous les statuts',
      statuts: { publiee: 'Publiée', ecartee: 'Écartée' },
      tableau: { ressource: 'Ressource', type: 'Type', porteurs: 'Porté par', statut: 'Statut', verifiee: 'Vérifiée le', versions: 'Versions', dernier: 'Dernier changement' },
      aucunPorteur: 'aucun porteur', jamais: 'jamais', plusDUnAn: 'plus d’un an', aucunChangement: 'aucun',
      enAttente: (n) => `${n} ${n > 1 ? 'propositions en attente' : 'proposition en attente'}`,
      aucunResultat: 'Aucune fiche ne correspond. Effacez la recherche ou les filtres pour tout revoir.',
      aucune: 'Aucune fiche pour le moment.',
      sansHistorique: 'L’historique des versions n’est pas disponible pour le moment. Les fiches se lisent et se modifient, mais les changements ne sont pas gardés dans l’historique.',

      // Fenêtre d'une fiche
      fenetre: (nom) => `Fiche : ${nom}`,
      verifiee: 'Vérifiée',
      verifieeLe: (jour, par) => `le ${jour}${par ? `, par ${par}` : ''}`,
      verifieePar: { Responsable: 'la personne responsable', Contact: 'une personne qui y travaille', 'Équipe du RSN': 'l’équipe du RSN' },
      jamaisVerifiee: 'Jamais : la fiche affiche « préparée par l’équipe du RSN à partir de sources publiques »',
      enAttenteTitre: 'En attente',
      propositionDe: (genre, nom) => `${genre} de ${nom}`,
      propositionEquipe: (nom) => `Modification de l’équipe, par ${nom}`,
      onglets: { fiche: 'Fiche', hist: (n) => `Historique des versions (${n})`, apercu: 'Aperçu sur le site' },
      lectureSeule: 'Votre rôle est en lecture seule : vous voyez la fiche et son historique, sans pouvoir la modifier.',
      ecarteeApprobation: 'Cette fiche est écartée : seule une personne en Administration peut la modifier ou la republier.',
      aides: { phrase: '300 caractères au plus', porteurs: 'rattaché au catalogue des porteurs', logo: 'l’adresse de l’image sur le Web' },
      listeVide: 'Aucune valeur.', aucunPorteurRattache: 'Aucun porteur rattaché.',
      rattacher: 'Rattacher un porteur du catalogue',
      ajouterA: (champ) => `Ajouter à « ${champ} »`,
      logoDepose: 'Une image déposée par la ressource est affichée sur le site. Écrire ici une nouvelle adresse la remplace ; vider ce champ la laisse en place.',
      ressemble: (nom) => `Une fiche existante ressemble à celle-ci : « ${nom} » a le même nom ou le même lien. Si c’est bien une autre ressource, cliquez de nouveau sur « Créer la fiche ».`,
      enregistrer: 'Enregistrer les modifications', creer: 'Créer la fiche',
      enregistrerAide: 'Chaque enregistrement crée une nouvelle version dans l’historique.',
      proposer: 'Proposer cette modification',
      proposerAide: 'La fiche ne change pas tout de suite : une personne en Administration doit approuver votre modification. Elle la verra dans « Propositions ».',
      proposee: (n) => `Modification proposée : ${n} ${n > 1 ? 'champs' : 'champ'}. La fiche n’a pas changé ; une personne en Administration doit l’approuver dans « Propositions ».`,
      verifier: 'Marquer vérifiée aujourd’hui', voirPublique: 'Voir la fiche publique',
      revoir: {
        bouton: 'Marquer à revoir', retirer: 'Retirer « à revoir »', pastille: 'À revoir', titre: 'À revoir', sansNote: 'Aucune note.',
        question: 'Pourquoi cette fiche est-elle à revoir ?', aide: 'facultatif, pour l’équipe seulement : jamais montré sur le site',
        confirmer: 'Marquer à revoir',
      },
      republier: 'Republier la fiche',
      ecarter: {
        bouton: 'Écarter du catalogue', confirmer: 'Écarter',
        question: (nom) => `Écarter « ${nom} » ? Elle disparaît du site, mais reste ici avec tout son historique.`,
      },
      conflit: {
        note: 'Quelqu’un d’autre a changé cette fiche pendant votre saisie. Rien n’est enregistré : regardez les champs signalés, choisissez, puis enregistrez de nouveau.',
        titre: 'Ce champ a changé pendant votre saisie.',
        depart: 'Quand vous avez ouvert la fiche', vous: 'Votre saisie',
        garder: 'Garder ma saisie', prendre: 'Prendre la valeur de la fiche',
      },
      ajouterTitre: 'Ajouter une ressource',
      ajouterAide: 'Pour ajouter une fiche sans passer par le formulaire public. Elle est publiée tout de suite, avec la mention « préparée par l’équipe du RSN ».',
      apercu: 'La fiche telle qu’elle apparaîtra sur le site avec ce qui est écrit dans l’onglet « Fiche », enregistré ou non.',
      apercuLogo: 'Le nouveau logo n’est pas montré ici : il le sera une fois la fiche enregistrée.',

      // Historique des versions
      historique: {
        intro: 'Chaque proposition approuvée et chaque changement fait dans le panneau est gardé. On peut comparer deux versions et revenir à une version précédente.',
        version: (n) => `Version ${n}`, actuelle: 'Actuelle',
        depart: 'État de la fiche au lancement de l’historique',
        creation: (qui) => `Fiche ajoutée dans le panneau par ${qui}`,
        creationProposee: (par, qui) => `Fiche créée à partir de la proposition de ${par}, approuvée par ${qui}`,
        proposition: (par, lien, qui) => `Proposition de ${par} (${lien}), approuvée par ${qui}`,
        propositionSans: (qui) => `Proposition approuvée par ${qui}`,
        propositionEquipe: (par, qui) => `Modification de l’équipe proposée par ${par}, approuvée par ${qui}`,
        retablissement: (note, qui) => `${note} par ${qui}`, retour: 'Retour à une version précédente',
        panneau: (qui) => `Modifiée dans le panneau par ${qui}`,
        qualite: (note, qui) => `${note || 'Correction faite depuis la qualité des données'}, par ${qui}`,
        illisible: 'Le détail de cette version n’a pas pu être lu.',
        avecPrecedente: 'Comparer avec la précédente', avecActuelle: 'Comparer avec l’actuelle',
        retablir: 'Rétablir cette version', retablirCourt: 'Rétablir',
        confirmer: (n, jour) => `Rétablir la version ${n}${jour ? ` du ${jour}` : ''} ? La fiche reprend ses valeurs de ce moment-là. Rien n’est effacé : une nouvelle version s’ajoute à l’historique.`,
        perdreSaisie: 'Ce que vous avez écrit dans l’onglet « Fiche » n’est pas enregistré et sera remplacé. Rétablir quand même ?',
        comparer: 'Comparer deux versions', avec: 'avec', premiere: 'Première version', seconde: 'Seconde version',
        choix: (n, jour, actuelle) => `Version ${n}${jour ? ` · ${jour}` : ''}${actuelle ? ' (actuelle)' : ''}`,
        entete: (n, jour) => `Version ${n}${jour ? ` · ${jour}` : ''}`,
        memeVersion: 'Choisissez deux versions différentes.', identiques: 'Ces deux versions sont identiques.',
        identique: 'Cette version est identique à la version actuelle.',
        laisses: (champs) => `Laissé tel quel, car l’ancienne valeur n’est plus valable : ${champs}.`,
        retablie: (n, nouvelle) => `Version ${n} rétablie.${nouvelle ? ` C’est maintenant la version ${nouvelle}.` : ' L’historique n’a pas pu être écrit.'}`,
        impossible: (champs) => `Cette version ne peut pas être rétablie telle quelle. Champs en cause : ${champs}.`,
      },

      // Export
      csv: {
        titre: 'Exporter les ressources en CSV', portee: 'Fiches à exporter',
        affichees: (n) => `Fiches affichées (${n})`, toutes: (n) => `Toutes (${n})`,
        colonnes: ['Nom', 'Type', 'Porté par', 'Statut', 'Lien principal', 'Courriel de contact', 'Vérifiée le', 'Versions'],
        autres: (n) => `… ${n} ${n > 1 ? 'autres lignes' : 'autre ligne'}`,
        resume: (n, colonnes) => `${n} ${n > 1 ? 'fiches' : 'fiche'}, ${colonnes} colonnes. Les fiches écartées y sont aussi, avec leur statut : ne le diffusez pas tel quel hors de l’équipe.`,
        telecharger: 'Télécharger le fichier', copier: 'Copier', copie: 'Contenu CSV copié.', copieImpossible: 'La copie n’a pas fonctionné. Sélectionnez le texte et copiez-le à la main.',
        fichier: (jour) => `ressources_cartographie_${jour}.csv`,
      },

      // Messages
      introuvable: 'Cette fiche est introuvable. Elle a peut-être changé de nom ou de statut : rechargez la liste.',
      introuvableSaisie: 'Cette fiche est introuvable sous cette adresse : elle a peut-être changé de nom ou de statut. Votre saisie est toujours là : copiez ce dont vous avez besoin, fermez la fenêtre et rouvrez la fiche.',
      occupee: 'Un autre changement est en cours sur cette fiche. Réessayez dans une minute : votre saisie est toujours là.',
      rienAEnregistrer: 'Vous n’avez rien modifié pour l’instant.',
      inchangee: 'La fiche porte déjà ces valeurs : rien n’a été enregistré.',
      enregistree: (n, version) => `Fiche enregistrée : ${n} ${n > 1 ? 'champs modifiés' : 'champ modifié'}${version ? `, version ${version} créée` : ''}. Le changement apparaît sur le site en quelques minutes.${version ? '' : ' L’historique n’a pas pu être écrit.'}`,
      creee: (historique) => `Fiche créée et publiée. Elle apparaît sur le site en quelques minutes.${historique ? '' : ' L’historique n’a pas pu être écrit.'}`,
      messages: {
        verifier: 'Fiche marquée vérifiée aujourd’hui.',
        revoir: 'Fiche marquée à revoir. Elle apparaît dans « Qualité des données ». Rien ne change sur le site.',
        'retirer-revoir': 'La marque « à revoir » est retirée.',
        ecarter: 'Fiche écartée : elle disparaît du site en quelques minutes.',
        republier: 'Fiche republiée : elle revient sur le site en quelques minutes.',
      },
    },

    // Équipe : qui a accès, avec quel rôle, et le journal de ce que chacun a fait
    equipe: {
      intro: 'Les personnes qui ont accès à ce panneau. Chacune entre par un lien reçu par courriel, puis reste connectée sept jours sur son appareil : aucun mot de passe à retenir.',
      acces: 'Accès',
      resumeCompte: (n, total, jour) => `${n} sur ${total} ${total > 1 ? 'personnes' : 'personne'} ${n > 1 ? 'reçoivent' : 'reçoit'} le résumé hebdomadaire du ${jour}.`,
      vous: 'vous', sansNom: 'Nom non donné',
      recoitResume: 'Reçoit le résumé hebdomadaire',
      roleDe: (nom) => `Rôle de ${nom}`,
      retirer: {
        bouton: 'Retirer',
        question: (nom) => `Retirer l’accès de ${nom} ? Sa session est coupée tout de suite. Rien n’est effacé : son nom reste dans l’historique, et vous pourrez l’inviter de nouveau.`,
        confirmer: 'Retirer l’accès',
      },
      inviter: {
        titre: 'Inviter une personne',
        courriel: 'Courriel de la personne à inviter', nom: 'Nom de la personne', role: 'Rôle',
        indiceCourriel: 'courriel de la personne à inviter', indiceNom: 'prénom et nom',
        nomRequis: 'Donnez le nom de la personne.',
        bouton: 'Inviter',
        aide: 'La personne reçoit son lien d’entrée par courriel. Il est valable une heure ; passé ce délai, elle en demande un nouveau sur la page d’entrée du panneau, avec la même adresse.',
      },
      permis: {
        administration: 'tout : modifier les fiches directement, ajouter une ressource, écarter, republier, rétablir une version, approuver ou refuser les modifications de l’équipe, inviter et retirer des personnes.',
        approbation: 'approuver, corriger ou refuser les propositions du public, donner son avis, marquer une fiche vérifiée ou à revoir, tenir les porteurs. Ses modifications de fiches sont à faire approuver par une personne en Administration.',
        lecture: 'tout consulter, sans rien modifier.',
      },
      journal: {
        titre: 'Journal de l’équipe',
        intro: 'Les cinquante derniers gestes faits dans le panneau.',
        vide: 'Aucun geste noté pour le moment.',
        absent: 'Le journal n’est pas encore activé : aucun geste n’est noté pour le moment. Le reste du panneau fonctionne normalement.',
        illisible: 'Le journal n’a pas pu être lu pour le moment. Réessayez dans un instant.',
        ancienMembre: 'Une personne qui n’est plus dans l’équipe',
      },
      // Messages
      // « essai » : le mode d’essai des courriels est actif, le lien n’est pas parti à la personne invitée.
      invitee: (nom, courriel, essai) => (essai ? TEXTES.panneau.equipe.enEssai(`${nom} est inscrite`, nom, courriel) : courriel
        ? `${nom} est invitée : son lien d’entrée vient de partir par courriel.`
        : `${nom} est inscrite, mais le courriel n’a pas pu partir. Elle peut demander son lien elle-même sur la page d’entrée du panneau, avec son adresse.`),
      reactivee: (nom, courriel, essai) => (essai ? TEXTES.panneau.equipe.enEssai(`${nom} retrouve son accès`, nom, courriel) : courriel
        ? `${nom} retrouve son accès : son lien d’entrée vient de partir par courriel.`
        : `${nom} retrouve son accès, mais le courriel n’a pas pu partir. Elle peut demander son lien elle-même sur la page d’entrée du panneau.`),
      enEssai: (debut, nom, courriel) => (courriel
        ? `${debut}, mais le mode d’essai des courriels est actif : son lien d’entrée est parti à l’adresse d’essai, et non à ${nom}. Transférez-le-lui dans l’heure. Tant que le mode d’essai est actif, ${nom} ne peut pas demander son lien elle-même.`
        : `${debut}, mais le courriel n’a pas pu partir. Tant que le mode d’essai est actif, ${nom} ne peut pas demander son lien elle-même ; ensuite, elle le pourra sur la page d’entrée du panneau, avec son adresse.`),
      roleChange: (nom, role) => `Rôle de ${nom} : ${role}. Le changement vaut tout de suite.`,
      retiree: (nom) => `Accès retiré à ${nom}. Sa session est coupée tout de suite.`,
      resumeActive: (nom, moi) => (moi ? 'Vous recevrez le résumé hebdomadaire.' : `${nom} recevra le résumé hebdomadaire.`),
      resumeArrete: (nom, moi) => (moi ? 'Vous ne recevrez plus le résumé hebdomadaire.' : `${nom} ne recevra plus le résumé hebdomadaire.`),
      soiMeme: 'On ne change pas son propre rôle et on ne se retire pas soi-même : demandez-le à une autre personne en Administration.',
      derniereAdministration: 'Il doit rester au moins une personne active en Administration.',
      introuvable: 'Cette personne n’est plus dans l’équipe. La liste vient d’être relue.',
      occupee: 'Un autre changement est en cours sur l’équipe. Réessayez dans un instant.',
      saisieInvalide: 'L’invitation est à corriger.',
      sessionExpiree: 'Votre session a expiré. Demandez un nouveau lien et ouvrez-le dans un autre onglet, puis revenez ici et réessayez.',
    },
    // Courriels : le mode d’essai et le texte des six courriels automatiques.
    courriels: {
      intro: 'Le texte de chaque courriel automatique. Les repères entre accolades sont remplacés au moment de l’envoi.',
      lectureSeule: 'Vous pouvez tout consulter ici. Seule une personne en Administration modifie les textes et règle le mode d’essai.',
      sansBase: 'La base « Réglages » n’est pas encore branchée (réglage NOTION_DB_REGLAGES) : cet écran est en lecture seule. Les courriels partent avec leur texte d’origine, et le mode d’essai suit le réglage de Vercel.',
      sansBaseCourt: 'La base « Réglages » n’est pas branchée : rien n’a été enregistré.',
      illisible: 'Les réglages n’ont pas pu être lus pour le moment : cet écran montre les textes d’origine, qui ne sont peut-être pas ceux en vigueur. Réessayez dans un instant.',
      essai: {
        titre: 'Mode d’essai',
        aide: 'Tant qu’il est actif, tous les courriels vont à une seule adresse, et personne d’autre ne reçoit rien. Seul « M’envoyer un essai » va toujours à la personne qui essaie.',
        duPanneau: (qui, quand) => `Réglé dans le panneau${qui ? ` par ${qui}` : ''}${quand ? `, le ${quand}` : ''}.`,
        deVercel: 'D’après le réglage de Vercel (EMAIL_TEST_MODE) : le panneau ne l’a pas encore changé.',
        parPrecaution: 'Par précaution : les réglages n’ont pas pu être lus, et Vercel ne dit rien.',
        adresseDefinie: 'L’adresse qui reçoit les courriels en mode d’essai est définie. Seule une personne en Administration la voit et la change.',
        sansAdresse: (actif) => (actif
          ? 'Aucune adresse d’essai n’est définie, ni dans le panneau ni dans les réglages de Vercel (variable EMAIL_TEST_RECIPIENT) : tant que le mode d’essai est actif, aucun courriel ne part.'
          : 'Aucune adresse d’essai n’est définie, ni dans le panneau ni dans les réglages de Vercel (variable EMAIL_TEST_RECIPIENT) : si le mode d’essai est activé, aucun courriel ne partira.'),
        sansService: 'Aucun service d’envoi n’est branché ici : les courriels sont seulement simulés.',
        question: 'Couper le mode d’essai ? Les courriels partiront désormais aux vraies personnes : celles qui proposent une ressource, et l’équipe.',
        couper: 'Couper le mode d’essai',
        active: 'Mode d’essai activé : les courriels vont à l’adresse d’essai. Comptez jusqu’à une minute pour que tous les envois suivent.',
        coupe: 'Mode d’essai coupé : les courriels partent aux vraies personnes. Comptez jusqu’à une minute pour que tous les envois suivent.',
        inchange: 'Le mode d’essai était déjà réglé ainsi.',
      },
      // L’adresse du mode d’essai, que l’Administration voit et change.
      adresse: {
        libelle: 'Adresse qui reçoit les courriels en mode d’essai',
        exemple: 'essais@exemple.org',
        aide: 'Une seule adresse. Videz le champ et enregistrez pour revenir à celle des réglages de Vercel.',
        enregistrer: 'Enregistrer l’adresse',
        // La confirmation répète l'adresse saisie : une faute de frappe enverrait tout chez un inconnu.
        question: (adresse) => `Envoyer les courriels à ${adresse} ? Tant que le mode d’essai est actif, tous les courriels, y compris les liens d’entrée dans le panneau, iront à cette adresse. Vérifiez qu’elle est bien écrite.`,
        confirmer: 'Oui, enregistrer cette adresse',
        questionRetrait: 'Retirer l’adresse d’essai du panneau ? Tant que le mode d’essai est actif, tous les courriels, y compris les liens d’entrée dans le panneau, iront à l’adresse des réglages de Vercel (variable EMAIL_TEST_RECIPIENT). S’il n’y en a pas, aucun courriel ne partira.',
        confirmerRetrait: 'Oui, retirer l’adresse',
        duPanneau: (adresse, qui, quand) => `En vigueur : ${adresse}, réglée dans le panneau${qui ? ` par ${qui}` : ''}${quand ? `, le ${quand}` : ''}.`,
        deVercel: (adresse) => `En vigueur : ${adresse}, définie dans les réglages de Vercel (variable EMAIL_TEST_RECIPIENT). Écrivez-en une autre ici pour la remplacer.`,
        aucune: (actif) => TEXTES.panneau.courriels.essai.sansAdresse(actif),
        ecartee: 'L’adresse enregistrée dans le panneau n’est pas valable : elle est écartée. Enregistrez-en une nouvelle, ou videz le champ et enregistrez.',
        enregistree: 'Adresse d’essai enregistrée. Comptez jusqu’à une minute pour que tous les envois suivent.',
        retiree: 'Adresse d’essai retirée du panneau : celle des réglages de Vercel reprend. Comptez jusqu’à une minute pour que tous les envois suivent.',
        inchange: 'Rien à enregistrer : cette adresse est déjà celle du panneau.',
        aCorriger: 'L’adresse est à corriger avant d’être enregistrée.',
        conflit: 'Une autre personne vient de changer l’adresse d’essai : rien n’a été enregistré. L’écran montre maintenant sa version.',
      },
      liste: 'Les six courriels',
      modifieLe: (quand, qui) => `Modifié${quand ? ` le ${quand}` : ''}${qui ? ` par ${qui}` : ''}`,
      nonEnregistre: 'Modification non enregistrée',
      ecarteCourt: 'Texte enregistré écarté',
      ecarte: 'Un texte enregistré pour ce courriel n’est plus valide : il est écarté, et c’est le texte d’origine, montré ici, qui part. Enregistrez un nouveau texte, ou rétablissez le texte d’origine.',
      envoye: (aQui, quand) => `${aQui}. Envoyé : ${quand.charAt(0).toLowerCase()}${quand.slice(1)}.`,
      objet: 'Objet', texte: 'Texte',
      // Les courriels aux personnes qui proposent : un seul message, dans les deux langues.
      langues: { fr: 'Français', en: 'Anglais' },
      bilingue: 'Ce courriel part en un seul message, dans les deux langues : le texte français, un trait pointillé, puis le texte anglais. L’objet réunit les deux, séparés par une barre oblique. Les repères portent le même nom dans les deux textes.',
      anglaisDOrigine: 'Le texte français a été modifié, mais le texte anglais est encore celui d’origine. Vérifiez que les deux parties disent la même chose.',
      reperes: 'Repères à insérer',
      reperesAide: 'Un clic insère le repère à l’endroit du curseur, dans le texte de la même langue. Un repère {lien} seul sur sa ligne devient le bouton du courriel, et ce qui suit le bouton s’affiche en plus petit. Mise en forme simple : des paragraphes séparés par une ligne vide. Aucun code HTML ne passe.',
      indispensable: 'indispensable',
      enregistrer: 'Enregistrer', essayer: 'M’envoyer un essai', abandonner: 'Annuler mes modifications',
      retablir: {
        bouton: 'Rétablir le texte d’origine',
        question: (nom) => `Rétablir le texte d’origine du courriel « ${nom} » ? Le texte enregistré dans le panneau est retiré.`,
        // Une seule langue d'un courriel bilingue : l'autre langue ne change pas.
        boutonLangue: (langue) => (langue === 'en' ? 'Rétablir le texte anglais d’origine' : 'Rétablir le texte français d’origine'),
        questionLangue: (nom, langue) => `Rétablir le texte ${langue === 'en' ? 'anglais' : 'français'} d’origine du courriel « ${nom} » ? L’objet et le texte ${langue === 'en' ? 'anglais' : 'français'} enregistrés dans le panneau sont retirés ; l’autre langue ne change pas.`,
        confirmer: 'Rétablir',
      },
      apercu: {
        titre: 'Aperçu', cadre: 'Aperçu du courriel, avec des valeurs d’exemple',
        a: 'À :', objet: 'Objet :',
        versEssai: 'l’adresse d’essai (mode d’essai)',
        aide: 'Avec des valeurs d’exemple. L’aperçu suit ce que vous écrivez, avant même d’enregistrer.',
        impossible: 'L’aperçu n’a pas pu être fait.',
      },
      // Messages
      enregistre: (nom) => `Courriel « ${nom} » enregistré. Les prochains envois utiliseront ce texte.`,
      retabli: (nom) => `Texte d’origine rétabli pour « ${nom} ».`,
      retabliLangue: (nom, langue) => `Texte ${langue === 'en' ? 'anglais' : 'français'} d’origine rétabli pour « ${nom} ».`,
      inchange: 'Rien à enregistrer : ce texte est déjà celui en vigueur.',
      aCorriger: 'Le texte est à corriger avant d’être enregistré.',
      essaiAide: '« M’envoyer un essai » envoie ce courriel à votre adresse, et à elle seule, même quand le mode d’essai est actif. « [ESSAI] » est ajouté à l’objet.',
      essaiEnvoye: (courriel) => `Essai envoyé à ${courriel}.`,
      essaiSimule: 'Essai simulé : aucun service d’envoi n’est branché ici, rien n’est parti.',
      essaiLimite: 'Trop d’essais envoyés en peu de temps. Réessayez dans une heure.',
      essaiEchec: 'L’essai n’a pas pu partir. Réessayez dans un instant.',
      introuvable: 'Ce courriel n’existe pas. La liste vient d’être relue.',
      sessionExpiree: 'Votre session a expiré. Demandez un nouveau lien et ouvrez-le dans un autre onglet, puis revenez ici et réessayez : votre texte est toujours là.',
    },
    // Réglages : ce que l’équipe change elle-même, et ce qui est fixé à l’installation.
    reglages: {
      intro: 'Ce que l’équipe peut changer elle-même. Chaque changement est noté dans le journal de l’équipe.',
      enregistrer: 'Enregistrer les réglages', abandonner: 'Annuler mes modifications',
      lectureSeule: 'Vous pouvez tout consulter ici. Seule une personne en Administration modifie les réglages.',
      sansBase: 'La base « Réglages » n’est pas encore branchée (réglage NOTION_DB_REGLAGES) : cet écran est en lecture seule. Les contributions suivent le réglage de l’hébergeur, et le formulaire garde son texte d’origine.',
      sansBaseCourt: 'La base « Réglages » n’est pas branchée : rien n’a été enregistré.',
      illisible: 'Les réglages n’ont pas pu être lus pour le moment. Par précaution, les contributions du public sont tenues fermées tant qu’ils ne sont pas relus. Réessayez dans un instant.',
      perime: 'La base « Réglages » ne répond pas pour le moment : les valeurs montrées ici sont les dernières lues, elles ne sont peut-être plus à jour. Rien ne peut être enregistré tant qu’elle ne répond pas. Réessayez dans un instant.',
      noms: { ouvertes: 'l’ouverture des contributions', messageFerme: 'le message de fermeture', conditions: 'le texte des conditions', messageFermeEn: 'le message de fermeture en anglais', conditionsEn: 'le texte anglais des conditions' },
      conflit: (noms) => `Une autre personne vient de changer ${[].concat(noms || []).join(' et ') || 'ces réglages'} : rien n’a été enregistré. L’écran montre maintenant sa version ; le reste de votre saisie est gardé. Vérifiez, puis enregistrez de nouveau.`,
      contributions: {
        titre: 'Contributions du public',
        interrupteur: 'Contributions ouvertes',
        aide: 'Fermé, les boutons « Proposer » disparaissent du site, aucun lien pour proposer ou modifier ne part, et le formulaire affiche le message ci-dessous. Le panneau, lui, reste ouvert.',
        ouvertes: 'Ouvertes', fermees: 'Fermées',
        enVigueur: 'Pour le public en ce moment :',
        duPanneau: (qui, quand) => `Réglé dans le panneau${qui ? ` par ${qui}` : ''}${quand ? `, le ${quand}` : ''}.`,
        parDefaut: 'Aucun réglage dans le panneau : ouvertes, comme l’hébergeur le prévoit.',
        parPrecaution: 'Par précaution : le réglage n’a pas pu être lu, et rien ne s’ouvre dans le doute. Enregistrez votre choix pour le remettre d’aplomb.',
        delai: 'Le site suit en quelques minutes.',
        message: 'Message quand les contributions sont fermées',
        messageAide: 'Laissez vide pour garder le message d’origine :',
        // La version anglaise, montrée quand le site est en anglais.
        messageEn: 'Le même message, en anglais',
        messageEnAide: 'Montré quand le site est en anglais. Vide : le message français s’il a été modifié, sinon le message anglais d’origine :',
        sansAnglais: 'Le texte français a été modifié et il n’y a pas de version anglaise : les visiteurs en anglais voient le texte français.',
      },
      conditions: {
        titre: 'Conditions de contribution',
        libelle: 'Texte affiché avant l’envoi d’une proposition, avec une case à cocher',
        origine: 'Remettre le texte d’origine',
        estOrigine: 'C’est le texte d’origine.',
        // La version anglaise, montrée quand le site est en anglais.
        libelleEn: 'Le même texte, en anglais',
        aideEn: 'Affiché quand le site est en anglais. Vide : le texte français s’il a été modifié, sinon le texte anglais d’origine.',
        sansAnglais: 'Le texte français a été modifié et il n’y a pas de version anglaise : les visiteurs en anglais voient le texte français.',
        origineEn: 'Remettre le texte anglais d’origine',
        estOrigineEn: 'Aucune version anglaise n’est enregistrée.',
        ecarteEn: 'Un texte anglais enregistré pour les conditions n’est plus valable : il est écarté, et c’est le texte anglais d’origine, montré ici, que le formulaire affiche.',
        ecarte: 'Un texte enregistré pour les conditions n’est plus valable : il est écarté, et c’est le texte d’origine, montré ici, que le formulaire affiche.',
      },
      modifieLe: (quand, qui) => `Modifié${quand ? ` le ${quand}` : ''}${qui ? ` par ${qui}` : ''}.`,
      caracteres: (n, max) => `${n} sur ${max} caractères`,
      installation: {
        titre: 'Fixé à l’installation',
        intro: 'Visible ici pour savoir ce qui est en place, mais non modifiable depuis le panneau. La personne qui a installé le site peut le changer chez l’hébergeur. Aucune clé ni aucun secret n’est jamais affiché.',
        defini: 'Défini', nonDefini: 'Non défini', connecte: 'Connecté', nonConnecte: 'Non connecté', actif: 'Actif', enMemoire: 'En mémoire seulement',
        site: 'Adresse du site', siteAide: 'Un nom de domaine se change chez l’hébergeur et le registraire.', siteInconnu: 'non définie',
        expedition: 'Courriel d’expédition', expeditionAide: 'Il doit appartenir au domaine vérifié auprès du service d’envoi.',
        reponse: 'Adresse de réponse', reponseAide: 'Là où arrivent les réponses aux courriels.',
        bases: 'Bases de données', basesAide: 'La clé d’accès n’est jamais affichée.', cle: 'Clé d’accès',
        service: 'Service d’envoi des courriels', serviceAide: 'Sans lui, les courriels sont seulement simulés.',
        adresseEssai: 'Adresse du mode d’essai chez l’hébergeur', adresseEssaiAide: 'Elle sert quand aucune adresse n’est réglée dans le panneau. Elle n’est pas affichée ici : l’Administration voit et change l’adresse d’essai dans l’écran « Courriels ».',
        compteur: 'Compteur des limites d’envoi', compteurAide: 'Il retient les liens déjà utilisés et les demandes par adresse.',
        secrets: 'Liens signés et tâches planifiées', secretsAide: 'Ils protègent les liens et l’envoi du résumé hebdomadaire.',
        secretLiens: 'Secret des liens', secretTaches: 'Secret des tâches',
        taches: 'Tâches planifiées',
        tachesDetail: (resume, liens) => `Chaque ${resume} : le résumé hebdomadaire et la copie de sauvegarde. Chaque ${liens} : la vérification des liens.`,
        indexation: 'Moteurs de recherche', indexationOuverte: 'Le site est ouvert aux moteurs de recherche.', indexationFermee: 'Le site demande aux moteurs de ne pas l’afficher dans leurs résultats.',
        durees: 'Durée des liens',
        dureesDetail: (proposer, panneau, session) => `Lien pour proposer : ${proposer}. Lien d’entrée du panneau : ${panneau}. Session du panneau : ${session}. Chaque lien ne sert qu’une fois.`,
        duree: (n, unite) => (unite === 'j' ? `${n} ${n > 1 ? 'jours' : 'jour'}` : `${n} ${n > 1 ? 'heures' : 'heure'}`),
        limites: 'Limites d’envoi',
        limitesDetail: (parCourriel, parIp, parJour) => `${parCourriel} liens par heure et par adresse courriel, ${parIp} par heure et par adresse IP, ${parJour} par jour au total. Au-delà, la demande est refusée poliment, sans envoi.`,
      },
      // Messages
      enregistre: 'Réglages enregistrés. Le site les applique en quelques minutes.',
      inchange: 'Rien à enregistrer : ces réglages sont déjà ceux en vigueur.',
      aCorriger: 'Un réglage est à corriger avant d’être enregistré.',
      sessionExpiree: 'Votre session a expiré. Demandez un nouveau lien et ouvrez-le dans un autre onglet, puis revenez ici et réessayez : votre saisie est toujours là.',
    },
    // Sauvegardes : les copies gardées dans Notion, à faire et à télécharger.
    sauvegardes: {
      intro: (jour, semaines) => `Une copie des textes et des réglages (ressources, porteurs, propositions, équipe, versions, journal et réglages) part chaque ${jour}. Les images des logos ne sont pas copiées : seul leur nom l’est. Les copies automatiques sont gardées ${semaines} semaines. Vous pouvez en faire une avant une opération délicate.`,
      reserve: 'Les sauvegardes sont réservées au rôle Administration : une copie contient les courriels des personnes qui ont proposé une ressource.',
      inactives: 'Les sauvegardes ne sont pas encore activées : la base « Sauvegardes » n’est pas branchée (réglage NOTION_DB_SAUVEGARDES). Aucune copie n’est faite pour le moment.',
      horsNotion: 'Les copies sont gardées dans Notion : elles protègent d’une erreur de manipulation, pas de la perte de l’espace Notion. Téléchargez-en une de temps en temps pour la garder ailleurs, en lieu sûr : elle contient des courriels.',
      faire: 'Faire une copie maintenant', enCours: 'Copie en cours…',
      telecharger: 'Télécharger', telechargement: 'Téléchargement…',
      aucune: 'Aucune copie pour le moment.',
      automatique: 'Automatique', demande: (qui) => `À la demande${qui ? `, par ${qui}` : ''}`,
      incomplete: 'Incomplète', incompleteAide: 'Certains contenus n’ont pas pu être lus à temps : refaites une copie.',
      sansFichier: 'Fichier absent',
      taille: (octets) => (octets >= 1048576 ? `${(octets / 1048576).toFixed(1).replace('.', ',')} Mo` : `${Math.max(1, Math.round(octets / 1024))} ko`),
      // Messages
      faite: 'Copie de sauvegarde faite.',
      faiteIncomplete: 'Copie faite, mais incomplète : certains contenus n’ont pas pu être lus à temps. Refaites-en une dans un instant.',
      occupee: 'Une autre copie est déjà en cours. Réessayez dans une minute.',
      echec: 'La copie n’a pas pu être faite. Réessayez dans un instant.',
      introuvable: 'Cette copie est introuvable, ou son fichier n’est pas une copie de la cartographie. La liste vient d’être relue.',
      echecTelechargement: 'Le fichier n’a pas pu être téléchargé. Réessayez dans un instant.',
      fichier: (jour) => `sauvegarde-cartographie-${jour}.json`,
      // Ce qui a changé depuis la copie de comparaison. resume : le résumé court du serveur (un état
      // et des compteurs par base) ; date : le jour de la copie de comparaison, '' s'il n'est pas connu.
      // Seuls les compteurs connus, entiers et positifs, sont dits.
      changements: (resume, date) => {
        const r = resume && typeof resume === 'object' ? resume : {};
        if (r.etat === 'premiere') return 'Première copie : rien à comparer.';
        if (r.etat === 'sans-reference') return 'Aucune copie complète à comparer.';
        if (r.etat === 'impossible') return 'Comparaison impossible avec la copie précédente.';
        if (r.etat !== 'compare') return 'Pas de comparaison pour cette copie.';
        const bases = r.bases && typeof r.bases === 'object' ? r.bases : {};
        const n = (base, compteur) => { const v = bases[base] && typeof bases[base] === 'object' ? bases[base][compteur] : 0; return Number.isSafeInteger(v) && v > 0 ? v : 0; };
        const s = (x) => (x > 1 ? 's' : '');
        // « 3 ressources nouvelles, 5 modifiées, 1 retirée » : le nom n'est dit qu'une fois.
        const lignes = (base, nom, nouveau, feminin) => {
          const accord = (x) => `${feminin ? 'e' : ''}${s(x)}`;
          const morceaux = [[n(base, 'nouvelles'), nouveau], [n(base, 'modifiees'), (x) => `modifié${accord(x)}`], [n(base, 'retirees'), (x) => `retiré${accord(x)}`]].filter(([x]) => x > 0);
          return morceaux.map(([x, mot], i) => `${x} ${i === 0 ? `${nom(x)} ` : ''}${mot(x)}`).join(', ');
        };
        const parties = [
          lignes('ressources', (x) => `ressource${s(x)}`, (x) => `nouvelle${s(x)}`, true),
          lignes('porteurs', (x) => `porteur${s(x)}`, (x) => (x > 1 ? 'nouveaux' : 'nouveau'), false),
          lignes('propositions', (x) => `proposition${s(x)}`, (x) => `nouvelle${s(x)}`, true),
          lignes('equipe', (x) => `membre${s(x)} de l’équipe`, (x) => (x > 1 ? 'nouveaux' : 'nouveau'), false),
          n('versions', 'nouvelles') ? `${n('versions', 'nouvelles')} nouvelle${s(n('versions', 'nouvelles'))} version${s(n('versions', 'nouvelles'))}` : '',
          n('journal', 'nouvelles') ? `${n('journal', 'nouvelles')} nouvelle${s(n('journal', 'nouvelles'))} ligne${s(n('journal', 'nouvelles'))} au journal` : '',
          n('reglages', 'changes') ? `${n('reglages', 'changes')} réglage${s(n('reglages', 'changes'))} changé${s(n('reglages', 'changes'))}` : '',
        ].filter(Boolean);
        const copie = date ? `la copie du ${date}` : 'la copie précédente';
        const partiel = r.partiel === true ? ' (comparaison partielle)' : '';
        return parties.length ? `Depuis ${copie} : ${parties.join(' ; ')}${partiel}.` : `Aucun changement depuis ${copie}${partiel}.`;
      },
    },
  },
  portrait: {
    titre: 'Portrait de la cartographie',
    ressources: (n) => (n > 1 ? 'ressources' : 'ressource'),
    porteurs: (n) => (n > 1 ? 'porteurs' : 'porteur'),
    voir: 'Voir le portrait de la cartographie',
    deplier: 'Déplier les statistiques', replier: 'Replier',
    types: 'Types de ressources', typesAide: 'Type principal de chaque fiche',
    sujets: 'Principaux sujets', sujetsAide: 'Nombre de fiches',
    porteursTitre: 'Principaux porteurs', porteursAide: 'Nombre de fiches',
    normesTitre: 'Principales normes', normesAide: 'Nombre de fiches',
    pourcent: (x) => `${Math.round(x)} %`,
  },
  suggestions: { sujets: 'Sujets', porteurs: 'Porteurs', ressources: 'Ressources' },
  liste: {
    titre: 'Ressources',
    compte: (n, total) => (n === total ? (n > 1 ? `${n} ressources` : `${n} ressource`) : `${n} sur ${total}`),
    trier: 'Trier', triPropose: 'Ordre proposé', triNom: 'Nom (A à Z)', triType: 'Type',
    precedent: 'Précédent', suivant: 'Suivant', pages: 'Pages de la liste', page: (n) => `Page ${n}`,
    voirFiche: 'Voir la fiche', voirConnexions: 'Voir ses connexions',
  },
  fiche: {
    fermer: 'Fermer',
    acces: 'Y accéder',
    modeAcces: "Mode d'accès",
    commentAcceder: 'Comment y accéder',
    frais: 'Frais',
    environnementSecurise: 'Environnement sécurisé',
    environnementSecuriseOui: 'Les données se consultent dans un environnement sécurisé, sans téléchargement.',
    reserveA: 'Réservé à',
    visiter: 'Visiter le site',
    autresLiens: 'Autres liens',
    contact: 'Contact',
    responsable: 'Responsable',
    portePar: 'Porté par',
    autresNoms: 'Aussi appelé',
    detailsJeu: 'Le jeu de données',
    population: 'Population',
    periode: 'Période couverte',
    typesDonnees: 'Types de données',
    collecte: 'Collecte',
    jumelage: 'Jumelage possible avec d\'autres données',
    dictionnaire: 'Dictionnaire ou catalogue détaillé',
    detailsLogiciel: 'Le code',
    depotCode: 'Dépôt de code',
    licence: 'Licence',
    enBref: 'En bref',
    financePar: 'Financé par',
    doi: 'DOI',
    normes: 'Normes et formats',
    outils: 'Outils et environnements',
    portee: 'Portée',
    langues: 'Langues',
    liens: 'Ressources liées',
    motsCles: 'Sujets',
    etat: 'État',
    verifieeLe: 'Fiche vérifiée le',
    nonConfirmee: "Fiche préparée par l'équipe du RSN à partir de sources publiques.",
    introuvable: "Cette ressource n'existe pas ou n'est plus dans la cartographie.",
    retour: 'Voir toutes les ressources',
    copierLien: 'Copier le lien', lienCopie: 'Lien copié',
    proches: 'Ressources proches',
    sujetsCommuns: (n) => (n > 1 ? `${n} sujets communs` : '1 sujet commun'),
    force: { forte: 'Proximité forte', moyenne: 'Proximité moyenne', faible: 'Proximité faible' },
  },
  proposer: {
    ressource: 'Proposer une ressource',
    court: 'Proposer',
    ressourceTitre: 'Proposer une ressource à ajouter à la cartographie',
    modification: 'Proposer une modification',
    modifier: 'Modifier',
    titreModification: (nom) => `Proposer une modification : ${nom}`,
    explicationRessource: 'Entrez votre courriel pour recevoir le lien vers le formulaire. Une personne de l\'équipe relit chaque proposition avant sa publication.',
    explicationModification: 'Entrez votre courriel pour recevoir le lien vers le formulaire, prérempli avec cette fiche. Une personne de l\'équipe relit chaque proposition avant sa publication.',
    courriel: 'Votre adresse courriel',
    exemple: 'votre.courriel@institution.ca',
    envoyer: 'Recevoir le lien',
    envoi: 'Envoi…',
    envoye: 'Si l\'adresse est valide, un lien vient de vous être envoyé. Il est valable 24 heures.',
    adresseInvalide: 'Cette adresse courriel n\'a pas la bonne forme.',
    echec: 'L\'envoi n\'a pas fonctionné. Réessayez dans un moment.',
    aide: 'Une question ? Écrivez-nous à ',
    contact: 'rsn.gestion@rimuhc.ca',
    fermer: 'Fermer',
  },
  pied: {
    financement: 'Financé par le Fonds de recherche du Québec, secteur Santé',
    liens: 'Liens du réseau',
    bottin: 'Bottin des membres',
    confidentialite: 'Politique de confidentialité',
    code: 'Code source',
    codeTitre: 'Voir le code source de la cartographie sur GitHub',
  },
  // Ce que les routes publiques (api/lien.js, api/proposition.js) répondent à la page, dans sa langue.
  serveur: {
    introuvable: 'Introuvable.',
    methode: 'Méthode non permise.',
    refusee: 'Demande refusée.',
    illisible: 'Demande illisible.',
    courrielInvalide: "Cette adresse courriel n'a pas la bonne forme.",
    lienExpire: "Ce lien n'est plus valable.",
    ficheIntrouvable: "Cette fiche n'est plus dans la cartographie.",
    conditions: 'Veuillez accepter les conditions de contribution.',
    aucunChangement: "Vous n'avez rien modifié.",
    indisponible: 'Le service est indisponible pour le moment. Réessayez dans quelques minutes.',
    image: {
      absente: "L'image n'a pas pu être lue. Choisissez un autre fichier.",
      tropGrosse: "L'image dépasse 2 Mo. Choisissez un fichier plus léger.",
      format: "Ce fichier n'est pas une image PNG, JPEG, WebP ou SVG.",
      svgActif: "Ce fichier SVG contient du code, des liens externes ou des éléments que nous n'acceptons pas. Exportez-le en SVG simple ou en PNG.",
      svgTropGros: 'Un logo en SVG ne peut pas dépasser 500 ko. Exportez-le en PNG.',
    },
  },
};

// ─── Langues ───
// Le site parle français ou anglais. Le français est la langue par défaut ; le choix est gardé
// dans le navigateur (localStorage, clé « rsn-lang », la même que le bottin) et « ?lang=en » ou
// « ?lang=fr » dans l'adresse le force. La langue courante vaut 'fr' tant que la page ne l'a pas
// amorcée : le serveur et le panneau d'administration, qui ne l'amorcent jamais, restent en français.
const LANGUES = ['fr', 'en'];
const CLE_LANGUE = 'rsn-lang';
let langueEnCours = 'fr';

function langueValide(valeur) { return LANGUES.includes(valeur) ? valeur : null; }
function langueCourante() { return langueEnCours; }
function definirLangue(langue) { langueEnCours = langueValide(langue) || 'fr'; return langueEnCours; }

// La langue retenue dans le navigateur, ou null (rien de retenu, valeur inconnue, stockage refusé).
function langueRetenue(stockage) {
  try { return langueValide(stockage.getItem(CLE_LANGUE)); } catch (err) { return null; }
}
function retenirLangue(langue, stockage) {
  try { stockage.setItem(CLE_LANGUE, langue); return true; } catch (err) { return false; }
}
// La langue demandée par l'adresse (« ?lang=en »), ou null ; toute autre valeur est ignorée.
function langueDeLAdresse(recherche) {
  try { return langueValide(new URLSearchParams(String(recherche || '')).get('lang')); } catch (err) { return null; }
}
// La langue d'une page à son arrivée : celle de l'adresse, qui est alors retenue ; sinon celle
// que le navigateur a retenue ; sinon le français. La langue du navigateur n'est pas regardée.
function lireLangue(recherche, stockage) {
  const demandee = langueDeLAdresse(recherche);
  if (demandee) { retenirLangue(demandee, stockage); return demandee; }
  return langueRetenue(stockage) || 'fr';
}
// L'adresse sans son « lang= » : après un changement de langue au bouton, l'adresse ne doit plus
// forcer l'ancienne langue au rechargement. Les autres paramètres restent tels quels.
function rechercheSansLangue(recherche) {
  const parametres = new URLSearchParams(String(recherche || ''));
  if (!parametres.has('lang')) return String(recherche || '');
  parametres.delete('lang');
  const reste = parametres.toString();
  return reste ? `?${reste}` : '';
}
// La langue qu'une page annonce au serveur ('en', sinon 'fr') : une valeur inconnue vaut le français.
function langueDemandee(valeur) { return valeur === 'en' ? 'en' : 'fr'; }
// Tris alphabétiques : selon la langue affichée.
function localeDeTri(langue) { return (langue || langueEnCours) === 'en' ? 'en' : 'fr'; }

// Jeu anglais : même forme que TEXTES pour toute la partie publique (tout sauf « panneau »).
// Un essai (tests/anglais.test.js) compare les deux jeux : une clé française sans clé anglaise le fait échouer.
const TEXTES_EN = {
  nomSite: 'RSN Resource Map',
  titre: 'Digital Health Resource Map',
  titreOnglet: (nom) => `${nom} | RSN Resource Map`,
  titreAccueil: 'Digital Health Resource Map | RSN',
  deuxPoints: ': ',
  langue: { code: 'FR', nom: 'Passer au français', attribut: 'fr' },
  reseau: 'Digital Health Network (RSN)',
  sousTitre: 'Datasets, catalogues, platforms, software and services open to teams in Quebec.',
  recherche: 'Search resources, topics, lead organizations…',
  rechercheNom: 'Search for a resource',
  effacerRecherche: 'Clear search',
  accueil: 'Back to the resource map home page',
  logo: 'RSN logo',
  siteReseau: 'Open the Digital Health Network website',
  siteBottin: 'Open the network member directory',
  theme: { sombre: 'Switch to dark mode', clair: 'Switch to light mode' },
  oui: 'Yes',
  filtres: {
    type: 'Type', modeAcces: 'Access type', porteur: 'Lead organization', etat: 'Status', portee: 'Scope', langue: 'Language', norme: 'Standards and formats',
    tous: 'All', effacer: 'Reset all', retirer: 'Remove', horsCarte: 'Online or outside Quebec',
  },
  selection: { titre: 'Current selection', recherche: 'Search', connexions: (nom) => `Connections for ${nom}` },
  // « Access: Open », « Access: not specified by the resource ».
  acces: (mode) => {
    const libelle = String(libelleDe('modeAcces', mode, 'en') || '');
    return `Access: ${/^not specified/i.test(libelle) ? libelle.charAt(0).toLowerCase() + libelle.slice(1) : libelle}`;
  },
  autresSujets: (n) => (n === 1 ? '1 more topic' : `${n} more topics`),
  autresPorteurs: (n) => (n === 1 ? '1 more lead organization' : `${n} more lead organizations`),
  typesCourts: { jeu: 'Dataset', catalogue: 'Catalogue', plateforme: 'Platform', logiciel: 'Software', service: 'Service', autre: 'Other' },
  typesAides: { jeu: 'Cohorts, biobanks', catalogue: 'Portals, repositories', plateforme: 'Computing, analysis, storage', logiciel: 'Tools, applications', service: 'Teams, help desks' },
  compte: (n) => (n === 0 ? 'No entries' : n === 1 ? '1 entry' : `${n} entries`),
  affichees: (n) => (n === 1 ? 'resource shown' : 'resources shown'),
  aucunResultat: 'No resources match this search.',
  aucunResultatAide: 'Try changing your search or filters.',
  indisponible: 'The data is not available at the moment.',
  chargement: 'Loading resources…',
  vues: { choisir: 'Choose the view', carte: 'Map', connexions: 'Connections', recentrer: 'Reset view' },
  carte: {
    titre: 'Map',
    surLaCarte: (n) => (n === 0 ? 'No resources on the map' : n === 1 ? '1 resource on the map' : `${n} resources on the map`),
    horsCarte: (n) => `Online or outside Quebec: ${n}`,
    horsCarteTitre: 'Online or outside Quebec',
    horsCarteAide: 'These resources are not placed on the map of Quebec.',
    horsCarteFermer: 'Close and return to the map',
    ressources: (n) => (n === 1 ? 'resource' : 'resources'),
    voirFiches: 'See the entries for this organization',
    indisponible: 'The map could not be loaded. Check your connection and reload the page.',
    aide: 'Each resource is placed at its lead organization.',
  },
  graphe: {
    titre: 'Connections',
    intro: 'Each dot is a resource. A line links two resources that share distinctive topics; the thicker the line, the closer they are. Click a dot to see what links it to the others.',
    aideBouton: 'How are connections calculated?',
    calcul: 'Calculating connections…',
    densite: 'Links: all ↔ strongest only',
    masquerIsoles: 'Hide resources with no links',
    compte: (n, l) => `${n} ${n === 1 ? 'resource' : 'resources'}, ${l} ${l === 1 ? 'connection' : 'connections'} shown`,
    sujetsCommuns: 'Shared topics',
    relieeA: (n) => (n === 1 ? 'Linked to 1 resource by shared topics' : `Linked to ${n} resources by shared topics`),
    sansLien: 'This resource shares no distinctive topic with any other.',
    fermerLiens: 'Close and return to the overview',
    relier: 'Link',
    modeRessources: 'Resource to resource',
    modeSujets: 'By topic',
    introSujets: 'Each label is a topic shared by at least five resources; each dot is a resource, attached to its topics. Click a topic or a dot to see what is attached to it.',
    compteSujets: (n, s, k) => `${n} ${n === 1 ? 'resource' : 'resources'}, ${s} ${s === 1 ? 'topic' : 'topics'}${k ? `; ${k} with none of these topics` : ''}`,
    ressourcesDuSujet: (n) => (n === 1 ? '1 resource covers this topic' : `${n} resources cover this topic`),
    porteSur: (n) => (n === 1 ? 'Covers 1 of these topics' : `Covers ${n} of these topics`),
    vide: 'No links between the resources shown.',
    indisponible: 'The graph could not be loaded. Check your connection and reload the page.',
    aide: 'Two resources are linked when they share distinctive topics.',
  },
  aide: {
    titre: 'How are connections calculated?',
    chapeau: 'No artificial intelligence is involved: this is a deterministic calculation, run in your browser from the topics listed in the entries.',
    sections: [
      ['Where the topics come from', 'From the topics (keywords) of each entry, plus its standards and formats. A topic is taken as a whole: “magnetic resonance imaging” counts as a single expression. A dictionary matches French and English, so that “intelligence artificielle” and “artificial intelligence” count as the same topic.'],
      ['Which topics count', 'A topic found in more than 20% of entries does not set any resource apart; a topic found in a single entry cannot link it to anything. These topics are ignored. Among the others, a rare topic weighs more than a common one.'],
      ['Which links are shown', 'Links above the slider threshold, then the 4 closest neighbours of each resource, with a maximum of 10 links per resource to avoid unreadable star shapes. Line thickness follows the score.'],
      ['Reading the graph', 'Click a dot to see what links it to the others. “By topic” shows the topics shared by at least five resources.'],
      ['The ●●● under “Similar resources”', '●●● strong similarity, several rare topics in common. ●●○ moderate. ●○○ weak. The ranking follows the score, not the number of topics.'],
      ['Limits', 'An entry with few topics, or very general ones, will have few links: the quality of the graph depends on how precise the topics listed in the entries are.'],
    ],
  },
  contribuer: {
    titreNouvelle: 'Suggest a resource',
    titreModification: (nom) => `Edit the entry: ${nom}`,
    intro: 'Your suggestion will be reviewed by a member of the team before it is published.',
    regle: 'The resource map lists digital health resources: datasets, catalogues, platforms, software and services. It does not list funding agencies or coordinating bodies.',
    dejaEnAttente: 'Another suggestion is already pending for this entry. You can still send yours: the reviewer will see both.',
    etapes: { type: 'Type', commun: 'The essentials', propre: 'Details', rsn: 'The resource' },
    etape: (n, total) => `Step ${n} of ${total}`,
    questionType: 'What type of resource is it?',
    exemples: 'For example',
    types: {
      jeu: { definition: 'A specific collection of data or samples.', exemples: ['CARTaGENE', 'a birth cohort'] },
      catalogue: { definition: 'Several datasets listed or held in one place.', exemples: ['a data portal', 'a hospital data lake'] },
      plateforme: { definition: 'An environment for computing, storing or analyzing.', exemples: ['a secure analysis environment', 'a computing cluster'] },
      logiciel: { definition: 'Something you install or use.', exemples: ['an image analysis tool', 'a patient app'] },
      service: { definition: 'A team you send a request to.', exemples: ['a data access office', 'a biostatistics team'] },
    },
    rsnTitre: 'I would rather have the RSN team fill in the entry',
    rsnAide: 'Give us the name of the resource, its website and a few words: we will take care of the rest.',
    rsnRetour: 'On second thought, I will fill in the entry myself',
    groupes: {
      identite: 'The resource', liens: 'Where to find it', porteur: 'Who leads it', acces: 'How to access it',
      portee: 'Scope and languages', sujets: 'Topics, standards and tools', contact: 'Who to contact',
      donnees: 'The data', logiciel: 'The software',
    },
    champs: {
      typePrincipal: { libelle: 'Main type' },
      secondType: { libelle: 'Secondary type', aide: 'Only if the resource is also something else.' },
      nom: { libelle: 'Name of the resource' },
      autresNoms: { libelle: 'Acronym and other names', aide: 'Acronym, former name, name in French.' },
      phrase: { libelle: 'In one sentence', aide: 'What the resource lets you do, in 300 characters or fewer.' },
      description: { libelle: 'Description', aide: 'A few paragraphs, in plain language.' },
      lien: { libelle: 'Main link', aide: 'The website of the resource, starting with https://' },
      autresLiens: { libelle: 'Other links', aide: 'One link per line: documentation, publication, tutorial.' },
      porteurs: { libelle: 'Led by', aide: 'The institution or organization responsible. Choose from the list or add one.' },
      modesAcces: { libelle: 'Access type' },
      commentAcceder: { libelle: 'How to access it', aide: 'The link to the page that explains how to get access or apply.' },
      frais: { libelle: 'Fees' },
      reserveA: { libelle: 'Restricted to', aide: 'If access is limited to certain people.' },
      environnementSecurise: { libelle: 'The data is accessed in a secure environment' },
      portee: { libelle: 'Scope' },
      langues: { libelle: 'Languages' },
      motsCles: { libelle: 'Keywords', aide: 'The topics covered. Choose from the list or add your own.' },
      normes: { libelle: 'Standards and formats', aide: 'For example HL7 FHIR, OMOP CDM, DICOM, BIDS.' },
      outils: { libelle: 'Tools and environments', aide: 'For example REDCap, Docker, R.' },
      financePar: { libelle: 'Funded by' },
      doi: { libelle: 'DOI', aide: 'In the form https://doi.org/…' },
      contact: { libelle: 'Contact email', aide: 'A public address, shown on the entry.' },
      responsable: { libelle: 'Contact person', aide: 'The name of the person in charge of the resource, shown on the entry.' },
      profilResponsable: { libelle: 'Profile of the contact person', aide: 'A link to their university profile or member directory page. Their name will link to it.' },
      logo: { libelle: 'Logo', aide: 'Upload an image, or give its web address.' },
      population: { libelle: 'Population', aide: 'Who the data describes.' },
      periode: { libelle: 'Period covered', aide: 'For example 2009 to present.' },
      typesDonnees: { libelle: 'Data types' },
      collecte: { libelle: 'Data collection' },
      jumelage: { libelle: 'The data can be linked to other sources' },
      dictionnaire: { libelle: 'Data dictionary or detailed catalogue', aide: 'The link to the list of variables.' },
      depotCode: { libelle: 'Code repository', aide: 'For example a GitHub address.' },
      licence: { libelle: 'Licence', aide: 'For example MIT, GPL-3.0.' },
    },
    rsnDescription: { libelle: 'A few words about the resource', aide: 'What it is, who it is for.' },
    logoChoisir: 'Choose an image', logoChanger: 'Change image', logoRetirer: 'Remove',
    logoFormats: 'PNG, JPEG, WebP or SVG, 2 MB maximum.',
    logoOu: 'or its address:',
    logoTropGros: 'The image is larger than 2 MB. Choose a smaller file.',
    logoIllisible: 'The image could not be read. Choose another file.',
    logoPerdu: 'After the page is reloaded, the image must be chosen again.',
    choisir: 'Choose…',
    ajouter: 'Add',
    indiceListe: 'Type, then press Enter',
    retirer: (valeur) => `Remove ${valeur}`,
    nouveauPorteur: (nom) => `“${nom}” is not yet in the resource map. Its mailing address, so that we can place it on the map:`,
    obligatoire: 'required',
    vousTitre: 'About you',
    nomProposant: { libelle: 'Your name', aide: 'Optional. Seen only by the team, never shown on the site.' },
    lienQuestion: 'What is your connection to this resource?',
    liens: { responsable: 'I am in charge of it', 'jy-travaille': 'I work on it', aucun: 'None' },
    conditions: 'I confirm that this information is public and accurate to the best of my knowledge, and I agree to its publication in the RSN resource map after review.',
    fermees: 'Contributions are closed for the time being. Thank you for your interest: please check back a little later.',
    indisponibles: 'Contributions are temporarily unavailable. Please try again in a few minutes.',
    precedent: 'Back', suivant: 'Continue', envoyer: 'Send suggestion', envoiEnCours: 'Sending…',
    erreursEnHaut: 'Some fields need to be corrected before you continue.',
    aucunChangement: 'You have not changed anything yet.',
    indisponible: 'The service is unavailable at the moment. What you entered has been kept in this browser: please try again in a few minutes.',
    merciTitre: 'Thank you, your suggestion has been sent',
    merci: 'A member of the team will review it. You will receive an email as soon as a decision is made.',
    merciApprouvee: 'Your suggestion has been approved. The change will appear on the site within a few minutes.',
    retourCarte: 'Back to the resource map',
    piege: 'Leave this field empty',
    lienTitre: 'Receive a link by email',
    lienIntro: 'To suggest a resource, enter your email address: we will send you a link to the form.',
    lienExpire: 'This link is no longer valid: it lasts 24 hours and can be used only once. Request a new one. What you entered has been kept in this browser.',
    ficheIntrouvable: 'This entry is no longer in the resource map.',
    courriel: 'Your email address',
    recevoir: 'Send me the link',
    lienEnvoye: 'If this address is valid, a link has just been sent to you. It is valid for 24 hours.',
    chargement: 'Loading…',
    courrielInvalide: 'This email address is not in the right format.',
    question: 'Have a question? Write to us at',
    adresseQuestions: 'rsn.gestion@rimuhc.ca',
  },
  portrait: {
    titre: 'The resource map at a glance',
    ressources: (n) => (n === 1 ? 'resource' : 'resources'),
    porteurs: (n) => (n === 1 ? 'lead organization' : 'lead organizations'),
    voir: 'See the resource map at a glance',
    deplier: 'Expand statistics', replier: 'Collapse',
    types: 'Resource types', typesAide: 'Main type of each entry',
    sujets: 'Main topics', sujetsAide: 'Number of entries',
    porteursTitre: 'Main lead organizations', porteursAide: 'Number of entries',
    normesTitre: 'Main standards', normesAide: 'Number of entries',
    pourcent: (x) => `${Math.round(x)}%`,
  },
  suggestions: { sujets: 'Topics', porteurs: 'Lead organizations', ressources: 'Resources' },
  liste: {
    titre: 'Resources',
    compte: (n, total) => (n === total ? (n === 1 ? '1 resource' : `${n} resources`) : `${n} of ${total}`),
    trier: 'Sort', triPropose: 'Suggested order', triNom: 'Name (A to Z)', triType: 'Type',
    precedent: 'Previous', suivant: 'Next', pages: 'List pages', page: (n) => `Page ${n}`,
    voirFiche: 'View entry', voirConnexions: 'See its connections',
  },
  fiche: {
    fermer: 'Close',
    acces: 'Access',
    modeAcces: 'Access type',
    commentAcceder: 'How to access it',
    frais: 'Fees',
    environnementSecurise: 'Secure environment',
    environnementSecuriseOui: 'The data is accessed in a secure environment, without downloading.',
    reserveA: 'Restricted to',
    visiter: 'Visit the website',
    autresLiens: 'Other links',
    contact: 'Contact',
    responsable: 'Contact person',
    portePar: 'Led by',
    autresNoms: 'Also known as',
    detailsJeu: 'The dataset',
    population: 'Population',
    periode: 'Period covered',
    typesDonnees: 'Data types',
    collecte: 'Data collection',
    jumelage: 'Can be linked to other data',
    dictionnaire: 'Data dictionary or detailed catalogue',
    detailsLogiciel: 'The code',
    depotCode: 'Code repository',
    licence: 'Licence',
    enBref: 'At a glance',
    financePar: 'Funded by',
    doi: 'DOI',
    normes: 'Standards and formats',
    outils: 'Tools and environments',
    portee: 'Scope',
    langues: 'Languages',
    liens: 'Related resources',
    motsCles: 'Topics',
    etat: 'Status',
    verifieeLe: 'Entry verified on',
    nonConfirmee: 'Entry prepared by the RSN team from public sources.',
    introuvable: 'This resource does not exist or is no longer in the resource map.',
    retour: 'See all resources',
    copierLien: 'Copy link', lienCopie: 'Link copied',
    proches: 'Similar resources',
    sujetsCommuns: (n) => (n === 1 ? '1 shared topic' : `${n} shared topics`),
    force: { forte: 'Strong similarity', moyenne: 'Moderate similarity', faible: 'Weak similarity' },
  },
  proposer: {
    ressource: 'Suggest a resource',
    court: 'Suggest',
    ressourceTitre: 'Suggest a resource to add to the resource map',
    modification: 'Suggest an edit',
    modifier: 'Edit',
    titreModification: (nom) => `Suggest an edit: ${nom}`,
    explicationRessource: 'Enter your email address to receive the link to the form. A member of the team reviews every suggestion before it is published.',
    explicationModification: 'Enter your email address to receive the link to the form, pre-filled with this entry. A member of the team reviews every suggestion before it is published.',
    courriel: 'Your email address',
    exemple: 'your.email@institution.ca',
    envoyer: 'Send me the link',
    envoi: 'Sending…',
    envoye: 'If the address is valid, a link has just been sent to you. It is valid for 24 hours.',
    adresseInvalide: 'This email address is not in the right format.',
    echec: 'The link could not be sent. Please try again in a moment.',
    aide: 'Have a question? Write to us at ',
    contact: 'rsn.gestion@rimuhc.ca',
    fermer: 'Close',
  },
  pied: {
    financement: 'Funded by the Fonds de recherche du Québec, Health sector',
    liens: 'Network links',
    bottin: 'Member directory',
    confidentialite: 'Privacy policy',
    code: 'Source code',
    codeTitre: 'View the source code of the resource map on GitHub',
  },
  serveur: {
    introuvable: 'Not found.',
    methode: 'Method not allowed.',
    refusee: 'Request refused.',
    illisible: 'The request could not be read.',
    courrielInvalide: 'This email address is not in the right format.',
    lienExpire: 'This link is no longer valid.',
    ficheIntrouvable: 'This entry is no longer in the resource map.',
    conditions: 'Please accept the contribution terms.',
    aucunChangement: 'You have not changed anything.',
    indisponible: 'The service is unavailable at the moment. Please try again in a few minutes.',
    image: {
      absente: 'The image could not be read. Choose another file.',
      tropGrosse: 'The image is larger than 2 MB. Choose a smaller file.',
      format: 'This file is not a PNG, JPEG, WebP or SVG image.',
      svgActif: 'This SVG file contains code, external links or elements that we do not accept. Export it as a plain SVG or as a PNG.',
      svgTropGros: 'An SVG logo cannot be larger than 500 KB. Export it as a PNG.',
    },
  },
};

// Les valeurs des listes restent en français dans les données et servent toujours de clés
// (filtres, couleurs, logique, data-valeur). Seul le libellé affiché est traduit, par ces tables.
// Une valeur absente d'une table s'affiche en français.
const LIBELLES_EN = {
  type: {
    'Jeu de données, cohorte ou biobanque': 'Dataset, cohort or biobank',
    // L'écriture de Notion, qui refuse les virgules dans une option.
    'Jeu de données ou cohorte ou biobanque': 'Dataset, cohort or biobank',
    'Catalogue ou entrepôt de données': 'Data catalogue or repository',
    'Plateforme ou infrastructure': 'Platform or infrastructure',
    'Logiciel ou application': 'Software or application',
    'Service ou accompagnement': 'Service or support',
    'Initiative ou regroupement': 'Initiative or consortium',
  },
  modeAcces: {
    'Ouvert': 'Open',
    'Sur inscription': 'Registration required',
    'Sur demande évaluée': 'Application required',
    'Réservé ou interne': 'Restricted or internal',
    'Non précisé par la ressource': 'Not specified by the resource',
    'Sans objet': 'Not applicable',
  },
  portee: { 'Une région': 'Regional', 'Le Québec': 'Quebec', 'Le Canada': 'Canada', 'International': 'International' },
  langue: { 'Français': 'French', 'Anglais': 'English' },
  etat: { 'Actif': 'Active', 'En développement': 'In development', 'Non confirmé': 'Unconfirmed', 'Archivé': 'Archived' },
  frais: { 'Oui': 'Yes', 'Non': 'No', 'Non précisé': 'Not specified' },
  collecte: { 'En cours': 'Ongoing', 'Terminée': 'Completed' },
  typesDonnees: {
    'imagerie': 'imaging', 'clinique': 'clinical', 'échantillons biologiques': 'biological samples', 'questionnaire': 'questionnaire',
    'administrative': 'administrative', 'tissus': 'tissue', 'génomique': 'genomic', 'environnementale': 'environmental',
  },
  // Natures des liens entre fiches (lib/fiches.js).
  nature: { 'fait partie de': 'is part of', 'repose sur': 'is built on', 'donne accès à': 'provides access to', 'remplace': 'replaces' },
};
// Un filtre ou un champ du formulaire, et la table qui traduit ses valeurs.
const TABLE_DE = { typePrincipal: 'type', secondType: 'type', modesAcces: 'modeAcces', langues: 'langue' };

// Le libellé à afficher pour une valeur de liste, dans la langue demandée (par défaut, la langue courante).
// genre : le nom d'une table (« type », « etat »…), d'un filtre ou d'un champ du formulaire.
function libelleDe(genre, valeur, langue) {
  if ((langue || langueEnCours) !== 'en' || typeof valeur !== 'string') return valeur;
  const table = LIBELLES_EN[TABLE_DE[genre] || genre];
  return table && Object.prototype.hasOwnProperty.call(table, valeur) ? table[valeur] : valeur;
}

// Le jeu anglais complet : chaque clé absente de TEXTES_EN retombe sur le français.
function completer(francais, anglais) {
  const sortie = {};
  for (const cle of Object.keys(francais)) {
    const fr = francais[cle];
    const present = anglais && Object.prototype.hasOwnProperty.call(anglais, cle);
    const en = present ? anglais[cle] : undefined;
    const objet = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
    if (objet(fr)) sortie[cle] = objet(en) ? completer(fr, en) : fr;
    else sortie[cle] = present && typeof en === typeof fr && Array.isArray(en) === Array.isArray(fr) ? en : fr;
  }
  return sortie;
}
const JEUX = { fr: TEXTES, en: completer(TEXTES, TEXTES_EN) };

// Les textes de l'interface dans une langue ('fr' ou 'en') ; sans argument, dans la langue courante.
function textes(langue) { return JEUX[langueValide(langue) || langueEnCours]; }

// Le texte d'une clé écrite « chemin.de.la.cle », ou null si ce n'est pas une chaîne.
function texteDe(chemin, langue) {
  const valeur = String(chemin || '').split('.').reduce((o, cle) => (o && o[cle] !== undefined ? o[cle] : undefined), textes(langue));
  return typeof valeur === 'string' ? valeur : null;
}

// ─── Dans la page ───
// Un élément marqué data-texte="chemin.de.la.cle" reçoit le texte de la langue courante ;
// data-texte-aria, data-texte-titre, data-texte-indice et data-texte-alt remplissent un attribut.
// L'attribut lang de la page suit la langue.
function poserTextes(page) {
  const attributs = { texteAria: 'aria-label', texteTitre: 'title', texteIndice: 'placeholder', texteAlt: 'alt' };
  page.documentElement.lang = langueEnCours;
  page.querySelectorAll('[data-texte]').forEach((el) => { const t = texteDe(el.dataset.texte); if (t !== null) el.textContent = t; });
  for (const [donnee, attribut] of Object.entries(attributs)) {
    page.querySelectorAll(`[data-${donnee.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase())}]`).forEach((el) => {
      const t = texteDe(el.dataset[donnee]);
      if (t !== null) el.setAttribute(attribut, t);
    });
  }
  majBoutonLangue(page);
}
// Le bouton de langue montre la langue vers laquelle on va (« EN » sur la page française), comme le
// bottin. Son libellé pour les lecteurs d'écran est écrit dans cette langue, avec l'attribut lang.
// Deux boutons au plus : celui du bandeau, et celui de la fenêtre de fiche (le bandeau est inerte sous elle).
function majBoutonLangue(page) {
  const T = textes().langue;
  for (const [idBouton, idCode] of [['boutonLangue', 'codeLangue'], ['langueFiche', 'codeLangueFiche']]) {
    const bouton = page.getElementById(idBouton);
    if (!bouton) continue;
    bouton.setAttribute('lang', T.attribut);
    bouton.setAttribute('aria-label', T.nom);
    bouton.title = T.nom;
    const code = page.getElementById(idCode);
    if (code) code.textContent = T.code;
  }
}
// La langue de la page à son arrivée : lue dans l'adresse et le navigateur, puis rendue courante.
function amorcerLangue(fenetre) {
  let stockage = null;
  try { stockage = fenetre.localStorage; } catch (err) { /* stockage refusé : le français, ou la langue de l'adresse */ }
  return definirLangue(lireLangue(fenetre.location.search, stockage));
}
// Change la langue courante au bouton : elle est retenue, et l'adresse ne force plus l'ancienne.
function changerDeLangue(fenetre, langue) {
  const nouvelle = definirLangue(langue);
  try { retenirLangue(nouvelle, fenetre.localStorage); } catch (err) { /* stockage refusé : le choix vaut pour cette visite */ }
  try {
    const recherche = rechercheSansLangue(fenetre.location.search);
    if (recherche !== fenetre.location.search) fenetre.history.replaceState(fenetre.history.state, '', fenetre.location.pathname + recherche + fenetre.location.hash);
  } catch (err) { /* adresse inchangée */ }
  return nouvelle;
}
// Au retour sur une page gardée par le navigateur (bouton Précédent), la langue a pu changer sur
// une autre page : celle que le navigateur a retenue, ou null s'il n'y a rien à changer.
function langueAReprendre(fenetre) {
  let retenue = null;
  try { retenue = langueRetenue(fenetre.localStorage); } catch (err) { /* stockage refusé */ }
  return retenue && retenue !== langueEnCours ? retenue : null;
}

function echapper(texte) {
  return String(texte === null || texte === undefined ? '' : texte)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

// Une adresse web n'est utilisée que si elle commence par http:// ou https://.
function adresseSure(valeur) {
  const v = String(valeur || '').trim();
  return /^https?:\/\//i.test(v) ? v : null;
}

// Adresse d'un logo : une copie servie par le site (/logos/…) ou une adresse http(s).
function adresseLogo(valeur) {
  const v = String(valeur || '').trim();
  if (/^\/logos\/[a-f0-9]{16}\.[a-z]{3,4}$/.test(v) || /^\/api\/logo\?adresse=[a-z0-9-]{1,200}&v=[a-f0-9]{10}$/.test(v)) return v;
  return adresseSure(v);
}

// Cadre approximatif du Québec : une ressource placée en dehors rejoint le
// groupe « En ligne ou hors Québec ».
const CADRE_QUEBEC = { latMin: 44, latMax: 63, lonMin: -80, lonMax: -57 };
function surLaCarte(fiche) {
  const l = fiche && fiche.lieu;
  if (!l || typeof l.latitude !== 'number' || typeof l.longitude !== 'number') return false;
  return l.latitude >= CADRE_QUEBEC.latMin && l.latitude <= CADRE_QUEBEC.latMax
    && l.longitude >= CADRE_QUEBEC.lonMin && l.longitude <= CADRE_QUEBEC.lonMax;
}

// Un filtre accepte une valeur seule ou une liste de valeurs (choix multiples).
function enListe(v) { return Array.isArray(v) ? v.filter(Boolean) : (v ? [v] : []); }

// Filtres seuls (la recherche floue est faite à part). Dans un même filtre,
// une valeur cochée suffit ; les filtres se combinent entre eux.
function filtrer(ressources, filtres) {
  const f = filtres || {};
  const types = enListe(f.type), modes = enListe(f.modeAcces), porteurs = enListe(f.porteur), etats = enListe(f.etat);
  const portees = enListe(f.portee), langues = enListe(f.langue), normes = enListe(f.norme);
  return (ressources || []).filter((r) => {
    if (types.length && !types.includes(r.typePrincipal) && !types.includes(r.secondType)) return false;
    if (modes.length && !(r.modesAcces || []).some((m) => modes.includes(m))) return false;
    if (porteurs.length && !(r.porteurs || []).some((p) => porteurs.includes(p.nom))) return false;
    if (etats.length && !etats.includes(r.etat)) return false;
    if (portees.length && !portees.includes(r.portee)) return false;
    if (langues.length && !(r.langues || []).some((l) => langues.includes(l))) return false;
    if (normes.length && !(r.normes || []).some((n) => normes.includes(n))) return false;
    if (f.horsCarte && surLaCarte(r)) return false;
    return true;
  });
}

// Les filtres à choix multiples, dans l'ordre de la barre.
const CLES_FILTRE = ['type', 'modeAcces', 'porteur', 'etat', 'portee', 'langue', 'norme'];

function filtresActifs(filtres) {
  const f = filtres || {};
  return !!(CLES_FILTRE.some((cle) => enListe(f[cle]).length) || f.horsCarte);
}

// Valeurs de chaque filtre avec le nombre de fiches, de la plus fréquente à la moins fréquente.
function comptesDeFiltre(ressources) {
  const comptes = {};
  for (const cle of CLES_FILTRE) comptes[cle] = new Map();
  const ajouter = (m, v) => { if (v) m.set(v, (m.get(v) || 0) + 1); };
  for (const r of ressources || []) {
    for (const t of new Set([r.typePrincipal, r.secondType])) ajouter(comptes.type, t);
    for (const m of new Set(r.modesAcces || [])) ajouter(comptes.modeAcces, m);
    for (const p of new Set((r.porteurs || []).map((x) => x.nom))) ajouter(comptes.porteur, p);
    ajouter(comptes.etat, r.etat);
    ajouter(comptes.portee, r.portee);
    for (const l of new Set(r.langues || [])) ajouter(comptes.langue, l);
    for (const n of new Set(r.normes || [])) ajouter(comptes.norme, n);
  }
  const trier = (m) => [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'fr')).map(([valeur, nombre]) => ({ valeur, nombre }));
  return Object.fromEntries(CLES_FILTRE.map((cle) => [cle, trier(comptes[cle])]));
}

function valeursDeFiltre(ressources) {
  const c = comptesDeFiltre(ressources);
  const trier = (liste) => liste.map((x) => x.valeur).sort((a, b) => a.localeCompare(b, 'fr'));
  return Object.fromEntries(CLES_FILTRE.map((cle) => [cle, trier(c[cle])]));
}

// Initiales d'un nom, pour la pastille affichée quand la ressource n'a pas de logo.
// Plusieurs mots : l'initiale des deux premiers mots porteurs de sens.
// Un seul mot : ses deux premières majuscules, sinon ses deux premières lettres.
const PETITS_MOTS = new Set(['de', 'du', 'des', 'la', 'le', 'les', 'l', 'd', 'et', 'en', 'sur', 'pour', 'au', 'aux', 'a', 'à', 'of', 'the', 'for', 'and', 'in', 'on']);
function initiales(nom) {
  const mots = String(nom || '').split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  const pleins = mots.filter((m) => !PETITS_MOTS.has(m.toLowerCase()));
  const retenus = pleins.length ? pleins : mots;
  if (retenus.length === 0) return '?';
  if (retenus.length === 1) {
    const mot = retenus[0];
    const majuscules = mot.match(/\p{Lu}/gu) || [];
    return (majuscules.length >= 2 ? majuscules.slice(0, 2).join('') : mot.slice(0, 2)).toUpperCase();
  }
  return (retenus[0].charAt(0) + retenus[1].charAt(0)).toUpperCase();
}

// Nom court d'un porteur : le sigle entre parenthèses à la fin, s'il y en a un.
function nomCourt(porteur) {
  const nom = String(porteur || '').trim();
  const m = /\(([^()\s]{2,12})\)\s*$/.exec(nom);
  return m && /^[\p{Lu}\p{N}][\p{L}\p{N}-]*$/u.test(m[1]) && /\p{Lu}.*\p{Lu}/u.test(m[1]) ? m[1] : nom;
}

// « libellé : adresse ; libellé : adresse » → [{ libelle, adresse }].
// L'adresse vaut null quand elle n'est pas en http(s) : le texte reste affiché, sans lien.
function decouperAutresLiens(texte) {
  return String(texte || '').split(/\s+;\s*|;\s+|\n+/).map((morceau) => morceau.trim().replace(/;$/, '').trim()).filter(Boolean).map((morceau) => {
    const m = /^(.*?)\s*:\s*(https?:\/\/\S+)$/i.exec(morceau);
    if (m && m[1]) return { libelle: m[1], adresse: adresseSure(m[2]) };
    if (adresseSure(morceau) && !/\s/.test(morceau)) return { libelle: morceau, adresse: morceau };
    return { libelle: morceau, adresse: null };
  });
}

const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const MOIS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
// « 2026-11-24 » → « 24 novembre 2026 », ou « November 24, 2026 » en anglais, sans passer par un fuseau horaire.
// Sans langue donnée : la langue courante.
function dateLongue(iso, langue) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || ''));
  if (!m || !MOIS[Number(m[2]) - 1]) return '';
  const jour = Number(m[3]);
  if ((langue || langueEnCours) === 'en') return `${MOIS_EN[Number(m[2]) - 1]} ${jour}, ${m[1]}`;
  return `${jour === 1 ? '1er' : jour} ${MOIS[Number(m[2]) - 1]} ${m[1]}`;
}

// Classe de couleur d'un type (cinq types).
const CLES_TYPE = {
  'Jeu de données, cohorte ou biobanque': 'jeu',
  'Catalogue ou entrepôt de données': 'catalogue',
  'Plateforme ou infrastructure': 'plateforme',
  'Logiciel ou application': 'logiciel',
  'Service ou accompagnement': 'service',
};
function cleType(type) { return CLES_TYPE[type] || 'autre'; }

// Icônes des types : tracés au trait dans une grille de 24, les mêmes pour la page (SVG) et pour le graphe (dessin).
const rond = (cx, cy, r) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
const cadre = (x, y, l, h, r) => `M${x + r} ${y}h${l - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(l - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}z`;
const TRACES_ICONES = {
  // Un cylindre : une collection de données.
  jeu: ['M5 6a7 3 0 1 0 14 0a7 3 0 1 0-14 0', 'M5 6v6c0 1.66 3.13 3 7 3s7-1.34 7-3V6', 'M5 12v6c0 1.66 3.13 3 7 3s7-1.34 7-3v-6'],
  // Quatre cases : plusieurs jeux recensés au même endroit.
  catalogue: [cadre(4, 4, 6.5, 6.5, 1.5), cadre(13.5, 4, 6.5, 6.5, 1.5), cadre(4, 13.5, 6.5, 6.5, 1.5), cadre(13.5, 13.5, 6.5, 6.5, 1.5)],
  // Deux serveurs : un environnement où l'on calcule et stocke.
  plateforme: [cadre(4, 4, 16, 6.5, 1.5), cadre(4, 13.5, 16, 6.5, 1.5), 'M8 7.25h.01M8 16.75h.01M12 7.25h4M12 16.75h4'],
  // Des chevrons de code : quelque chose qu'on installe ou qu'on utilise.
  logiciel: ['M8 7l-5 5 5 5', 'M16 7l5 5-5 5', 'M13.5 5l-3 14'],
  // Une bouée : une équipe à qui l'on fait une demande.
  service: [rond(12, 12, 9), rond(12, 12, 3.5), 'M5.6 5.6l3.9 3.9M14.5 14.5l3.9 3.9M18.4 5.6l-3.9 3.9M9.5 14.5l-3.9 3.9'],
  autre: [rond(12, 12, 4)],
};
function iconeType(cle) {
  const traces = TRACES_ICONES[cle] || TRACES_ICONES.autre;
  return `<svg class="icone-type" viewBox="0 0 24 24" aria-hidden="true">${traces.map((d) => `<path d="${d}"/>`).join('')}</svg>`;
}
// L'icône dans un rond de la couleur du type (la classe type-… est portée par un parent).
function puceType(cle) { return `<span class="puce-type">${iconeType(cle)}</span>`; }

// Classe de couleur d'un mode d'accès : une teinte par mode, la même sur les cartes et dans la fiche.
const CLES_ACCES = { 'Ouvert': 'ouvert', 'Sur inscription': 'inscription', 'Sur demande évaluée': 'demande', 'Réservé ou interne': 'reserve' };
function cleAcces(mode) { return CLES_ACCES[mode] || 'neutre'; }

// Classe de couleur d'un état.
const CLES_ETAT = { 'Actif': 'actif', 'En développement': 'developpement', 'Non confirmé': 'non-confirme', 'Archivé': 'archive' };
function cleEtat(etat) { return CLES_ETAT[etat] || 'autre'; }

const api = { TEXTES_EN, LIBELLES_EN, LANGUES, CLE_LANGUE, textes, texteDe, libelleDe, langueCourante, definirLangue, langueValide, langueRetenue, retenirLangue, langueDeLAdresse, lireLangue, rechercheSansLangue, langueDemandee, localeDeTri, poserTextes, majBoutonLangue, amorcerLangue, changerDeLangue, langueAReprendre, CLES_FILTRE, adresseLogo, cleAcces, CLES_ACCES, cleEtat, CLES_ETAT, TEXTES, echapper, adresseSure, surLaCarte, filtrer, filtresActifs, enListe, comptesDeFiltre, valeursDeFiltre, initiales, nomCourt, decouperAutresLiens, dateLongue, cleType, CLES_TYPE, CADRE_QUEBEC, TRACES_ICONES, iconeType, puceType };
if (typeof module !== 'undefined' && module.exports) module.exports = api;
else Object.assign(racine, api);
})(typeof window !== 'undefined' ? window : globalThis);
