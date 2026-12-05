# GTA VI HUB — Resource Starter Pack

This ZIP is a **research and production starter kit**, not a dump of copyrighted game files.

It includes:
- Official Rockstar download links for the map poster, screenshots and artwork.
- A source register with notes on what can and cannot be reused.
- CSV templates for map locations and vehicles.
- JSON schemas for a future interactive-map and vehicle database.
- An asset manifest to track image provenance, permissions and verification.
- A handoff brief for Claude Code.

## Important
The ZIP intentionally does NOT redistribute Rockstar screenshots, logos, map artwork, game models, textures or third-party databases. Those materials remain subject to their owners' rights and terms. Download assets from the source pages and check the applicable permissions before publishing them on GTA VI HUB.

Do not scrape or republish a third-party database wholesale. In particular, GTABase explicitly says its vehicle database is protected by copyright and database rights and prohibits copying, scraping or republishing all or a substantial part of it.

## Recommended project folders

Copy the `assets/`, `data/` and `schemas/` folders into your project. Keep original downloads in `assets/official_downloads_here/` or `assets/community_licensed_here/`, and record every file in `data/asset_manifest.csv`.

Suggested final structure:

public/
  media/
    official-authorized/
    community-licensed/
    user-submitted/
data/
  map_locations.csv
  vehicles.csv
  asset_manifest.csv
schemas/
  map-location.schema.json
  vehicle.schema.json

## Data integrity rules

1. Never invent map coordinates, vehicle stats, locations, missions or character relationships.
2. Keep `verification_status` values explicit: `official`, `in_game_verified`, `community_documented`, `reported`, `theory`, `unverified`.
3. Every non-trivial claim needs a source URL and checked date.
4. Unknown values stay blank/null; do not fill gaps with guesses.
5. For map coordinates, record the coordinate reference system and the method used to georeference the official map.
6. Do not treat a poster image as georeferenced map data. It needs calibration/control points before markers can be placed accurately.
7. Do not hotlink images from other sites without permission.
