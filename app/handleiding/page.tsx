import type { Metadata } from 'next';

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

export const metadata: Metadata = {
  title: 'Handleiding — Familie Schermtijd',
  description: 'Gebruikershandleiding van Familie Schermtijd',
};

function Img({ file, caption }: { file: string; caption: string }) {
  return (
    <figure>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${base}/handleiding/${file}`} alt={caption} loading="lazy" />
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

export default function Handleiding() {
  return (
    <main className="manual">
      <a className="back-link" href={`${base}/`}>
        ‹ Terug naar de app
      </a>

      <h1>Handleiding — Familie Schermtijd</h1>
      <p className="intro">
        Familie Schermtijd brengt de schermtijd van <strong>PlayStation</strong>,{' '}
        <strong>Nintendo Switch</strong> en <strong>Android (Family Link)</strong> samen in één
        dagtotaal per kind. Je vult de tijden elke dag kort in en de app rekent alles uit.
      </p>

      <section>
        <h2>1. Dagelijks gebruik: tijden invoeren</h2>
        <p>
          Kies bovenaan de juiste dag (met de pijlen ‹ › , de kalender of de knop{' '}
          <em>Vandaag</em>). Per platform tik je op de plusknoppen om minuten toe te voegen, of
          je typt het getal direct in het veld. De min-knoppen corrigeren als je iets te veel
          hebt ingevuld. Elke wijziging wordt meteen opgeslagen — er is geen aparte
          opslagknop.
        </p>
        <Img file="datum.png" caption="Dag kiezen: pijlen, kalenderveld en de Vandaag-knop." />
        <Img
          file="daginvoer.png"
          caption="Daginvoer: per platform minuten toevoegen. Onderaan zie je het dagtotaal en hoeveel er nog van de limiet over is."
        />
        <p>
          <strong>Waar haal je de tijden vandaan?</strong> Even in de drie family-apps kijken:
          de PlayStation-app toont de speeltijd per account, de Nintendo Switch
          Parental Controls-app toont de speeltijd per dag, en Family Link toont de
          schermtijd van het Android-apparaat. In totaal kost dat minder dan een minuut
          per dag.
        </p>
      </section>

      <section>
        <h2>2. Het weekoverzicht</h2>
        <p>
          Onder de daginvoer staat automatisch het overzicht van de lopende week
          (maandag t/m zondag). De gestapelde balken laten per dag zien hoe lang er op welk
          platform is gespeeld; de tabel eronder toont de weektotalen en het gemiddelde
          per dag. Zo zie je in één oogopslag hoe de week eruitziet.
        </p>
        <Img
          file="weekoverzicht.png"
          caption="Weekoverzicht: balken per dag (gestapeld per platform) plus weektotalen en gemiddelden."
        />
      </section>

      <section>
        <h2>3. Kinderen en daglimieten instellen</h2>
        <p>
          Klik onderaan op <em>Instellingen</em>. Per kind stel je de naam en een daglimiet
          in minuten in. Overschrijdt het dagtotaal de limiet, dan kleurt de melding onder
          de daginvoer rood. Voeg je meer kinderen toe, dan verschijnt er bovenin de app
          een tabblad per kind. Verwijderen kan alleen zolang er minstens één kind overblijft.
        </p>
        <Img
          file="instellingen.png"
          caption="Instellingen: naam en daglimiet per kind, met knoppen om kinderen toe te voegen of te verwijderen."
        />
      </section>

      <section>
        <h2>4. Back-up maken en terugzetten</h2>
        <p>
          De gegevens staan <strong>lokaal op het apparaat</strong> waarop je ze invult
          (in de opslag van je browser) — er is geen server en niets gaat naar buiten. Maak
          daarom regelmatig een back-up: <em>Instellingen → Back-up downloaden</em>. Je
          krijgt een JSON-bestand dat je op een veilige plek bewaart. Met{' '}
          <em>Back-up importeren</em> zet je die gegevens terug, bijvoorbeeld op een nieuw
          toestel.
        </p>
        <Img file="back-up.png" caption="Back-up maken en terugzetten via Instellingen." />
        <p>
          <strong>Let op:</strong> gebruik je de app op twee apparaten (bijv. telefoon én
          laptop), dan hebben beide hun eigen gegevens. Om te synchroniseren: download een
          back-up op het ene apparaat en importeer die op het andere.
        </p>
      </section>

      <section>
        <h2>5. Installeren als app op je telefoon of PC</h2>
        <p>
          De app is een zogenoemde PWA: je installeert hem vanuit de browser en daarna
          gedraagt hij zich als een gewone app, inclusief eigen icoon, volledig scherm en
          offline gebruik.
        </p>
        <Img
          file="installeren.png"
          caption="Installeren op Android met Chrome: menu ⋮ → Toevoegen aan startscherm."
        />
        <ul>
          <li>
            <strong>Android (Chrome):</strong> open de site → menu <strong>⋮</strong> →{' '}
            <em>Toevoegen aan startscherm</em>.
          </li>
          <li>
            <strong>iPhone/iPad (Safari):</strong> open de site → de <em>Deel</em>-knop →{' '}
            <em>Zet op beginscherm</em>.
          </li>
          <li>
            <strong>PC (Chrome/Edge):</strong> open de site → het installeren-icoontje in de
            adresbalk → <em>Installeren</em>.
          </li>
        </ul>
      </section>

      <section>
        <h2>6. Vragen en problemen</h2>
        <ul>
          <li>
            <strong>Werkt de app zonder internet?</strong> Ja, na de eerste keer openen
            werkt hij volledig offline. Nieuwe invoer wordt gewoon lokaal bewaard.
          </li>
          <li>
            <strong>Mijn gegevens zijn weg?</strong> Meestal zijn ze in een andere browser
            of het incognitovenster terechtgekomen, of is de browsergegevens gewist. Controleer
            of je in dezelfde browser werkt; anders een back-up importeren.
          </li>
          <li>
            <strong>Ik wil alles wissen?</strong> Wis de sitegegevens van de app in je
            browserinstellingen (of verwijder de app en wis de gegevens), en importeer
            eventueel een back-up terug.
          </li>
          <li>
            <strong>Waarom handmatig invoeren?</strong> PlayStation, Nintendo en Google
            Family Link bieden geen openbare API en staan niet toe dat andere apps hun
            gegevens uitlezen. Handmatige invoer is daardoor de betrouwbaarste methode.
          </li>
        </ul>
      </section>

      <footer className="manual-footer">
        Familie Schermtijd — voor thuisgebruik. Vragen of verbeteringen? Neem contact op met
        de beheerder van de app.
      </footer>
    </main>
  );
}
