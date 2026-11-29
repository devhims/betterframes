'use client';

import {useEffect, useState} from 'react';
import {Check, Copy, FileCode2} from 'lucide-react';
import styles from './detail.module.css';

export function CopyButton({value, label = 'Copy', onFailure}: {value:string | (() => Promise<string>); label?:string; onFailure?:() => void}) {
  const [status, setStatus] = useState('');
  useEffect(() => {
    setStatus('');
  }, [value]);
  useEffect(() => {
    if (!status) return;
    const timer = setTimeout(() => setStatus(''), 3200);
    return () => clearTimeout(timer);
  }, [status]);
  async function copy() {
    try {
      if (typeof value !== 'string' && window.ClipboardItem && navigator.clipboard?.write) {
        const blob = value().then(text => new Blob([text], {type:'text/plain'}));
        await navigator.clipboard.write([new ClipboardItem({'text/plain':blob})]);
      } else {
        await navigator.clipboard.writeText(typeof value === 'string' ? value : await value());
      }
      setStatus('Copied');
    } catch {
      onFailure?.();
      setStatus('Select code to copy');
    }
  }
  return <button type="button" className={styles.copy} onClick={copy} aria-label={label}>
    {status === 'Copied' ? <Check size={14}/> : <Copy size={14}/>}<span aria-live="polite">{status || label}</span>
  </button>;
}

function formattedCode(title:string, code:string) {
  // Keep large installer files cheap to open and copy.
  if (code.length > 6000 || !/\.(tsx?|json)$/.test(title)) return code;
  return code.split(/("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|\b(?:import|export|from|function|return|const|await|number|boolean|true|false)\b)/g)
    .map((token, i) => i % 2 === 0 ? token : <span className={/^["']/.test(token) ? styles.literal : styles.keyword} key={i}>{token}</span>);
}

export function CodeBlock({title, code, label}: {title:string; code:string; label?:string}) {
  return <div className={styles.codeBox}>
    <div className={styles.codeHead}><span><FileCode2 size={15}/>{title}</span><CopyButton value={code} label={label ?? 'Copy code'}/></div>
    <pre tabIndex={0}><code>{formattedCode(title, code)}</code></pre>
  </div>;
}
