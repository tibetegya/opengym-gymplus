# opengym-gymplus: the Gymplus modified version of openGym

This repository is a **modified version of [openGym](https://github.com/DuarteSantos8/openGym)**.
openGym is Copyright (C) 2026 Duarte Santos and is licensed under the **GNU Affero General Public
License v3.0** ([LICENSE](LICENSE)), with the app-store additional permission described in
[NOTICE.md](NOTICE.md). The modifications are also under the AGPL v3.0.

This repository is the "Corresponding Source" that Gymplus offers to every network user of the
modified program (AGPL §13). Every catalogue response Gymplus serves carries this repository's URL
and the exact commit being served.

## Provenance

| Field | Value |
| --- | --- |
| Upstream | https://github.com/DuarteSantos8/openGym |
| Upstream release | `v1.4.6` |
| Upstream commit | `97f0c91925106f505838e22e7cdc9ce49a323deb` (2026-11-30) |
| Imported | 2026-12-11. The first commit of this repository is the upstream tree at that commit, minus the material listed below |
| Canonical URL | https://github.com/tibetegya/opengym-gymplus |

## Modifications (2026-12-11)

1. **Removed exercise media and store artwork.** The exercise stills and animations in upstream
   `catalogue/media/` are © Aliaksandr Makatserchyk, Gym visual (gymvisual.com). They are licensed
   to openGym only and are not covered by the AGPL (see NOTICE.md), and a commercial fork needs its
   own licence. They are therefore **not included** here, at any resolution or in any commit.
   For the same reason, the app-store and README screenshots, which may depict that media, are
   also left out: `fastlane/metadata/`, `assets/screenshots/`, `assets/readme/`,
   `website/brand/` and `assets/social.jpg`. Links to those files in upstream documents are now dangling.
2. **Added `gymplus/`.** This is a dependency-free catalogue service that serves the exercise
   **text** (`catalogue/exercises/*.json`) over the Gymplus fork contract:
   `GET /gymplus/v1/meta` returns the upstream tag and commit plus `source_url`/`source_commit`,
   and `GET /gymplus/v1/exercises` returns the exercises. It emits no media fields. Run it with
   `GYMPLUS_SOURCE_COMMIT=$(git rev-parse HEAD) node gymplus/catalog-server.js`. Test it with
   `node --test gymplus/`.
3. Added this file and a notice at the top of README.md.

Nothing else from upstream was changed. The upstream app, web and API code is unchanged, and
because the media is removed, parts of the app that display exercise pictures will not build or
render them from this tree. Gymplus deploys only the `gymplus/` service from this repository.

## Licences of the material kept

- openGym code, newer catalogue text, descriptions and translations: AGPL-3.0, Copyright (C) 2026
  Duarte Santos.
- Exercise text marked `"textSource": "exercisedb"`: MIT. It comes from ExerciseDB v1 (AscendAPI)
  via hasaneyldrm/exercises-dataset; the notice is in NOTICE.md.
- Body-diagram geometry (`frontend/src/lib/body-paths.js`): MIT, derived from MuscleMap by Melih
  Colpan; the notice is in NOTICE.md.

The upstream LICENSE, NOTICE.md and copyright lines are kept unchanged.
