'use client';

import {useCallback, useEffect, useState} from 'react';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {ArrowUpRight, Check, KeyRound, LoaderCircle, LogOut, Receipt, RotateCw, ShieldCheck, Sparkles, TriangleAlert} from 'lucide-react';
import {CodeBlock, CopyButton} from '../components/(library)/code-block';
import {RegistryCommand, registryConfig, usePackageManager} from '../components/(library)/registry-commands';
import {accountAPI, post, proPrice, readAccount, type Account as AccountState} from '../../lib/account-api';
import styles from './account.module.css';

type SignedIn = Extract<AccountState, {signedIn:true}>;
type Props = {proCount:number; freeCount:number; posters:{id:string; name:string; poster:string}[]; exampleId:string};

const date = (iso:string) => new Date(iso).toLocaleDateString('en-US', {month:'short', day:'numeric', year:'numeric'});
const failure = (error:unknown) => error instanceof Error ? error.message : 'Something went wrong. Please try again.';

export default function Account(props:Props) {
  const router = useRouter();
  const [account, setAccount] = useState<SignedIn | null>(null);
  const [loadError, setLoadError] = useState(false);
  // After Polar's checkout, the webhook can land a few seconds after the redirect back here.
  const [activation, setActivation] = useState<'' | 'waiting' | 'slow'>('');
  const [welcome, setWelcome] = useState(false);

  const load = useCallback(async () => {
    setLoadError(false);
    try {
      const next = await readAccount();
      if (!next.signedIn) { router.replace('/login/'); return; }
      setAccount(next);
      if (new URLSearchParams(location.search).get('checkout') === 'success') {
        if (next.plan === 'pro') { setWelcome(true); history.replaceState(null, '', '/account/'); }
        else setActivation('waiting');
      }
    } catch {
      setLoadError(true);
    }
  }, [router]);

  useEffect(() => { void load(); }, [load]);

  useEffect(() => {
    if (activation !== 'waiting') return;
    let tries = 0;
    const timer = setInterval(async () => {
      tries += 1;
      try {
        const next = await readAccount();
        if (next.signedIn && next.plan === 'pro') {
          clearInterval(timer);
          setAccount(next);
          setActivation('');
          setWelcome(true);
          history.replaceState(null, '', '/account/');
          return;
        }
      } catch { /* Keep waiting; the next try may succeed. */ }
      if (tries >= 12) { clearInterval(timer); setActivation('slow'); }
    }, 2500);
    return () => clearInterval(timer);
  }, [activation]);

  if (!account) return <div className={styles.shell}>
    {loadError
      ? <section className={styles.panel + ' ' + styles.center} role="alert">
          <h1 className={styles.stateTitle}>We couldn’t load your account</h1>
          <p className={styles.muted}>The account service didn’t answer. Check your connection and try again.</p>
          <button type="button" className={styles.ghost} onClick={() => void load()}><RotateCw size={15}/>Try again</button>
        </section>
      : <section className={styles.panel + ' ' + styles.center} aria-busy="true">
          <LoaderCircle className={styles.spin} size={20} aria-hidden="true"/>
          <p className={styles.muted}>Loading your account…</p>
        </section>}
  </div>;

  const pro = account.plan === 'pro';
  return <div className={styles.shell}>
    <Identity account={account} pro={pro}/>
    {welcome && <p className={styles.notice} role="status"><Check size={16}/>Welcome to Pro. Generate your install key below to start installing.</p>}
    {pro ? <ProPlan account={account} exampleId={props.exampleId}/>
      : activation ? <Activating slow={activation === 'slow'}/>
      : <Upgrade account={account} {...props}/>}
    {account.admin && <p className={styles.owner}>Owner tools <a href={accountAPI + '/pro/admin/components'}>Manage component tiers <ArrowUpRight size={13}/></a></p>}
  </div>;
}

function Identity({account, pro}: {account:SignedIn; pro:boolean}) {
  const [leaving, setLeaving] = useState(false);
  const {name, email, image} = account.user;
  const display = name || email.split('@')[0];
  async function signOut() {
    setLeaving(true);
    try { await post('/pro/auth/sign-out'); } finally { window.location.assign('/'); }
  }
  return <header className={styles.identity}>
    {image
      ? <img className={styles.avatar} src={image} alt="" width={44} height={44} referrerPolicy="no-referrer"/>
      : <span className={styles.avatar} aria-hidden="true">{display.slice(0, 1).toUpperCase()}</span>}
    <div className={styles.who}>
      <h1>{display}</h1>
      <p>{email}</p>
    </div>
    <span className={pro ? styles.planPro : styles.plan}>{pro ? 'Pro · Lifetime' : 'Free plan'}</span>
    <button type="button" className={styles.ghost} onClick={signOut} disabled={leaving}><LogOut size={15}/>{leaving ? 'Signing out…' : 'Sign out'}</button>
  </header>;
}

function Upgrade({account, proCount, freeCount, posters}: Props & {account:SignedIn}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function checkout() {
    setBusy(true);
    setError('');
    try {
      const {url} = await post('/pro/account/checkout');
      window.location.assign(url);
    } catch (problem) {
      setError(failure(problem));
      setBusy(false);
    }
  }
  const open = account.checkoutAvailable;
  return <>
    <section className={styles.offer} aria-labelledby="pro-title">
      <div className={styles.offerCopy}>
        <span className={styles.kicker}><Sparkles size={14}/>Better Frames Pro</span>
        <h2 id="pro-title">Every Pro motion component, yours for good.</h2>
        <p className={styles.price}><strong>{proPrice}</strong><span>one-time · lifetime access</span></p>
        <ul className={styles.checks}>
          <li><Check size={15}/><span>All {proCount} Pro components, with editable source</span></li>
          <li><Check size={15}/><span>Every future Pro release, with no renewals</span></li>
          <li><Check size={15}/><span>Your own install key for the private shadcn registry</span></li>
          <li><Check size={15}/><span>Use them in your projects under the <a href="/PRO-LICENSE.txt">Pro License</a></span></li>
        </ul>
        <button type="button" className={styles.buy} onClick={checkout} disabled={!open || busy} aria-busy={busy || undefined}>
          {busy && <LoaderCircle className={styles.spin} size={16} aria-hidden="true"/>}
          {busy ? 'Opening checkout…' : open ? 'Get Pro — ' + proPrice : 'Checkout opens soon'}
        </button>
        {error && <p className={styles.error} role="alert">{error}</p>}
        <p className={styles.fine}><ShieldCheck size={14}/>{open
          ? 'Secure checkout by Polar · Taxes calculated at checkout'
          : 'Pro checkout opens soon. Your free account is ready for it.'}</p>
      </div>
      <div className={styles.offerArt} aria-hidden="true">
        {posters.map(item => <img key={item.id} src={item.poster} alt="" loading="lazy" decoding="async"/>)}
      </div>
    </section>
    <section className={styles.panel}>
      <h2 className={styles.panelTitle}>Your Free plan</h2>
      <p className={styles.muted}>Install any of the {freeCount} Free components without a key.</p>
      <div className={styles.links}>
        <Link href="/components/?tier=free">Browse Free components <ArrowUpRight size={13}/></Link>
        <Link href="/docs/">Read the docs <ArrowUpRight size={13}/></Link>
      </div>
    </section>
  </>;
}

function Activating({slow}: {slow:boolean}) {
  return <section className={styles.panel + ' ' + styles.center} role="status">
    {slow ? <TriangleAlert size={20} aria-hidden="true"/> : <LoaderCircle className={styles.spin} size={20} aria-hidden="true"/>}
    <h2 className={styles.stateTitle}>{slow ? 'Activation is taking longer than usual' : 'Payment received. Activating Pro…'}</h2>
    <p className={styles.muted}>{slow
      ? 'Pro usually activates within a minute of payment. Refresh this page shortly. Your receipt from Polar is in your email.'
      : 'This takes a few seconds. You can keep this page open.'}</p>
    {slow && <button type="button" className={styles.ghost} onClick={() => window.location.reload()}><RotateCw size={15}/>Refresh</button>}
  </section>;
}

function ProPlan({account, exampleId}: {account:SignedIn; exampleId:string}) {
  const preference = usePackageManager();
  const [token, setToken] = useState('');
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  async function generate() {
    setBusy('key');
    setError('');
    try {
      setToken((await post<{token:string}>('/pro/account/key')).token);
    } catch (problem) {
      setError(failure(problem));
    } finally {
      setBusy('');
    }
  }
  async function receipts() {
    setBusy('portal');
    setError('');
    try {
      window.location.assign((await post('/pro/account/portal')).url);
    } catch (problem) {
      setError(failure(problem));
      setBusy('');
    }
  }
  const shell = 'export BETTERFRAMES_PRO_TOKEN="' + (token || 'your-install-key') + '"';
  return <>
    <section className={styles.panel + ' ' + styles.proPanel}>
      <div>
        <span className={styles.kicker}><Sparkles size={14}/>Better Frames Pro</span>
        <h2 className={styles.panelTitle}>Lifetime access</h2>
        <p className={styles.muted}>{account.purchasedAt ? 'Purchased ' + date(account.purchasedAt) : 'Granted by Better Frames'} · Every future Pro release is included.</p>
      </div>
      <div className={styles.actions}>
        {account.receiptsAvailable && <button type="button" className={styles.ghost} onClick={receipts} disabled={busy === 'portal'}>
          {busy === 'portal' ? <LoaderCircle className={styles.spin} size={15}/> : <Receipt size={15}/>}Receipts & billing</button>}
        <Link className={styles.ghost} href="/components/?tier=pro">Browse Pro components <ArrowUpRight size={14}/></Link>
      </div>
    </section>
    <section className={styles.panel} aria-labelledby="key-title">
      <h2 id="key-title" className={styles.panelTitle}><KeyRound size={18}/>Install key</h2>
      <p className={styles.muted}>shadcn uses this key to download Pro components. Keep it private, like a password.</p>
      {token
        ? <>
            <div className={styles.keyBox}><code>{token}</code><CopyButton value={token} label="Copy key"/></div>
            <p className={styles.warn}><TriangleAlert size={15}/>This is the only time the key is shown. Save it in your password manager or shell profile now.</p>
          </>
        : <>
            <button type="button" className={styles.buy} onClick={generate} disabled={busy === 'key'} aria-busy={busy === 'key' || undefined}>
              {busy === 'key' && <LoaderCircle className={styles.spin} size={16} aria-hidden="true"/>}Generate install key</button>
            <p className={styles.fine}>Generating a key revokes the key you had before.</p>
          </>}
      {error && <p className={styles.error} role="alert">{error}</p>}
    </section>
    <section className={styles.panel + ' ' + styles.setup} aria-labelledby="setup-title">
      <h2 id="setup-title" className={styles.panelTitle}>Set up the Pro registry</h2>
      <ol className={styles.steps}>
        <li><h3>Save your key in your shell</h3>
          <CodeBlock title="macOS / Linux shell" code={shell} label="Copy shell command"/></li>
        <li><h3>Add the Pro registry to <code>components.json</code></h3>
          <p className={styles.muted}>Keep the variable reference so your key stays out of your project files.</p>
          <CodeBlock title="components.json" code={registryConfig(true)} label="Copy Pro registry configuration"/></li>
        <li><h3>Install a Pro component</h3>
          <RegistryCommand args={'add @betterframes-pro/' + exampleId} preference={preference}/></li>
      </ol>
      <div className={styles.links}><Link href="/docs/#pro-access">Full setup guide <ArrowUpRight size={13}/></Link></div>
    </section>
  </>;
}
