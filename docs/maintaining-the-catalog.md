# Maintaining the Better Frames catalog

Run the commands below from the repository root. For installation and local setup, see the [project README](../README.md).

## Catalog

Fresh checkouts and hosted builds read the film catalog from the tracked `data/films.csv` snapshot. When the local research file `../motion-graphics-product-launch-films.csv` is present, development and production builds refresh the snapshot from it. Commit the updated snapshot when publishing catalog changes. Put a matching YouTube thumbnail in `public/posters/<video-id>.jpg` to bundle it locally. New films without a local poster use YouTube's thumbnail URL. Publisher channel IDs are in `lib/channels.json`.

Film cards play a muted, continuous opening excerpt from the media domain. Run `npm run previews:render-films` to render missing clips with FFmpeg and yt-dlp. Pass film IDs after `--` to refresh selected cuts, or pass `--source-dir` for local originals named by catalog ID. Run `npm run previews:publish` before building. The player respects reduced motion and keeps the film poster visible when no clip is available. Film detail pages still open the full film through its original player or watch link.

Film-study pages that play local reference footage expect the corresponding files under `public/reference-films/`. Their filenames are listed in `data/source-studies.json`. Supply those recordings when exporting the study pages with full-length reference playback.

## Local film reviews

Run `npm run reviews:local` and open `http://127.0.0.1:3117/reviews/` to compare source shots and components. The viewer reads report HTML, findings, and timeline JSON from `.private/film-reviews/data/` and frames and review videos from `.private/film-reviews/component-review/`. These assets live outside the public site and are ignored by Git. An authoring checkout needs a local copy of that folder to run the viewer. To follow links into the catalog, start `npm run dev` on port 3000 or set `CATALOG_ORIGIN` when starting the viewer.

## Shared film tracker

Open `/components/reviewed/` to see every distinct catalog film. Expand a component count to see its credited components. **Pending** shows films with zero components that nobody is working on. **Working on** can include films that already have components. Select one or more films to change their work status. Other open trackers refresh on focus and every ten seconds.

Use Node 22.13 or newer. From this folder, run `npm run tracker:setup` once to create `.private/film-tracker-editor.key`, or set `FILM_TRACKER_EDITOR_KEY` on the server. Give collaborators this tracker-specific key to edit the queue. Viewing requires no key. Status is stored in `.private/film-tracker.sqlite`; set `FILM_TRACKER_DB` to an absolute path on a persistent disk for hosting and backups.

Development serves the API with `npm run dev`. In production, run `npm run build` and `npm start` on one shared host with persistent storage, and expose it over HTTPS. This serves the static export and `/api/film-tracker/` on the same origin. When serving the frontend from a separate static host, proxy that API path to the Node service. Keep the catalog CSV and reviewed-film registry used for the build on the API host so updates can be validated against that catalog.

## Publish preview media

Both tiers use `https://media.betterframes.dev` for rendered clips and posters. Place new renders under `.private/preview-renders/component-previews/`. Historical preset comparison clips use `.private/preview-renders/component-review/clips/`. These directories are ignored by Git. For Free components, run `npm run registry` then `npm run previews:render-free -- <component-id>` from this directory. Omit the ID to render all Free components and presets. The renderer needs FFmpeg and Playwright Chromium (or set `PLAYWRIGHT_PATH` and `CHROME_PATH` to existing installations). It captures the public module from its first to last frame at 1280 × 720. Frame inspection and property edits still run the module live.

Run `npm run previews:publish` after motion review. The publisher uses the authenticated Wrangler account, Python 3 and ffprobe. It uploads changed renders to the `betterframes-component-previews` R2 bucket with immutable, content-hashed filenames. It reads the public files back and verifies their SHA-256 hashes before updating `data/preview-media.json`. For Pro changes, run `npm --prefix ../betterframes-pro run catalog` after publishing the media. Run `npm run build` here. The registry step merges `data/pro-previews.json` into the public component index and regenerates film credits. Commit the updated manifest and generated metadata. The web build can run offline with respect to preview media.

## Build the component registry

The production Vercel route proxies `/r/{name}.json` to the same path on
`media.betterframes.dev`. This includes `/r/registry.json`. Local development
and Vercel preview deployments read the generated files from their own build.

Before deploying this route for the first time, run `npm run registry:publish`
from the approved public release checkout. Run it again for each approved
installer release. The command uses the existing Wrangler login, removes
retired installers from R2, verifies Free installer bytes on the media hostname,
then publishes the index. Publish one release at a time. Token-authenticated
Pro packages are served separately.

New components start in the private source checkout. After the build and preview checks pass, the public catalog shows their rendered Pro previews. The owner explicitly chooses which components move to Free.

The registry build generates `public/r/{name}.json` for each Free item and a discovery index at `/r/registry.json`. Each item’s JSON contains the editable component source and the destination paths the shadcn CLI uses when writing those files. The build checks the published motion modules’ imports against their catalog metadata. Set `SITE_URL` to the deployed catalog origin when building to populate the index’s homepage field.

Author components in the private library. Its registry build bundles Canvas scenes into individual modules. The catalog export copies released Free modules and their authored source files, when available, into this checkout. Development startup and production builds regenerate Free installers from the exported snapshot.

Manage tier assignments in the `components` table of the `betterframes-components` D1 database. Edit the `tier` column for each component in the batch. When ready, run `npm --prefix ../betterframes-pro run tiers:publish` from this website checkout to open or update one draft release PR. After merging, run `npm run registry:publish` from the approved website checkout to update the Free downloads, run `npm --prefix ../betterframes-pro run registry:publish:pro` for the private downloads, and deploy the website catalog. For a local preview, run `npm --prefix ../betterframes-pro run catalog`. The generated `data/component-tiers.json` captures the assignments for this static build. The public release snapshot in `public/registry/index.json` contains Free entries and preview metadata for Pro entries. Pro source and token-authenticated install packages are maintained separately.

Some older Free React studies use the same authoring renderers as paid studies. The public repository pins these published Free modules in `data/free-study-digests.json`. The first registry build retrieves each module from the public Better Frames release and verifies its SHA-256 digest before writing an ignored local copy. Subsequent builds reuse the verified copies. To build offline or host the catalog independently, set `BETTERFRAMES_FREE_REGISTRY_DIR` to a local release mirror whose `registry/` directory contains the pinned files. Preserve that release mirror when replacing the production host.

## Publish

Run `npm run build` and deploy the contents of `out/` at the root of a static host that serves directory indexes. To preview that exact export locally, run `npm start`. Each film has a static page at `/film/<youtube-video-id>/`. Official YouTube embeds require an internet connection and are subject to the publisher's playback settings. The original watch link is always available.

## Try the WebMCP pilot

In Chrome, enable `chrome://flags/#enable-webmcp-testing`, relaunch, and open the local catalog home page. Ask a WebMCP-capable browser agent “Show me Figma launch films with interface animation, shortest first.” To run the same search directly, use the DevTools console on that page.

```js
const tools = await document.modelContext.getTools();
const search = tools.find(tool => tool.name === 'search_films');
await document.modelContext.executeTool(search, { company: 'Figma', style: 'Interfaces', sort: 'length' });
```

The toolbar shows the applied filters. The tool returns the total count and up to 12 matches with film-page links. Pass `{}` to restore the full catalog in most-viewed order.

The Components and Built here pages keep the brief and all nine filters in the URL. Use **Copy search link** to reopen the same results. For example, `/components/?q=show+where+revenue+came+from&company=Pulse&tier=free` opens a search for revenue attribution. Each published component has editorial phrases in `data/component-use-cases.json` describing what a viewer can see.

The browser tool `search_components` on both pages uses the same ranking as the cards. Put preferences in `query` and requirements in separate fields such as `appearance`, `role`, `film`, `company`, `tier` and `format`. The response includes an absolute `searchUrl`. Each result includes `useCases`, `fit.matched`, `fit.missing`, its style, roles, source credits and preview URL. When the query matches one editorial phrase, `fit.matchedUseCase` identifies it. Free entries also return the module URL. The reviewed-film index at `/registry/reviewed-films.json` records film IDs, available original hashes and linked components, including partial and source-code studies.
