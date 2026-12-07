# Orbweave

A private, offline map for anything you want to understand and connect: people, ideas, projects, courses, tools, terms, tasks. Students, workers, researchers, writers: if it has parts and the parts relate, Orbweave can map it.

## Two modes

When you create a new file, Orbweave asks which mode to start in and shows a live preview of each. The choice is stored in the file, so it always reopens the way you made it. You can switch a file later in Settings > Enterprise; nothing you made is lost.

- **Classic**: the free-floating map described below. A new file starts empty.
- **Enterprise**: your application architecture as a diagram you can read, in ArchiMate 3.2 and TOGAF terms. Boxes sit inside boxes ("is part of") instead of a tangle of lines. A new file starts with seven ArchiMate-mapped categories and seven connection types. Connections are checked against the ArchiMate relationship table (flagged, or refused in strict mode). Every entry belongs to one of four domains (Business, Application, Data, Technology), with a domain filter, a built-in view per domain, and entries that may have a domain but no category. Adds a Layers view, Model check and Matrix tabs in the Index, TOGAF plateau and ADM phase fields, an all-connections list, and ArchiMate Model Exchange File (XML) import and export. The diagram itself is not part of the exchange file, and nothing is encrypted in it.

Files made by earlier versions of Orbweave open in Classic.

## Tutorials and documentation

- **Two short tutorials**, one per mode (seven steps each, on a practice model that is never saved). Each pops up the first time you open a file of that kind. Replay either from the start screen, the Help menu, or Settings > Tutorial & help.
- **One-click reverse**: a connection entered the wrong way round is flipped with a single click (both modes). Its type, details and note stay as they were.
- **Built-in documentation**: searchable, in the app (the `?` button, Help > Documentation), covering both modes, every setting, files, shortcuts and troubleshooting. A standalone copy is [`docs/documentation.html`](docs/documentation.html), generated from the same text with `node tools/build-docs.js`.

## Classic mode

- **Starts empty.** No built-in categories. You create the kinds of things you need.
- **Connect in plain words.** Define your own connection types ("teaches / is taught by", "depends on / is needed by", "works with") and read them as sentences. No arrows or symbols to type.
- **Automatic links.** Write another entry's name in a description and the two connect on their own.
- **Views you design.** Save which categories, connection types and entries to show, and switch between views in one click.
- **Follow what moves.** Mark a connection type as carrying something (work, information, money) to see moving dots and follow it forward or back along the chain.
- **Connection details you design yourself.** Every connection type has its own list of details to fill in (Settings > Connections): choices from a list, short text, long text, a number, a date, or another entry. A "feeds data to" type might record what moves, how often, communication type, what it goes through, data format and requirements; a "teaches" type might record nothing, or a term and a room. The details show on each connection, in the Index table and in the CSV export.
- **Click a line.** Click any connection on the map to open its details, the same way you open an entry: both ends, the type, every detail, and a note, all editable on the spot.
- **Searchable dropdowns.** Choice fields open a searchable list with keyboard support. Add a new choice straight from the dropdown, or edit, reorder and delete choices in Settings. Status and privacy choices are under Settings > Categories. Everything is saved inside the map file.
- **Settings you can take back.** Changes in Settings are not saved until you press Save changes. Revert changes puts everything back as it was when you opened Settings, and closing with unsaved changes asks first. Everything else (entries, connections, moving things around) still saves by itself.
- **Local only.** One file on your computer. No account, no cloud, no AI, no telemetry. The app blocks all network requests.
- **Optional password.** Encrypts the whole file (scrypt + AES-256-GCM). There is no reset.

## Download or build

Windows: a single portable `.exe` (no installer). macOS: a `.dmg`. Build instructions are in [`BUILD GUIDE.txt`](BUILD%20GUIDE.txt).

Quick start for developers:

```
npm install
npm start          # run it
npm test           # file format, file session, Enterprise logic, converter, interface, modes, docs
npm run dist:win   # Windows portable exe (run on Windows)
npm run dist:mac   # macOS dmg (run on a Mac)
```

The builds are **unsigned**. Windows SmartScreen and macOS Gatekeeper warn on first launch; the build guide explains how to proceed.

## Your data

Everything, including pictures, lives in one `.orbweave` file. It saves automatically, keeps dated backups in a `<name>.backups` folder beside it (at most one per 10 minutes, newest 40), reloads if the file changes on disk, and refuses to overwrite a newer copy without asking. Keep the file in a synced folder (OneDrive, iCloud Drive, Dropbox) to use it on several computers, one at a time.

The format is Orbweave's own binary container (signature, version, flags, deflate-compressed typed values, CRC-32). It is documented at the top of [`src/orbfile.js`](src/orbfile.js).

## Layout

```
src/        Electron main process, save-file format (orbfile.js), file session (session.js)
renderer/   the interface (plain HTML, CSS and JavaScript; no framework, no build step)
build/      app icons
test/       tests: file format, file session, Enterprise logic, workbook converter, interface, modes, docs
tools/      build-docs.js (generates docs/documentation.html)
docs/       documentation.html (generated), index.html
```

Security posture: sandboxed renderer, context isolation, no Node access in the page, a Content-Security-Policy that forbids all network connections, a main-process filter that cancels any non-local request, denied permission requests, and navigation blocked (links open in the default browser).

## Status

Automated tests run on Linux: unit tests, a simulated interface in jsdom, and visual checks in headless Chrome. The earlier scripted run of the real Electron app predates Enterprise mode and was not repeated for it. The Windows and macOS packages are produced by the same configuration, but their file dialogs, menus and first-run security prompts have not been tested as thoroughly. Issues are welcome.

## License

MIT. See [`LICENSE`](LICENSE). Orbweave bundles Electron, which is also MIT licensed.
