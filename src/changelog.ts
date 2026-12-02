import type { Lang } from './data/language';

/** Text in every app language (0.14.0). */
export type Localized<T> = Record<Lang, T>;

/** Where a guide's button leads: a row in the settings, scrolled into view and focused. */
export type GuideTarget = 'language' | 'feedback' | 'tutorial' | 'profile' | 'partner' | 'lock';

/**
 * Short how-to for a new feature (owner's rule since 0.14.0): numbered steps and a button straight to it.
 * Shown in the update popup and, for good, under its version in "Was ist neu".
 */
export interface Guide {
  target: GuideTarget;
  text: Localized<{ steps: string[]; button: string }>;
}

/**
 * What changed, newest version first (spec 6.9). Rule: whoever raises the version in package.json adds
 * an entry here in the same step – a unit test fails otherwise. 3 to 5 short sentences per language, "du"/"you".
 * A new feature also gets a `guide`.
 */
export interface ChangelogEntry {
  version: string;
  date: string; // YYYY-MM-DD
  items: Localized<string[]>;
  guide?: Guide;
}

export const changelog: ChangelogEntry[] = [
  {
    version: '0.20.0',
    date: '2026-12-02',
    items: {
      de: [
        'Neu: Optionale App-Sperre mit Face ID, Fingerabdruck oder Handy-Code. Standardmäßig ist sie aus',
        'Sie sperrt beim Öffnen und nach der Rückkehr aus dem Hintergrund: sofort, nach 1 oder nach 5 Minuten',
        'Das ist eine Sichtsperre, keine Verschlüsselung: Die Einträge bleiben unverschlüsselt auf dem Handy',
        'Speichere weiter Sicherungen: Löschst du die Browserdaten, sind Sperre und Einträge weg',
      ],
      en: [
        'New: optional app lock with Face ID, fingerprint or phone passcode. It is off by default',
        'It locks on opening and after coming back from the background: immediately, after 1 or after 5 minutes',
        'It is a screen lock, not encryption: the entries stay unencrypted on the phone',
        'Keep saving backups: if you clear the browser data, the lock and the entries are gone',
      ],
    },
    guide: {
      target: 'lock',
      text: {
        de: {
          steps: ['Öffne Einstellungen → Daten & Backup.', 'Schalte „App-Sperre“ ein und bestätige mit Face ID, Fingerabdruck oder Handy-Code.', 'Wähle, wann die App wieder gesperrt wird.'],
          button: 'Zur App-Sperre',
        },
        en: {
          steps: ['Open Settings → Data & backup.', 'Turn on “App lock” and confirm with Face ID, fingerprint or phone passcode.', 'Choose when the app locks again.'],
          button: 'Go to app lock',
        },
      },
    },
  },
  {
    version: '0.19.0',
    date: '2026-11-23',
    items: {
      de: [
        'Neu: Mit Partner abgleichen. So habt ihr auf zwei Handys dieselben Einträge und Meilensteine',
        'Ihr schickt euch eine verschlüsselte Datei, zum Beispiel per Signal oder WhatsApp, ganz ohne Konto oder Server',
        'Gelöschte Einträge bleiben beim Abgleich und beim Zusammenführen gelöscht',
        'Ein gesendeter Stand zählt auch als Sicherung',
      ],
      en: [
        'New: Sync with partner, so two phones have the same entries and milestones',
        'You send each other an encrypted file, for example via Signal or WhatsApp, without any account or server',
        'Deleted entries stay deleted when you sync or merge',
        'A sent update also counts as a backup',
      ],
    },
    guide: {
      target: 'partner',
      text: {
        de: {
          steps: [
            'Öffne Einstellungen → Mit Partner abgleichen',
            'Wählt ein gemeinsames Passwort, auf beiden Handys gleich',
            'Tippe auf „Stand senden“ und auf dem anderen Handy auf „Stand übernehmen“, dann umgekehrt',
          ],
          button: 'Zum Abgleich',
        },
        en: {
          steps: [
            'Open Settings → Sync with partner',
            'Choose a shared password, the same on both phones',
            'Tap “Send sync file”, then “Merge sync file” on the other phone, then do the same the other way round',
          ],
          button: 'Go to sync',
        },
      },
    },
  },
  {
    version: '0.18.0',
    date: '2026-11-23',
    items: {
      de: [
        'Neu: ein Foto deines Babys im Profil, ganz freiwillig',
        'Es erscheint oben auf Heute und in den Einstellungen',
        'Das Foto bleibt nur auf deinem Handy, wird verkleinert und ohne Ort oder Kameradaten gespeichert',
        'Es kommt mit in deine Sicherung; entfernen kannst du es jederzeit',
      ],
      en: [
        'New: a photo of your baby in the profile, completely optional',
        'It shows at the top of Today and in Settings',
        'The photo stays on your phone only, is made smaller and saved without location or camera data',
        'It goes into your backup; you can remove it any time',
      ],
    },
    guide: {
      target: 'profile',
      text: {
        de: {
          steps: ['Öffne Einstellungen', 'Tippe beim Profil auf den Stift', 'Tippe auf „Foto wählen“ und dann auf „Speichern“'],
          button: 'Zum Profil',
        },
        en: {
          steps: ['Open Settings', 'Tap the pencil next to the profile', 'Tap “Choose photo”, then “Save”'],
          button: 'Go to profile',
        },
      },
    },
  },
  {
    version: '0.17.0',
    date: '2026-11-22',
    items: {
      de: [
        'Die Einstellungen sind jetzt eine kurze Übersicht mit Unterseiten: Erfassen, Daten & Backup, Darstellung und Über die App',
        'Hell, Dunkel oder Nachts wählst du unter Darstellung in einer einzigen Auswahl',
        'Die Sprache stellst du direkt in der Übersicht um',
        'Ein Punkt bei „Daten & Backup“ zeigt, wenn eine Sicherung fällig ist',
      ],
      en: [
        'Settings are now a short overview with sub pages: What to track, Data & backup, Appearance and About the app',
        'Pick Light, Dark or At night under Appearance in a single choice',
        'Change the language right on the overview',
        'A dot next to “Data & backup” shows when a backup is due',
      ],
    },
  },
  {
    version: '0.16.1',
    date: '2026-11-22',
    items: {
      de: [
        'Neu unter Einstellungen → Über die App: „Datenschutz“ erklärt, was mit deinen Daten passiert',
        'Kurz: Deine Einträge bleiben auf deinem Handy, ohne Konto, Werbung und Analyse',
        'Baby Time ist jetzt Open Source: Der Code liegt öffentlich auf GitHub',
      ],
      en: [
        'New under Settings → About the app: “Privacy” explains what happens to your data',
        'In short: your entries stay on your phone, with no account, ads or analytics',
        'Baby Time is now open source: the code is public on GitHub',
      ],
    },
  },
  {
    version: '0.16.0',
    date: '2026-11-16',
    items: {
      de: [
        'Neu: eine kurze Einführung in fünf Bildern – Stillen, Windel und Schlaf, Korrigieren, Nachtansicht und Sicherung',
        'Sie erscheint nach dem ersten Start und lässt sich überspringen',
        'Du kannst sie jederzeit unter Einstellungen → „So funktioniert Baby Time“ wieder ansehen',
      ],
      en: [
        'New: a short introduction in five pictures – breastfeeding, diaper and sleep, fixing mistakes, night view and backup',
        'It appears after the first start and can be skipped',
        'You can see it again any time under Settings → “How Baby Time works”',
      ],
    },
    guide: {
      target: 'tutorial',
      text: {
        de: {
          steps: ['Öffne Einstellungen', 'Scrolle zu „Über die App“', 'Tippe auf „So funktioniert Baby Time“'],
          button: 'Zur Einführung',
        },
        en: {
          steps: ['Open Settings', 'Scroll to “About the app”', 'Tap “How Baby Time works”'],
          button: 'Go to introduction',
        },
      },
    },
  },
  {
    version: '0.15.2',
    date: '2026-11-16',
    items: {
      de: [
        'Die Spracheinstellung „Automatisch“ heißt jetzt „System“',
        'System erkennt die Sprache des Handys zuverlässiger, auch wenn der Browser noch eine andere Sprache für Webseiten eingestellt hat',
        'Unter „Sprache · Language“ steht jetzt, welche Sprache erkannt wurde',
      ],
      en: [
        'The language option “Automatisch” is now called “System”',
        'System detects your phone’s language more reliably, even if your browser still prefers another language for websites',
        '“Sprache · Language” now shows which language was detected',
      ],
    },
  },
  {
    version: '0.15.1',
    date: '2026-11-16',
    items: {
      de: [
        'In den Einstellungen wird „Automatisch“ bei der Sprache nicht mehr abgeschnitten',
        'Auch bei großer Schrift auf dem Handy bleiben alle drei Knöpfe lesbar',
        'Sonst hat sich nichts geändert: Deine Einträge bleiben, wie sie sind',
      ],
      en: [
        'In the settings, "Automatisch" for the language is no longer cut off',
        'All three buttons stay readable even with large text on your phone',
        'Nothing else changed: your entries stay as they are',
      ],
    },
  },
  {
    version: '0.15.0',
    date: '2026-11-15',
    items: {
      de: [
        'Die Sicherung heißt überall gleich: „Sicherung speichern“, „Sicherung mit Passwort“, „Sicherung wiederherstellen“',
        'Beim Wiederherstellen und Löschen steht jetzt dabei, dass auch Meilensteine und Profil betroffen sind',
        'Der Hinweis, alte Sicherungen zu löschen, ist weg: Bewahre sie lieber gut auf',
        'Klarere Begriffe im englischen Modus, zum Beispiel „Breastfeed“ statt „Feed“',
        'Der Ring in der Nachtansicht füllt sich nur noch beim Stillen, nicht mehr als Countdown; die Tab-Beschriftung ist etwas größer',
      ],
      en: [
        'Breastfeeding is now called “Breastfeed”, so it can’t be confused with the bottle',
        'Backups have one name everywhere: “Save backup”, “Backup with password”, “Restore backup”',
        'Restoring and deleting now say that milestones and the profile are included too',
        'Clearer English: “5 min ago”, “Diaper · wet + dirty” and “Average … per day”',
        'The ring in the night view only fills while breastfeeding, no more countdown; the tab labels are a little bigger',
      ],
    },
  },
  {
    version: '0.14.1',
    date: '2026-11-15',
    items: {
      de: [
        'Die Tageszähler auf Heute stehen in Dreierreihen, auch mit Flasche und Abpumpen bleibt alles lesbar',
        '„Zuletzt gestillt vor“ macht klar, dass die große Zahl die Zeit seit dem Stillen ist',
        'In der Nachtansicht steht „vor“ bei den Zeiten, damit 2:05 nicht wie eine Uhrzeit aussieht',
        'Zahl und Einheit bleiben in einer Zeile zusammen',
      ],
      en: [
        'The daily counters on Today sit in rows of three, so they stay readable with bottle and pumping',
        '“Since last feed” makes clear that the big number is the time since feeding',
        'The night view says “since” with its times, so 2:05 no longer looks like a clock time',
        'Numbers and their units stay on one line',
      ],
    },
  },
  {
    version: '0.14.0',
    date: '2026-11-15',
    items: {
      de: [
        'Baby Time gibt es jetzt auch auf Englisch',
        'Die App folgt automatisch der Sprache deines Handys',
        'Du kannst die Sprache in den Einstellungen auch selbst wählen',
      ],
      en: [
        'Baby Time now speaks English',
        'The app follows your phone’s language automatically',
        'You can also pick the language yourself in the settings',
      ],
    },
    guide: {
      target: 'language',
      text: {
        de: {
          steps: ['Öffne Einstellungen → Darstellung', 'Tippe bei „Sprache · Language“ auf Deutsch, English oder System', 'Die App startet kurz neu, deine Einträge bleiben'],
          button: 'Zur Sprache',
        },
        en: {
          steps: ['Open Settings → Appearance', 'Under “Sprache · Language”, tap Deutsch, English or System', 'The app restarts briefly, your entries stay'],
          button: 'Go to language',
        },
      },
    },
  },
  {
    version: '0.13.0',
    date: '2026-11-15',
    items: {
      de: [
        'Neu in den Einstellungen: „Feedback senden“ öffnet eine E-Mail mit Version und Gerät, du schickst sie selbst ab',
        'Unter „Über die App“ steht jetzt genauer, was mit deinen Daten passiert: Sie bleiben auf dem Handy',
        'Baby Time ist eine Testversion: Sichere deine Daten ab und zu über „Sicherung speichern“',
      ],
      en: [
        'New in the settings: “Send feedback” opens an email with version and device, you send it yourself',
        '“About the app” now explains in more detail what happens to your data: it stays on your phone',
        'Baby Time is a test version: back up your data now and then with “Save backup”',
      ],
    },
    guide: {
      target: 'feedback',
      text: {
        de: {
          steps: ['Öffne Einstellungen → Über die App', 'Tippe auf „Feedback senden“', 'Schreib kurz, was passiert ist, und tippe in deiner Mail-App auf Senden'],
          button: 'Zum Feedback',
        },
        en: {
          steps: ['Open Settings → About the app', 'Tap “Send feedback”', 'Briefly describe what happened and tap Send in your mail app'],
          button: 'Go to feedback',
        },
      },
    },
  },
  {
    version: '0.12.0',
    date: '2026-11-08',
    items: {
      de: [
        'Vertippt? Der kleine Stift auf den Karten von Heute öffnet den letzten Eintrag zum Bearbeiten oder Löschen',
        'Läuft Stillen oder Schlaf, hat die Karte einen farbigen Rand und einen blinkenden Punkt',
        '„Nächste Seite“: Die andere Seite ist jetzt ein Ring, die nächste deutlich hervorgehoben',
        'Die Zeitleiste ist höher, mit gut sichtbarer Markierung „jetzt“',
        'Auf Android-Handys vibriert es kurz, wenn ein Eintrag gespeichert ist',
      ],
      en: [
        'Mistyped? The small pencil on the Today cards opens the last entry to edit or delete it',
        'While a feed or sleep is running, its card has a coloured border and a blinking dot',
        '“Next side”: the other side is now a ring, the next one clearly highlighted',
        'The timeline is taller, with a clearly visible “now” mark',
        'On Android phones a short vibration confirms that an entry is saved',
      ],
    },
  },
  {
    version: '0.11.0',
    date: '2026-11-05',
    items: {
      de: [
        'Neuer Tab „Meilensteine“: Halte das erste Lächeln, den ersten Zahn und mehr mit Datum fest',
        'Vorschläge antippen oder eigene Meilensteine eintragen, gern mit Notiz',
        'Mit Geburtsdatum steht dabei, wie alt dein Baby war',
        'Meilensteine sind Teil der Sicherung',
        'Kein Bedarf? Einstellungen → Meilensteine ausschalten',
      ],
      en: [
        'New “Milestones” tab: capture the first smile, the first tooth and more, with a date',
        'Tap a suggestion or add your own milestones, with a note if you like',
        'With a date of birth, it shows how old your baby was',
        'Milestones are part of the backup',
        'Don’t need them? Settings → switch Milestones off',
      ],
    },
  },
  {
    version: '0.10.0',
    date: '2026-11-05',
    items: {
      de: [
        'Neu in den Einstellungen: Akzentfarbe – Rosé, Grün, Lila, Blau oder Orange',
        'Knöpfe, Schalter und Markierungen nehmen die Farbe sofort an, hell wie dunkel',
        'Alle Farben sind gut lesbar geprüft',
      ],
      en: [
        'New in the settings: accent colour – rosé, green, purple, blue or orange',
        'Buttons, switches and highlights take on the colour right away, light or dark',
        'All colours are checked for good readability',
      ],
    },
  },
  {
    version: '0.9.0',
    date: '2026-11-05',
    items: {
      de: [
        'Neu im Verlauf: die Wochenansicht, oben über „Woche“',
        'Für Stillen, Windeln, Schlaf und Milch je ein kleines Balkendiagramm von Montag bis Sonntag',
        'Dazu der Durchschnitt pro Tag, zum Beispiel für die Hebamme',
        'Mit den Pfeilen blätterst du zu früheren Wochen',
      ],
      en: [
        'New in the history: the week view, via “Week” at the top',
        'A small bar chart from Monday to Sunday for feeds, diapers, sleep and milk',
        'Plus the average per day, for example for your midwife',
        'Use the arrows to go back to earlier weeks',
      ],
    },
  },
  {
    version: '0.8.0',
    date: '2026-11-05',
    items: {
      de: [
        'Neu in den Einstellungen: „Was möchtest du festhalten?“ – Stillen, Flasche, Abpumpen, Windel und Schlaf einzeln ein- und ausschalten',
        'Ausgeschaltetes verschwindet von Heute, deine Einträge bleiben im Verlauf',
        'Die Zeitleiste auf Heute lässt sich ausblenden',
        'Heute ist luftiger: alles passt ohne Scrollen auf den Bildschirm, die Knöpfe haben Symbole',
        'Die App lässt sich nicht mehr versehentlich zoomen',
      ],
      en: [
        'New in the settings: “What do you want to track?” – switch breastfeeding, bottle, pumping, diaper and sleep on or off',
        'Anything switched off disappears from Today, your entries stay in the history',
        'The timeline on Today can be hidden',
        'Today is airier: everything fits on the screen without scrolling, the buttons have icons',
        'The app no longer zooms by accident',
      ],
    },
  },
  {
    version: '0.7.0',
    date: '2026-11-05',
    items: {
      de: [
        'Neu in den Einstellungen: „Nachts automatisch“ – von 20 bis 7 Uhr dunkel',
        'Nachts zeigt Heute eine ruhige Nachtansicht mit großem Ring und großen Knöpfen',
        'Mit der Sonne oben rechts kommst du zur gewohnten Ansicht, mit dem Mond zurück',
        'Neu auf Heute: eine Zeitleiste von 0 bis 24 Uhr mit Schlaf, Stillen, Windeln und Flasche',
      ],
      en: [
        'New in the settings: “Dark at night” – dark from 8 p.m. to 7 a.m.',
        'At night, Today shows a calm night view with a big ring and big buttons',
        'The sun at the top right takes you to the usual view, the moon brings you back',
        'New on Today: a timeline from midnight to midnight with sleep, feeds, diapers and bottles',
      ],
    },
  },
  {
    version: '0.6.0',
    date: '2026-11-05',
    items: {
      de: [
        'Neu: Flasche und Abpumpen, unten über den Knopf „Flasche“',
        'Menge mit Plus und Minus, dazu Muttermilch oder Pulvermilch bzw. die Seite',
        'Das Fenster merkt sich deine letzte Menge, meist reicht ein Tipp auf „Speichern“',
        'Heute und der Verlauf zeigen, wie viel Milch es am Tag war',
        'Bei den Neuerungen begrüßt dich jetzt ein lachendes Baby',
      ],
      en: [
        'New: bottle and pumping, via the “Bottle” button at the bottom',
        'Amount with plus and minus, plus breast milk or formula, or the side',
        'It remembers your last amount, so one tap on “Save” is usually enough',
        'Today and the history show how much milk there was each day',
        'A laughing baby now greets you with the news',
      ],
    },
  },
  {
    version: '0.5.0',
    date: '2026-11-05',
    items: {
      de: [
        'Läuft ein Stillen, zeigt Heute die Seite und unten „Stillen läuft“ mit Timer',
        'Die Tageszähler stehen jetzt in einer festen Leiste',
        'Windel auch „vor 5, 15 oder 30 Min“ eintragen, direkt im Windel-Fenster',
        'Beim Stillen siehst du die Zeit pro Seite, der Ring hat Markierungen alle 5 Minuten',
        'Im Verlauf: Tagessummen und der Abstand zwischen den Mahlzeiten',
      ],
      en: [
        'While a feed is running, Today shows the side and “Feeding” with a timer at the bottom',
        'The daily counters now sit in a fixed bar',
        'Log a diaper “5, 15 or 30 min ago” right in the diaper sheet',
        'While feeding you see the time per side, the ring has a mark every 5 minutes',
        'In the history: daily totals and the gap between feeds',
      ],
    },
  },
  {
    version: '0.4.3',
    date: '2026-11-05',
    items: {
      de: [
        'Neu in den Einstellungen: Sicherung mit Passwort exportieren',
        'Eine geschützte Sicherung lässt sich nur mit dem Passwort wiederherstellen',
        'Ohne Passwort gibt es keinen Weg zurück, also gut merken',
      ],
      en: [
        'New in the settings: export a backup with a password',
        'A protected backup can only be restored with the password',
        'Without the password there’s no way back, so keep it safe',
      ],
    },
  },
  {
    version: '0.4.2',
    date: '2026-10-21',
    items: {
      de: [
        'Das Geburtsdatum darf höchstens 24 Monate zurückliegen',
        'Das Alter steht jetzt in Wochen und Monaten statt in Tagen',
        'Bei einem zu alten Datum erscheint eine verständliche Meldung am Feld',
      ],
      en: [
        'The date of birth can be at most 24 months ago',
        'The age now shows in weeks and months instead of days',
        'A date that is too old shows a clear message at the field',
      ],
    },
  },
  {
    version: '0.4.1',
    date: '2026-10-21',
    items: {
      de: [
        'Vollbild auf Android, ohne helle Leiste am unteren Rand',
        'Dunkleres Startbild beim Öffnen der App',
        'Für beides die App einmal vom Startbildschirm löschen und neu installieren',
      ],
      en: [
        'Full screen on Android, without the light bar at the bottom',
        'Darker start screen when the app opens',
        'For both, remove the app from the home screen once and install it again',
      ],
    },
  },
  {
    version: '0.4.0',
    date: '2026-10-21',
    items: {
      de: [
        'Neuer Tab „Einstellungen“ mit Profil, Darstellung und Daten',
        'Du siehst, wann deine letzte Sicherung war, und wirst nach zwei Wochen erinnert',
        'Oben rechts auf Heute: Version antippen und nach Updates suchen',
        'Neue Version bereit? Ein Tipp auf „Update bereit“ startet sie',
      ],
      en: [
        'New “Settings” tab with profile, appearance and data',
        'You see when your last backup was and get a reminder after two weeks',
        'Top right on Today: tap the version to check for updates',
        'New version ready? One tap on “Update ready” starts it',
      ],
    },
  },
  {
    version: '0.3.1',
    date: '2026-10-21',
    items: {
      de: [
        'Helles Design ist jetzt immer der Standard',
        'Dunkles Design zum Einschalten: Verlauf → Info-Knopf → Dunkles Design',
        'Dunkles Design besser lesbar, mit farbigen Karten',
        'Versionsnummer oben rechts auf Heute',
      ],
      en: [
        'The light design is now always the default',
        'Dark design to switch on: History → info button → Dark design',
        'Dark design easier to read, with coloured cards',
        'Version number at the top right on Today',
      ],
    },
  },
  {
    version: '0.3.0',
    date: '2026-10-21',
    items: {
      de: [
        'Verlauf: Einträge ändern, löschen und nachtragen',
        'Dunkles Design für die Nacht, automatisch nach Handy-Einstellung',
        'Datensicherung als Datei: exportieren und wiederherstellen',
        'Name und Geburtsdatum deines Babys, beides freiwillig',
        'Schlaf zählt jetzt minutengenau',
      ],
      en: [
        'History: edit, delete and add entries later',
        'Dark design for the night, automatically following your phone',
        'Backup as a file: export and restore',
        'Your baby’s name and date of birth, both optional',
        'Sleep now counts to the minute',
      ],
    },
  },
  {
    version: '0.2.0',
    date: '2026-10-21',
    items: {
      de: [
        'Stillen mit Timer und Seitenwechsel',
        'Windel und Schlaf mit ein, zwei Taps eintragen',
        'Rückgängig, falls du dich vertippt hast',
        'Installierbar und auch offline nutzbar',
      ],
      en: [
        'Breastfeeding with timer and side switch',
        'Log diapers and sleep in one or two taps',
        'Undo, in case you mistyped',
        'Installable and usable offline',
      ],
    },
  },
];
