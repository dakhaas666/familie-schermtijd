# Automatische koppelingen (experimenteel)

Dit mapje staat **los van de app**: het zijn hulpscripts die speeltijd uit de cloud-API's van Nintendo en PlayStation halen en plakken in een back-upbestand van de app.

> ⚠️ **Lees dit eerst.** Er bestaan geen openbare API's; deze scripts gebruiken onofficiële, reverse-engineered interfaces (dezelfde als de officiële apps intern gebruiken). Ze kunnen zonder aankondiging veranderen en officieel staan Sony/Nintendo dit niet toe. Gebruik op eigen risico, met mate (één keer per dag ophalen is ruim voldoende).

## Goed om te weten: geen wachtwoorden

Je voert je wachtwoord **nergens** in dit script in. Het werkt met *tokens* (digitaal toegangsbewijs):

- **Nintendo**: je opent een Nintendo-inlogpagina in je eigen browser, logt daar in, en plakt de terugstuur-URL in het script. Het script wisselt die URL in voor een langlopende *session token*.
- **PlayStation**: je kopieert de `npsso`-cookie uit je ingelogde browsersessie op playstation.com. Het script wisselt die in voor OAuth-tokens (met automatische refresh).

Tokens worden lokaal opgeslagen (`.nintendo-token.json`, `.psn-tokens.json` — staan in `.gitignore` en gaan nooit naar GitHub).

## Eenmalige voorbereiding

```bash
cd integraties
python3 -m venv .venv && source .venv/bin/activate    # Windows: .venv\Scripts\activate
pip install -r requirements.txt
```

## Back-up maken in de app

In de app: **Instellingen → Back-up downloaden** (bijv. `schermtijd-backup-2025-12-15.json`). Bewaar die in deze map.

## Nintendo ophalen

```bash
# eerste keer (logt via browser in en slaat het token op):
python sync.py nintendo --login --backup schermtijd-backup-2025-12-15.json

# daarna (elke dag of elke week):
python sync.py nintendo --backup schermtijd-backup-2025-12-15.json
```

## PlayStation ophalen

```bash
# eerste keer (vraagt om de npsso-cookie):
python sync.py ps --backup schermtijd-backup-2025-12-15.json

# daarna:
python sync.py ps --backup schermtijd-backup-2025-12-15.json
```

Opties: `--days 14` (meer dagen), `--child Naam` (naam in de app), `--psn-name Naam` (bij meerdere kinderen op PSN), `--tz Europe/Amsterdam`.

## Resultaat

Het script schrijft `schermtijd-gecombineerd.json`: jouw back-up **aangevuld** met de opgehaalde speeltijd op het juiste platform. Andere platforms en handmatige invoer blijven onaangetast (bij conflict telt de hoogste waarde). Importeer het bestand in de app via **Instellingen → Back-up importeren**.

## Wat kan er (nog) niet

- **Google Family Link**: geen API, ook geen onofficiële route. Deze tijden blijven handmatig.
- **PlayStation**: de API geeft gespeelde tijd per venster uit de recente geschiedenis; oudere data dan enkele weken is mogelijk niet beschikbaar.
- Speeltijd die over middernacht loopt wordt op de startdatum gerekend (benadering).

## Bestanden

| Bestand | Doel |
|---|---|
| `sync.py` | het synchronisatiescript (Nintendo + PlayStation) |
| `requirements.txt` | benodigde Python-pakketten |
| `.nintendo-token.json` | (lokaal) Nintendo session token |
| `.psn-tokens.json` | (lokaal) PSN OAuth-tokens |
| `schermtijd-gecombineerd.json` | (lokaal) het uitvoerbestand voor de app |

Tokens wissen = opnieuw koppelen: verwijder de verborgen `.json`-bestanden in deze map en log opnieuw in.
