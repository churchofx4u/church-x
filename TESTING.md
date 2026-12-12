# Testing Worship With Me

These checks make sure the Sunday app still works after a change. They do **not** ship to the live site. The app itself stays free of npm packages; everything here is for developers only.

## What the tests cover

- **Present** — opens the booth view and projector window, and adds each hymn to the CCLI log once.
- **Rehearse** — practice mode never adds songs to the CCLI log.
- **Import Sunday** — “Add as new Sunday” and “Replace everything”, plus undo.
- **Restore backup** — confirm dialog, replace, and undo.
- **CCLI report** — current period table, CSV export, start a new period, export a past period.
- **Songs** — add a licensed song, paste lyrics with a preview, import SongSelect `.txt` and ChordPro `.cho` files, and put a song on Sunday.
- **First-run setup** — the welcome wizard (name, theme, sample Sunday).
- **Volunteer mode** — the big-button screen: current and next slide, Next / Previous / Blank, keyboard and clicker keys, Start projector, and phone and tablet sizes (taps and swipes).
- **Guided tour** — shows once, Skip and Esc work, it never comes back, it can be replayed from Help, it waits for the setup wizard, and it never stacks with the first-Present usage-note question.
- **Hymn library** — 100+ built-in hymns, each public domain with a recorded source (hymnary.org text page, pre-1930 printed hymnal); the picker search; adding a hymn keeps its source.
- **Bibles** — WEB, KJV, ASV, BSB and Reina-Valera 1909: each index is public domain with a source URL, John 3:16 loads, the translation picker adds slides labeled with the translation, and only these five folders exist.
- **Phone remote** — on with the free Supabase project (tests can switch it off by serving a changed `config.js`); off means no Supabase script and no network calls; USB/Bluetooth clicker keys (Page Up / Page Down); and a laptop + phone pair (Pixel 7 and iPhone 13 screen sizes) using a fake Supabase relay, so no keys or internet are needed: join by QR link, Next / Previous / Blank / Go to slide, and the phone shows the current slide.
- **Offline cache** — the service worker registers; with the network off the app still loads; `sw.js` lists every local file the pages use (including `song-import.js`); test files are not in that list.

There is also a small Node check at `test/song-import-test.js` for the paste / SongSelect / ChordPro parsers (no browser needed).

## Not covered yet (pending)

- **Song edit / search / delete** — the Songs screen does not have those controls yet. The matching tests are skipped.

## Run them on your computer

You need Node.js 18 or newer.

```bash
npm ci
npx playwright install --with-deps chromium firefox
npm test
```

To run beside another copy of the app, pick a different port: `PORT=4183 npm test`.

That starts a tiny local web server, opens Chromium and Firefox, and runs every test. An HTML report lands in `playwright-report/` if you want to open it with `npm run report`.

To run only the song-import parser checks:

```bash
node test/song-import-test.js
```

## GitHub Actions

The workflow file lives at `docs/github-actions-tests.yml` until it can be copied to `.github/workflows/tests.yml` (creating `.github/workflows/*.yml` needs the GitHub `workflow` OAuth scope).

On every pull request and every push to `main`, GitHub runs the same suite. If it fails, the HTML report is uploaded as an artifact named `playwright-report`.

## Notes for people changing the app

- Keep `package.json` / `package-lock.json` / `tests/` / `test/` / `.github/workflows/tests.yml` out of the service worker cache list in `sw.js`.
- When you add a new HTML, CSS, JS, image, or theme file that the live app needs offline, add it to the `FILES` list in `sw.js` and bump the `CACHE` version (`church-x-vN`).
- Do not add runtime npm dependencies to the app. Dev-only packages for tests are fine.

## Browser notes

- Tests run in **Chromium** and **Firefox**.
- Offline reload is checked with a real offline navigation in Chromium. The test waits for `navigator.serviceWorker.ready` before reloading, because the worker now precaches more (hymns.js and five Bible indexes) and a reload during install could race activation. In Firefox, Playwright blocks navigations when offline (`NS_ERROR_OFFLINE`) even with a service worker, so that browser checks that Cache Storage still holds a working app shell instead.
- The Rehearse button uses `id="rehearse"`; the projector overlay keeps `id="stage"`.

