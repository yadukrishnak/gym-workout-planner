import { useEffect, useState } from 'react'
import { Dashboard } from './components/Dashboard'
import { ExerciseLibrary } from './components/ExerciseLibrary'
import { GuideView } from './components/GuideView'
import { PersonalGate } from './components/PersonalGate'
import { ProgramView } from './components/ProgramView'
import { PROGRAM_BY_ID } from './data/programs'
import { loadLogs, saveLogs } from './lib/storage'
import type { LogStore } from './types'

type Route =
  | { name: 'home' }
  | { name: 'program'; id: string }
  | { name: 'library' }
  | { name: 'guide' }
  | { name: 'personal' }

function parseHash(): Route {
  const h = window.location.hash.replace(/^#\/?/, '')
  if (h.startsWith('program/')) {
    const id = h.slice('program/'.length)
    if (PROGRAM_BY_ID[id]) return { name: 'program', id }
    return { name: 'home' }
  }
  if (h === 'library') return { name: 'library' }
  if (h === 'guide') return { name: 'guide' }
  if (h === 'yadu') return { name: 'personal' }
  return { name: 'home' }
}

function go(hash: string) {
  window.location.hash = hash
}

export default function App() {
  const [store, setStore] = useState<LogStore>(() => loadLogs())
  const [storageOk, setStorageOk] = useState(true)
  const [route, setRoute] = useState<Route>(parseHash)

  useEffect(() => {
    setStorageOk(saveLogs(store))
  }, [store])

  useEffect(() => {
    const onHash = () => {
      setRoute(parseHash())
      window.scrollTo({ top: 0 })
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const program = route.name === 'program' ? PROGRAM_BY_ID[route.id] : undefined

  return (
    <div className="flex min-h-screen flex-col bg-ink text-slate-200">
      {/* ================= header ================= */}
      <header className="sticky top-0 z-20 border-b border-line bg-panel/90 backdrop-blur">
        <div className="mx-auto flex max-w-[1700px] flex-col gap-2 px-4 py-2.5 min-[480px]:flex-row min-[480px]:items-center min-[480px]:gap-3 min-[480px]:py-3 sm:px-6 xl:px-8">
          <button
            type="button"
            onClick={() => go('/')}
            className="flex min-w-0 items-center gap-2 self-start"
          >
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-accent/15 text-accent">
              <svg viewBox="0 0 32 32" className="h-5 w-5" aria-hidden="true">
                <g
                  stroke="currentColor"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  fill="none"
                >
                  <path d="M6 12v8M10 9.5v13M22 9.5v13M26 12v8" />
                  <path d="M10 16h12" />
                </g>
              </svg>
            </span>
            <span className="text-[15px] font-bold leading-tight text-slate-50 sm:text-base">
              Workout Planner
            </span>
          </button>

          <nav className="-mx-1 flex items-center gap-1 overflow-x-auto px-1 text-[12.5px] no-scrollbar min-[480px]:ml-auto min-[480px]:mx-0 min-[480px]:overflow-visible min-[480px]:px-0 sm:gap-1.5 sm:text-[13px]">
            <NavLink active={route.name === 'home'} onClick={() => go('/')}>
              Programmes
            </NavLink>
            <NavLink
              active={route.name === 'library'}
              onClick={() => go('/library')}
            >
              Exercises
            </NavLink>
            <NavLink
              active={route.name === 'guide'}
              onClick={() => go('/guide')}
            >
              Guide
            </NavLink>
            <button
              type="button"
              onClick={() => go('/yadu')}
              className={`shrink-0 rounded-lg border px-2.5 py-1.5 font-medium transition-colors sm:px-3 ${
                route.name === 'personal'
                  ? 'border-accent bg-accent/15 text-accent'
                  : 'border-line text-slate-400 hover:border-slate-600 hover:text-slate-200'
              }`}
            >
              Login
            </button>
          </nav>
        </div>
      </header>

      {/* ================= body ================= */}
      <main className="mx-auto w-full max-w-[1700px] flex-1 px-4 py-5 sm:px-6 sm:py-7 xl:px-8 xl:py-9">
        {route.name === 'home' && (
          <Dashboard onOpen={(id) => go(`/program/${id}`)} />
        )}

        {route.name === 'program' && program && (
          <ProgramView
            program={program}
            store={store}
            onChange={setStore}
            storageOk={storageOk}
            onBack={() => go('/')}
          />
        )}

        {route.name === 'program' && !program && (
          <div className="rounded-xl border border-line bg-panel p-6 text-center">
            <p className="text-sm text-slate-400">
              That programme does not exist.
            </p>
            <button
              type="button"
              onClick={() => go('/')}
              className="mt-3 text-[13px] text-accent"
            >
              ← Back to all programmes
            </button>
          </div>
        )}

        {route.name === 'library' && <ExerciseLibrary />}
        {route.name === 'guide' && <GuideView />}
        {route.name === 'personal' && (
          <PersonalGate
            store={store}
            onChange={setStore}
            storageOk={storageOk}
            onBack={() => go('/')}
          />
        )}
      </main>

      {/* ================= footer ================= */}
      <footer className="border-t border-line px-4 py-6 text-center sm:px-6">
        <p className="mx-auto max-w-2xl text-[11px] leading-relaxed text-slate-600">
          Your logged weights are saved in this browser only — never uploaded.
          General training information, not medical advice. Demonstration images
          from the public-domain{' '}
          <a
            href="https://github.com/yuhonas/free-exercise-db"
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-slate-400"
          >
            free-exercise-db
          </a>
          .
        </p>
      </footer>
    </div>
  )
}

function NavLink({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-lg px-2.5 py-1.5 font-medium transition-colors sm:px-3 ${
        active
          ? 'bg-accent/15 text-accent'
          : 'text-slate-400 hover:text-slate-200'
      }`}
    >
      {children}
    </button>
  )
}
