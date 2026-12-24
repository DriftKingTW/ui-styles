import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import * as sass from 'sass'
import { describe, expect, it } from 'vitest'
import { contract, root, styles } from './helpers.js'

const require = createRequire(import.meta.url)

describe.each(styles)('style %s', (style) => {
  it('builds in a Tailwind 4 app', () => {
    // Inside the repo, so the fixture resolves tailwindcss from its node_modules.
    const cache = join(root, 'node_modules/.cache')
    mkdirSync(cache, { recursive: true })
    const dir = mkdtempSync(join(cache, 'ui-styles-'))
    const input = join(dir, 'main.css')
    writeFileSync(input, [
      '@import "tailwindcss";',
      `@import "${join(root, 'styles', style, 'tailwind.css')}";`,
      '@source inline("glass glass-strong glass-docked glass-solid press enter-fade enter-pop break-phrases scrollbar-thin rounded-card rounded-control rounded-check font-sans bg-accent text-ink shadow-glass ease-spring");',
    ].join('\n'))
    const cli = join(root, 'node_modules/@tailwindcss/cli/dist/index.mjs')
    const css = execFileSync(process.execPath, [cli, '-i', input], { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })
    for (const want of ['.glass {', '.glass-strong {', '.glass-docked {', '.glass-solid {', '.press:active:not(:disabled)', '.enter-fade {', '@starting-style', '[data-leaving]', '[hidden]', 'allow-discrete', '.rounded-card {', '.break-phrases {', '.rounded-check {', '.bg-accent {', '.shadow-glass {', '--ui-canvas:', ':lang(ja)', 'prefers-reduced-transparency', ':where(:focus-visible)', ':where(input[type="checkbox"])', '@layer base'])
      expect(css, `Tailwind 4 output lacks ${want}`).toContain(want)
  }, 60_000)

  it('builds in a Sass app', () => {
    const result = sass.compileString(
      `@use "${join(root, 'styles', style, 'tokens')}";\n@use "${join(root, 'styles', style, 'base')}";\n@use "${join(root, 'styles', style, 'utilities')}";\n`,
      { loadPaths: [root] },
    )
    for (const want of ['--ui-canvas:', '.dark {', ':lang(ko)', ':where(:focus-visible)', '.glass {', '.glass-solid {', '.press:active'])
      expect(result.css, `Sass output lacks ${want}`).toContain(want)
  })
})

describe('Tailwind 3 preset', () => {
  it('reads only contract tokens', () => {
    const preset = require(join(root, 'tailwind3.cjs')) as unknown
    const used = [...JSON.stringify(preset).matchAll(/var\(--ui-([a-z0-9-]+)\)/g)].map(m => m[1]!)
    const known = new Set([...contract.themed, ...contract.fixed])
    expect(used.length).toBeGreaterThan(0)
    expect(used.filter(n => !known.has(n)), 'The preset maps contract tokens only').toEqual([])
  })
})
