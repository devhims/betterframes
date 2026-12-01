// The account API lives on the Worker at api.betterframes.dev. Its session cookie (path /pro,
// SameSite=Lax) is same-site with www.betterframes.dev, so credentialed requests carry it.
// The Worker answers only betterframes.dev and www.betterframes.dev with CORS headers.
export const accountAPI = 'https://api.betterframes.dev';
export const siteOrigin = 'https://www.betterframes.dev';
export const proPrice = '$99';

export type Providers = {github:boolean; google:boolean};
export type Account =
  | {signedIn:false; providers:Providers}
  | {signedIn:true; providers:Providers; user:{name:string; email:string; image:string | null};
     plan:'free' | 'pro'; purchasedAt:string | null; checkoutAvailable:boolean; receiptsAvailable:boolean; admin:boolean};

export class AccountError extends Error {
  constructor(message:string, readonly status:number) { super(message); }
}

export async function readAccount(signal?:AbortSignal): Promise<Account> {
  const response = await fetch(accountAPI + '/pro/account/me', {credentials:'include', cache:'no-store', signal});
  if (!response.ok) throw new AccountError('Your account could not be loaded.', response.status);
  return response.json();
}

export async function post<T = {url:string}>(path:string, body:object = {}): Promise<T> {
  const response = await fetch(accountAPI + path, {
    method:'POST', credentials:'include', cache:'no-store',
    headers:{'Content-Type':'application/json'}, body:JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new AccountError(data.error || data.message || 'Something went wrong. Please try again.', response.status);
  return data as T;
}

export async function signIn(provider:'github' | 'google') {
  const {url} = await post('/pro/auth/sign-in/social', {
    provider, callbackURL:siteOrigin + '/account/', errorCallbackURL:siteOrigin + '/login/',
  });
  window.location.assign(url);
}
