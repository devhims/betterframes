'use client';
import {useCallback, useEffect, useRef, useState, type ReactNode} from 'react';
import {Code2, Download, Eye} from 'lucide-react';
import {installerSource, type SourcePackage} from '../../../lib/installer-source';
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
  const file = pkg?.files.find(file => file.path === path);
  return <section id="preview" className={styles.workbench} aria-label="Component playground">
    {(!pro || presetControl) && <div className={styles.panelHead}>
      {!pro && <div className={styles.mode} aria-label="Component view">
        <button aria-pressed={!source} onClick={() => setSource(false)}><Eye size={15}/> Preview</button>
        <button aria-pressed={source} onClick={openSource}><Code2 size={15}/> Source</button>
      </div>}
      {(pro || !source) && presetControl}
      {!pro && (count > 1 ? <button type="button" className={styles.copy} onClick={downloadFiles} disabled={downloading}
          title="Download all source files as a ZIP"><Download size={14}/>{downloading ? 'Preparing ZIP…' : 'Download ' + count + ' files'}</button>
        : <CopyButton value={copySingleFile} label="Copy component" onFailure={openSource}/>)}
    </div>}
    <PanelHeight>
    <div hidden={source} className={styles.previewBody}>{children}</div>
    {source && !pro && <div className={styles.sourceBody} aria-busy={!pkg && !error}>
      {pkg && file && <>
        <p>{count > 1 ? 'Download the ZIP and place its contents in ' : 'Save this file in '}<code>components/betterframes/</code>.
          {count > 1 && ' To copy manually, save each source file with the name shown below.'}</p>
        <label className={styles.fileSelect}>Source file<select value={path} onChange={e => setPath(e.target.value)}>
          {pkg.files.map(f => <option key={f.path}>{f.path}</option>)}
        </select></label>
        <CodeBlock title={file.path} code={file.content} label="Copy file"/>
      </>}
      {error && <p role="alert">{error}</p>}
      {!pkg && (error ? <button className={styles.smallButton} onClick={() => void load().catch(() => {})}>Retry loading files</button>
        : <p role="status">Loading source files…</p>)}
    </div>}
    </PanelHeight>
  </section>;
}
