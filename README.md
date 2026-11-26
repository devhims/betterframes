# Better Frames

Editable motion graphics for product launches and software demos. Find a shot in a launch film, watch the reusable component alongside its source timestamp, and bring it into your own edit.

[Browse components](https://betterframes.dev/components/) · [Explore launch films](https://betterframes.dev/) · [Installation guide](https://betterframes.dev/docs/)

## One film, three components

Replit’s *Introducing Connectors* opens with a ring of app icons, carries an orange ribbon behind the interface, then reveals a feedback dashboard. Each is a separate component. Click a preview to see it move, or jump to the moment it appears in the film.

| Orbiting Integration Icons · Free | Looping Ribbon Backdrop · Pro | Feedback Dashboard Reveal · Pro |
| --- | --- | --- |
| [![App icons arranged around the Connectors title](https://media.betterframes.dev/component-previews/connector-orbit.fd161b5022c3fa7f368c.png)](https://betterframes.dev/components/connector-orbit/) | [![Looping orange ribbon](https://media.betterframes.dev/component-previews/looping-ribbon-backdrop.3b068117bcca6d4803e6.png)](https://betterframes.dev/components/looping-ribbon-backdrop/) | [![Feedback dashboard with charts and a table](https://media.betterframes.dev/component-previews/feedback-dashboard-reveal.b9c0d8aee29f72a16fe2.png)](https://betterframes.dev/components/feedback-dashboard-reveal/) |
| [Film at 0:00](https://betterframes.dev/film/FcSzZsEXDFk/#t=0) | [Film at 0:07.56](https://betterframes.dev/film/FcSzZsEXDFk/#t=7.56) | [Film at 0:22.16](https://betterframes.dev/film/FcSzZsEXDFk/#t=22.16) |

## Install your first component

In a project initialized with shadcn, install **Orbiting Integration Icons** with one command. It copies a standalone Canvas module into your configured components directory.

```sh
npx shadcn@latest add https://betterframes.dev/r/connector-orbit.json
```

On a 640 × 360 canvas, pass the shot’s elapsed time in seconds and choose your own title and accent color. This example uses the default shadcn components alias.

```js
import { draw } from "@/components/betterframes/connector-orbit.mjs";

export function renderFrame(ctx, seconds) {
  draw(ctx, seconds, { text: "Integrations", accent: "#64c8ff" });
}
```

For Free React components, pass a zero-based frame to the exported component. Each component page includes its usage example, dependencies, and any required artwork or fonts.

<details>
<summary>Use the <code>@betterframes</code> registry shorthand</summary>

Merge this entry into the `registries` section of your project's `components.json`:

```json
{
  "registries": {
    "@betterframes": "https://betterframes.dev/r/{name}.json"
  }
}
```

Then run `npx shadcn@latest add @betterframes/connector-orbit`.

</details>

## Find a shot for your edit

Search by what you want to show, such as “a quiet editorial opener with staggered type.” Filter by motion, appearance, source film, or tier, and use **Copy search link** to share the same results. If you already have a film in mind, open its page to see the components credited to it.

Both Free and Pro components have public motion previews. Free entries include editable source and a public installer. Pro installs use the private `@betterframes-pro` registry with a token granted to your email. [Free components](https://betterframes.dev/components/?tier=free) · [Pro previews](https://betterframes.dev/components/?tier=pro)

For scripts and coding agents, the catalog exposes each component’s preview page, recorded clip, and source-film credits. Free entries also include a downloadable module. [Component catalog JSON](https://betterframes.dev/registry/index.json) · [Free installer index](https://betterframes.dev/r/registry.json)

## Run the catalog locally

Use Node.js 22.13 or newer. From the repository root, run:

```sh
npm ci
npm run dev
```

Open the local URL printed by Next.js. Run `npm run typecheck`, `npm test`, and `npm run build` to check types, test the catalog, and generate the production site. For film data, preview rendering, private reviews, and deployment, see the [catalog maintenance guide](docs/maintaining-the-catalog.md).

## License

The [MIT license](LICENSE) covers the Better Frames website code and Free component code authored by Better Frames. Pro components are licensed separately. Third-party code, fonts, film imagery, and brand assets remain subject to their respective rights and licenses.
