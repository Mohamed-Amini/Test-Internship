# Daylist

A calm to-do list: add tasks, tick them off, delete them, and they are still there after a refresh.

Work in progress. The interface and features land in small pull requests.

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
