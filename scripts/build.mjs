import { spawnSync } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

/**
 * Runs `tsc -b` then `vite build`, without relying on `&&`.
 *
 * Why this exists: this project sits under a folder named "R&D". The "&" is a
 * command separator in cmd.exe, which mangles the PATH npm hands to scripts,
 * and Windows PowerShell 5.1 does not support "&&" at all. Invoking both tools
 * directly through Node sidesteps the shell completely, so the build works the
 * same on Windows, macOS, Linux and on Vercel.
 */
const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '..')

const steps = [
  { label: 'exercise ID index', bin: path.join(here, 'sync-exercise-ids.mjs'), args: ['--check'] },
  { label: 'type-check', bin: path.join(root, 'node_modules', 'typescript', 'bin', 'tsc'), args: ['-b'] },
  { label: 'bundle', bin: path.join(root, 'node_modules', 'vite', 'bin', 'vite.js'), args: ['build'] },
]

for (const step of steps) {
  console.log(`\n> ${step.label}`)
  const res = spawnSync(process.execPath, [step.bin, ...step.args], {
    cwd: root,
    stdio: 'inherit',
  })
  if (res.status !== 0) {
    console.error(`\nBuild failed during ${step.label}.`)
    process.exit(res.status ?? 1)
  }
}

console.log('\nBuild complete.')
