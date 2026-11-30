import path from 'node:path'
import { fileURLToPath } from 'node:url'

// Resolve content globs against THIS file, not the current working directory.
// Without this, running the dev server from a parent folder silently produces
// zero utility classes (only the base layer), which looks like a broken build.
// Globs must use forward slashes: the glob matcher treats a backslash as an
// escape character, so Windows-style paths match nothing at all.
const here = path.dirname(fileURLToPath(import.meta.url)).replace(/\\/g, '/')

/** @type {import('tailwindcss').Config} */
export default {
  content: [`${here}/index.html`, `${here}/src/**/*.{js,ts,jsx,tsx}`],
  theme: {
    extend: {
      colors: {
        ink: '#0a0c10',
        panel: '#141821',
        panel2: '#1b2130',
        line: '#2a3344',
        accent: '#38bdf8',
        accent2: '#22d3ee',
        warn: '#fbbf24',
        good: '#34d399',
        bad: '#fb7185',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
