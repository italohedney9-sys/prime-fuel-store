import { defineConfig } from 'vite'
import { readFileSync } from 'node:fs'

// Preload the first hero still so the cinematic opening starts before the script runs.
function heroPreload() {
  return {
    name: 'hero-preload',
    transformIndexHtml() {
      try {
        const seed = JSON.parse(readFileSync(new URL('./src/seed.json', import.meta.url), 'utf8'))
        const ess = seed.categories.find(c => c.slug === 'the-essentials')
        const first = seed.products.find(p => p.hero && (!ess || p.cats?.includes(ess.id))) || seed.products.find(p => p.hero)
        return first ? [{ tag: 'link', attrs: { rel: 'preload', as: 'image', href: first.hero, fetchpriority: 'high' }, injectTo: 'head' }] : []
      } catch { return [] }
    }
  }
}

export default defineConfig({
  base: '/Prime-fuel-preview/',
  plugins: [heroPreload()],
})
