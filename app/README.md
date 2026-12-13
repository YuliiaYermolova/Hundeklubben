# Hundeklubben

En enkel nettside med Firebase Authentication og Cloud Firestore. Brukere kan registrere seg, logge inn med e-post eller Google, logge ut og administrere sine egne hunder. Listen oppdateres i sanntid.

## Slik setter du opp prosjektet

1. Firebase-webappen er allerede koblet til i `src/firebase.js`.
2. Under **Authentication → Sign-in method**, slå på **Email/Password** og **Google**.
3. Under **Firestore Database**, opprett en database.
4. Åpne **Firestore Database → Rules**, lim inn innholdet fra `firestore.rules` og publiser.
5. Installer avhengigheter og start nettsiden:

```bash
npm install
npm run dev
```

Reglene kan også publiseres med Firebase CLI:

```bash
npx firebase-tools login
npx firebase-tools use --add
npx firebase-tools deploy --only firestore:rules
```

## Data i Firestore

```text
users/{brukerId}
  name
  email
  createdAt
  dogs/{hundId}
    name
    age
    breed
    createdAt
```

Dokument-ID-en i `users` er den samme som brukerens `uid` i Firebase Authentication. Hver hund ligger i en under samling under riktig bruker. Derfor er koblingen mellom bruker og hund en del av dokumentstien.

## Slik virker sikkerheten

Firebase Authentication bekrefter hvem brukeren er og gir brukeren en unik `uid`. Firestore lagrer profilen og hundene. Security Rules sjekker `request.auth.uid` mot `userId` i dokumentstien. En bruker kan derfor bare lese, opprette, endre og slette data under sin egen profil. Reglene kontrollerer også feltene og tillater ikke at `createdAt` endres.

`onSnapshot` lytter på brukerens hundesamling og oppdaterer listen når dataene endres. Redigering bruker `updateDoc`, mens sletting bruker `deleteDoc`.

## Mappestruktur

- `index.html`: sidene, skjemaene og hundelisten
- `src/main.js`: innlogging, registrering og CRUD for hunder
- `src/firebase.js`: tilkobling til Firebase
- `src/styles.css`: responsivt design
- `firestore.rules`: sikkerhetsregler og datavalidering

## Legge prosjektet på GitHub

Ikke last opp private Admin SDK-nøkler eller andre passord. Send gjerne flere små commits underveis slik at arbeidsprosessen synes:

```bash
git add .
git commit -m "Lag hundeklubb med Firebase"
gh repo create hundeklubben --private --source=. --push
```

Dersom repoet er privat, må læreren legges til som collaborator.
