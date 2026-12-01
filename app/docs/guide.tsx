'use client';

import {useEffect, useRef, useState} from 'react';
import Link from 'next/link';
import {ArrowUpRight, BookOpen, Boxes, ChevronDown, Clock3, Code2, FileStack, FolderOpen, KeyRound, LifeBuoy, List, Play, Scale, Terminal} from 'lucide-react';
import {CodeBlock} from '../components/(library)/code-block';
import {RegistryCommand, registryConfig, usePackageManager} from '../components/(library)/registry-commands';
import styles from './guide.module.css';

const sections = [
  {group:'Getting started', links:[
    {id:'quickstart', label:'Quickstart', Icon:Terminal}, {id:'usage', label:'React usage', Icon:Code2},
  ]},
  {group:'Installation', links:[
    {id:'free-registry', label:'Free registry', Icon:Boxes}, {id:'pro-access', label:'Pro access', Icon:KeyRound},
    {id:'manual-installation', label:'Manual installation', Icon:FileStack},
  ]},
  {group:'Reference', links:[
    {id:'troubleshooting', label:'Troubleshooting', Icon:LifeBuoy}, {id:'licensing', label:'Licensing', Icon:Scale},
  ]},
];
const topics = sections.flatMap(section => section.links);
const exampleId = 'deployment-status-card';
const componentPath = '/components/' + exampleId + '/';
const usage = `import DeploymentCard from "@/components/betterframes/deployment-status-card";

export default function Preview() {
  return (
    <DeploymentCard
      project="Website preview"
      frame={90}
      fps={30}
    />
  );
}`;

function GuideNavigation() {
  const [active,setActive] = useState('quickstart');
  const mobile = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    function sync() {
      const top = window.innerWidth <= 760 ? 145 : 120;
      let id = topics[0].id;
      for (const topic of topics) {
        if ((document.getElementById(topic.id)?.getBoundingClientRect().top ?? Infinity) <= top) id = topic.id;
      }
      if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2) id = topics[topics.length - 1].id;
      setActive(id);
    }
    sync();
    window.addEventListener('scroll',sync,{passive:true});
    window.addEventListener('resize',sync);
    window.addEventListener('hashchange',sync);
    return () => {
      window.removeEventListener('scroll',sync);
      window.removeEventListener('resize',sync);
      window.removeEventListener('hashchange',sync);
    };
  }, []);
  const links = <nav aria-label="Guide sections">{sections.map(group => <div key={group.group}>
    <h2>{group.group}</h2>
    {group.links.map(({id,label,Icon}) => <a key={id} href={'#' + id} aria-current={id === active ? 'location' : undefined}
      onClick={() => {if (mobile.current?.open) mobile.current.open = false;}}>
      <Icon size={15} aria-hidden="true"/>{label}
    </a>)}
  </div>)}</nav>;
  return <>
    <aside className={styles.sidebar}><div className={styles.navTitle}><BookOpen size={17}/> Documentation</div>{links}</aside>
    <details className={styles.mobileMenu} ref={mobile}>
      <summary><List size={16}/> Guide sections <ChevronDown size={15}/></summary>{links}
    </details>
  </>;
}

type Example = {name:string; clip:string; poster:string; frames:number; fps:number};

function ExampleClip({example}: {example:Example}) {
  const video = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  return <div className={styles.clip}>
    <video ref={video} aria-label={example.name + ' preview'} controls={started} playsInline muted preload="none"
      poster={example.poster} src={example.clip}/>
    {!started && <button type="button" aria-label={'Play ' + example.name + ' preview'} onClick={() => {
      setStarted(true);
      void video.current?.play().catch(() => video.current?.focus());
    }}><Play size={14} fill="currentColor"/></button>}
  </div>;
}

export default function Guide({example}: {example:Example}) {
  const preference = usePackageManager();
  return <div className={styles.shell}>
    <GuideNavigation/>
    <article className={styles.content} aria-labelledby="guide-title">
      <header className={styles.header}>
        <div className={styles.eyebrow}><BookOpen size={14}/> Documentation</div>
        <h1 id="guide-title">Component quickstart</h1>
        <p>Install your first motion component in React. You get the editable source, its helpers, and control over every frame.</p>
      </header>
      <section id="quickstart" className={styles.workbench}>
        <h2>Install your first component</h2>
        <p>Start in a React and TypeScript project. This example installs the Deployment Status Card from its public registry URL.</p>
        <h3>Initialize shadcn</h3>
        <p>Run this once at the project root. If you already have a <code>components.json</code>, go straight to the install command.</p>
        <RegistryCommand args="init" preference={preference}/>
        <h3>Add the card</h3>
        <RegistryCommand args={'add https://betterframes.dev/r/' + exampleId + '.json'} preference={preference}/>
        <details className={styles.files}>
          <summary><FolderOpen size={15}/> Installed files <ChevronDown size={14}/></summary>
          <p>Under your configured components directory, you’ll find these three files.</p>
          <pre tabIndex={0}><code>{`betterframes/
  deployment-status-card.tsx
  deployment-status-card-renderer.js
  deployment-status-card-renderer.d.ts`}</code></pre>
        </details>
      </section>
      <aside className={styles.example} aria-label="Quickstart example">
        <h2>Quickstart example</h2>
        <div className={styles.mediaCard} data-glass-card="">
          <ExampleClip example={example}/>
          <div className={styles.caption}><Link href={componentPath}>{example.name}<ArrowUpRight size={15}/></Link>
          <small><Clock3 size={12}/>{example.frames / example.fps} seconds · {example.fps} fps</small></div>
        </div>
        <Link className={styles.railLink} href={componentPath + '#props'}>View component props <ArrowUpRight size={14}/></Link>
        <Link className={styles.railLink} href="/components/">Browse the library <ArrowUpRight size={14}/></Link>
      </aside>
      <section id="usage" className={styles.topic}>
        <h2>Use the card in React</h2>
        <p>Import the component from your configured directory. This example shows the card three seconds into its sequence. Pass the current frame from your timeline to play it back.</p>
        <CodeBlock title="Preview.tsx" code={usage} label="Copy React example"/>
        <p>Open the <Link href={componentPath}>component preview</Link> to inspect individual frames, explore presets, and see the full prop table.</p>
      </section>
      <section id="free-registry" className={styles.topic}>
        <h2>Free registry</h2>
        <p>Free components install from their registry URL with no setup. If you prefer short names such as <code>@betterframes/{exampleId}</code>, add the <code>@betterframes</code> entry to the <code>registries</code> object in your existing configuration. Keep your aliases and other registries.</p>
        <CodeBlock title="components.json" code={registryConfig(false)} label="Copy Free registry configuration"/>
        <h3>Install by name</h3>
        <RegistryCommand args={'add @betterframes/' + exampleId} preference={preference}/>
      </section>
      <section id="pro-access" className={styles.topic}>
        <h2>Pro access</h2>
        <p>Pro is a one-time purchase with lifetime access to every Pro component, including future releases. Get it from your <Link href="/account/">Better Frames account</Link>, then generate your install key on the same page.</p>
        <p>Set <code>BETTERFRAMES_PRO_TOKEN</code> in the shell where you run shadcn. Replace the placeholder with your own key.</p>
        <CodeBlock title="macOS / Linux shell" code={'export BETTERFRAMES_PRO_TOKEN="your-install-key"'} label="Copy shell example"/>
        <p>Add this entry alongside the Free registry. Keep the environment variable reference in the JSON so the key stays out of your project files.</p>
        <CodeBlock title="components.json" code={registryConfig(true)} label="Copy Pro registry configuration"/>
        <h3>Install a Pro component</h3>
        <RegistryCommand args="add @betterframes-pro/looping-ribbon-backdrop" preference={preference}/>
        <p><Link href="/components/?tier=pro">Browse Pro components</Link></p>
      </section>
      <section id="manual-installation" className={styles.topic}>
        <h2>Manual installation</h2>
        <p>Open a component page and choose <strong>Installation → Manual</strong> for its dependencies. Then use the toolbar above the preview to get the source.</p>
        <dl className={styles.methods}>
          <div><dt>Single file</dt><dd>Choose <strong>Copy component</strong> and save the TSX file under the name shown in Source.</dd></div>
          <div><dt>Multiple files</dt><dd>Choose <strong>Download files</strong> to get the source ZIP. Put all the extracted files together in your components directory, preserving their relative paths. The Source tab also lets you copy each file individually.</dd></div>
          <div><dt>Licensed source</dt><dd>Choose <strong>Pro source</strong> and enter your install key, or open a registry JSON you already downloaded.</dd></div>
        </dl>
        <p>For example, <Link href="/components/live-hue-picker/">Live Hue Picker</Link> imports its artwork from a sibling file. Its ZIP includes both the TSX and the artwork helper.</p>
      </section>
      <section id="troubleshooting" className={styles.topic}>
        <h2>Troubleshooting</h2>
        {[
          ['shadcn cannot find the registry', 'Run the command from the directory containing components.json. Check that the namespace matches the entry under registries. For a Free component, you can also use its full registry URL.'],
          ['A local import cannot be resolved', 'Check which file the import names. If it starts with ./, restore the sibling file from the source ZIP. If it starts with @/, match the import path to the component alias in your project.'],
          ['A Pro download returns 401 or 403', 'Confirm your account has Pro access and that the shell running shadcn has your current install key. After rotating a key, update the environment variable before trying again.'],
        ].map(([question,answer]) => <details key={question}><summary>{question}<ChevronDown size={15}/></summary><p>{answer}</p></details>)}
      </section>
      <section id="licensing" className={styles.topic}>
        <h2>Licensing</h2>
        <p>Better Frames’ own Free component code uses the <a href="/LICENSE.txt">MIT License</a>. Paid components use the <a href="/PRO-LICENSE.txt">Better Frames Pro License</a>. Third-party fonts, imagery, code, and brand assets retain their respective rights.</p>
      </section>
    </article>
  </div>;
}
