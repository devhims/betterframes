# Maintaining the Better Frames catalog

Run the commands below from the repository root. For installation and local setup, see the [project README](../README.md).

## Catalog

Fresh checkouts and hosted builds read the film catalog from the tracked `data/films.csv` snapshot. When the local research file `../motion-graphics-product-launch-films.csv` is present, development and production builds refresh the snapshot from it. Commit the updated snapshot when publishing catalog changes. Put a matching YouTube thumbnail in `.private/film-poster-sources/<video-id>.jpg`. Like the other media sources under `.private/`, these files are ignored by Git and stay out of the deployed site. Run `npm run previews:posters` to write 192, 384 and 768 px WebP versions of these thumbnails and the local study posters, then `npm run previews:publish` to upload them to the media host. `data/film-posters.json` records the current version of each poster, so commit it with the manifest. Until its WebP versions are published, a film shows its YouTube thumbnail. New films without a local poster use YouTube's thumbnail URL. Publisher channel IDs are in `lib/channels.json`.

Film cards play a muted, continuous opening excerpt from the media domain. Run `npm run previews:render-films` to render missing clips with FFmpeg and yt-dlp. Pass film IDs after `--` to refresh selected cuts, or pass `--source-dir` for local originals named by catalog ID. Run `npm run previews:publish` before building. The player respects reduced motion and keeps the film poster visible when no clip is available. Film detail pages still open the full film through its original player or watch link.

Film-study pages that play local reference footage expect the corresponding files under `public/reference-films/`. Their filenames are listed in `data/recorded-films.json`. Supply those recordings when exporting the study pages with full-length reference playback.

## Local film reviews

Run `npm run reviews:local` and open `http://127.0.0.1:3117/reviews/` to compare source shots and components. The viewer reads report HTML, findings, and timeline JSON from `.private/film-reviews/data/` and frames and review videos from `.private/film-reviews/component-review/`. These assets live outside the public site and are ignored by Git. An authoring checkout needs a local copy of that folder to run the viewer. To follow links into the catalog, start `npm run dev` on port 3000 or set `CATALOG_ORIGIN` when starting the viewer.

## Shared film tracker

Open `/components/reviewed/` to see every distinct catalog film. Expand a component count to see its credited components. **Pending** shows films with zero components that nobody is working on. **Working on** can include films that already have components. Select one or more films to change their work status. Other open trackers refresh on focus and every ten seconds.

The tracker reads shared status from the `betterframes-api` Cloudflare Worker. The Worker stores working film IDs in the `working_films` table in `betterframes-components` (D1). Enter the tracker editor key to change a selection. Viewing is public. Vercel, `npm run dev` and `npm start` forward `/api/film-tracker/` to this same service, so edits from any of them affect the shared queue.

Each website build exports `/registry/film-tracker-ids.json` from the catalog used by the tracker page. The Worker validates selections against that list. The separate review-footage handler continues to serve local recordings on loopback.

## Publish preview media

Both tiers use `https://media.betterframes.dev` for rendered clips and posters. Place new renders under `.private/preview-renders/component-previews/`. Historical preset comparison clips use `.private/preview-renders/component-review/clips/`. These directories are ignored by Git. For Free components, run `npm run registry` then `npm run previews:render-free -- <component-id>` from this directory. Omit the ID to render all Free components and presets. The renderer needs FFmpeg and Playwright Chromium (or set `PLAYWRIGHT_PATH` and `CHROME_PATH` to existing installations). It captures the public module from its first to last frame at 1280 × 720. Frame inspection and property edits still run the module live.

Run `npm run previews:posters` after rendering. It writes 384 and 768 px WebP card posters to `.private/preview-renders/component-posters/`, along with the film posters. The component catalog uses them when they are published, and keeps the original poster for cards without them. Run `npm run previews:publish` after motion review. The publisher uses the authenticated Wrangler account, Python 3 and ffprobe. It uploads changed renders to the `betterframes-previews` R2 bucket with immutable, content-hashed filenames. It reads the public files back and verifies their SHA-256 hashes before updating `data/preview-media.json`. For Pro changes, run `npm --prefix ../betterframes-pro run catalog` after publishing the media. Run `npm run build` here. The registry step merges `data/pro-previews.json` into the public component index and regenerates film credits. Commit the updated manifest and generated metadata. The web build can run offline with respect to preview media.

## Build the component registry

Free install URLs point straight at the Worker on `media.betterframes.dev/r/{name}.json`. Vercel still forwards `betterframes.dev/r/*` and artwork downloads to that Worker, so `components.json` files that use the old URL keep working. The Worker checks the active component’s D1 tier on every install and reads its editable component source from private R2. The Free discovery index at `/r/registry.json` also reads current tiers. Local development uses the generated files in this checkout.

New components start in the private source checkout. After the build and preview checks pass, the public catalog shows their rendered Pro previews. The owner explicitly chooses which components move to Free.

The registry build generates `public/r/{name}.json` for each Free item and a discovery index at `/r/registry.json`. Each item’s JSON contains the editable component source and the destination paths the shadcn CLI uses when writing those files. The build checks the published motion modules’ imports against their catalog metadata. Set `SITE_URL` to the deployed catalog origin when building to populate the index’s homepage field.

Both tiers keep their generated prop metadata in Git. The website registry build writes `data/free-component-api.json` from the Free installers. The private catalog build writes `data/pro-component-api.json` from the Pro installers and runs the website registry build. Tier-release PRs include changes to both files.

Author components in the private library. Its registry build bundles Canvas scenes into individual modules. The catalog export copies released Free modules and their authored source files, when available, into this checkout. Development startup and production builds regenerate Free installers from the exported snapshot.

Edit `components.tier` in the `betterframes-components` D1 database to change download access immediately. The private library’s `component:prepare` command stores source when a component is added or edited. When ready to update the website labels and checked-in Free source, run `npm --prefix ../betterframes-pro run tiers:publish` here and merge the resulting website PR. Download access is independent of the PR. The generated `data/component-tiers.json` records the website snapshot.

Some older Free React studies use the same authoring renderers as paid studies. The public repository pins these published Free modules in `data/free-module-digests.json`. The first registry build retrieves each module from the public Better Frames release and verifies its SHA-256 digest before writing an ignored local copy. Subsequent builds reuse the verified copies. To build offline or host the catalog independently, set `BETTERFRAMES_FREE_REGISTRY_DIR` to a local release mirror whose `registry/` directory contains the pinned files. Preserve that release mirror when replacing the production host.

## Publish

Run `npm run build` and deploy the contents of `out/` at the root of a static host that serves directory indexes. To preview that exact export locally, run `npm start`. Each film has a static page at `/films/<youtube-video-id>/`. Official YouTube embeds require an internet connection and are subject to the publisher's playback settings. The original watch link is always available.

## Try the WebMCP pilot

In Chrome, enable `chrome://flags/#enable-webmcp-testing`, relaunch, and open the local catalog home page. Ask a WebMCP-capable browser agent “Show me Figma launch films with interface animation, shortest first.” To run the same search directly, use the DevTools console on that page.

```js
const tools = await document.modelContext.getTools();
const search = tools.find(tool => tool.name === 'search_films');
await document.modelContext.executeTool(search, { company: 'Figma', style: 'Interfaces', sort: 'length' });
```

The toolbar shows the applied filters. The tool returns the total count and up to 12 matches with film-page links. Pass `{}` to restore the full catalog in most-viewed order.

The Components page keeps the brief and all nine filters in the URL. Copy the URL from the address bar to reopen the same results. For example, `/components/?q=show+where+revenue+came+from&company=Pulse&tier=free` opens a search for revenue attribution. Each published component has editorial phrases in `data/component-use-cases.json` describing what a viewer can see.

The browser tool `search_components` on the Components page uses the same ranking as the cards. Put preferences in `query` and requirements in separate fields such as `appearance`, `role`, `film`, `company`, `tier` and `format`. The response includes an absolute `searchUrl`. Each result includes `useCases`, `fit.matched`, `fit.missing`, its style, roles, source credits and preview URL. When the query matches one editorial phrase, `fit.matchedUseCase` identifies it. Free entries also return the module URL. The reviewed-film index at `/registry/reviewed-films.json` records film IDs, available original hashes and linked components, including partial and source-code studies.
