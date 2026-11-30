import path from 'node:path'
import { fileURLToPath } from 'node:url'

// The Tailwind PostCSS plugin looks for tailwind.config.js starting from
// process.cwd(). If the dev server is launched from a parent directory it
// finds nothing, falls back to an empty config, and emits the base layer with
// zero utility classes - which looks exactly like a broken stylesheet.
// Pointing at the config explicitly makes the build independent of cwd.
const here = path.dirname(fileURLToPath(import.meta.url))

export default {
  plugins: {
    tailwindcss: { config: path.join(here, 'tailwind.config.js') },
    autoprefixer: {},
  },
}
