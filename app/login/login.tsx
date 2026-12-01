'use client';

import {useEffect, useState} from 'react';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {ArrowRight, LoaderCircle} from 'lucide-react';
import {GitHubMark, GoogleMark} from '../../components/provider-icons';
import {readAccount, signIn, type Providers} from '../../lib/account-api';
import styles from './login.module.css';

// Better Auth adds ?error=<code> when it sends a failed sign-in back here.
function errorMessage(code: string) {
  if (code === 'access_denied') return 'Sign-in was cancelled. Choose a provider to try again.';
  if (code === 'account_not_linked') return 'This email already uses another sign-in method. Continue with the provider you used before.';
  return 'Sign-in didn’t finish. Please try again.';
}

const providers = [
  {id:'github', name:'GitHub', Mark:GitHubMark},
  {id:'google', name:'Google', Mark:GoogleMark},
] as const;

export default function Login() {
  const router = useRouter();
  const [available, setAvailable] = useState<Providers | null>(null);
  const [pending, setPending] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const code = new URLSearchParams(location.search).get('error');
    if (code) setError(errorMessage(code));
    const request = new AbortController();
    readAccount(request.signal).then(account => {
      if (account.signedIn) router.replace('/account/');
      else setAvailable(account.providers);
    }).catch(() => {
      if (!request.signal.aborted) setError('Sign-in is unavailable right now. Please try again in a moment.');
    });
    return () => request.abort();
  }, [router]);

  async function start(provider: 'github' | 'google') {
    setPending(provider);
    setError('');
    try {
      await signIn(provider);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Sign-in could not start. Please try again.');
      setPending('');
    }
  }

  // Until the account check answers, show GitHub only (always configured) and keep it disabled.
  const shown = providers.filter(({id}) => available ? available[id] : id === 'github');
  return <div className={styles.page}>
    <section className={styles.card} aria-labelledby="login-title">
      <img className={styles.mark} src="/icon.svg" width={44} height={44} alt=""/>
      <h1 id="login-title">Sign in to Better Frames</h1>
      <p className={styles.lede}>Your free account is ready for Better Frames Pro the day it launches.</p>
      {error && <p className={styles.error} role="alert">{error}</p>}
      <div className={styles.providers}>
        {shown.map(({id, name, Mark}, index) => <button key={id} type="button"
          className={index === 0 ? styles.primary : styles.secondary} disabled={!available || Boolean(pending)}
          aria-busy={pending === id || undefined} onClick={() => start(id)}>
          {pending === id ? <LoaderCircle className={styles.spin} size={18} aria-hidden="true"/> : <Mark/>}
          {pending === id ? 'Opening ' + name + '…' : 'Continue with ' + name}
        </button>)}
      </div>
      <p className={styles.note}>New here? Signing in creates your free account. We only use your name and email.</p>
    </section>
    <Link className={styles.browse} href="/components/?tier=pro">See what’s in Pro <ArrowRight size={14} aria-hidden="true"/></Link>
  </div>;
}
