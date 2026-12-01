/**
 * ============================================================================
 *  THIS IS NOT SECURITY.
 * ============================================================================
 *
 * This site is static. There is no server, no session and nothing to verify a
 * password against. The credentials below are compiled into the JavaScript
 * bundle and are readable by anyone who opens DevTools or views source — and
 * so is everything on the personal page, whether or not this gate is passed.
 *
 * What this DOES do: stop someone you shared the public site with from
 * wandering into your personal plan by accident.
 *
 * What it does NOT do: keep anything secret from anyone who looks.
 *
 * If the personal page ever needs to be genuinely private, the fix is
 * server-side: turn on Vercel Authentication for a second deployment that
 * hosts only this page. That is free and takes about five minutes.
 *
 * To change the credentials, edit the two values below and redeploy.
 */
export const CREDENTIALS = {
  username: 'yadu',
  password: 'IronPlan-26',
}

const KEY = 'personal-unlocked-v1'

export function isUnlocked(): boolean {
  try {
    return sessionStorage.getItem(KEY) === 'yes'
  } catch {
    return false
  }
}

export function unlock(username: string, password: string): boolean {
  const ok =
    username.trim().toLowerCase() === CREDENTIALS.username &&
    password === CREDENTIALS.password
  if (ok) {
    try {
      sessionStorage.setItem(KEY, 'yes')
    } catch {
      /* private window — the page still works for this session */
    }
  }
  return ok
}

export function lock(): void {
  try {
    sessionStorage.removeItem(KEY)
  } catch {
    /* nothing to do */
  }
}
