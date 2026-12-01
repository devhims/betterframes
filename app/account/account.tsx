'use client';

import {useCallback, useEffect, useState} from 'react';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {ArrowUpRight, Check, LoaderCircle, LogOut, RotateCw, Sparkles} from 'lucide-react';
import {accountAPI, post, readAccount, type Account as AccountState} from '../../lib/account-api';
import styles from './account.module.css';

type SignedIn = Extract<AccountState, {signedIn:true}>;
type Props = {proCount:number; freeCount:number; posters:{id:string; name:string; poster:string}[]};

export default function Account(props:Props) {
  const router = useRouter();
  const [account, setAccount] = useState<SignedIn | null>(null);
  const [loadError, setLoadError] = useState(false);

  const load = useCallback(async () => {
    setLoadError(false);
    try {
      const next = await readAccount();
      if (!next.signedIn) router.replace('/login/');
      else setAccount(next);
    } catch {
      setLoadError(true);
    }
  }, [router]);

  useEffect(() => { void load(); }, [load]);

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
    <ComingSoon pro={pro} {...props}/>
    <section className={styles.panel}>
      <h2 className={styles.panelTitle}>Free components</h2>
      <p className={styles.muted}>Install any of the {props.freeCount} Free components today, with no key or account needed.</p>
      <div className={styles.links}>
        <Link href="/components/?tier=free">Browse Free components <ArrowUpRight size={13}/></Link>
        <Link href="/docs/">Read the docs <ArrowUpRight size={13}/></Link>
      </div>
    </section>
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
    <span className={pro ? styles.planPro : styles.plan}>{pro ? 'Pro · Early access' : 'Free account'}</span>
    <button type="button" className={styles.ghost} onClick={signOut} disabled={leaving}><LogOut size={15}/>{leaving ? 'Signing out…' : 'Sign out'}</button>
  </header>;
}

function ComingSoon({pro, proCount, posters}: Props & {pro:boolean}) {
  return <section className={styles.offer} aria-labelledby="pro-title">
    <div className={styles.offerCopy}>
      <span className={styles.kicker}><Sparkles size={14}/>Better Frames Pro<span className={styles.soon}>Coming soon</span></span>
      <h2 id="pro-title">{pro ? 'You’re on the Pro list.' : 'Pro components are almost here.'}</h2>
      <p className={styles.lede}>{pro
        ? 'Your account already has Pro. Downloads and your install key move to this page when Pro launches.'
        : 'Downloads for all ' + proCount + ' Pro motion components open on this page soon. Your account is ready, so you can get Pro the moment it launches.'}</p>
      <ul className={styles.checks}>
        <li><Check size={15}/><span>All {proCount} Pro components, with editable source</span></li>
        <li><Check size={15}/><span>A private shadcn registry with your own install key</span></li>
        <li><Check size={15}/><span>Every future Pro release as it ships</span></li>
      </ul>
      <div className={styles.ctaRow}>
        <Link className={styles.buy} href="/components/?tier=pro">Preview Pro components</Link>
      </div>
      <p className={styles.fine}>You can watch every Pro component on its page today.</p>
    </div>
    <div className={styles.offerArt} aria-hidden="true">
      {posters.map(item => <img key={item.id} src={item.poster} alt="" loading="lazy" decoding="async"/>)}
    </div>
  </section>;
}
