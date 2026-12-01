import { useState } from 'react'
import { PERSONAL_NOTES, PERSONAL_PROGRAM } from '../data/personal'
import { isUnlocked, lock, unlock } from '../lib/auth'
import type { LogStore } from '../types'
import { ProgramView } from './ProgramView'

interface Props {
  store: LogStore
  onChange: (s: LogStore) => void
  storageOk: boolean
  onBack: () => void
}

export function PersonalGate({ store, onChange, storageOk, onBack }: Props) {
  const [open, setOpen] = useState(isUnlocked)
  const [user, setUser] = useState('')
  const [pass, setPass] = useState('')
  const [error, setError] = useState('')
  const [showNotes, setShowNotes] = useState(true)

  if (!open) {
    return (
      <div className="mx-auto max-w-sm py-8 sm:py-16">
        <div className="rounded-2xl border border-line bg-panel p-6">
          <div className="mb-5 text-center">
            <span className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-xl bg-accent/15 text-accent">
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="4" y="10" width="16" height="10" rx="2" />
                <path d="M8 10V7a4 4 0 0 1 8 0v3" />
              </svg>
            </span>
            <h1 className="text-lg font-bold text-slate-50">Personal plan</h1>
            <p className="mt-1 text-[13px] text-slate-400">
              Sign in to open your own programme.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault()
              if (unlock(user, pass)) {
                setError('')
                setOpen(true)
              } else {
                setError('Those details do not match.')
              }
            }}
            className="space-y-3"
          >
            <div>
              <label
                htmlFor="pg-user"
                className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-500"
              >
                Username
              </label>
              <input
                id="pg-user"
                value={user}
                onChange={(e) => setUser(e.target.value)}
                autoComplete="username"
                className="w-full rounded-lg border border-line bg-ink px-3 py-2.5 text-sm text-slate-100 focus:border-accent focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="pg-pass"
                className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-500"
              >
                Password
              </label>
              <input
                id="pg-pass"
                type="password"
                value={pass}
                onChange={(e) => setPass(e.target.value)}
                autoComplete="current-password"
                className="w-full rounded-lg border border-line bg-ink px-3 py-2.5 text-sm text-slate-100 focus:border-accent focus:outline-none"
              />
            </div>

            {error && (
              <p className="rounded border border-bad/40 bg-bad/10 px-2.5 py-1.5 text-[12.5px] text-bad">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full rounded-lg bg-accent/20 py-2.5 text-sm font-semibold text-accent transition-colors hover:bg-accent/30"
            >
              Sign in
            </button>
          </form>

          <button
            type="button"
            onClick={onBack}
            className="mt-4 w-full text-[12.5px] text-slate-500 transition-colors hover:text-accent"
          >
            ← Back to the public programmes
          </button>
        </div>

        <p className="mt-4 rounded-lg border border-warn/30 bg-warn/5 p-3 text-[11.5px] leading-relaxed text-slate-400">
          <strong className="text-warn">This gate is cosmetic.</strong> The site
          is static, so there is no server to check a password against — the
          credentials and the plan behind them are both inside the JavaScript
          bundle and readable by anyone who looks. It keeps people out by
          accident, not on purpose. For real privacy this page needs server-side
          protection, such as Vercel Authentication on its own deployment.
        </p>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-accent/30 bg-accent/5 px-3 py-2">
        <span className="text-[12.5px] text-slate-300">
          Signed in to your personal plan
        </span>
        <button
          type="button"
          onClick={() => {
            lock()
            setOpen(false)
            setUser('')
            setPass('')
          }}
          className="rounded border border-line px-2 py-1 text-[11.5px] text-slate-400 transition-colors hover:text-accent"
        >
          Sign out
        </button>
      </div>

      {showNotes && (
        <div className="mb-5 rounded-xl border border-line bg-panel p-4">
          <div className="flex items-start justify-between gap-3">
            <h2 className="text-[15px] font-semibold text-slate-100">
              How this plan is built
            </h2>
            <button
              type="button"
              onClick={() => setShowNotes(false)}
              className="shrink-0 text-[11.5px] text-slate-500 hover:text-accent"
            >
              Hide
            </button>
          </div>
          <div className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
            {PERSONAL_NOTES.map((n) => (
              <div
                key={n.title}
                className="rounded-lg border border-line bg-panel2 p-3"
              >
                <h3 className="text-[12.5px] font-semibold text-slate-200">
                  {n.title}
                </h3>
                <p className="mt-1 text-[12px] leading-snug text-slate-400">
                  {n.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      <ProgramView
        program={PERSONAL_PROGRAM}
        store={store}
        onChange={onChange}
        storageOk={storageOk}
        onBack={onBack}
      />
    </div>
  )
}
