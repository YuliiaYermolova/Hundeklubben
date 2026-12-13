# Hundeklubben

Dette er skoleprosjektet mitt. Jeg har laget en nettside for en hundeklubb der brukere kan opprette en konto, logge inn og holde oversikt over hundene sine.

## Hva kan brukeren gjøre?

- Registrere seg med e-post og passord
- Logge inn med e-post eller Google
- Få opprettet en egen brukerprofil i Firestore
- Legge til hunder med navn, alder og rase
- Se sine egne hunder
- Redigere og slette hunder
- Se endringer i sanntid
- Logge ut

## Teknologi jeg har brukt

- HTML og CSS for struktur og design
- JavaScript for funksjonaliteten
- Vite for å kjøre og bygge prosjektet
- Firebase Authentication for innlogging
- Cloud Firestore for lagring av brukerprofiler og hunder

## Slik kjører du prosjektet

```bash
npm install
npm run dev
```

Firebase-konfigurasjonen ligger i `src/firebase.js`.

## Slik er dataene organisert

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

Når en bruker registrerer seg, får brukeren en unik `uid` fra Firebase Authentication. Jeg bruker denne ID-en som dokument-ID i `users`.

Hundene ligger i en undersamling under brukeren. Jeg valgte denne strukturen fordi det er enkelt å se hvilken bruker hundene tilhører.

## Sikkerhet

Jeg har laget Firestore Security Rules som sjekker at brukeren er logget inn, og at `request.auth.uid` er den samme som `userId` i dokumentstien. Derfor kan en bruker bare lese og endre sine egne data.

Reglene kontrollerer også at hundene har riktige felt, at alderen er mellom 0 og 40 år, og at `createdAt` ikke kan endres.

Jeg bruker `onSnapshot` for at listen med hunder skal oppdateres med en gang når noe endres i Firestore.

## Viktige filer

- `index.html`: sidene og skjemaene
- `src/main.js`: innlogging, registrering og funksjoner for hundene
- `src/firebase.js`: kobling til Firebase
- `src/styles.css`: design og mobiltilpasning
- `firestore.rules`: regler for tilgang og kontroll av data

## Testing

Jeg har testet registrering, innlogging, utlogging, oppretting av profil og legging til, redigering og sletting av hunder. Jeg har også kontrollert at brukere ikke får tilgang til data uten å være logget inn.
