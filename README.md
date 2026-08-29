# @moi952/create-decky-plugin

Scaffolds a new [decky-template](https://github.com/moi952/decky-template)-based Decky Loader plugin with one command: settings page, i18n, self-update checker, What's New banner, and the full release pipeline already wired in.

## Usage

```bash
npm create @moi952/decky-plugin my-plugin
# or
pnpm create @moi952/decky-plugin my-plugin
```

It clones `decky-template`, asks a few questions (GitHub owner/repo, display name, description, author), writes `project.config.json`, and runs the template's own `scripts/init-template.js` to stamp `package.json`/`plugin.json`/`README.md` to match. Then it optionally runs `pnpm install` and `git init` for you.

You can also run it directly without going through `npm create`:

```bash
npx @moi952/create-decky-plugin my-plugin
```

## Requirements

- `git` (used to clone the template)
- Node.js 18+
- `pnpm` if you accept the "install dependencies now" prompt

## Publishing a new version

```bash
npm publish --access public
```

Nothing here needs to change when `decky-template` itself changes — the CLI always clones the template's `main` branch fresh, so it's never out of date.
