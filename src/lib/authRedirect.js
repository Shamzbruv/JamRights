const returnKey = 'jamrights-auth-return';

export const safeReturnPath = (path) =>
  typeof path === 'string' && /^\/(?![/\\])/.test(path) ? path : '/';

export function authCallbackUrl(returnTo) {
  try {
    window.sessionStorage.setItem(returnKey, safeReturnPath(returnTo));
  } catch {
    // The callback still returns to the workspace if browser storage is unavailable.
  }
  return new URL('/auth/callback', window.location.origin).href;
}

export function takeAuthReturnPath() {
  try {
    const path = window.sessionStorage.getItem(returnKey);
    window.sessionStorage.removeItem(returnKey);
    return safeReturnPath(path);
  } catch {
    return '/';
  }
}
