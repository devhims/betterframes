'use client';
import {useEffect,useRef,useState} from 'react';
import styles from './access.module.css';

function endpoint() {
  const {hostname,port,protocol} = window.location;
  if (port === '3000' && ['127.0.0.1','localhost'].includes(hostname)) {
    return protocol+'//'+hostname+':3101/api/pro-access';
  }
  return '/api/pro-access';
}

async function request(action: string,body?: Record<string,string>) {
  const response = await fetch(endpoint()+action,{
    method:body ? 'POST' : 'GET', credentials:'include', cache:'no-store', redirect:'error',
    ...(body && {headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}),
  });
  if (response.status === 204) return {};
  if (!response.headers.get('content-type')?.includes('application/json')) throw Error('Could not reach the Pro registry.');
  const result = await response.json();
  if (!response.ok) throw Object.assign(Error(result.error || 'Request failed.'),{status:response.status});
  return result;
}

export default function AccessManager() {
  const [emails,setEmails] = useState<string[] | null>(null);
  const [busy,setBusy] = useState(true);
  const [error,setError] = useState('');
  const [notice,setNotice] = useState('');
  const [issued,setIssued] = useState<{email:string; token:string} | null>(null);
  const [confirm,setConfirm] = useState('');
  const [copied,setCopied] = useState(false);
  const tokenField = useRef<HTMLInputElement | null>(null);
  useEffect(()=>{
    let active = true;
    request('').then(data=>{if (active) setEmails(data.emails);}).catch(err=>{
      if (active && err.status !== 401) setError('Could not load Pro access. Check that the private registry is running.');
    }).finally(()=>{if (active) setBusy(false);});
    return ()=>{active=false;};
  },[]);

  async function submit(action,body) {
    setBusy(true); setError(''); setNotice('');
    try {
      const data = await request('/'+action,body);
      setEmails(data.emails ?? null);
      if (action === 'grant') {
        setIssued({email:body.email.trim().toLowerCase(),token:data.token}); setCopied(false);
      }
      if (action === 'revoke') {
        if (issued?.email === body.email) setIssued(null);
        setConfirm(''); setNotice('Access revoked for '+body.email+'.');
      }
      if (action === 'logout') { setIssued(null); setConfirm(''); }
      return true;
    } catch (err) {
      const responseError = err instanceof Error && "status" in err ? err : undefined;
      if (responseError?.status === 401) {setEmails(null); setIssued(null); setConfirm('');}
      setError(responseError ? responseError.message : 'Could not reach the Pro registry. Refresh to check the current access list.');
      return false;
    } finally { setBusy(false); }
  }
  async function submitForm(event,action,field) {
    event.preventDefault();
    const form = event.currentTarget;
    const value = new FormData(form).get(field);
    if (await submit(action,{[field]:value})) form.reset();
  }
  async function copyToken() {
    if (!issued) return;
    try { await navigator.clipboard.writeText(issued.token); setCopied(true); }
    catch { tokenField.current?.select(); setNotice('Copy the selected token.'); }
  }
  return <div className={styles.main}>
    <div className={styles.heading}><h1>Pro access</h1>
      {emails !== null && <button className={styles.secondary} disabled={busy} onClick={()=>submit('logout',{})}>Lock</button>}
    </div>
    {error && <p role="alert" className={styles.message}>{error}</p>}
    {notice && <p role="status" className={styles.message}>{notice}</p>}
    {emails === null ? <section>
      <p>Unlock with your owner key to manage Pro installs.</p>
      <form onSubmit={e=>submitForm(e,'login','key')}>
        <label htmlFor="owner-key">Owner key</label>
        <div className={styles.row}><input id="owner-key" name="key" type="password" autoComplete="current-password" required/>
          <button disabled={busy}>Unlock</button></div>
      </form>
    </section> : <>
      <section><h2>Grant access</h2>
        <form onSubmit={e=>submitForm(e,'grant','email')}>
          <label htmlFor="member-email">Email address</label>
          <div className={styles.row}><input id="member-email" name="email" type="email" autoComplete="off" required placeholder="name@company.com"/>
            <button disabled={busy || Boolean(issued)}>Grant access</button></div>
        </form>
        {issued && <div className={styles.token}>
          <label htmlFor="install-token">Install token for {issued.email}</label>
          <p>Copy this token and send it privately to this address. It is shown once.</p>
          <input ref={tokenField} id="install-token" readOnly value={issued.token} spellCheck={false}/>
          <div className={styles.actions}><button onClick={copyToken}>{copied ? 'Copied' : 'Copy token'}</button>
            <button className={styles.secondary} onClick={()=>setIssued(null)}>Done</button></div>
        </div>}
      </section>
      <section><h2>Approved emails <span className={styles.count}>{emails.length}</span></h2>
        {emails.length === 0 ? <p>No emails have Pro access.</p> : <ul>{emails.map(email=>
          <li key={email}><span>{email}</span>{confirm === email
            ? <div className={styles.actions}><button disabled={busy} onClick={()=>submit('revoke',{email})}>Confirm revoke</button>
              <button className={styles.secondary} disabled={busy} onClick={()=>setConfirm('')}>Cancel</button></div>
            : <button className={styles.secondary} disabled={busy} aria-label={'Revoke access for '+email} onClick={()=>setConfirm(email)}>Revoke</button>}
          </li>)}</ul>}
      </section>
    </>}
  </div>;
}
