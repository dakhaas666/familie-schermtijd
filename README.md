# Familie Schermtijd

Webapp die de schermtijd van **PlayStation** (PS Family/PS-app), **Nintendo Switch** (Parental Controls-app) en **Android/Family Link** per kind per dag samenbrengt in één totaaloverzicht.

> **Waarom handmatige invoer?** PlayStation, Nintendo en Google Family Link hebben **geen openbare API**. De gegevens uit die family-apps kunnen niet automatisch (en op Android/iOS ook niet lokaal) worden uitgelezen door een webapp. Daarom werkt deze app met snelle daginvoer: je kijkt even in de drie family-apps en tikt de tijden in — dat kost per dag minder dan een minuut.

## Functies

- **Snelle daginvoer** per platform met knoppen (−30 … +60 min) en directe invoer; elke wijziging wordt automatisch opgeslagen.
- **Dagtotaal per kind** over alle drie de platforms, met waarschuwing bij overschrijden van de daglimiet.
- **Weekoverzicht** met gestapelde balken per dag, weektotalen en gemiddelde per platform.
- **Instellingen** voor namen van kinderen en daglimieten (standaard: Robin, 120 min).

## Techniek

- Next.js (App Router) + TypeScript, geen andere dependencies.
- Gegevens worden server-side opgeslagen in `data/entries.json` en `data/settings.json` (worden niet in git gezet).

## Lokaal draaien

```bash
npm install
npm run dev
```

Open daarna http://localhost:3000.

Voor productie: `npm run build && npm start`.

> Let op: bij hosting op Vercel is het bestandssysteem niet permanent; host de app op een eigen server/NAS/Docker (of voeg later een echte database toe) om gegevens te bewaren.
