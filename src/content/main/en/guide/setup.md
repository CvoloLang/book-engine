# Project setup

Install Node.js 22.12 or newer and obtain the Book Engine package from the repository's release or CI artifact.

Install the package, initialize an empty project and install the same version locally. For example, with the 0.1.0 tarball in the current directory:

```bash
npm install -g ./cvolo-book-engine-0.1.0.tgz
book init-managed my-docs
cd my-docs
npm install --save-dev ../cvolo-book-engine-0.1.0.tgz
npm run dev
```

Edit notes in `src/content`, configure the site in `config/book.toml` and versions in `config/versions.toml`. Put additional static assets in `static`.

Run `npm run build` and then `npm run preview` to inspect the static output. The command `npx --no-install book output .` prints its location. The managed host under `.book-engine` is generated and should not be committed.

Open the notes directory in Obsidian to edit the same Markdown. The Obsidian Visual plugin renders supported diagram fences.
