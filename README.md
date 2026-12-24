Codex Pets is now an official Songstress extension, `songstress.codex-pets`: in **Manage ▸ Extensions**, select **Browse all**, open **Codex Pets** and select **Install**. To a server it is a different extension from this one: remove `pacholoamit.codex-pets`, install the official one and choose your pet again. Its code is in [pacholoamit/songstress-extensions](https://github.com/pacholoamit/songstress-extensions/tree/main/extensions/codex-pets).
This repository is kept for its history.

# Codex Pets

A pet in the Codex pet format lives in [Songstress](https://songstress.app), the self-hosted music server, and reacts
to the music. Two dogs come with it, Prince and Reyna, and you can add a pet of your own.

<p>
  <img src="docs/previews/prince-running.gif" width="144" alt="Prince trotting while a song plays" />
  <img src="docs/previews/reyna-waving.gif" width="144" alt="Reyna waving at a new song" />
  <img src="docs/previews/prince-jumping.gif" width="144" alt="Prince jumping at a song you like" />
</p>

## What it does

- **Above the app** (the web and desktop apps), your pet stands in a small box you move by its name tag. It plays
  what your music does:

  | When | It plays |
  |---|---|
  | A song plays | `running` |
  | You pause, or nothing plays | `idle` |
  | A new song starts | `waving`, once, then back |
  | You like the song playing | `jumping`, once, then back |
  | A song is loading | `waiting` |
  | A song cannot play | `failed`, once, then `idle` |

- **In the player** of every app, your pet idles beside the controls. Tap it to open the Pets page.
- **The Pets page** (in the sidebar, or the Library tab on a phone) lets you choose your pet, each one moving, set
  its size (Small, Medium, Large), show or hide it above the app, add a pet of your own, and remove one you added.

What you choose is yours: other members choose their own, and your choice follows you to each of your devices.

On phones the Pets page and the pet in the player are all there is: Songstress draws no box above the app on a phone
in this release.

## Install it

You need to be your server's admin.

1. In Songstress, open **Manage ▸ Extensions** and select **Add extension**.
2. Paste this repository's link, `https://github.com/pacholoamit/songstress-codex-pets`, and select **Check**.
   Songstress fetches the latest release.
3. Read what it asks for, tick it, and select **Allow and turn on**.

Each member then says yes to it for themselves (it asks to know what they play), and **Pets** appears in their
sidebar.

## What it asks for, and why

| Permission | Why |
|---|---|
| `storage` | To keep which pet you chose, its size, whether it shows, and the pets you add (your own files, which only you are shown). |
| `listening.read` | To know when your music plays, pauses, changes, loads or fails, and when you like a song, so your pet can react. |

It asks for no network: nothing leaves your server. While you listen privately Songstress tells it nothing, and your
pet rests.

## Add a pet of your own

A pet in the Codex pet format is two files:

- `spritesheet.webp`: a WebP of **1536 x 1872** pixels, 8 columns by 9 rows of 192 x 208 cells. The rows, top to
  bottom, are `idle` (6 frames), `running-right` (8), `running-left` (8), `waving` (4), `jumping` (5), `failed` (8),
  `waiting` (6), `running` (6) and `review` (6).
- `pet.json`: its `id`, `displayName`, `description`, `spritesheetPath` and `spriteVersionNumber` (1).

On the Pets page, select **Add a pet** and choose both files at once. The pet takes its name from `pet.json`; without
one, Songstress asks you for it. A file that is not a WebP of that size is refused, with what is wrong. Your pets are
kept in your own part of the extension's files and only you see them. **Remove** takes one away again.

`running-right` and `running-left` are not played: an app does not tell an extension whether you went to the next song
or the previous one. `review` plays on the Pets page.

## The pet format

The pet format is the one [Codex](https://openai.com/codex) uses for its pets. This extension is not affiliated with
or endorsed by OpenAI. Prince and Reyna were drawn for Songstress and are released with this extension under its
licence.

## Work on it

You need Node 22.12 or later, and a Songstress server you are an admin of.

```sh
npm install
SONGSTRESS_PASSWORD=your-password npm run dev -- --server http://your-server:8090 --email you@example.com
```

| Command | What it does |
|---|---|
| `npm run dev` | Builds, pushes to your server as a development install only you see, follows the log |
| `npm run test` | Runs the tests against a mock Songstress |
| `npm run typecheck` | Checks the types |
| `npm run check` | Holds `songstress.json` to what a server installs |
| `npm run build` | Builds `dist/server.js` and `dist/client.js` |
| `npm run package` | Builds, then writes `pacholoamit.codex-pets-<version>.songstress` |

| Path | What it is |
|---|---|
| `songstress.json` | The manifest: what the extension adds, and each permission with its reason |
| `assets/prince/`, `assets/reyna/` | The two pets, each its `pet.json` and `spritesheet.webp` |
| `src/server.ts` | The server entry: the Pets page (`page.tsx`), the status item (`status.ts`), the page's commands (`commands.ts`, `upload.ts`) |
| `src/client.ts` | The client entry: the pet above the app (`overlay.tsx`), which plays what `mood.ts` says |
| `src/format.ts` | The Codex pet format: the sheet, its rows and their frame times |
| `.github/workflows/` | `ci.yml` checks every push; `release.yml` releases every tag |

The whole extension format is in `node_modules/songstress/SPEC.md`.

## Release it

1. Move `version` in `songstress.json`, and say what changed in `CHANGELOG.md`.
2. Tag that commit and push the tag: `git tag v0.1.0 && git push origin v0.1.0`.

The release workflow checks, tests and packs the extension, then publishes a GitHub release carrying
`pacholoamit.codex-pets-<version>.songstress`, the file a server installs from this repository's link. Leave a release
as it is once it is out: a server holds the file to the checksum GitHub published for it.

## Licence

MIT, Pacholo Amit. See [LICENSE](LICENSE).
