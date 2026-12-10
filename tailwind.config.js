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
        ink: '#101210',
        panel: '#191c19',
        panel2: '#242824',
        line: '#363b35',
        accent: '#c0ef70',
        accent2: '#a9d765',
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
