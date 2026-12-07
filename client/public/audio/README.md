# Background music

The site plays these tracks one after another, on repeat, once a visitor
turns sound on with the "Sound" toggle in the header. The list lives in
`PLAYLIST` in `client/src/lib/sound.ts`; add or remove files there.

Anything in this folder is served publicly and goes to GitHub with the repo,
so keep only tracks you are licensed to publish.

The sound effects (sword, cards, pages, doors, seals) need no files: they are
synthesised in the browser in `client/src/lib/sound.ts`.
