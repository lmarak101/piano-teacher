# Piano Teacher

An app that replaces a piano teacher: it teaches a learner from absolute beginner towards expert, adapting to age, reading ability and pace. This repository is the real, typed build of the prototype (same behaviour and look).

Live: https://lmarak101.github.io/piano-teacher/ (after GitHub Pages is switched to "GitHub Actions" in Settings → Pages)

## Run it in VS Code

1. Install Node 20+ and open this folder in VS Code.
2. In the terminal: `npm install`, then `npm run dev`.
3. Open http://localhost:8080 in Chrome. Web MIDI works on localhost and https.

| Command | What it does |
|---|---|
| `npm run dev` | build and serve on port 8080 (`node scripts/serve.mjs 9000` for another port) |
| `npm run build` | type-check, compile and assemble the static site into `site/` |
| `npm test` | unit tests for the teaching engine and lesson content |
| `npm run typecheck` | TypeScript check only |

## Layout

- `src/core/` teaching engine: mastery, scheduler, note matcher, timing, quiz rules (no browser code)
- `src/content/` lessons and exercise generators (Foundations and Beginner, pending teacher review)
- `src/app/` screens (`views/`), drawing helpers (`draw/`), audio, speech, MIDI input, saved data
- `public/` page shell and styles; `scripts/` build and dev server; `tests/` unit tests

Zero runtime dependencies; TypeScript is the only dev dependency. Progress is stored in the browser (`localStorage`).

## Voice clips

Kid mode (ages 4-7, or "can't read yet") plays recorded voice clips from `public/clips/` when a spoken line matches one in `public/clips/manifest.json`; every other line still uses the browser voice. A line matches when its text is the same ignoring case, `*` marks and punctuation, so ALL-CAPS focus words and `*C*` still match. Each manifest entry has the clip `file`, the `text` it says and optional `alt` texts. A test fails if a lesson clip stops matching its lesson text, so rewording a lesson means regenerating its clip. The clips were made with Chatterbox (MIT licence) and are unreviewed; see the project's voice log for the settings.

## Roadmap

Microphone input, Early Intermediate content, Android app (Capacitor wrapper), piano-teacher review of all lessons.
