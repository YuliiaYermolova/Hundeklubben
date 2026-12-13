# Hundeklubben

Dette er skoleprosjektet mitt. Jeg har laget en nettside for en hundeklubb der hver bruker kan ha en egen konto og registrere hundene sine. Målet var å lage en side som er enkel å bruke, samtidig som informasjonen lagres trygt og kun er tilgjengelig for riktig bruker.

## Funksjonalitet

En bruker kan registrere seg med e-post og passord eller logge inn med Google. Etter innlogging kommer brukeren til en personlig side. Her vises navnet og e-postadressen, og brukeren kan se hvor mange hunder som er registrert.

Brukeren kan legge til en hund ved å skrive inn navn, alder og rase. Hundene vises i en liste på samme side. Det er også mulig å redigere opplysningene, slette en hund og logge ut. Siden fungerer både på datamaskin og mobil.

## Teknologivalg

Jeg har brukt HTML for innholdet, CSS for designet og JavaScript for funksjonaliteten. Vite brukes til å starte utviklingsserveren og bygge prosjektet.

Jeg valgte Firebase fordi det samler innlogging og database i samme system. Firebase Authentication håndterer brukerkontoer og innlogging, mens Cloud Firestore lagrer brukerprofiler og hunder. Da trengte jeg ikke å lage en egen server eller eget passordsystem.

## Innlogging og brukerprofil

Ved registrering bruker jeg `createUserWithEmailAndPassword` til å opprette brukeren i Firebase Authentication. Navnet lagres med `updateProfile`. Deretter opprettes et dokument i Firestore med navn, e-post og tidspunktet kontoen ble opprettet.

Ved Google-innlogging bruker jeg `signInWithPopup`. Hvis det er første gang brukeren logger inn, opprettes også en brukerprofil.

Funksjonen `onAuthStateChanged` følger med på om brukeren er logget inn eller ikke. Den bestemmer om nettsiden skal vise innloggingssiden eller brukerens hunder. Når brukeren logger ut, blir hundelisten koblet fra og innloggingssiden vises igjen.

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

Når en bruker registrerer seg, får brukeren en unik `uid` fra Firebase Authentication. Jeg bruker denne ID-en som dokument-ID i `users`. Derfor blir profilen knyttet til riktig konto.

Hundene ligger i en undersamling under brukeren. Jeg valgte denne strukturen fordi det er enkelt å se hvem som eier hver hund. Når nettsiden skal hente hunder, henter den bare fra `users/{brukerId}/dogs` for den innloggede brukeren.

## Legge til, redigere og slette hunder

Når en ny hund legges til, bruker jeg `addDoc`. Ved redigering bruker jeg `updateDoc`, og ved sletting bruker jeg `deleteDoc`. Brukeren må bekrefte sletting for å unngå at en hund blir slettet ved et uhell.

Jeg bruker `onSnapshot` til å lytte til brukerens hundesamling. Når et dokument legges til, endres eller slettes, får nettsiden beskjed og listen oppdateres automatisk. Derfor trenger brukeren ikke å laste siden på nytt.

## Sikkerhet

Jeg har laget Firestore Security Rules som sjekker at brukeren er logget inn, og at `request.auth.uid` er den samme som `userId` i dokumentstien. En bruker kan derfor ikke lese eller endre en annen brukers profil eller hunder.

Reglene kontrollerer også innholdet som lagres. Navn og rase må være tekst, alderen må være et tall mellom 0 og 40, og dokumentene kan bare inneholde feltene jeg har bestemt. Ved oppdatering kontrolleres det at `createdAt` ikke blir endret.

Dette er viktig fordi skjemaet på nettsiden alene ikke er nok til å beskytte dataene. Kontrollen må også skje i Firestore.

## Kodestruktur

`index.html` inneholder innloggingssiden, hundeskjemaet og listen med hunder. I `src/main.js` ligger koden for innlogging, registrering og funksjonene for hundene. `src/firebase.js` kobler prosjektet til Firebase, og `src/styles.css` inneholder designet og mobiltilpasningen. Tilgangskontroll og validering ligger i `firestore.rules`.

## Slik kjører du prosjektet

1. Åpne terminalen i `app`-mappen.
2. Kjør `npm install` for å installere pakkene.
3. Kjør `npm run dev` for å starte nettsiden.

Firebase-konfigurasjonen ligger i `src/firebase.js`.

## Testing

Jeg har testet at en bruker kan registrere seg, få opprettet en profil, logge inn og logge ut. Jeg har også testet at hunder kan legges til, redigeres og slettes, og at endringene vises med en gang.

Til slutt kontrollerte jeg at Firestore avviser forespørsler fra brukere som ikke er logget inn. Jeg har også kontrollert at siden kan bygges uten feil og at den fungerer på både store og små skjermer.
