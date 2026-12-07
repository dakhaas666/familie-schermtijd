# Familie Schermtijd

App die de schermtijd van **PlayStation** (PS Family/PS-app), **Nintendo Switch** (Parental Controls-app) en **Android/Family Link** per kind per dag samenbrengt in één totaaloverzicht. Werkt als **PWA**: installeerbaar op telefoon en PC, ook offline te gebruiken, en alle gegevens blijven lokaal op het apparaat.

> **Waarom handmatige invoer?** PlayStation, Nintendo en Google Family Link hebben **geen openbare API**. De gegevens uit die family-apps kunnen niet automatisch (en op Android/iOS ook niet lokaal) worden uitgelezen. Daarom werkt deze app met snelle daginvoer: je kijkt even in de drie family-apps en tikt de tijden in — minder dan een minuut per dag.

## Functies

- **Snelle daginvoer** per platform met knoppen (−30 … +60 min) en directe invoer; meteen opgeslagen.
- **Dagtotaal per kind** over alle platforms, met waarschuwing bij overschrijden van de daglimiet.
- **Weekoverzicht** met gestapelde balken per dag, weektotalen en gemiddelde per platform.
- **Instellingen** voor kinderen en daglimieten (standaard: Robin, 120 min).
- **PWA**: via "Toevoegen aan startscherm" een eigen app-icoon, werkt offline.
- **Back-up**: exporteren en importeren van alle gegevens via een JSON-bestand.
- **Handleiding**: in de app beschikbaar via de link onderaan, of direct op `/handleiding/`.

## Installeren op je telefoon (Android/iPhone)

Na elke push naar `main` wordt de app automatisch gebouwd en gepubliceerd op **GitHub Pages** (zie `.github/workflows/pages.yml`):

**https://dakhaas666.github.io/familie-schermtijd/**

- **Android (Chrome):** open de URL → menu ⋮ → **Toevoegen aan startscherm**. De app krijgt een eigen icoon en werkt daarna ook offline; de gegevens staan in de opslag van je telefoon.
- **iPhone/iPad (Safari):** open de URL → Deel-knop → **Zet op beginscherm**.

> Let op: de gegevens staan per apparaat apart (geen synchronisatie). Gebruik **Instellingen → Back-up downloaden / importeren** om gegevens over te zetten of een kopie te bewaren.

## Lokaal op de PC

```bash
npm install
npm run dev
```

Open daarna http://localhost:3000.

Voor een productiebuild: `npm run build` (statische export in `out/`, te serveren met bijv. `npx serve out`). Voor een build die compatible is met GitHub Pages:

```bash
NEXT_PUBLIC_BASE_PATH=/familie-schermtijd npm run build
```

## Techniek

- Next.js (App Router) + TypeScript, volledig **client-side**: gegevens in `localStorage` van de browser, geen server of database nodig.
- Service worker (`public/sw.js`) zorgt voor offline gebruik; manifest via `app/manifest.ts`.
- Automatische deploy naar GitHub Pages via GitHub Actions.
