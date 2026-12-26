export type Lang = 'en' | 'nl' | 'fr' | 'de';

export type ReportInfo = { link: string; names: string; added: string; video: boolean; studio: boolean; closed: boolean };

const en = {
  demo: 'DEMO', daysLeft: (n: number) => `${n} ${n === 1 ? 'day' : 'days'} left`,
  back: 'Back', cancel: 'Cancel', done: 'Done', close: 'Close', next: 'Next', prev: 'Previous', loading: 'One moment…',
  // guest
  welcome: 'Welcome to our wedding gallery', pin: 'PIN from the card', email: 'Your email',
  rules: "I won't post private photos on social media", openGallery: 'Open gallery',
  coupleIn: 'For the couple', coupleCode: 'Your 8-number code', whatToDo: 'What would you like to do?',
  view: 'View photos and video', add: 'Add my photos', gallery: 'Gallery', all: 'All', studio: 'Studio', guests: 'Guests',
  private: 'Private', okShare: 'OK to share', open: 'Open', hiddenTag: 'Hidden from guests', fromGuest: 'From a guest', video: 'Video',
  privateNote: "Private. You can look at it here, but please don't post it.", openNote: 'The couple is happy for you to share this one.', guestNote: 'Added by a guest.',
  save: 'Save to my phone', paused: 'Downloads are stopped by the studio. You can still look.', nothing: 'Nothing here yet.',
  addIntro: 'Choose photos or short videos from your phone. Everyone at the wedding will see them.', choose: 'Choose photos', addMore: 'Add more', seeGallery: 'See the gallery', thanks: 'Thank you!',
  added: (n: number) => (n === 1 ? '1 file is now in the gallery.' : `${n} files are now in the gallery.`), sending: 'Sending. Please keep this page open.',
  frozenTitle: 'Your access is frozen', frozenText: 'Please contact the studio.',
  closedTitle: 'The gallery is closed', closedText: 'The studio has hidden it for now. Please try again later.',
  overTitle: 'This demo has ended', overText: 'Please contact the studio.', missingTitle: 'Gallery not found', missingText: 'Please check the QR code or the link.',
  // couple
  ask: 'Can guests share your photos and video?', askNote: 'Private can only be looked at in the gallery. You can change this at any time.', photos: 'Photos', openWarn: 'With Open, guests can save real files and post them. You can go back to Private, but copies they already saved can’t be locked.',
  saveGo: 'Save and continue', saveChoice: 'Save', saved: 'Saved.', download: 'Download', privacy: 'Privacy', tapPhoto: 'Tap a photo to hide, share or report it.', hide: 'Hide from guests', show: 'Show to guests again',
  letShare: 'Let guests share this one', makePrivate: 'Make this one Private', report: 'Report a bad post', reportNote: 'Paste the link from TikTok or Instagram. The photo will be hidden from guests, and the studio will see your report.',
  link: 'Link to the post', sendReport: 'Send to the studio', reportSent: 'Report sent', reportSentText: 'The photo is now hidden from guests.', filesNote: 'Your files, one by one.', promo: 'The studio may show our photos on its website and Instagram', socialOff: 'The studio has set everything to Private.',
  // studio look
  presents: (n: string) => `${n} presents`, heroNote: "Your private room for wedding films and photos.", privateGallery: "Private wedding gallery", videosN: "Videos", film: "Wedding film", watch: "Watch", admin: "Studio admin", ready: "Ready", stoppedChip: "Stopped", active: "Active",
  // removal and reports
  guestPhotos: "Guest photos", removeMe: "Remove me from this photo", removeAsk: "Hide this photo from everyone?", removeNote: "Use this if you are in the photo and don't want it here. It is hidden from guests right away. The couple and the studio will see your request and your email.", removeYes: "Yes, hide it", removeDone: "The photo is now hidden from guests.", reqTitle: "Someone asked to be removed from this photo", keepHidden: "Keep hidden", showAgain: "Show again", repTextTitle: "Now report it to the network", repTextNote: "Only TikTok or Instagram can take the post down. Copy this text, add what is wrong with the post, and send it with one of these forms. You can also use Share > Report in the app.", copyText: "Copy the text", tiktokForm: "TikTok form", instaForm: "Instagram form", proofTip: "First take screenshots of the post, the account name and the comments. If there are threats, blackmail or sexual images, contact the police.",
  reportText: (o: ReportInfo) => `Hello,\n\nPlease remove this post: ${o.link}\n\nIt uses a ${o.video ? 'video' : 'photo'} from the wedding of ${o.names}. ${o.studio ? 'Our studio made it and did not allow this use' : 'We are in it and did not agree to this use'}.${o.closed ? ' It comes from a private gallery, where guests agree not to post private photos.' : ''}\n\nWhat is wrong with the post: [describe it, for example an insulting caption or comments]\n\nIt was added to the gallery on ${o.added}. We can send the original as proof.\n\nPlease also remove copies of this post.\n\n[Your full name]`,
  // who may use a file
  askWho: 'Who can see your photos and video?', us: "Only us", usNote: "Guests can’t see them.", privateDesc: "Guests can look, but not save.", openDesc: "Guests can save and share them.", pickBoth: "Please choose for both photos and video.", soon: "The studio’s photos are coming soon.", notYetUs: "Not chosen yet, so guests can’t see the studio’s files", askNew: "You can change this at any time.", whoOne: "Who can use this one?",
  // team
  teamLogin: 'Studio login', password: 'Password', signIn: 'Sign in', signOut: 'Sign out', newWedding: 'New wedding', names: 'Names of the couple', date: 'Wedding date', create: 'Create QR and PIN',
  stop: 'Stop downloads', allow: 'Allow downloads', stoppedNow: 'Downloads are stopped for everyone. Guests can still look at the gallery.', guestLink: 'Copy guest link', coupleLink: 'Copy couple link', copied: 'Copied', qrSave: 'Save QR', code: 'Couple’s code',
  upload: 'Upload', drop: 'Drop photos and videos here', dropNote: 'or press to choose. JPG, PNG, MP4 or MOV.', social: 'The couple may open files for social media', hideAll: 'Hide the whole gallery from guests',
  protection: 'Protection', nobody: 'Nobody has opened this gallery yet. Guests appear here after they scan the QR.', freeze: 'Freeze', unfreeze: 'Unfreeze', frozen: 'Frozen', guestInfo: (s: number, a: number) => `Saved ${s}, added ${a}`,
  freezeAsk: (who: string) => `Freeze ${who}?`, freezeNote: 'They can’t open the gallery, save or add anything. You can undo this.', yesFreeze: 'Yes, freeze',
  reported: 'The couple reported a post', reportHidden: 'It is now hidden from guests.', openedBy: 'Guests who opened it:', nobodyOpened: 'No guest had opened it in the gallery.', openedIt: 'opened', savedIt: 'opened and saved', clue: 'This is a clue, not proof. Talk to the person first.', markDone: 'Mark as done', seePost: 'See the post',
  files: 'Files', delete: 'Delete', deleteAsk: 'Delete this file for good?', yesDelete: 'Yes, delete', used: 'Storage', guestsUsed: 'Guests', limits: 'Demo limits', full: 'In the full version',
  fullList: ['Full 4K video and an archive for years', 'Android and iPhone apps, with private photos locked inside', 'Smart TV app', 'Hidden code in photos that helps trace a leak', 'Proof file for reports', 'More weddings and guests'],
  couplePrivacy: 'The couple chose', notYet: 'Not chosen yet, so everything is Private', promoYes: 'They allow the studio to use their photos.', promoNo: 'They haven’t allowed the studio to use their photos.',
  err: {
    asked_before: "You have already asked about this photo.", many_requests: "You have several open requests. Please contact the couple or the studio.",
    wrong_pin: 'That number isn’t right. Please check the card.', wrong_password: 'Wrong password.', too_many: 'Too many tries. Please wait 15 minutes.', bad_email: 'Please check your email.', need_agree: 'Please tick the box to continue.',
    guests_full: 'The demo allows 10 guests, and all places are taken.', bad_type: 'This file type doesn’t work. Use JPG, PNG, MP4 or MOV.', too_big: 'This file is too big for the demo.', demo_full: 'The demo storage is full.', upload_failed: 'The upload didn’t finish. Please try again.',
    need_names: 'Please add the names and the date.', one_wedding: 'The demo allows one wedding.', bad_link: 'Please paste the whole link, starting with https://', sign_in: 'Please sign in again.', offline: 'No internet. Please check your connection.', other: 'Something went wrong. Please try again.',
  } as Record<string, string>,
};

const nl: typeof en = {
  demo: 'DEMO', daysLeft: (n) => `nog ${n} ${n === 1 ? 'dag' : 'dagen'}`,
  back: 'Terug', cancel: 'Annuleren', done: 'Klaar', close: 'Sluiten', next: 'Volgende', prev: 'Vorige', loading: 'Een moment…',
  welcome: 'Welkom in onze trouwgalerij', pin: 'Pincode van het kaartje', email: 'Je e-mailadres',
  rules: "Ik plaats geen privéfoto's op sociale media", openGallery: 'Galerij openen',
  coupleIn: 'Voor het bruidspaar', coupleCode: 'Jullie code van 8 cijfers', whatToDo: 'Wat wil je doen?',
  view: "Foto's en video bekijken", add: "Mijn foto's toevoegen", gallery: 'Galerij', all: 'Alles', studio: 'Studio', guests: 'Gasten',
  private: 'Privé', okShare: 'Delen mag', open: 'Open', hiddenTag: 'Verborgen voor gasten', fromGuest: 'Van een gast', video: 'Video',
  privateNote: 'Privé. Je kunt dit hier bekijken, maar plaats het alsjeblieft niet online.', openNote: 'Het bruidspaar vindt het goed dat je dit deelt.', guestNote: 'Toegevoegd door een gast.',
  save: 'Opslaan op mijn telefoon', paused: 'De studio heeft downloaden stopgezet. Bekijken kan nog wel.', nothing: 'Hier staat nog niets.',
  addIntro: "Kies foto's of korte video's op je telefoon. Iedereen van de bruiloft kan ze zien.", choose: "Foto's kiezen", addMore: 'Meer toevoegen', seeGallery: 'Galerij bekijken', thanks: 'Bedankt!',
  added: (n) => (n === 1 ? 'Er staat 1 nieuw bestand in de galerij.' : `Er staan ${n} nieuwe bestanden in de galerij.`), sending: 'Bezig met versturen. Laat deze pagina open.',
  frozenTitle: 'Je toegang is geblokkeerd', frozenText: 'Neem contact op met de studio.',
  closedTitle: 'De galerij is gesloten', closedText: 'De studio heeft de galerij tijdelijk verborgen. Probeer het later opnieuw.',
  overTitle: 'Deze demo is afgelopen', overText: 'Neem contact op met de studio.', missingTitle: 'Galerij niet gevonden', missingText: 'Controleer de QR-code of de link.',
  ask: "Mogen gasten jullie foto's en video delen?", askNote: 'Privé kan alleen in de galerij worden bekeken. Jullie kunnen dit altijd wijzigen.', photos: "Foto's", openWarn: 'Bij Open kunnen gasten de echte bestanden opslaan en online plaatsen. Jullie kunnen terug naar Privé, maar kopieën die al zijn opgeslagen kunnen niet meer worden vergrendeld.',
  saveGo: 'Opslaan en doorgaan', saveChoice: 'Opslaan', saved: 'Opgeslagen.', download: 'Downloaden', privacy: 'Privacy', tapPhoto: 'Tik op een foto om die te verbergen, te delen of te melden.', hide: 'Verbergen voor gasten', show: 'Weer tonen aan gasten',
  letShare: 'Gasten mogen deze delen', makePrivate: 'Deze privé maken', report: 'Vervelend bericht melden', reportNote: 'Plak de link van TikTok of Instagram. De foto wordt verborgen voor gasten en de studio ziet jullie melding.',
  link: 'Link naar het bericht', sendReport: 'Naar de studio sturen', reportSent: 'Melding verstuurd', reportSentText: 'De foto is nu verborgen voor gasten.', filesNote: 'Jullie bestanden, één voor één.', promo: "De studio mag onze foto's tonen op de eigen website en Instagram", socialOff: 'De studio heeft alles op Privé gezet.',
  // studio look
  presents: (n) => `${n} presenteert`, heroNote: "Jullie eigen ruimte voor trouwfilms en foto's.", privateGallery: "Privé trouwgalerij", videosN: "Video's", film: "Trouwfilm", watch: "Bekijken", admin: "Studiobeheer", ready: "Klaar", stoppedChip: "Gestopt", active: "Actief",
  // removal and reports
  guestPhotos: "Foto's van gasten", removeMe: "Haal mij van deze foto af", removeAsk: "Deze foto voor iedereen verbergen?", removeNote: "Gebruik dit als je op de foto staat en dat niet wilt. De foto wordt meteen verborgen voor gasten. Het bruidspaar en de studio zien je verzoek en je e-mailadres.", removeYes: "Ja, verbergen", removeDone: "De foto is nu verborgen voor gasten.", reqTitle: "Iemand wil niet op deze foto staan", keepHidden: "Verborgen houden", showAgain: "Weer tonen", repTextTitle: "Meld het nu bij het netwerk", repTextNote: "Alleen TikTok of Instagram kan het bericht verwijderen. Kopieer deze tekst, vul aan wat er mis is met het bericht en verstuur het via een van deze formulieren. Je kunt ook Delen > Rapporteren in de app gebruiken.", copyText: "Tekst kopiëren", tiktokForm: "TikTok-formulier", instaForm: "Instagram-formulier", proofTip: "Maak eerst schermafbeeldingen van het bericht, de accountnaam en de reacties. Neem bij bedreiging, chantage of seksuele beelden contact op met de politie.",
  reportText: (o) => `Hallo,\n\nVerwijder alstublieft dit bericht: ${o.link}\n\nHet gebruikt een ${o.video ? 'video' : 'foto'} van de bruiloft van ${o.names}. ${o.studio ? 'Onze studio heeft die gemaakt en geen toestemming gegeven voor dit gebruik' : 'Wij staan erop en hebben geen toestemming gegeven voor dit gebruik'}.${o.closed ? " Het beeld komt uit een privégalerij, waar gasten beloven geen privéfoto's te plaatsen." : ''}\n\nWat er mis is met het bericht: [beschrijf het, bijvoorbeeld een beledigende tekst of reacties]\n\nHet is op ${o.added} aan de galerij toegevoegd. Wij kunnen het origineel als bewijs sturen.\n\nVerwijder ook kopieën van dit bericht.\n\n[Uw volledige naam]`,
  // who may use a file
  askWho: "Wie mag jullie foto's en video zien?", us: "Alleen wij", usNote: "Gasten kunnen dit niet zien.", privateDesc: "Gasten kunnen kijken, maar niet opslaan.", openDesc: "Gasten mogen dit opslaan en delen.", pickBoth: "Maak een keuze voor foto's én video.", soon: "De foto's van de studio komen binnenkort.", notYetUs: "Nog niet gekozen, dus gasten zien de bestanden van de studio niet", askNew: "Jullie kunnen dit altijd wijzigen.", whoOne: "Wie mag dit gebruiken?",
  teamLogin: 'Inloggen voor de studio', password: 'Wachtwoord', signIn: 'Inloggen', signOut: 'Uitloggen', newWedding: 'Nieuwe bruiloft', names: 'Namen van het bruidspaar', date: 'Trouwdatum', create: 'QR en pincode maken',
  stop: 'Downloads stoppen', allow: 'Downloads toestaan', stoppedNow: 'Downloaden is voor iedereen stopgezet. Gasten kunnen de galerij nog wel bekijken.', guestLink: 'Link voor gasten kopiëren', coupleLink: 'Link voor bruidspaar kopiëren', copied: 'Gekopieerd', qrSave: 'QR opslaan', code: 'Code van het bruidspaar',
  upload: 'Uploaden', drop: "Sleep foto's en video's hierheen", dropNote: 'of klik om te kiezen. JPG, PNG, MP4 of MOV.', social: 'Het bruidspaar mag bestanden openzetten voor sociale media', hideAll: 'De hele galerij verbergen voor gasten',
  protection: 'Bescherming', nobody: 'Nog niemand heeft deze galerij geopend. Gasten verschijnen hier zodra ze de QR-code scannen.', freeze: 'Blokkeren', unfreeze: 'Deblokkeren', frozen: 'Geblokkeerd', guestInfo: (s, a) => `${s} opgeslagen, ${a} toegevoegd`,
  freezeAsk: (who) => `${who} blokkeren?`, freezeNote: 'Deze gast kan de galerij dan niet openen en niets opslaan of toevoegen. Je kunt dit ongedaan maken.', yesFreeze: 'Ja, blokkeren',
  reported: 'Het bruidspaar heeft een bericht gemeld', reportHidden: 'Het is nu verborgen voor gasten.', openedBy: 'Gasten die het hebben geopend:', nobodyOpened: 'Geen enkele gast had het in de galerij geopend.', openedIt: 'geopend', savedIt: 'geopend en opgeslagen', clue: 'Dit is een aanwijzing, geen bewijs. Praat eerst met de persoon.', markDone: 'Markeren als afgehandeld', seePost: 'Bericht bekijken',
  files: 'Bestanden', delete: 'Verwijderen', deleteAsk: 'Dit bestand definitief verwijderen?', yesDelete: 'Ja, verwijderen', used: 'Opslag', guestsUsed: 'Gasten', limits: 'Limieten van de demo', full: 'In de volledige versie',
  fullList: ['Volledige 4K-video en een archief voor jaren', "Apps voor Android en iPhone, met privéfoto's veilig in de app", 'App voor smart-tv', "Verborgen code in foto's die helpt een lek te traceren", 'Bewijsbestand voor meldingen', 'Meer bruiloften en gasten'],
  couplePrivacy: 'Keuze van het bruidspaar', notYet: 'Nog niet gekozen, dus alles is privé', promoYes: "De studio mag hun foto's gebruiken.", promoNo: "De studio heeft geen toestemming om hun foto's te gebruiken.",
  err: {
    asked_before: "Je hebt dit al gevraagd voor deze foto.", many_requests: "Je hebt al meerdere open verzoeken. Neem contact op met het bruidspaar of de studio.",
    wrong_pin: 'Deze code klopt niet. Controleer het kaartje.', wrong_password: 'Onjuist wachtwoord.', too_many: 'Te veel pogingen. Wacht 15 minuten.', bad_email: 'Controleer je e-mailadres.', need_agree: 'Vink het vakje aan om door te gaan.',
    guests_full: 'De demo is voor 10 gasten en alle plaatsen zijn bezet.', bad_type: 'Dit bestandstype werkt niet. Gebruik JPG, PNG, MP4 of MOV.', too_big: 'Dit bestand is te groot voor de demo.', demo_full: 'De opslag van de demo is vol.', upload_failed: 'Het uploaden is niet gelukt. Probeer het opnieuw.',
    need_names: 'Vul de namen en de datum in.', one_wedding: 'De demo is voor één bruiloft.', bad_link: 'Plak de hele link, die begint met https://', sign_in: 'Log opnieuw in.', offline: 'Geen internet. Controleer je verbinding.', other: 'Er ging iets mis. Probeer het opnieuw.',
  },
};

const fr: typeof en = {
  demo: 'DÉMO', daysLeft: (n) => (n === 1 ? 'encore 1 jour' : `encore ${n} jours`),
  back: 'Retour', cancel: 'Annuler', done: 'Terminé', close: 'Fermer', next: 'Suivante', prev: 'Précédente', loading: 'Un instant…',
  welcome: 'Bienvenue dans la galerie de notre mariage', pin: 'Code PIN de la carte', email: 'Votre e-mail',
  rules: 'Je ne publierai pas les photos privées sur les réseaux sociaux', openGallery: 'Ouvrir la galerie',
  coupleIn: 'Pour les mariés', coupleCode: 'Votre code à 8 chiffres', whatToDo: 'Que souhaitez-vous faire ?',
  view: 'Voir les photos et vidéos', add: 'Ajouter mes photos', gallery: 'Galerie', all: 'Tout', studio: 'Studio', guests: 'Invités',
  private: 'Privé', okShare: 'Partage autorisé', open: 'Ouvert', hiddenTag: 'Masqué aux invités', fromGuest: 'D’un invité', video: 'Vidéo',
  privateNote: 'Privé. Vous pouvez regarder ici, mais merci de ne rien publier.', openNote: 'Les mariés vous autorisent à partager ce fichier.', guestNote: 'Ajouté par un invité.',
  save: 'Enregistrer sur mon téléphone', paused: 'Le studio a suspendu les téléchargements. Vous pouvez toujours regarder.', nothing: 'Rien ici pour le moment.',
  addIntro: 'Choisissez des photos ou de courtes vidéos sur votre téléphone. Tous les invités pourront les voir.', choose: 'Choisir des photos', addMore: 'En ajouter d’autres', seeGallery: 'Voir la galerie', thanks: 'Merci !',
  added: (n) => (n === 1 ? '1 fichier a été ajouté à la galerie.' : `${n} fichiers ont été ajoutés à la galerie.`), sending: 'Envoi en cours. Gardez cette page ouverte.',
  frozenTitle: 'Votre accès est bloqué', frozenText: 'Veuillez contacter le studio.',
  closedTitle: 'La galerie est fermée', closedText: 'Le studio l’a masquée pour le moment. Réessayez plus tard.',
  overTitle: 'Cette démo est terminée', overText: 'Veuillez contacter le studio.', missingTitle: 'Galerie introuvable', missingText: 'Vérifiez le code QR ou le lien.',
  ask: 'Les invités peuvent-ils partager vos photos et vidéos ?', askNote: 'Les fichiers privés se regardent uniquement dans la galerie. Vous pouvez changer d’avis à tout moment.', photos: 'Photos', openWarn: 'Avec Ouvert, les invités peuvent enregistrer les vrais fichiers et les publier. Vous pouvez revenir à Privé, mais les copies déjà enregistrées ne pourront plus être verrouillées.',
  saveGo: 'Enregistrer et continuer', saveChoice: 'Enregistrer', saved: 'Enregistré.', download: 'Télécharger', privacy: 'Vie privée', tapPhoto: 'Touchez une photo pour la masquer, la partager ou la signaler.', hide: 'Masquer aux invités', show: 'Afficher à nouveau aux invités',
  letShare: 'Autoriser le partage de ce fichier', makePrivate: 'Rendre ce fichier privé', report: 'Signaler une publication', reportNote: 'Collez le lien TikTok ou Instagram. La photo sera masquée aux invités et le studio verra votre signalement.',
  link: 'Lien de la publication', sendReport: 'Envoyer au studio', reportSent: 'Signalement envoyé', reportSentText: 'La photo est maintenant masquée aux invités.', filesNote: 'Vos fichiers, un par un.', promo: 'Le studio peut montrer nos photos sur son site et son Instagram', socialOff: 'Le studio a tout mis en Privé.',
  // studio look
  presents: (n) => `${n} présente`, heroNote: "Votre espace privé pour les films et photos de mariage.", privateGallery: "Galerie de mariage privée", videosN: "Vidéos", film: "Film du mariage", watch: "Regarder", admin: "Gestion du studio", ready: "Prêt", stoppedChip: "Arrêté", active: "Actif",
  // removal and reports
  guestPhotos: "Photos des invités", removeMe: "Retirez-moi de cette photo", removeAsk: "Masquer cette photo pour tout le monde ?", removeNote: "Utilisez ceci si vous êtes sur la photo et ne voulez pas y figurer. Elle est masquée aux invités immédiatement. Les mariés et le studio verront votre demande et votre e-mail.", removeYes: "Oui, masquer", removeDone: "La photo est maintenant masquée aux invités.", reqTitle: "Quelqu’un demande à être retiré de cette photo", keepHidden: "Laisser masquée", showAgain: "Réafficher", repTextTitle: "Signalez-la maintenant au réseau", repTextNote: "Seul TikTok ou Instagram peut retirer la publication. Copiez ce texte, ajoutez ce qui pose problème et envoyez-le avec l’un de ces formulaires. Vous pouvez aussi utiliser Partager > Signaler dans l’application.", copyText: "Copier le texte", tiktokForm: "Formulaire TikTok", instaForm: "Formulaire Instagram", proofTip: "Faites d’abord des captures d’écran de la publication, du nom du compte et des commentaires. En cas de menaces, de chantage ou d’images sexuelles, contactez la police.",
  reportText: (o) => `Bonjour,\n\nMerci de supprimer cette publication : ${o.link}\n\nElle utilise une ${o.video ? 'vidéo' : 'photo'} du mariage de ${o.names}. ${o.studio ? 'Notre studio en est l’auteur et n’a pas autorisé cette utilisation' : 'Nous y figurons et n’avons pas accepté cette utilisation'}.${o.closed ? ' Elle provient d’une galerie privée, où les invités s’engagent à ne pas publier de photos privées.' : ''}\n\nCe qui pose problème : [décrivez-le, par exemple un texte ou des commentaires insultants]\n\nElle a été ajoutée à la galerie le ${o.added}. Nous pouvons envoyer l’original comme preuve.\n\nMerci de supprimer aussi les copies.\n\n[Votre nom complet]`,
  // who may use a file
  askWho: 'Qui peut voir vos photos et vidéos ?', us: "Nous seuls", usNote: "Les invités ne voient rien.", privateDesc: "Les invités peuvent regarder, sans enregistrer.", openDesc: "Les invités peuvent enregistrer et partager.", pickBoth: "Choisissez pour les photos et pour les vidéos.", soon: "Les photos du studio arrivent bientôt.", notYetUs: "Pas encore de choix, donc les invités ne voient pas les fichiers du studio", askNew: "Vous pouvez changer d’avis à tout moment.", whoOne: "Qui peut utiliser ce fichier ?",
  teamLogin: 'Connexion du studio', password: 'Mot de passe', signIn: 'Se connecter', signOut: 'Se déconnecter', newWedding: 'Nouveau mariage', names: 'Prénoms des mariés', date: 'Date du mariage', create: 'Créer le QR et le PIN',
  stop: 'Arrêter les téléchargements', allow: 'Autoriser les téléchargements', stoppedNow: 'Les téléchargements sont arrêtés pour tout le monde. Les invités peuvent toujours voir la galerie.', guestLink: 'Copier le lien des invités', coupleLink: 'Copier le lien des mariés', copied: 'Copié', qrSave: 'Enregistrer le QR', code: 'Code des mariés',
  upload: 'Ajouter des fichiers', drop: 'Déposez les photos et vidéos ici', dropNote: 'ou cliquez pour choisir. JPG, PNG, MP4 ou MOV.', social: 'Les mariés peuvent ouvrir des fichiers aux réseaux sociaux', hideAll: 'Masquer toute la galerie aux invités',
  protection: 'Protection', nobody: 'Personne n’a encore ouvert cette galerie. Les invités apparaissent ici après avoir scanné le QR.', freeze: 'Bloquer', unfreeze: 'Débloquer', frozen: 'Bloqué', guestInfo: (s, a) => `Enregistrés : ${s}, ajoutés : ${a}`,
  freezeAsk: (who) => `Bloquer ${who} ?`, freezeNote: 'Cette personne ne pourra plus ouvrir la galerie, ni enregistrer ou ajouter des fichiers. Vous pouvez annuler cette action.', yesFreeze: 'Oui, bloquer',
  reported: 'Les mariés ont signalé une publication', reportHidden: 'Le fichier est maintenant masqué aux invités.', openedBy: 'Invités qui l’ont ouvert :', nobodyOpened: 'Aucun invité ne l’avait ouvert dans la galerie.', openedIt: 'ouvert', savedIt: 'ouvert et enregistré', clue: 'C’est un indice, pas une preuve. Parlez d’abord à la personne.', markDone: 'Marquer comme traité', seePost: 'Voir la publication',
  files: 'Fichiers', delete: 'Supprimer', deleteAsk: 'Supprimer définitivement ce fichier ?', yesDelete: 'Oui, supprimer', used: 'Stockage', guestsUsed: 'Invités', limits: 'Limites de la démo', full: 'Dans la version complète',
  fullList: ['Vidéo 4K complète et archive pendant des années', 'Applications Android et iPhone, avec les photos privées verrouillées dedans', 'Application pour Smart TV', 'Code caché dans les photos pour aider à retrouver une fuite', 'Dossier de preuves pour les signalements', 'Plus de mariages et d’invités'],
  couplePrivacy: 'Choix des mariés', notYet: 'Pas encore de choix, donc tout est privé', promoYes: 'Ils autorisent le studio à utiliser leurs photos.', promoNo: 'Ils n’ont pas autorisé le studio à utiliser leurs photos.',
  err: {
    asked_before: "Vous avez déjà fait une demande pour cette photo.", many_requests: "Vous avez plusieurs demandes en cours. Contactez les mariés ou le studio.",
    wrong_pin: 'Ce code n’est pas correct. Vérifiez la carte.', wrong_password: 'Mot de passe incorrect.', too_many: 'Trop d’essais. Attendez 15 minutes.', bad_email: 'Vérifiez votre e-mail.', need_agree: 'Cochez la case pour continuer.',
    guests_full: 'La démo accepte 10 invités et toutes les places sont prises.', bad_type: 'Ce type de fichier ne fonctionne pas. Utilisez JPG, PNG, MP4 ou MOV.', too_big: 'Ce fichier est trop lourd pour la démo.', demo_full: 'Le stockage de la démo est plein.', upload_failed: 'L’envoi n’a pas abouti. Réessayez.',
    need_names: 'Ajoutez les prénoms et la date.', one_wedding: 'La démo accepte un seul mariage.', bad_link: 'Collez le lien complet, qui commence par https://', sign_in: 'Reconnectez-vous.', offline: 'Pas d’internet. Vérifiez votre connexion.', other: 'Un problème est survenu. Réessayez.',
  },
};
const de: typeof en = {
  demo: 'DEMO', daysLeft: (n: number) => `noch ${n} ${n === 1 ? 'Tag' : 'Tage'}`,
  back: 'Zurück', cancel: 'Abbrechen', done: 'Fertig', close: 'Schließen', next: 'Weiter', prev: 'Zurück', loading: 'Einen Moment…',
  // guest
  welcome: 'Willkommen in unserer Hochzeitsgalerie', pin: 'PIN von der Karte', email: 'Deine E-Mail',
  rules: 'Ich poste keine privaten Fotos in sozialen Medien', openGallery: 'Galerie öffnen',
  coupleIn: 'Für das Brautpaar', coupleCode: 'Euer 8-stelliger Code', whatToDo: 'Was möchtest du tun?',
  view: 'Fotos und Video ansehen', add: 'Meine Fotos hinzufügen', gallery: 'Galerie', all: 'Alle', studio: 'Studio', guests: 'Gäste',
  private: 'Privat', okShare: 'Teilen erlaubt', open: 'Offen', hiddenTag: 'Für Gäste verborgen', fromGuest: 'Von einem Gast', video: 'Video',
  privateNote: 'Privat. Du kannst es hier ansehen, aber bitte nicht posten.', openNote: 'Das Brautpaar freut sich, wenn du es teilst.', guestNote: 'Von einem Gast hinzugefügt.',
  save: 'Auf dem Handy speichern', paused: 'Das Studio hat Downloads gestoppt. Ansehen geht weiterhin.', nothing: 'Hier ist noch nichts.',
  addIntro: 'Wähle Fotos oder kurze Videos von deinem Handy. Alle auf der Hochzeit können sie sehen.', choose: 'Fotos auswählen', addMore: 'Mehr hinzufügen', seeGallery: 'Zur Galerie', thanks: 'Danke!',
  added: (n: number) => (n === 1 ? '1 Datei ist jetzt in der Galerie.' : `${n} Dateien sind jetzt in der Galerie.`), sending: 'Wird gesendet. Bitte lass diese Seite offen.',
  frozenTitle: 'Dein Zugang ist gesperrt', frozenText: 'Bitte wende dich an das Studio.',
  closedTitle: 'Die Galerie ist geschlossen', closedText: 'Das Studio hat sie vorerst verborgen. Bitte versuche es später noch einmal.',
  overTitle: 'Diese Demo ist beendet', overText: 'Bitte wende dich an das Studio.', missingTitle: 'Galerie nicht gefunden', missingText: 'Bitte prüfe den QR-Code oder den Link.',
  // couple
  ask: 'Dürfen Gäste eure Fotos und das Video teilen?', askNote: 'Private Dateien kann man nur in der Galerie ansehen. Ihr könnt das jederzeit ändern.', photos: 'Fotos', openWarn: 'Bei „Offen“ können Gäste die echten Dateien speichern und posten. Ihr könnt zu „Privat“ zurück, aber bereits gespeicherte Kopien lassen sich nicht sperren.',
  saveGo: 'Speichern und weiter', saveChoice: 'Speichern', saved: 'Gespeichert.', download: 'Herunterladen', privacy: 'Privatsphäre', tapPhoto: 'Tippt auf ein Foto, um es zu verbergen, zu teilen oder zu melden.', hide: 'Für Gäste verbergen', show: 'Gästen wieder zeigen',
  letShare: 'Gäste dürfen dieses teilen', makePrivate: 'Dieses auf Privat stellen', report: 'Schlimmen Beitrag melden', reportNote: 'Fügt den Link von TikTok oder Instagram ein. Das Foto wird für Gäste verborgen, und das Studio sieht eure Meldung.',
  link: 'Link zum Beitrag', sendReport: 'An das Studio senden', reportSent: 'Meldung gesendet', reportSentText: 'Das Foto ist jetzt für Gäste verborgen.', filesNote: 'Eure Dateien, eine nach der anderen.', promo: 'Das Studio darf unsere Fotos auf seiner Website und auf Instagram zeigen', socialOff: 'Das Studio hat alles auf Privat gestellt.',
  // studio look
  presents: (n: string) => `${n} präsentiert`, heroNote: 'Euer privater Raum für Hochzeitsfilme und Fotos.', privateGallery: 'Private Hochzeitsgalerie', videosN: 'Videos', film: 'Hochzeitsfilm', watch: 'Ansehen', admin: 'Studio-Verwaltung', ready: 'Bereit', stoppedChip: 'Gestoppt', active: 'Aktiv',
  // removal and reports
  guestPhotos: 'Gästefotos', removeMe: 'Mich von diesem Foto entfernen', removeAsk: 'Dieses Foto für alle verbergen?', removeNote: 'Nutze das, wenn du auf dem Foto bist und es hier nicht haben möchtest. Es wird sofort für Gäste verborgen. Das Brautpaar und das Studio sehen deine Anfrage und deine E-Mail.', removeYes: 'Ja, verbergen', removeDone: 'Das Foto ist jetzt für Gäste verborgen.', reqTitle: 'Jemand möchte von diesem Foto entfernt werden', keepHidden: 'Verborgen lassen', showAgain: 'Wieder zeigen', repTextTitle: 'Jetzt beim Netzwerk melden', repTextNote: 'Nur TikTok oder Instagram kann den Beitrag löschen. Kopiert diesen Text, ergänzt, was an dem Beitrag nicht in Ordnung ist, und sendet ihn über eines dieser Formulare. In der App geht auch Teilen > Melden.', copyText: 'Text kopieren', tiktokForm: 'TikTok-Formular', instaForm: 'Instagram-Formular', proofTip: 'Macht zuerst Screenshots vom Beitrag, vom Kontonamen und von den Kommentaren. Bei Drohungen, Erpressung oder sexuellen Bildern wendet euch an die Polizei.',
  reportText: (o: ReportInfo) => `Guten Tag,\n\nbitte entfernen Sie diesen Beitrag: ${o.link}\n\nEr verwendet ein ${o.video ? 'Video' : 'Foto'} von der Hochzeit von ${o.names}. ${o.studio ? 'Unser Studio hat es aufgenommen und diese Verwendung nicht erlaubt' : 'Wir sind darauf zu sehen und haben dieser Verwendung nicht zugestimmt'}.${o.closed ? ' Es stammt aus einer privaten Galerie, in der Gäste zustimmen, keine privaten Fotos zu posten.' : ''}\n\nWas an dem Beitrag nicht in Ordnung ist: [bitte beschreiben, zum Beispiel ein beleidigender Text oder beleidigende Kommentare]\n\nEs wurde am ${o.added} zur Galerie hinzugefügt. Wir können das Original als Nachweis senden.\n\nBitte entfernen Sie auch Kopien dieses Beitrags.\n\n[Ihr vollständiger Name]`,
  // who may use a file
  askWho: 'Wer darf eure Fotos und das Video sehen?', us: 'Nur wir', usNote: 'Gäste können sie nicht sehen.', privateDesc: 'Gäste können ansehen, aber nicht speichern.', openDesc: 'Gäste können speichern und teilen.', pickBoth: 'Bitte wählt für Fotos und Video.', soon: 'Die Fotos des Studios kommen bald.', notYetUs: 'Noch nicht gewählt, daher sehen Gäste die Dateien des Studios nicht', askNew: 'Ihr könnt das jederzeit ändern.', whoOne: 'Wer darf dieses nutzen?',
  // team
  teamLogin: 'Studio-Anmeldung', password: 'Passwort', signIn: 'Anmelden', signOut: 'Abmelden', newWedding: 'Neue Hochzeit', names: 'Namen des Brautpaars', date: 'Hochzeitsdatum', create: 'QR und PIN erstellen',
  stop: 'Downloads stoppen', allow: 'Downloads erlauben', stoppedNow: 'Downloads sind für alle gestoppt. Gäste können die Galerie weiterhin ansehen.', guestLink: 'Gäste-Link kopieren', coupleLink: 'Brautpaar-Link kopieren', copied: 'Kopiert', qrSave: 'QR speichern', code: 'Code des Brautpaars',
  upload: 'Hochladen', drop: 'Fotos und Videos hier ablegen', dropNote: 'oder zum Auswählen klicken. JPG, PNG, MP4 oder MOV.', social: 'Das Brautpaar darf Dateien für soziale Medien öffnen', hideAll: 'Ganze Galerie für Gäste verbergen',
  protection: 'Schutz', nobody: 'Noch hat niemand diese Galerie geöffnet. Gäste erscheinen hier, sobald sie den QR-Code gescannt haben.', freeze: 'Sperren', unfreeze: 'Entsperren', frozen: 'Gesperrt', guestInfo: (s: number, a: number) => `${s} gespeichert, ${a} hinzugefügt`,
  freezeAsk: (who: string) => `${who} sperren?`, freezeNote: 'Die Person kann die Galerie nicht öffnen und nichts speichern oder hinzufügen. Sie können das rückgängig machen.', yesFreeze: 'Ja, sperren',
  reported: 'Das Brautpaar hat einen Beitrag gemeldet', reportHidden: 'Es ist jetzt für Gäste verborgen.', openedBy: 'Gäste, die es geöffnet haben:', nobodyOpened: 'Kein Gast hatte es in der Galerie geöffnet.', openedIt: 'geöffnet', savedIt: 'geöffnet und gespeichert', clue: 'Das ist ein Hinweis, kein Beweis. Sprechen Sie zuerst mit der Person.', markDone: 'Als erledigt markieren', seePost: 'Beitrag ansehen',
  files: 'Dateien', delete: 'Löschen', deleteAsk: 'Diese Datei endgültig löschen?', yesDelete: 'Ja, löschen', used: 'Speicher', guestsUsed: 'Gäste', limits: 'Demo-Grenzen', full: 'In der Vollversion',
  fullList: ['Video in vollem 4K und ein Archiv für Jahre', 'Apps für Android und iPhone, private Fotos bleiben darin gesperrt', 'Smart-TV-App', 'Versteckter Code in Fotos, der hilft, die Quelle zu finden', 'Beweisdatei für Meldungen', 'Mehr Hochzeiten und Gäste'],
  couplePrivacy: 'Wahl des Brautpaars', notYet: 'Noch nicht gewählt, daher ist alles Privat', promoYes: 'Das Studio darf ihre Fotos verwenden.', promoNo: 'Sie haben dem Studio nicht erlaubt, ihre Fotos zu verwenden.',
  err: {
    asked_before: 'Du hast zu diesem Foto bereits eine Anfrage gestellt.', many_requests: 'Du hast mehrere offene Anfragen. Bitte wende dich an das Brautpaar oder das Studio.',
    wrong_pin: 'Diese Nummer stimmt nicht. Bitte prüfe die Karte.', wrong_password: 'Falsches Passwort.', too_many: 'Zu viele Versuche. Bitte 15 Minuten warten.', bad_email: 'Bitte prüfe deine E-Mail.', need_agree: 'Bitte setze das Häkchen, um fortzufahren.',
    guests_full: 'Die Demo erlaubt 10 Gäste, und alle Plätze sind belegt.', bad_type: 'Dieser Dateityp funktioniert nicht. Bitte JPG, PNG, MP4 oder MOV verwenden.', too_big: 'Diese Datei ist zu groß für die Demo.', demo_full: 'Der Demo-Speicher ist voll.', upload_failed: 'Das Hochladen wurde nicht abgeschlossen. Bitte noch einmal versuchen.',
    need_names: 'Bitte Namen und Datum eingeben.', one_wedding: 'Die Demo erlaubt eine Hochzeit.', bad_link: 'Bitte den ganzen Link einfügen, beginnend mit https://', sign_in: 'Bitte erneut anmelden.', offline: 'Kein Internet. Bitte die Verbindung prüfen.', other: 'Etwas ist schiefgelaufen. Bitte noch einmal versuchen.',
  } as Record<string, string>,
};

export const texts = { en, nl, fr, de };
export const locales: Record<Lang, string> = { en: 'en-GB', nl: 'nl-NL', fr: 'fr-FR', de: 'de-DE' };
export type Text = typeof en;
