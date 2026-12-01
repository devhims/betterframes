<h1 align="center">
  <a href="https://betterframes.dev/components/">
    <picture>
      <source media="(max-width: 540px) and (prefers-reduced-motion: reduce)" srcset="https://media.betterframes.dev/readme/cover-mobile-still.c9972d30550648c0d2b8.webp">
      <source media="(prefers-reduced-motion: reduce)" srcset="https://media.betterframes.dev/readme/cover-still.1a61142da99faae56b41.webp">
      <source media="(max-width: 540px)" srcset="https://media.betterframes.dev/readme/cover-mobile.ef372a38b7e77904d32d.webp">
      <img src="https://media.betterframes.dev/readme/cover.29c8bb2e2eeb67819dd4.webp" width="100%" alt="Better Frames — editable motion graphics. A showreel of a poster fan, a ribbon backdrop, perspective type, orbiting app icons, and a laptop reveal.">
    </picture>
  </a>
</h1>

<p align="center">Find a shot in a launch film. See how it moves. Make it yours in code.</p>

<p align="center">
  <a href="https://betterframes.dev/components/"><strong>Browse components ↗</strong></a> &nbsp; · &nbsp;
  <a href="https://betterframes.dev/">Explore films</a> &nbsp; · &nbsp;
  <a href="https://betterframes.dev/docs/">Installation guide</a>
</p>

## Inside the library

Click a card to play the component. The film links below open the moment that inspired it.

<p align="center">
  <a href="https://betterframes.dev/components/responsive-headline-resize/"><img src="https://media.betterframes.dev/readme/type-reflow-handles.8a7be5b4ff537655ccc8.webp" width="245" alt="Play Responsive Headline Resize, a Wix typography shot where dragging a handle reflows the headline"></a>
  <a href="https://betterframes.dev/components/live-hue-picker/"><img src="https://media.betterframes.dev/readme/theme-hue-slider.e2dde1e0405e6f648e38.webp" width="245" alt="Play Live Hue Picker, a Base44 interface shot where a cursor changes the headline color"></a>
  <a href="https://betterframes.dev/components/code-mode-glow-switch/"><img src="https://media.betterframes.dev/readme/glow-mode-switch.a7c661c905c2deb588da.webp" width="245" alt="Play Code Mode Glow Switch, a Lovable interface transition with a luminous toggle"></a>
</p>

<p align="center">
  <a href="https://betterframes.dev/film/IZpDoqPaItM/#t=29.56">Wix · 0:29.56</a> &nbsp; · &nbsp;
  <a href="https://betterframes.dev/film/oIcP3BOvyeY/#t=37.36">Base44 · 0:37.36</a> &nbsp; · &nbsp;
  <a href="https://betterframes.dev/film/xDwR1_vrIg8/#t=64.93333333333334">Lovable · 1:04.93</a>
</p>

## Try the hue picker

In a project initialized with shadcn, install the middle shot from the gallery. No registry setup is needed.

```sh
npx shadcn@latest add https://betterframes.dev/r/live-hue-picker.json
```

<details>
<summary>Prefer short names? Add the registry to <code>components.json</code></summary>

Add `@betterframes` alongside any existing registries in your project's `components.json`, then install with `npx shadcn@latest add @betterframes/live-hue-picker`.

```json
{
  "registries": {
    "@betterframes": "https://betterframes.dev/r/{name}.json"
  }
}
```

</details>

The shadcn CLI copies the editable component source into the `betterframes/` subfolder of your configured components directory. Open `live-hue-picker.tsx` to edit the hue picker. Pass the current animation frame and override the colors or headline as React props.

```tsx
import LiveHuePicker from "@/components/betterframes/live-hue-picker";

export function Shot({ frame }: { frame: number }) {
  return <LiveHuePicker frame={frame} heading="Play." endColor="#2734be" />;
}
```

Frame-driven components take a zero-based frame. Older scenes include a local JavaScript renderer alongside the React source. The standalone browser module is also available on each scene page.

## Find your next shot

Search the catalog by what happens on screen, like “a cursor changes a color” or “letters enter one by one.” Filter by motion, source film, or tier. Both tiers have public previews. Both tiers ship editable component source. Free components have a public installer. Pro installs use the `@betterframes-pro` namespace and an access token. [Pro setup](https://betterframes.dev/docs/#pro-access) · [Browse Free](https://betterframes.dev/components/?tier=free) · [Explore Pro](https://betterframes.dev/components/?tier=pro)

Tools and coding agents can read component metadata, preview URLs, and film credits from the catalog. [Catalog JSON](https://betterframes.dev/registry/index.json) · [Free installer index](https://betterframes.dev/r/registry.json)

## Run locally

Use Node.js 22.13 or newer. From the repository root, run the following and open the URL printed by Next.js.

```sh
npm ci
npm run dev
```

For checks, film data, preview rendering, and deployment, see the [catalog maintenance guide](docs/maintaining-the-catalog.md).

## License

The [MIT license](LICENSE) covers the website and Free component code authored by Better Frames. Pro components are licensed separately. Third-party code, fonts, film imagery, and brand assets retain their respective licenses and rights.
