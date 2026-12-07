#!/usr/bin/env python3
"""Automatische koppelingen voor Familie Schermtijd.

Haalt de speeltijd op uit de cloud-API's van Nintendo (Switch Parental
Controls) en PlayStation (PS Family) en plakt die in een back-upbestand van
de app, zodat je het gecombineerde bestand via "Back-up importeren" in de
app kunt laden.

BELANGRIJK: dit gebruikt onofficiële, reverse-engineered API's. Je wachtwoord
voer je nooit hier in — je logt één keer in je eigen browser in en er wordt
een token gegenereerd. De API's kunnen zonder aankondiging wijzigen; excessief
gebruik kan in theorie tot accountbeperkingen leiden. De scripts vragen daarom
bewust weinig aan (één ophaal per keer).
"""

from __future__ import annotations

import argparse
import asyncio
import json
import sys
from datetime import datetime, timedelta
from pathlib import Path
from zoneinfo import ZoneInfo

HERE = Path(__file__).resolve().parent
NINTENDO_TOKEN_FILE = HERE / ".nintendo-token.json"
PSN_TOKEN_FILE = HERE / ".psn-tokens.json"
DEFAULT_OUTPUT = HERE / "schermtijd-gecombineerd.json"

PLATFORMS = ("playstation", "nintendo", "android")

# ---------------------------------------------------------------- helpers ---


def read_json(path: Path, fallback):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return fallback


def write_json(path: Path, data) -> None:
    path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


def parse_iso(value: str) -> datetime | None:
    """Parse een ISO-tijdstip (PSN geeft UTC met Z-suffix)."""
    if not value:
        return None
    try:
        return datetime.fromisoformat(value.replace("Z", "+00:00"))
    except ValueError:
        return None


def merge_into_backup(
    backup_path: Path,
    platform: str,
    per_day: dict[str, int],
    child: str,
    output_path: Path,
) -> Path:
    """Voeg per-dag minuten toe aan een back-upbestand en schrijf het resultaat.

    Bestaat voor een datum al een waarde op het platform, dan wordt de HOOGSTE
    van de twee genomen (importeren is daardoor idempotent en verlaagt nooit
    handmatige invoer). Andere platforms blijven onaangetast.
    """
    data = read_json(backup_path, None)
    if not isinstance(data, dict) or not isinstance(data.get("entries"), list):
        sys.exit(
            f"'{backup_path}' ziet er niet uit als een back-upbestand van de app.\n"
            "Download eerst een back-up via de app: Instellingen → Back-up downloaden."
        )

    entries = data["entries"]
    for date, minutes in sorted(per_day.items()):
        entry = next(
            (e for e in entries if e.get("date") == date and e.get("child") == child),
            None,
        )
        if entry is None:
            entry = {
                "date": date,
                "child": child,
                "minutes": {p: 0 for p in PLATFORMS},
            }
            entries.append(entry)
        minutes_map = entry.setdefault("minutes", {p: 0 for p in PLATFORMS})
        current = int(minutes_map.get(platform, 0) or 0)
        minutes_map[platform] = max(current, int(minutes))

    entries.sort(key=lambda e: (e.get("date", ""), e.get("child", "")))
    data["version"] = data.get("version", 1)
    write_json(output_path, data)
    return output_path


# --------------------------------------------------------------- nintendo ---


async def nintendo_fetch(days: int, tz_name: str) -> dict[str, int]:
    """Haal dagelijkse speeltijd op van de Nintendo Switch Parental Controls API."""
    try:
        import aiohttp
        from pynintendoparental import Authenticator, NintendoParental
    except ImportError:
        sys.exit("Installeer eerst: pip install -r integraties/requirements.txt")

    saved = read_json(NINTENDO_TOKEN_FILE, None) or {}
    session_token = saved.get("session_token")

    async with aiohttp.ClientSession() as session:
        auth = Authenticator(session_token=session_token, client_session=session)
        if session_token:
            await auth.async_complete_login(use_session_token=True)
        else:
            print("Eenmalig inloggen (je wachtwoord typ je alleen op Nintendo's eigen pagina):")
            print(f"  1) Open in je browser: {auth.login_url}")
            response_url = input(
                "  2) Log in en plak hier de URL van de knop 'Select this person': "
            ).strip()
            await auth.async_complete_login(response_url)
            write_json(
                NINTENDO_TOKEN_FILE,
                {"session_token": getattr(auth, "session_token", None)},
            )
            print(f"  ✓ Token opgeslagen in {NINTENDO_TOKEN_FILE.name}\n")

        pctl = await NintendoParental.create(auth, timezone=tz_name, lang="nl-NL")

        per_day: dict[str, int] = {}
        for device in pctl.devices.values():
            summaries = device.daily_summaries or []
            for summary in summaries[-days:]:
                date = summary.get("date")
                played = int(summary.get("playingTime") or 0)
                if date:
                    per_day[date] = per_day.get(date, 0) + played
        return per_day


# ----------------------------------------------------------- playstation ----


async def ps_fetch(days: int, tz_name: str, psn_name: str | None) -> dict[str, int]:
    """Haal dagelijkse speeltijd op uit de PS Family API (gespeelde vensters)."""
    try:
        from psnfamily import OhanaClient, TokenSet
    except ImportError:
        sys.exit("Installeer eerst: pip install -r integraties/requirements.txt")

    tz = ZoneInfo(tz_name)
    saved = read_json(PSN_TOKEN_FILE, None)
    tokens = TokenSet.from_dict(saved) if saved else None
    client = OhanaClient(tokens=tokens)

    try:
        if tokens is None:
            print("Eenmalig inloggen (je wachtwoord typ je alleen op PlayStation's eigen pagina):")
            print("  1) Log in op https://www.playstation.com in je browser")
            print(
                "  2) Open de ontwikkelaarstools (F12) → Application/Opslag → Cookies → "
                "https://www.playstation.com en kopieer de waarde van de cookie 'npsso'"
            )
            npsso = input("  3) Plak hier de npsso-waarde: ").strip()
            await client.authenticate(npsso)
            if client.tokens:
                write_json(PSN_TOKEN_FILE, client.tokens.to_dict())
                print(f"  ✓ Tokens opgeslagen in {PSN_TOKEN_FILE.name}\n")

        children = await client.get_children()
        if not children:
            sys.exit("Geen kinderen in de PSN-family gevonden (is dit het Family Manager-account?)")

        if len(children) > 1 and not psn_name:
            namen = ", ".join(c.identity.display_name or c.identity.online_id for c in children)
            sys.exit(f"Meerdere kinderen gevonden ({namen}). Geef --psn-name op.")

        selected = children[0]
        if psn_name:
            selected = next(
                (
                    c
                    for c in children
                    if psn_name.lower() in (c.identity.display_name or "").lower()
                    or psn_name.lower() in (c.identity.online_id or "").lower()
                ),
                None,
            )
            if selected is None:
                sys.exit(f"Geen kind gevonden dat matcht met '{psn_name}'.")

        naam = selected.identity.display_name or selected.identity.online_id
        print(f"  Speeltijd ophalen voor: {naam}")

        playtime = await client.get_playtime(selected.identity.account_id)
        cutoff = (datetime.now(tz) - timedelta(days=days)).date()
        per_day: dict[str, int] = {}
        for usage in playtime.usages:
            start = parse_iso(usage.range.start)
            if start is None:
                continue
            local_date = start.astimezone(tz).date()
            if local_date < cutoff:
                continue
            key = local_date.isoformat()
            per_day[key] = per_day.get(key, 0) + int(usage.duration_seconds // 60)
        return per_day
    finally:
        await client.close()


# ------------------------------------------------------------------- main ----


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Speeltijd ophalen en samenvoegen met een back-up van de app."
    )
    sub = parser.add_subparsers(dest="platform", required=True)

    def add_common(p):
        p.add_argument("--days", type=int, default=7, help="aantal dagen terug (standaard 7)")
        p.add_argument("--backup", type=Path, required=True, help="pad naar back-up-JSON uit de app")
        p.add_argument(
            "--child", default="Robin", help="naam van het kind zoals die in de app staat"
        )
        p.add_argument("--output", type=Path, default=DEFAULT_OUTPUT, help="uitvoerbestand")
        p.add_argument("--tz", default="Europe/Amsterdam", help="tijdzone (IANA-naam)")

    p_nin = sub.add_parser("nintendo", help="Nintendo Switch Parental Controls")
    p_nin.add_argument("--login", action="store_true", help="eenmalig: token ophalen via browserlogin")
    add_common(p_nin)

    p_ps = sub.add_parser("ps", help="PlayStation Family")
    p_ps.add_argument("--npsso", help="eenmalig: npsso-cookie voor het inloggen")
    p_ps.add_argument("--psn-name", help="naam van het kind op PSN (bij meerdere kinderen)")
    add_common(p_ps)

    args = parser.parse_args()
    per_day: dict[str, int] = {}

    if args.platform == "nintendo":
        per_day = asyncio.run(nintendo_fetch(args.days, args.tz))
    elif args.platform == "ps":
        per_day = asyncio.run(ps_fetch(args.days, args.tz, args.psn_name))

    if not per_day:
        sys.exit("Geen speeltijd gevonden voor de afgelopen dagen.")

    print("\nGevonden speeltijd:")
    for date in sorted(per_day):
        minutes = per_day[date]
        label = f"{minutes // 60} u {minutes % 60} min" if minutes else "0 min"
        print(f"  {date}: {label}")

    output = merge_into_backup(args.backup, args.platform, per_day, args.child, args.output)
    print(f"\n✓ Samengevoegd in: {output}")
    print("  Importeer dit bestand in de app via: Instellingen → Back-up importeren.")


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\nGestopt.")
