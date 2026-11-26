# Better Frames

A Next.js review library for official product launch films. The home page supports search, company and motion-style filters, sorting, and a saved shortlist. Every film has its own address, original video and channel links, and dated YouTube metrics. Bookmarks are stored in the current browser.

The homepage uses the full Better Frames Mockup F layout, including the search hero, featured film, filters and infinite scrolling. Film cards show film metadata. Open a film to play its credited components in compact cards. Catalog search matches component names against registry credits in both the YouTube catalog and reviewed source films. Study results open their existing film pages. Verified appearances in alternate cuts are recorded in `data/additional-film-credits.json`. A `sampleSeconds` value identifies a confirmed frame in that cut. The film page links timestamped credits to the matching cut. The Components page has the full registry and its source credits. WebGPU lights the studio backdrop and glass surfaces as the pointer moves. Browsers without WebGPU play the studio recording, and reduced motion uses its still poster.

## Local film reviews

Run `npm run reviews:local` and open `http://127.0.0.1:3117/reviews/` to compare source shots and components. The viewer reads report HTML, findings, and timeline JSON from `.private/film-reviews/data/` and frames and review videos from `.private/film-reviews/component-review/`. These assets live outside the public site and are ignored by Git. An authoring checkout needs a local copy of that folder to run the viewer. To follow links into the catalog, start `npm run dev` on port 3000 or set `CATALOG_ORIGIN` when starting the viewer.

## Run locally

Use Node.js 22.13 or newer. Run `npm ci` and `npm run dev`, then open the local address printed by Next.js.

The website, Canvas scenes and Node tooling use TypeScript. Run `npm run typecheck` for the app, registry and scripts, `npm test` for the catalog and release checks, and `npm run build` for the production export. The registry compiles editable scene sources to standalone `.mjs` downloads that work in browsers and JavaScript or TypeScript projects.

## Shared film tracker

Open `/components/reviewed/` to see every distinct catalog film. Expand a component count to see its credited components. **Pending** shows films with zero components that nobody is working on. **Working on** can include films that already have components. Select one or more films to change their work status. Other open trackers refresh on focus and every ten seconds.

Use Node 22.13 or newer. From this folder, run `npm run tracker:setup` once to create `.private/film-tracker-editor.key`, or set `FILM_TRACKER_EDITOR_KEY` on the server. Give collaborators this tracker-specific key to edit the queue. Viewing requires no key. Status is stored in `.private/film-tracker.sqlite`; set `FILM_TRACKER_DB` to an absolute path on a persistent disk for hosting and backups.

Development serves the API with `npm run dev`. In production, run `npm run build` and `npm start` on one shared host with persistent storage, and expose it over HTTPS. This serves the static export and `/api/film-tracker/` on the same origin. When serving the frontend from a separate static host, proxy that API path to the Node service. Keep the catalog CSV and reviewed-film registry used for the build on the API host so updates can be validated against that catalog.

## Try the WebMCP pilot

In Chrome, enable `chrome://flags/#enable-webmcp-testing`, relaunch, and open the local catalog home page. Ask a WebMCP-capable browser agent “Show me Figma launch films with interface animation, shortest first.” To run the same search directly, use the DevTools console on that page.

```js
const tools = await document.modelContext.getTools();
const search = tools.find(tool => tool.name === 'search_films');
await document.modelContext.executeTool(search, { company: 'Figma', style: 'Interfaces', sort: 'length' });
```

The toolbar shows the applied filters. The tool returns the total count and up to 12 matches with film-page links. Pass `{}` to restore the full catalog in most-viewed order.

## Catalog

Fresh checkouts and hosted builds read the film catalog from the tracked `data/films.csv` snapshot. When the local research file `../motion-graphics-product-launch-films.csv` is present, development and production builds refresh the snapshot from it. Commit the updated snapshot when publishing catalog changes. Put a matching YouTube thumbnail in `public/posters/<video-id>.jpg` to bundle it locally. New films without a local poster use YouTube's thumbnail URL. Publisher channel IDs are in `lib/channels.json`.

Film cards play a muted, continuous opening excerpt from the media domain. Run `npm run previews:render-films` to render missing clips with FFmpeg and yt-dlp. Pass film IDs after `--` to refresh selected cuts, or pass `--source-dir` for local originals named by catalog ID. Run `npm run previews:publish` before building. The player respects reduced motion and keeps the film poster visible when no clip is available. Film detail pages still open the full film through its original player or watch link.

Film-study pages that play local reference footage expect the corresponding files under `public/reference-films/`. Their filenames are listed in `data/source-studies.json`. Supply those recordings when exporting the study pages with full-length reference playback.

## Publish

Run `npm run build` and deploy the contents of `out/` at the root of a static host that serves directory indexes. To preview that exact export locally, run `npm start`. Each film has a static page at `/film/<youtube-video-id>/`. Official YouTube embeds require an internet connection and are subject to the publisher's playback settings. The original watch link is always available.

## Motion components

The [Components page](http://localhost:3100/components/) accepts a shot description such as “a quiet editorial opener with staggered type.” Each card shows which preferences matched and which are missing. Visual style, editorial role, motion, company, film, format, tier, category and component type are available as strict filters. Both tiers play rendered MP4s, with a selector for components that have multiple presets. Free components also support frame inspection, editable properties and installable code. Film-based entries link to their source. The JSON catalog is served at `/registry/index.json`. Agents can use `preview` for any entry, `clip` for a recorded preview, and `module` to install a Free component.

New components start in the private Pro checkout. After the build and preview checks pass, the public catalog shows their rendered Pro previews. The owner explicitly chooses which components move to Free.

### Publish preview media

Both tiers use `https://media.betterframes.dev` for rendered clips and posters. Place new renders under `.private/preview-renders/component-previews/`. Historical preset comparison clips use `.private/preview-renders/component-review/clips/`. These directories are ignored by Git. For Free components, run `npm run registry` then `npm run previews:render-free -- <component-id>` from this directory. Omit the ID to render all Free components and presets. The renderer needs FFmpeg and Playwright Chromium (or set `PLAYWRIGHT_PATH` and `CHROME_PATH` to existing installations). It captures the public module from its first to last frame at 1280 × 720. Frame inspection and property edits still run the module live.

Run `npm run previews:publish` after motion review. The publisher uses the authenticated Wrangler account, Python 3 and ffprobe. It uploads changed renders to the `betterframes-component-previews` R2 bucket with immutable, content-hashed filenames. It reads the public files back and verifies their SHA-256 hashes before updating `data/preview-media.json`. For Pro changes, run `npm --prefix ../pro run catalog` after publishing the media. Run `npm run build` here. The registry step merges `data/pro-previews.json` into the public component index and regenerates film credits. Commit the updated manifest and generated metadata. The web build can run offline with respect to preview media.

### Install a component with shadcn

In an existing React app initialized with shadcn, copy the install command from the component page. It uses the catalog’s current host. For example, when serving the catalog on port 3100:

```sh
npx shadcn add http://localhost:3100/r/study-launch-hook.json
```

For the short form, merge the registry URL into the consuming app’s `components.json`. Use the deployed catalog’s origin when installing from a public host.

```json
{
  "registries": {
    "@betterframes": "http://localhost:3100/r/{name}.json"
  }
}
```

Then run `npx shadcn add @betterframes/study-launch-hook`. The CLI places the module under `betterframes/` in the app’s configured components directory. This example adds `gsap`. Three.js entries add `three`. Canvas entries, React-only entries and the homepage mockup primitives need no additional npm packages. For entries with artwork or fonts, use **Download assets** on the component page and extract the archive into `public/`.

Approved Pro users install through the separate `@betterframes-pro` registry with a token issued to their email. Manual grants and CLI setup are documented in the sibling Pro checkout.

The registry build generates `public/r/{name}.json` for each Free item and a discovery index at `/r/registry.json`. It checks the published motion modules’ imports against their catalog metadata. Set `SITE_URL` to the deployed catalog origin when building to populate the index’s homepage field.

Canvas modules export `draw(ctx, seconds, options)`, `defaults`, and `component`. The caller sets up a 640 × 360 logical coordinate space and owns the background. To place multiple components into a new edit, give each one the elapsed time since its own start. For example, this timeline places the prompt after the greeting and changes both pieces of copy.

```js
import * as greeting from './assistant-status.mjs';
import * as prompt from './connect-prompt.mjs';

const cut = greeting.component.frames / greeting.component.fps;
function drawClip(ctx, seconds) {
  ctx.clearRect(0, 0, 640, 360);
  if (seconds < cut) greeting.draw(ctx, seconds, { status: 'Connected' });
  else prompt.draw(ctx, seconds - cut, { text: 'Find my notes', hint: 'Search this project' });
}
```

Scene sources live in `components/motion/scenes/`. The registry build tree-shakes each entry into its own ES module. Run `npm run registry` after changing a component while the dev server is running. Development startup and production builds regenerate the Canvas modules and Free installers from the public catalog snapshot.


React entries export a default component, `defaults`, `frames` and `fps`. Install the entry’s listed peers, download its module and extract its optional asset archive into your public directory. Pass a local, zero-based frame. Entries with an `initialize` field also export `prepare()` for WebGPU setup. The Components page provides a usage example with your property edits.

Tier assignments live in `data/component-tiers.json`. The public release snapshot in `public/registry/index.json` contains Free entries and preview metadata for Pro entries. Pro source and token-authenticated install packages are maintained separately.

The Components and Built here pages keep the brief and all nine filters in the URL. Use **Copy search link** to reopen the same results. For example, `/components/?q=show+where+revenue+came+from&company=Pulse&tier=free` opens a search for revenue attribution. Each published component has editorial phrases in `data/component-use-cases.json` describing what a viewer can see.

The browser tool `search_components` on both pages uses the same ranking as the cards. Put preferences in `query` and requirements in separate fields such as `appearance`, `role`, `film`, `company`, `tier` and `format`. The response includes an absolute `searchUrl`. Each result includes `useCases`, `fit.matched`, `fit.missing`, its style, roles, source credits and preview URL. When the query matches one editorial phrase, `fit.matchedUseCase` identifies it. Free entries also return the module URL. The reviewed-film index at `/registry/reviewed-films.json` records film IDs, available original hashes and linked components, including partial and source-code studies.

Some older Free React studies use the same authoring renderers as paid studies. The public repository pins these published Free modules in `data/free-study-digests.json`. The first registry build retrieves each module from the public Better Frames release and verifies its SHA-256 digest before writing an ignored local copy. Subsequent builds reuse the verified copies. To build offline or host the catalog independently, set `BETTERFRAMES_FREE_REGISTRY_DIR` to a local release mirror whose `registry/` directory contains the pinned files. Preserve that release mirror when replacing the production host.

## License

The [MIT license](LICENSE) covers the Better Frames website code and Free component code authored by Better Frames. Pro components are licensed separately. Third-party code, fonts, film imagery, and brand assets remain subject to their respective rights and licenses.
