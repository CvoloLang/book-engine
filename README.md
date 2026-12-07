# Book Engine

Reusable Markdown documentation engine with interactive Visuals and CVIS diagrams.

- [Managed projects, installation and deployment](packages/book-engine/README.md)
- [Book Core API and CLI](packages/book-core/README.md)
- [Release acceptance](docs/release-acceptance.md)
- [Cvolo documentation](https://github.com/CvoloLang/book) — consumer project, not part of the engine distribution.

## Development

Requires Node.js 22.12 or newer. Run `npm ci`, `npm run dev`, `npm run check` and `npm run build` in this repository. The development site documents Book Engine itself. The imported Cvolo content is retained only as a regression fixture under scripts/fixtures/site. The original history is preserved on `archive/book-source`.

## Related projects

- [Visuals and CVIS](https://github.com/CvoloLang/Visuals)
- [Obsidian Visual](https://github.com/CvoloLang/obsidian-visual)
