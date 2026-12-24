export type Lang = 'en' | 'sr';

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
    wrong_pin: 'That number isn’t right. Please check the card.', wrong_password: 'Wrong password.', too_many: 'Too many tries. Please wait 15 minutes.', bad_email: 'Please check your email.', need_agree: 'Please tick the box to continue.',
    guests_full: 'The demo allows 10 guests, and all places are taken.', bad_type: 'This file type doesn’t work. Use JPG, PNG, MP4 or MOV.', too_big: 'This file is too big for the demo.', demo_full: 'The demo storage is full.', upload_failed: 'The upload didn’t finish. Please try again.',
    need_names: 'Please add the names and the date.', one_wedding: 'The demo allows one wedding.', bad_link: 'Please paste the whole link, starting with https://', sign_in: 'Please sign in again.', offline: 'No internet. Please check your connection.', other: 'Something went wrong. Please try again.',
  } as Record<string, string>,
};

const srDays = (n: number) => (n % 10 === 1 && n % 100 !== 11 ? 'dan' : 'dana');
const sr: typeof en = {
  demo: 'DEMO', daysLeft: (n) => `još ${n} ${srDays(n)}`,
  back: 'Nazad', cancel: 'Otkaži', done: 'Gotovo', close: 'Zatvori', next: 'Sledeća', prev: 'Prethodna', loading: 'Samo trenutak…',
  welcome: 'Dobro došli u galeriju našeg venčanja', pin: 'PIN sa kartice', email: 'Vaš imejl',
  rules: 'Neću objavljivati privatne slike na društvenim mrežama', openGallery: 'Otvori galeriju',
  coupleIn: 'Za mladence', coupleCode: 'Vaš kod od 8 cifara', whatToDo: 'Šta želite da uradite?',
  view: 'Pogledaj slike i video', add: 'Dodaj moje slike', gallery: 'Galerija', all: 'Sve', studio: 'Studio', guests: 'Gosti',
  private: 'Privatno', okShare: 'Sme da se deli', open: 'Otvoreno', hiddenTag: 'Sakriveno od gostiju', fromGuest: 'Od gosta', video: 'Video',
  privateNote: 'Privatno. Možete da gledate ovde, ali molimo vas da ne objavljujete.', openNote: 'Mladenci dozvoljavaju da ovo podelite.', guestNote: 'Dodao gost.',
  save: 'Sačuvaj na telefon', paused: 'Studio je zaustavio preuzimanje. I dalje možete da gledate.', nothing: 'Ovde još nema ničega.',
  addIntro: 'Izaberite slike ili kratke snimke sa telefona. Videće ih svi sa venčanja.', choose: 'Izaberi slike', addMore: 'Dodaj još', seeGallery: 'Pogledaj galeriju', thanks: 'Hvala!',
  added: (n) => `Dodato u galeriju: ${n}.`, sending: 'Šaljem. Ne zatvarajte ovu stranicu.',
  frozenTitle: 'Vaš pristup je zamrznut', frozenText: 'Obratite se studiju.',
  closedTitle: 'Galerija je zatvorena', closedText: 'Studio ju je privremeno sakrio. Pokušajte kasnije.',
  overTitle: 'Demo je istekao', overText: 'Obratite se studiju.', missingTitle: 'Galerija nije pronađena', missingText: 'Proverite QR kod ili link.',
  ask: 'Smeju li gosti da dele vaše slike i video?', askNote: 'Privatno može samo da se gleda u galeriji. Ovo možete da promenite u svakom trenutku.', photos: 'Slike', openWarn: 'Kad je otvoreno, gosti mogu da sačuvaju prave fajlove i da ih objave. Možete da vratite na privatno, ali već sačuvane kopije ne mogu da se zaključaju.',
  saveGo: 'Sačuvaj i nastavi', saveChoice: 'Sačuvaj', saved: 'Sačuvano.', download: 'Preuzmi', privacy: 'Privatnost', tapPhoto: 'Dodirnite sliku da je sakrijete, podelite ili prijavite.', hide: 'Sakrij od gostiju', show: 'Ponovo prikaži gostima',
  letShare: 'Dozvoli gostima da dele ovu', makePrivate: 'Neka ova bude privatna', report: 'Prijavi ružnu objavu', reportNote: 'Nalepite link sa TikToka ili Instagrama. Slika će biti sakrivena od gostiju, a studio će videti prijavu.',
  link: 'Link objave', sendReport: 'Pošalji studiju', reportSent: 'Prijava je poslata', reportSentText: 'Slika je sada sakrivena od gostiju.', filesNote: 'Vaši fajlovi, jedan po jedan.', promo: 'Studio sme da prikaže naše slike na svom sajtu i Instagramu', socialOff: 'Studio je podesio da sve bude privatno.',
  teamLogin: 'Prijava za studio', password: 'Lozinka', signIn: 'Prijavi se', signOut: 'Odjavi se', newWedding: 'Novo venčanje', names: 'Imena mladenaca', date: 'Datum venčanja', create: 'Napravi QR i PIN',
  stop: 'Zaustavi preuzimanje', allow: 'Dozvoli preuzimanje', stoppedNow: 'Preuzimanje je zaustavljeno za sve. Gosti i dalje mogu da gledaju galeriju.', guestLink: 'Kopiraj link za goste', coupleLink: 'Kopiraj link za mladence', copied: 'Kopirano', qrSave: 'Sačuvaj QR', code: 'Kod za mladence',
  upload: 'Dodavanje', drop: 'Prevucite slike i snimke ovde', dropNote: 'ili pritisnite da izaberete. JPG, PNG, MP4 ili MOV.', social: 'Mladenci smeju da otvore fajlove za društvene mreže', hideAll: 'Sakrij celu galeriju od gostiju',
  protection: 'Zaštita', nobody: 'Još niko nije otvorio galeriju. Gosti se pojavljuju ovde kad skeniraju QR.', freeze: 'Zamrzni', unfreeze: 'Odmrzni', frozen: 'Zamrznuto', guestInfo: (s, a) => `Sačuvano ${s}, dodato ${a}`,
  freezeAsk: (who) => `Zamrznuti ${who}?`, freezeNote: 'Ta osoba neće moći da otvori galeriju, preuzima ni dodaje. Ovo možete da poništite.', yesFreeze: 'Da, zamrzni',
  reported: 'Mladenci su prijavili objavu', reportHidden: 'Sada je sakriveno od gostiju.', openedBy: 'Gosti koji su otvorili:', nobodyOpened: 'Nijedan gost nije otvorio u galeriji.', openedIt: 'otvoreno', savedIt: 'otvoreno i sačuvano', clue: 'Ovo je trag, a ne dokaz. Prvo razgovarajte sa tom osobom.', markDone: 'Označi kao rešeno', seePost: 'Pogledaj objavu',
  files: 'Fajlovi', delete: 'Obriši', deleteAsk: 'Trajno obrisati ovaj fajl?', yesDelete: 'Da, obriši', used: 'Prostor', guestsUsed: 'Gosti', limits: 'Ograničenja demo verzije', full: 'U punoj verziji',
  fullList: ['Pun 4K video i arhiva na više godina', 'Android i iPhone aplikacije, sa privatnim slikama zaključanim unutra', 'Aplikacija za Smart TV', 'Skriveni kod u slikama koji pomaže da se nađe izvor', 'Fajl sa dokazima za prijavu', 'Više venčanja i gostiju'],
  couplePrivacy: 'Mladenci su izabrali', notYet: 'Još nisu izabrali, pa je sve privatno', promoYes: 'Dozvolili su studiju da koristi njihove slike.', promoNo: 'Nisu dozvolili studiju da koristi njihove slike.',
  err: {
    wrong_pin: 'Broj nije tačan. Proverite karticu.', wrong_password: 'Pogrešna lozinka.', too_many: 'Previše pokušaja. Sačekajte 15 minuta.', bad_email: 'Proverite imejl adresu.', need_agree: 'Označite polje da biste nastavili.',
    guests_full: 'Demo dozvoljava 10 gostiju i sva mesta su zauzeta.', bad_type: 'Ova vrsta fajla ne radi. Koristite JPG, PNG, MP4 ili MOV.', too_big: 'Fajl je prevelik za demo.', demo_full: 'Prostor za demo je pun.', upload_failed: 'Slanje nije završeno. Pokušajte ponovo.',
    need_names: 'Dodajte imena i datum.', one_wedding: 'Demo dozvoljava jedno venčanje.', bad_link: 'Nalepite ceo link, koji počinje sa https://', sign_in: 'Prijavite se ponovo.', offline: 'Nema interneta. Proverite vezu.', other: 'Nešto nije u redu. Pokušajte ponovo.',
  },
};
export const texts = { en, sr };
export type Text = typeof en;
