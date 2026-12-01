// The account Worker sets a readable bf_auth=1 cookie on .betterframes.dev while a session is
// active (the real session cookie is httpOnly on the API host). This runs in <head> before the
// first paint and marks <html data-auth="in|out">, so CSS shows the right header control from
// the start. The header's status check then confirms it. The hint grants nothing.
export const initialAuthScript = `(() => {
  try {
    document.documentElement.dataset.auth = /(?:^|;\\s*)bf_auth=1(?:;|$)/.test(document.cookie) ? 'in' : 'out';
  } catch {}
})();`;

export function showAuthState(signedIn: boolean) {
  document.documentElement.dataset.auth = signedIn ? 'in' : 'out';
}
