'use client';

import { useEffect, useState, type MouseEvent } from 'react';
import { Check, Copy } from 'lucide-react';
import Link from 'next/link';
import { freeRegistryUrl } from '../lib/registry-url';

type InstallCommandProps = {
  id: string;
  tier?: 'free' | 'pro';
  className?: string;
  compact?: boolean;
  showSetup?: boolean;
};

export default function InstallCommand({ id, tier = 'free', className = '', compact = false, showSetup = false }: InstallCommandProps) {
  const [status, setStatus] = useState('');
  const command = 'npx shadcn@latest add ' + freeRegistryUrl(id);
  useEffect(() => {
    if (!status) return;
    const timer = setTimeout(() => setStatus(''), 2500);
    return () => clearTimeout(timer);
  }, [status]);

  async function copy(event: MouseEvent<HTMLButtonElement>) {
    event.stopPropagation();
    try {
      await navigator.clipboard.writeText(command);
      setStatus('Copied');
    } catch {
      setStatus('Select the command to copy it.');
    }
  }

  const button = <button type="button" onClick={copy}
    aria-label={status || 'Copy install command'} title={status || command}>
    {status === 'Copied' ? <Check size={15}/> : <Copy size={15}/>}
  </button>;
  // Pro components are preview-only until Pro launches, so they get no install command.
  if (tier === 'pro') return compact ? null : <div className={className}><span>Pro · launching soon</span></div>;
  if (compact && !status.includes('Select')) return button;

  return <>
    <div className={className}>
      <code>{command}</code>{button}
      {status && <small role="status">{status}</small>}
    </div>
    {showSetup && <Link href="/docs/#free-registry">Install by name instead</Link>}
  </>;
}
