import Link from 'next/link';
import InstallCommand from '../../components/install-command';

export const metadata = {title: 'Component installation guide'};

export default function Docs() {
  return <div className="wrap">
    <section className="intro">
      <h1>Install a motion component</h1>
      <p>Open a Free component and copy its install command into a project initialized with shadcn.</p>
    </section>
    <section className="notes-block">
      <h2>Try a deployment status card</h2>
      <InstallCommand id="study-deployment-card" showSetup/>
      <p>Open the <Link className="button outline" href="/components/study-deployment-card/">component preview</Link> for timing, usage and asset instructions.</p>
    </section>
    <section className="notes-block">
      <h2>Pro access</h2>
      <p>Pro previews are public. Installation uses the private registry and a token granted to your email by the library owner.</p>
      <Link className="button outline" href="/components/?tier=pro">Browse Pro previews</Link>
    </section>
  </div>;
}
