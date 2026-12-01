'use client';
import {useEffect, useState} from 'react';
import Link from 'next/link';
import {ArrowDownToLine, ArrowUpRight, ChevronDown, ChevronRight, Layers2, ScrollText, Code2, Film} from 'lucide-react';
import type {ComponentAPI, DocumentedComponent} from '../../../lib/catalog-types';
import {sourceLink, sourceTime} from '../../../lib/source-link';
import {componentName} from '../../../lib/component-name';
import ComponentTier from '../../../components/component-tier';
import PreviewDownload from '../../../components/preview-download';
import ComponentPreview from './preview';
import ModulePreview from './module-preview';
import RecordedPreview from './recorded-preview';
import SourceViewer from './source-viewer';
import Installation from './installation';
import ProAccess from './pro-access';
import PropReference from './prop-reference';
import {CodeBlock} from './code-block';
import styles from './detail.module.css';

const freeSections = [
  {id:'preview', name:'Preview & source'}, {id:'installation', name:'Installation'},
  {id:'usage', name:'Usage'}, {id:'props', name:'Props'},
];
// Pro components are preview-only until Pro launches: no source, install or usage details.
const proSections = [{id:'preview', name:'Preview'}, {id:'pro-access', name:'Pro access'}];

function usage(item:DocumentedComponent, api:ComponentAPI, overrides:Record<string,unknown>) {
  const name = componentName(item.id);
  const framed = Object.hasOwn(api.props, 'frame');
  const prepare = api.prepare && item.format === 'react';
  const args = framed ? '({ frame }: { frame: number })' : '()';
  const props = [framed && 'frame={frame}', api.props.fps && 'fps={' + JSON.stringify(overrides.fps ?? item.fps) + '}',
    ...Object.entries(overrides).filter(([key]) => key !== 'frame' && key !== 'fps').map(([key,value]) =>
      typeof value === 'string' && !/["<&\n]/.test(value) ? key + '="' + value + '"' : key + '={' + JSON.stringify(value, null, 2) + '}'),
  ].filter(Boolean);
  const element = props.length > 2 || props.some(prop => String(prop).includes('\n'))
    ? '<' + name + '\n      ' + props.join('\n      ') + '\n    />' : '<' + name + (props.length ? ' ' + props.join(' ') : '') + ' />';
  return (prepare ? '"use client";\n\nimport { useEffect, useState } from "react";\n' : '') +
    'import ' + name + (prepare ? ', { prepare }' : '') + ' from "@/components/betterframes/' + item.id + '";\n\nexport function Shot' + args + ' {\n' +
    (prepare ? '  const [ready, setReady] = useState(false);\n  useEffect(() => {\n    void prepare().then(() => setReady(true));\n  }, []);\n  if (!ready) return null;\n\n' : '') +
    '  return (\n    ' + element + '\n  );\n}';
}

export default function ComponentDetail({item, api}: {item:DocumentedComponent; api:ComponentAPI}) {
  const first = item.presets?.[0]?.id;
  const [preset, setPreset] = useState(first);
  const [options, setOptions] = useState<Record<string,unknown>>({});
  const [source, setSource] = useState(false);
  const [section, setSection] = useState('preview');
  const selected = item.presets?.find(p => p.id === preset);
  const frames = selected?.frames ?? item.frames, clip = selected?.clip ?? item.clip;
  const pro = item.tier === 'pro';
  const sections = pro ? proSections : freeSections;
  useEffect(() => {
    function read() {
      const key = new URLSearchParams(location.search).get('preset');
      setPreset(item.presets?.find(p => p.id === key)?.id ?? first); setOptions({});
    }
    read(); window.addEventListener('popstate', read);
    return () => window.removeEventListener('popstate', read);
  }, [item.presets, first]);
  useEffect(() => {
    function sync() {
      let current = 'preview';
      for (const {id} of sections) {
        if ((document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <= window.innerHeight * 0.35) current = id;
      }
      setSection(current);
    }
    sync(); window.addEventListener('scroll', sync, {passive:true});
    return () => window.removeEventListener('scroll', sync);
  }, [sections]);
  const changed = Object.fromEntries(Object.entries(options).filter(([key,v]) => JSON.stringify(v) !== JSON.stringify(item.defaults?.[key])));
  if (preset && preset !== first && api.props.preset) changed.preset = preset;
  function creditLink(source:DocumentedComponent['sources'][number]) {
    const credit = source.id === item.source?.id ? {...source, ...selected?.source} : source;
    const seconds = sourceTime(credit, item.fps);
    const title = credit.title || credit.film || credit.company || 'Source';
    const company = credit.company && !title.toLowerCase().includes(credit.company.toLowerCase()) ? credit.company : '';
    const label = [title, company].filter(Boolean).join(' · ');
    const stamp = seconds == null ? '' : Math.floor(seconds / 60) + ':' + (seconds % 60).toFixed(2).padStart(5, '0');
    return <Link className={styles.credit} key={source.id} href={sourceLink(credit, item.fps)} title={[label, stamp].filter(Boolean).join(' · ')}>
      <Film size={14}/><span>{label}</span>{stamp && <time>{stamp}</time>}<ArrowUpRight size={13}/>
    </Link>;
  }
  const presetControl = item.presets && <label className={styles.preset}>Preset<select aria-label="Preset" value={preset} onChange={e => {
          setPreset(e.target.value); setOptions({});
          const url = new URL(location.href); url.searchParams.set('preset', e.target.value);
          history.replaceState(history.state, '', url);
        }}>{item.presets.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>;
  const shotDetails = [
    ['Type', item.type],
    ['Duration', (frames / item.fps).toFixed(2) + ' s'],
    ['Frame rate', Number(item.fps.toFixed(3)) + ' fps'],
    ['Renderer', (item.runtime || (item.format === 'canvas' ? 'Canvas 2D' : 'React')) + (item.effectsRenderer ? ' + vgpu' : '')],
  ];
  return <>
    <header className={styles.hero}>
      <nav className={styles.crumb} aria-label="Breadcrumb">
        <Link href="/components/"><Layers2 size={14}/> Components</Link><ChevronRight size={12}/><span>{item.category}</span>
      </nav>
      <div className={styles.heading}>
        <h1>{item.name}</h1><ComponentTier tier={item.tier} presets={item.presets}/>
      </div>
      <p>{item.description}</p>
    </header>
    <div className={styles.showcase} data-glass-card="" data-view={source ? 'source' : 'preview'} data-glass="warm">
      <SourceViewer id={item.id} pro={pro} fileCount={api.fileCount} source={source} setSource={setSource} presetControl={presetControl}>
        {pro ? <RecordedPreview key={clip} name={item.name} src={clip} poster={!selected || selected.id === first ? item.poster : undefined}/>
          : item.format === 'react' ? <ModulePreview key={preset ?? item.id} item={item} preset={preset} onChange={setOptions}/>
          : <ComponentPreview key={preset ?? item.id} item={item} preset={preset} onChange={setOptions}/>}

      </SourceViewer>
      {item.sources.length > 0 && <div className={styles.sourceStrip}>
        <span>{item.edition === 'Source-themed primitive' ? 'Reference' : 'Source'}</span>
        {creditLink(item.sources[0])}
        {item.sources.length > 1 && <details className={styles.moreCredits}><summary>+{item.sources.length - 1} more</summary>
          <div>{item.sources.slice(1).map(creditLink)}</div>
        </details>}
      </div>}
    </div>
    <aside className={styles.guide} aria-label="Component reference">
      <nav className={styles.docNav} aria-label="On this page">
        <h2>On this page</h2>
        {sections.map(({id, name}) =>
          <a key={id} href={'#' + id} aria-current={section === id ? 'location' : undefined}>{name}</a>)}
      </nav>
      <div className={styles.shotDetails}>
        <h2>Shot details</h2>
        <dl>{shotDetails.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
      </div>
    </aside>
    <div className={styles.docsPanel}>
      {pro ? <ProAccess/> : <>
      <Installation item={item} api={api} openSource={() => { setSource(true); document.getElementById('preview')?.scrollIntoView(); }}/>
      <section id="usage" className={styles.section}><div className={styles.sectionHead}><h2>Usage</h2><small>TSX</small></div>
        <p>{api.props.frame ? 'Pass a zero-based frame from your timeline. This shot runs for ' + frames + ' frames at ' + Number(item.fps.toFixed(3)) + ' fps.' : 'Import the component and mount it in your React app.'}</p>
        <CodeBlock title="Shot.tsx" code={usage(item, api, changed)} label="Copy example"/>
      </section>
      <PropReference item={item} api={api}/>
      </>}
      <details className={styles.context}><summary>Component details<ChevronDown size={14}/></summary>
        <dl>{shotDetails.map(([label, value]) => <div key={label} className={styles.inlineSpec}><dt>{label}</dt><dd>{value}</dd></div>)}
          {[['Motion',item.motion.join(', ')],['Appearance',item.appearance.join(', ')],['Editorial role',item.roles.join(', ')],['Typeface',item.typeface],['Edition',item.edition],['Origin',item.origin]]
          .filter(([,value]) => value).map(([name,value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
      </details>
      <div className={styles.resources}>
        {!pro && item.module && <a href={item.module} download><Code2/>Browser module</a>}
        {clip && <span><ArrowDownToLine/><PreviewDownload url={clip} filename={item.id + (selected ? '--' + selected.id : '') + '.mp4'}/></span>}
        <a href={pro ? '/PRO-LICENSE.txt' : '/LICENSE.txt'}><ScrollText/>{pro ? 'Pro license' : 'MIT license'}</a>
      </div>
    </div>
  </>;
}
