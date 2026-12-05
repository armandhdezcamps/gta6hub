# Claude Code handoff — ingest this resource pack

Read README.md and SOURCES.md first.

Inspect the existing GTA VI HUB repository and integrate this pack without destroying working features.

Tasks:
1. Add data validation using the JSON schemas in `schemas/`.
2. Create typed models for map locations, vehicles and assets.
3. Import CSV files without treating example rows as real game data.
4. Add a source/provenance panel to every record in the admin CMS.
5. Do not populate missing map coordinates or vehicle stats with guesses.
6. For the map, build a calibration workflow for the official poster before accepting normalized map coordinates. Do not assume the poster is a georeferenced GIS layer.
7. Add status badges for official, in-game verified, community documented, reported, theory and unverified.
8. Add image attribution and license metadata to every media record.
9. Keep third-party sites as outbound research references unless permission or a compatible open license is confirmed.
10. Do not scrape GTABase. Its vehicle database page expressly prohibits bulk copying, scraping and republishing.
11. Add an admin review queue so unverified community submissions cannot appear as confirmed.
12. Produce a report listing imported records, rejected records, missing evidence and permissions still required.

Important: the official Rockstar media page offers its own downloads. Link users to Rockstar's official download page rather than republishing those files inside this project without permission.
