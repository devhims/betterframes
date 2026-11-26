'use client';

import { useEffect, useState } from 'react';
import { Check, Copy } from 'lucide-react';

export default function InstallCommand({ id, className = "", compact = false, showSetup = false }) {
  const [origin, setOrigin] = useState('');
  const [status, setStatus] = useState('');
  useEffect(() => { setOrigin(window.location.origin); }, []);
  useEffect(() => {
    if (!status) return;
    const timer = setTimeout(() => setStatus(''), 2500);
    return () => clearTimeout(timer);
  }, [status]);

  const shortCommand = 'npx shadcn add @betterframes/' + id;
  const command = 'npx shadcn add ' + origin + '/r/' + id + '.json';
  async function copy(event) {
    event.stopPropagation();
    try {
      await navigator.clipboard.writeText(command);
      setStatus('Copied');
    } catch {
      setStatus('Select the command to copy it.');
    }
  }

  const button = <button type="button" disabled={!origin} onClick={copy}
    aria-label={status || 'Copy install command'} title={status || command}>
    {status === 'Copied' ? <Check size={15}/> : <Copy size={15}/>}
  </button>;
  if (compact && !status.includes('Select')) return button;

  return <>
    <div className={className}>
      <code>{origin ? command : shortCommand}</code>{button}
      {status && <small role="status">{status}</small>}
    </div>
    {showSetup && origin && <details>
      <summary>Use the @betterframes shortcut</summary>
      <p>Merge this registry into your project’s components.json once.</p>
      <pre>{JSON.stringify({ registries: { '@betterframes': origin + '/r/{name}.json' } }, null, 2)}</pre>
      <code>{shortCommand}</code>
    </details>}
  </>;
}
