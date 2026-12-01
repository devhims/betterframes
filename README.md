<h1 align="center">
  <a href="https://betterframes.dev/components/">
    <picture>
      <source media="(max-width: 540px) and (prefers-reduced-motion: reduce)" srcset="https://media.betterframes.dev/readme/cover-mobile-still.d6f7f50978e24cec313a.webp">
      <source media="(prefers-reduced-motion: reduce)" srcset="https://media.betterframes.dev/readme/cover-still.8ce5cc07be4a7774da73.webp">
      <source media="(max-width: 540px)" srcset="https://media.betterframes.dev/readme/cover-mobile.b306142fe1d4c3c39c30.webp">
      <img src="https://media.betterframes.dev/readme/cover.bf81a9c05e909216ad30.webp" width="100%" alt="Better Frames — editable motion graphics. A showreel of a poster fan, a ribbon backdrop, perspective type, orbiting app icons, and a laptop reveal.">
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

Each card loops the component it opens. The film links below each row jump to the moment that inspired it.

<p align="center">
  <a href="https://betterframes.dev/components/responsive-headline-resize/"><picture><source media="(prefers-reduced-motion: reduce)" srcset="https://media.betterframes.dev/readme/type-reflow-handles.8a7be5b4ff537655ccc8.webp"><img src="https://media.betterframes.dev/readme/responsive-headline-resize.ba592bf772e16ad41156.webp" width="245" alt="Responsive Headline Resize, a Wix typography shot where dragging a handle reflows the headline"></picture></a>
  <a href="https://betterframes.dev/components/live-hue-picker/"><picture><source media="(prefers-reduced-motion: reduce)" srcset="https://media.betterframes.dev/readme/theme-hue-slider.e2dde1e0405e6f648e38.webp"><img src="https://media.betterframes.dev/readme/live-hue-picker.977f02f81d73ea2a8637.webp" width="245" alt="Live Hue Picker, a Base44 interface shot where a cursor changes the headline color"></picture></a>
  <a href="https://betterframes.dev/components/code-mode-glow-switch/"><picture><source media="(prefers-reduced-motion: reduce)" srcset="https://media.betterframes.dev/readme/glow-mode-switch.a7c661c905c2deb588da.webp"><img src="https://media.betterframes.dev/readme/code-mode-glow-switch.a7a9f9e68864072108fa.webp" width="245" alt="Code Mode Glow Switch, a Lovable interface transition with a luminous toggle"></picture></a>
</p>

<p align="center">
  <a href="https://betterframes.dev/film/IZpDoqPaItM/#t=29.56">Wix · 0:29.56</a> &nbsp; · &nbsp;
  <a href="https://betterframes.dev/film/oIcP3BOvyeY/#t=37.36">Base44 · 0:37.36</a> &nbsp; · &nbsp;
  <a href="https://betterframes.dev/film/xDwR1_vrIg8/#t=64.93">Lovable · 1:04.93</a>
</p>

<p align="center">
  <a href="https://betterframes.dev/components/glowing-canvas-edge-reveal/"><picture><source media="(prefers-reduced-motion: reduce)" srcset="https://media.betterframes.dev/readme/glowing-canvas-edge-reveal-still.7f7e6f9b167da5a05b8b.webp"><img src="https://media.betterframes.dev/readme/glowing-canvas-edge-reveal.037df6df8fad5af9da5b.webp" width="245" alt="Glowing Canvas Edge Reveal, a Framer transition where a neon edge traces the canvas panel into view"></picture></a>
  <a href="https://betterframes.dev/components/avatar-accessory-carousel/"><picture><source media="(prefers-reduced-motion: reduce)" srcset="https://media.betterframes.dev/readme/avatar-accessory-carousel-still.f30d8ad991839e8bdc24.webp"><img src="https://media.betterframes.dev/readme/avatar-accessory-carousel.4d1639b2fa28245a6f88.webp" width="245" alt="Avatar Accessory Carousel, a Notion interface shot where picking an item dresses the avatar"></picture></a>
  <a href="https://betterframes.dev/components/raycast-wordmark-reveal/"><picture><source media="(prefers-reduced-motion: reduce)" srcset="https://media.betterframes.dev/readme/raycast-wordmark-reveal-still.dd825c6dc2098890249b.webp"><img src="https://media.betterframes.dev/readme/raycast-wordmark-reveal.4ea427af0693d7fa0c1c.webp" width="245" alt="Raycast Wordmark Reveal, a logo shot where red light sweeps away to reveal the wordmark"></picture></a>
</p>

<p align="center">
  <a href="https://betterframes.dev/film/6aioEoCdBJw/#t=0">Framer · 0:00.00</a> &nbsp; · &nbsp;
  <a href="https://betterframes.dev/film/R1cF4T4lgI4/#t=10.17">Notion · 0:10.17</a> &nbsp; · &nbsp;
  <a href="https://betterframes.dev/film/raycast/#t=1.57">Raycast · 0:01.57</a>
</p>

## Try the hue picker

In a project initialized with shadcn, install Live Hue Picker, the middle card in the first row. No registry setup is needed.

```sh
npx shadcn@latest add https://media.betterframes.dev/r/live-hue-picker.json
```

The shadcn CLI copies the editable component source into the `betterframes/` subfolder of your configured components directory. Open `live-hue-picker.tsx` to edit the hue picker. Pass the current animation frame and override the colors or headline as React props.

```tsx
import LiveHuePicker from "@/components/betterframes/live-hue-picker";

export function Shot({ frame }: { frame: number }) {
  return <LiveHuePicker frame={frame} heading="Play." endColor="#2734be" />;
}
```

Frame-driven components take a zero-based frame. Older scenes include a local JavaScript renderer alongside the React source. The standalone browser module is also available on each scene page.

## Find your next shot

Search the catalog by what happens on screen, like “a cursor changes a color” or “letters enter one by one.” Filter by motion, source film, or tier. Both tiers have public previews. Free components install from a public URL with editable source. Pro components are preview-only until Pro launches. [Pro access](https://betterframes.dev/docs/#pro-access) · [Browse Free](https://betterframes.dev/components/?tier=free) · [Explore Pro](https://betterframes.dev/components/?tier=pro)

Tools and coding agents can read component metadata, preview URLs, and film credits from the catalog. [Catalog JSON](https://betterframes.dev/registry/index.json) · [Free installer index](https://media.betterframes.dev/r/registry.json)

## Run locally

Use Node.js 22.13 or newer. From the repository root, run the following and open the URL printed by Next.js.

```sh
npm ci
npm run dev
```

For checks, film data, preview rendering, and deployment, see the [catalog maintenance guide](docs/maintaining-the-catalog.md).

## License

The [MIT license](LICENSE) covers the website and Free component code authored by Better Frames. Pro components are licensed separately. Third-party code, fonts, film imagery, and brand assets retain their respective licenses and rights.
