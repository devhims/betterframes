import Link from 'next/link';
import InstallCommand from '../../components/install-command';

export const metadata = {title: 'Component installation guide'};

export default function Docs() {
  return <div className="wrap">
    <section className="intro">
      <h1>Install a motion component</h1>
      <p>Register Better Frames once in your shadcn project. Then run the command from a component page. The shadcn CLI downloads the registry JSON and writes the editable component source into your project.</p>
    </section>
    <section className="notes-block">
      <h2 id="free-registry">Set up the Free registry</h2>
      <p>Free component code authored by Better Frames is available under the MIT License. Third-party code, fonts, imagery, and brand assets retain their own licenses and rights.</p>
      <a className="button outline" href="/LICENSE.txt">Read the MIT License</a>
      <p>In <code>components.json</code>, add <code>@betterframes</code> alongside your existing registries.</p>
      <pre>{JSON.stringify({ registries: { '@betterframes': 'https://betterframes.dev/r/{name}.json' } }, null, 2)}</pre>
    </section>
    <section className="notes-block">
      <h2>Try a deployment status card</h2>
      <InstallCommand id="study-deployment-card"/>
      <p>In a TypeScript project, open <code>betterframes/study-deployment-card.tsx</code> under your configured components directory to edit the card. Pass the current frame to the component. Older scenes include a local JavaScript renderer.</p>
      <details>
        <summary>Install by URL without configuring a namespace</summary>
        <code>npx shadcn add https://betterframes.dev/r/study-deployment-card.json</code>
      </details>
      <p>Open the <Link className="button outline" href="/components/study-deployment-card/">component preview</Link> for timing, usage and asset instructions.</p>
    </section>
    <section className="notes-block">
      <h2 id="pro-access">Pro access</h2>
      <a className="button outline" href="/PRO-LICENSE.txt">Read the Better Frames Pro License</a>
      <p>Set <code>BETTERFRAMES_PRO_TOKEN</code> to your Pro install key and add this registry to your project's <code>components.json</code>. Approved members can replace their key from their <a href="https://api.betterframes.dev/pro/account">Better Frames account</a>.</p>
      <pre>{JSON.stringify({ registries: { '@betterframes-pro': {
        url: 'https://media.betterframes.dev/pro/r/{name}.json',
        headers: { Authorization: 'Bearer ${BETTERFRAMES_PRO_TOKEN}' },
      } } }, null, 2)}</pre>
      <InstallCommand id="looping-ribbon-backdrop" tier="pro"/>
      <Link className="button outline" href="/components/?tier=pro">Browse Pro previews</Link>
    </section>
  </div>;
}
