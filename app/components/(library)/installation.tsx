'use client';

import {useEffect, useState} from 'react';
import {ArrowUpRight, ChevronDown} from 'lucide-react';
import type {ComponentAPI, DocumentedComponent} from '../../../lib/catalog-types';
import {CodeBlock, CopyButton} from './code-block';
import PanelHeight from './panel-height';
import styles from './detail.module.css';

const runners = {npm:'npx', pnpm:'pnpm dlx', yarn:'yarn dlx', bun:'bunx'};
type Manager = keyof typeof runners;

export default function Installation({item, api, openSource}: {item:DocumentedComponent; api:ComponentAPI; openSource:() => void}) {
  const [manager, setManager] = useState<Manager>('npm');
  const [manual, setManual] = useState(false);
  const pro = item.tier === 'pro';
  const namespace = pro ? '@betterframes-pro' : '@betterframes';
  const runner = runners[manager] + ' shadcn@latest';
  const command = runner + ' add ' + namespace + '/' + item.id;
  const config = JSON.stringify({registries:{[namespace]:pro ? {
    url:'https://media.betterframes.dev/pro/r/{name}.json', headers:{Authorization:'Bearer ${BETTERFRAMES_PRO_TOKEN}'},
  } : 'https://betterframes.dev/r/{name}.json'}}, null, 2);
  useEffect(() => {
    try {
      const value = localStorage.getItem('betterframes.packageManager');
      if (value && Object.hasOwn(runners, value)) setManager(value as Manager);
    } catch {}
  }, []);
  const selector = <div className={styles.managers} aria-label="Package manager">
    {(Object.keys(runners) as Manager[]).map(name => <button key={name} aria-pressed={manager === name} onClick={() => {
      setManager(name); try { localStorage.setItem('betterframes.packageManager', name); } catch {}
    }}>{name}</button>)}
  </div>;
  return <section id="installation" className={styles.section}>
    <div className={styles.sectionHead}><h2>Installation</h2><div className={styles.mode}>
      <button aria-pressed={!manual} onClick={() => setManual(false)}>CLI</button>
      <button aria-pressed={manual} onClick={() => setManual(true)}>Manual</button>
    </div></div>
    <PanelHeight><div className={styles.viewContent} key={manual ? 'manual' : 'cli'}>
    {manual ? <>
      <p>Use an existing React project with TypeScript. {api.dependencies.length ? 'Install the dependencies below, then add the source files.' : 'React supplies the runtime for this component.'}</p>
      {api.dependencies.length > 0 && <>{selector}<CodeBlock title="Terminal" code={manager + (manager === 'npm' ? ' install ' : ' add ') + api.dependencies.join(' ')}/></>}
      <button className={styles.smallButton} onClick={openSource}>{pro ? 'Open licensed source' : api.fileCount > 1 ? 'Browse source files' : 'Browse and copy source'}<ArrowUpRight size={14}/></button>
      <p>{api.fileCount === 1 ? 'Save the TSX file' : 'Download the source ZIP or copy all ' + api.fileCount + ' files. Place the files'} under <code>components/betterframes/</code>. Adjust the example import if your components directory uses another path.</p>
    </> : <>
      <p>Add {api.fileCount > 1 ? 'all ' + api.fileCount + ' source files' : 'the source file'} to your React project with shadcn.{api.dependencies.length > 0 && ' The CLI also installs ' + api.dependencies.join(', ') + '.'}</p>
      <div className={styles.codeBox}>
        <div className={styles.codeHead}>{selector}<CopyButton value={command} label="Copy command"/></div>
        <pre tabIndex={0}><code><span className={styles.prompt} aria-hidden="true">$ </span>{command}</code></pre>
      </div>
      <details className={styles.setup}><summary>First install? Configure the {pro ? 'Pro' : 'Free'} registry<ChevronDown size={14}/></summary>
        <p>Initialize shadcn in your React project if it does not yet have a <code>components.json</code>.</p>
        <CodeBlock title="Terminal" code={runner + ' init'}/>
        <p>Merge this entry into the registries in <code>components.json</code>.
          {pro && <> Set <code>BETTERFRAMES_PRO_TOKEN</code> in your shell to the install key from your <a href="https://api.betterframes.dev/pro/account">Better Frames account</a>.</>}</p>
        <CodeBlock title="components.json" code={config}/>
        {!pro && <><p>To skip namespace setup, install directly by URL.</p><CodeBlock title="Terminal" code={runner + ' add https://betterframes.dev/r/' + item.id + '.json'}/></>}
        <a className={styles.setupLink} href={pro ? '/docs/#pro-access' : '/docs/#free-registry'}>Read the setup guide <ArrowUpRight size={13}/></a>
      </details>
    </>}
    </div></PanelHeight>
    {item.assets && <p className={styles.assetNote}><a href={item.assets} download>Download the assets <ArrowUpRight size={13}/></a> and extract the archive into your app’s <code>public/</code> directory.</p>}
    {pro && api.requiresAssets && <p>This shot uses a separate asset archive. <button className={styles.textLink} onClick={openSource}>Open Pro source</button> for the authenticated download and extraction commands.</p>}
  </section>;
}
