# Love Surprise Website ❤️

A one-button romantic surprise: a glowing heart opens into a love letter.
Built with React, TypeScript and Vite.

## Requirements

[Node.js](https://nodejs.org) 20.19 or newer (or 22.12 or newer). Check with `node -v`.

## Run it

1. Extract the ZIP.
2. Open the `Love-Surprise-Website` folder in VS Code.
3. Open a terminal (Terminal > New Terminal) and run:

```bash
npm install
npm run dev
```

Your browser opens automatically. If it doesn't, open the address shown in the
terminal (usually http://localhost:5173). Press `Ctrl + C` to stop.

## Make it yours

Everything is at the top of `src/index.tsx`.

| Constant | What it is |
| --- | --- |
| `LOVE_MESSAGE` | Your letter. Line breaks and emojis appear as typed. |
| `LETTER_HEADING` | The handwritten greeting. |
| `SIGNATURE` | The sign-off under the letter. |
| `FINAL_NOTE` | The short note after the letter. |
| `MUSIC_SRC` | Optional song. |

If your message contains a backtick, a backslash or `${`, type a backslash in front of it.

### Using your own song

Create a folder named `public` next to `src`, put your MP3 in it, for example
`public/our-song.mp3`, then set:

```ts
const MUSIC_SRC = "/our-song.mp3";
```

With no song set, or if the file can't load, a soft built-in melody plays.
Music starts only when the play button is pressed.

## Build and share

```bash
npm run build
npm run preview
```

`npm run build` creates a `dist` folder. To send the surprise as a link, upload
that folder to a static host such as Netlify or Vercel. Anyone who has the link
can read the letter, so share it only with the person it is for.

If you host it in a subfolder (for example GitHub Pages at `/repo-name/`), add
`base: "/repo-name/"` to `vite.config.ts` and set `MUSIC_SRC` to
`"/repo-name/our-song.mp3"`.

## Files

```text
Love-Surprise-Website/
├── src/
│   ├── index.tsx        Interface, styles, animations, message
│   └── main.tsx         React entry point
├── index.html           HTML document and metadata
├── package.json         Dependencies and scripts
├── vite.config.ts       Vite setup
├── tsconfig.json        TypeScript project references
├── tsconfig.app.json    TypeScript settings for src
├── tsconfig.node.json   TypeScript settings for the Vite config
└── README.md
```
