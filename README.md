# Daylist

A calm to-do list: add tasks, tick them off, delete them, and they are still there after a refresh.

Live demo: https://mohamed-amini.github.io/Test-Internship/

## Features

- Add tasks with a category (`Personal`, `Work`, `Study`, `Health`), or press `/` to jump straight to the composer
- Mark tasks done, filter by `All` / `Active` / `Done` or by category, and search live
- Click any task title to rename it inline (`Enter` to save, `Esc` to cancel)
- Delete tasks with a 6-second Undo toast (`Ctrl+Z` / `Cmd+Z` also undoes)
- Persists locally in `localStorage` under `daylist:tasks` (no login or backend required)

## AI tools used

- **Claude Code** and **Antigravity**: used for UI/design iteration, scaffolding strict TypeScript + SCSS/BEM modules, writing unit/interaction tests, and verifying responsive layouts and accessibility in a headless browser.
- Every pull request was split into small logical commits, reviewed diff-by-diff, and gated on local checks (`npm run check`) and GitHub Actions CI.

## Stack

- TypeScript (strict), no framework
- Vite and Sass (SCSS modules, mixins, BEM)
- Vitest for tests
- ESLint, Stylelint (enforces BEM class names) and Prettier
- Docker (multi-stage, unprivileged nginx) and GitHub Actions

## Scripts

| Command           | What it does                                               |
| ----------------- | ---------------------------------------------------------- |
| `npm run dev`     | Start the dev server                                       |
| `npm run build`   | Type-check and build to `dist/`                            |
| `npm run preview` | Serve the production build                                 |
| `npm run check`   | Type-check, lint, lint styles, check formatting, run tests |
| `npm test`        | Run the tests once                                         |
| `npm run format`  | Format everything with Prettier                            |

Node 22 or newer is required (see `.nvmrc`).

## Styles

SCSS is split into `abstracts` (tokens, token functions, mixins), `base`, `utilities`, `layout` and
`components`. Every colour, size and radius comes from `abstracts/_tokens.scss`, and an unknown
token name fails the build. Class names follow BEM and Stylelint rejects anything else.

## Run in a container

```sh
docker compose up --build
```

Open http://127.0.0.1:8080. The container runs as a non-root user with a read-only filesystem,
all capabilities dropped, a health check and strict security headers.

## Credits

- Figtree and Fraunces fonts, self-hosted through Fontsource, SIL Open Font License 1.1
- Icons from [Tabler Icons](https://tabler.io/icons), MIT (see `src/assets/icons/LICENSE.txt`)
- Background photo from Unsplash, used under the [Unsplash License](https://unsplash.com/license)

## License

MIT. See [LICENSE](LICENSE).
