'use client';

import {useEffect, useState} from 'react';
import {CopyButton} from './code-block';
import {freeRegistryTemplate} from '../../../lib/registry-url';
import styles from './detail.module.css';

const runners = {npm:'npx', pnpm:'pnpm dlx', yarn:'yarn dlx', bun:'bunx'};
type Manager = keyof typeof runners;

export function usePackageManager() {
  const [manager, setManager] = useState<Manager>('npm');
  useEffect(() => {
    try {
      const saved = localStorage.getItem('betterframes.packageManager');
      if (saved && Object.hasOwn(runners, saved)) setManager(saved as Manager);
    } catch {}
  }, []);
  function select(value:Manager) {
    setManager(value);
    try { localStorage.setItem('betterframes.packageManager', value); } catch {}
  }
  return {manager, select, runner:runners[manager] + ' shadcn@latest'};
}

type Preference = ReturnType<typeof usePackageManager>;

export function ManagerSelector({preference}: {preference:Preference}) {
  return <div className={styles.managers} role="group" aria-label="Package manager">
    {(Object.keys(runners) as Manager[]).map(name => <button key={name} type="button"
      aria-pressed={name === preference.manager} onClick={() => preference.select(name)}>{name}</button>)}
  </div>;
}

export function RegistryCommand({args, preference}: {args:string; preference:Preference}) {
  const command = preference.runner + ' ' + args;
  return <div className={styles.codeBox}>
    <div className={styles.codeHead}><ManagerSelector preference={preference}/><CopyButton value={command} label="Copy command"/></div>
    <pre tabIndex={0}><code><span className={styles.prompt} aria-hidden="true">$ </span>{command}</code></pre>
  </div>;
}

export function registryConfig() {
  return JSON.stringify({registries:{'@betterframes':freeRegistryTemplate}}, null, 2);
}
