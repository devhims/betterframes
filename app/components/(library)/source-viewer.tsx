'use client';
import {useCallback, useEffect, useRef, useState, type ReactNode} from 'react';
import {Code2, Download, Eye, LockKeyhole} from 'lucide-react';
import {installerSource, readSourcePackage, type SourcePackage} from '../../../lib/installer-source';
import {CodeBlock, CopyButton} from './code-block';
import PanelHeight from './panel-height';
import styles from './detail.module.css';

export default function SourceViewer({id, pro, fileCount, children, source, setSource, presetControl}: {
  id:string; pro:boolean; fileCount:number; children:ReactNode; presetControl?:ReactNode; source:boolean; setSource:(open:boolean) => void;
}) {
  const [pkg, setPackage] = useState<SourcePackage | null>(null);
  const [path, setPath] = useState(id + '.tsx');
  const [error, setError] = useState('');
  const [downloading, setDownloading] = useState(false);
  const [unlocking, setUnlocking] = useState(false);
  const pending = useRef<Promise<SourcePackage> | null>(null);
  const load = useCallback(() => {
    if (pkg) return Promise.resolve(pkg);
    if (!pending.current) {
      setError('');
      pending.current = installerSource(id).then(result => {
        setPackage(result); return result;
      }).catch(reason => {
        pending.current = null; setError('The registry files could not be loaded.'); throw reason;
      });
    }
    return pending.current;
  }, [pkg, id]);
  const count = pkg?.files.length ?? fileCount;
  const copySingleFile = useCallback(async () => {
    const {files} = await load();
    if (files.length !== 1) throw new Error('Use the complete source download.');
    return files[0].content;
  }, [load]);
  async function downloadFiles() {
    setDownloading(true);
    setError('');
    try {
      const [bundle, {sourceArchive}] = await Promise.all([load(), import('../../../lib/source-archive')]);
      const url = URL.createObjectURL(new Blob([new Uint8Array(sourceArchive(bundle))], {type:'application/zip'}));
      const link = document.createElement('a');
      link.href = url;
      link.download = id + '-source.zip';
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 30000);
    } catch {
      setSource(true);
      setError('Could not download the source files. Try again or copy each file below.');
    } finally {
      setDownloading(false);
    }
  }
  useEffect(() => {
    if (source && !pro && !pkg) void load().catch(() => {});
  }, [source, pro, pkg, load]);
  const openSource = () => setSource(true);
  const archive = pro && pkg?.docs?.match(/\/registry\/modules\/([a-z0-9-]+\.zip)\b/)?.[1];
  const file = pkg?.files.find(file => file.path === path);
  return <section id="preview" className={styles.workbench} aria-label="Component playground">
    <div className={styles.panelHead}>
      <div className={styles.mode} aria-label="Component view">
        <button aria-pressed={!source} onClick={() => setSource(false)}><Eye size={15}/> Preview</button>
        <button aria-pressed={source} onClick={openSource}><Code2 size={15}/> Source</button>
      </div>
      {!source && presetControl}
      {pro && !pkg ? <button className={styles.copy} onClick={openSource}><LockKeyhole size={14}/> Pro source</button>
        : count > 1 ? <button type="button" className={styles.copy} onClick={downloadFiles} disabled={downloading}
          title="Download all source files as a ZIP"><Download size={14}/>{downloading ? 'Preparing ZIP…' : 'Download ' + count + ' files'}</button>
        : <CopyButton value={copySingleFile} label="Copy component" onFailure={openSource}/>}
    </div>
    <PanelHeight>
    <div hidden={source} className={styles.previewBody}>{children}</div>
    {source && <div className={styles.sourceBody} aria-busy={!pro && !pkg && !error}>
      {!pkg && pro && <>
        <h3>Open licensed source</h3><p>Use the install key from your <a href="https://api.betterframes.dev/pro/account">Better Frames account</a> to view and copy this package.</p>
        <form className={styles.unlock} onSubmit={async e => {
          e.preventDefault();
          const form = e.currentTarget;
          const token = String(new FormData(form).get('key') ?? '').trim();
          form.reset(); setUnlocking(true); setError('');
          try {
            const response = await fetch('/r/' + id + '.json', {headers:{Authorization:'Bearer ' + token},
              credentials:'omit', cache:'no-store', redirect:'error'});
            if (response.status === 401 || response.status === 403) {
              setError('This key does not grant access. Check your Pro install key and try again.'); return;
            }
            if (!response.ok) throw Error();
            setPackage(readSourcePackage(await response.json(), id));
          } catch { setError('The registry is unavailable. Retry or open a downloaded package below.'); }
          finally { setUnlocking(false); }
        }}>
          <label>Pro install key<input name="key" type="password" autoComplete="off" required placeholder="bfpro_…"/></label>
          <button className={styles.smallButton} disabled={unlocking}>{unlocking ? 'Opening…' : 'Unlock source'}</button>
        </form>
        <details className={styles.setup}><summary>Open a downloaded package</summary>
        <p>Download the installer in your terminal, then select the JSON file. It is read locally.</p>
        <CodeBlock title="Terminal" code={'curl --fail --show-error -H "Authorization: Bearer $BETTERFRAMES_PRO_TOKEN" \\\n  https://media.betterframes.dev/pro/r/' + id + '.json -o ' + id + '.json'}/>
        <label className={styles.fileInput}>Open registry JSON<input type="file" accept=".json,application/json" onChange={async e => {
          const selected = e.target.files?.[0];
          if (!selected) return;
          try {
            setPackage(readSourcePackage(JSON.parse(await selected.text()), id)); setError('');
          } catch { setError('Choose a valid registry JSON for ' + id + '.'); }
        }}/></label></details>
      </>}
      {pkg && file && <>
        <p>{count > 1 ? 'Download the ZIP and place its contents in ' : 'Save this file in '}<code>components/betterframes/</code>.
          {count > 1 && ' To copy manually, save each source file with the name shown below.'}</p>
        <label className={styles.fileSelect}>Source file<select value={path} onChange={e => setPath(e.target.value)}>
          {pkg.files.map(f => <option key={f.path}>{f.path}</option>)}
        </select></label>
        <CodeBlock title={file.path} code={file.content} label="Copy file"/>
        {pro && pkg.docs && <p>{pkg.docs}</p>}
        {archive && <CodeBlock title="Download artwork and fonts" code={'curl --fail -H "Authorization: Bearer $BETTERFRAMES_PRO_TOKEN" https://media.betterframes.dev/pro/registry/modules/' + archive + ' -o ' + archive + '\nunzip ' + archive + ' -d public/'}/>}
      </>}
      {error && <p role="alert">{error}</p>}
      {!pro && !pkg && (error ? <button className={styles.smallButton} onClick={() => void load().catch(() => {})}>Retry loading files</button>
        : <p role="status">Loading source files…</p>)}
    </div>}
    </PanelHeight>
  </section>;
}
