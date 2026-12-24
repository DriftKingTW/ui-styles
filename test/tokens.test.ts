import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { contract, root, styles, tokens } from './helpers.js'

/** WCAG relative luminance of #rrggbb. */
function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map(i => Number.parseInt(hex.slice(i, i + 2), 16) / 255)
    .map(c => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!
}
function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi! + 0.05) / (lo! + 0.05)
}

type Rgba = [number, number, number, number]
/** #rrggbb or rgb(r g b / a) as 0–1 channels. */
function rgba(v: string): Rgba | undefined {
  const hex = /^#([0-9a-f]{6})$/i.exec(v)
  if (hex) return [0, 2, 4].map(i => Number.parseInt(hex[1]!.slice(i, i + 2), 16) / 255).concat(1) as Rgba
  const fn = /^rgb\((\d+) (\d+) (\d+)(?: \/ ([\d.]+))?\)$/.exec(v)
  return fn ? [Number(fn[1]) / 255, Number(fn[2]) / 255, Number(fn[3]) / 255, Number(fn[4] ?? 1)] : undefined
}
const toHex = (c: number[]) => `#${c.slice(0, 3).map(x => Math.round(Math.min(1, Math.max(0, x)) * 255).toString(16).padStart(2, '0')).join('')}`
/** The CSS saturate() filter, as the glass backdrop applies it. */
function saturate([r, g, b]: number[], s: number): Rgba {
  return [
    (0.213 + 0.787 * s) * r! + (0.715 - 0.715 * s) * g! + (0.072 - 0.072 * s) * b!,
    (0.213 - 0.213 * s) * r! + (0.715 + 0.285 * s) * g! + (0.072 - 0.072 * s) * b!,
    (0.213 - 0.213 * s) * r! + (0.715 - 0.715 * s) * g! + (0.072 + 0.928 * s) * b!,
    1,
  ].map(x => Math.min(1, Math.max(0, x))) as Rgba
}
const over = (top: Rgba, base: Rgba): Rgba => [0, 1, 2].map(i => top[i]! * top[3] + base[i]! * (1 - top[3])).concat(1) as Rgba

/** What may sit behind glass: the page and every solid colour role. Blur averages a photo, so a
    flat field of one of these is the worst case. */
/** What passes under glass: the page and its cards, or anything (a photo, a bright colour). */
const PAGE = ['canvas', 'surface', 'surface-muted']
const ANYTHING = [...PAGE, 'accent', 'success', 'warning', 'info', 'danger']
/** Text on glass: [text, glass layers from the bottom up, what passes under it]. `glass` is thin
 * and only holds over the page; `glass-strong` holds over anything. */
const ON_GLASS: [string, string[], string[]][] = [
  ['ink', ['glass'], PAGE], ['ink-soft', ['glass'], PAGE], ['ink', ['glass', 'glass-chosen'], PAGE], ['accent', ['glass', 'glass-chosen'], PAGE],
  ['ink', ['glass-strong'], ANYTHING], ['ink-soft', ['glass-strong'], ANYTHING],
]

/** Text on its background, each at least 4.5:1 (WCAG AA for body text). */
const PAIRS: [string, string][] = [
  ['ink', 'canvas'], ['ink', 'surface'], ['ink-soft', 'surface'], ['ink-muted', 'surface'], ['ink-muted', 'canvas'],
  ['accent', 'canvas'], ['accent', 'surface'], ['on-accent', 'accent'], ['ink', 'segment'],
  ['danger', 'danger-soft'], ['warning', 'warning-soft'], ['success', 'success-soft'], ['info', 'info-soft'],
]

describe.each(styles)('style %s', (style) => {
  const t = tokens(style)
  const light = t[':root'] ?? new Map<string, string>()
  const dark = t['.dark'] ?? new Map<string, string>()

  it('sets every contract token, and no other', () => {
    const missing = [
      ...contract.themed.filter(n => !light.has(n)).map(n => `:root --ui-${n}`),
      ...contract.themed.filter(n => !dark.has(n)).map(n => `.dark --ui-${n}`),
      ...contract.fixed.filter(n => !light.has(n)).map(n => `:root --ui-${n}`),
    ]
    const known = new Set([...contract.themed, ...contract.fixed])
    const extra = [...light.keys(), ...dark.keys()].filter(n => !known.has(n))
    const fixedInDark = contract.fixed.filter(n => dark.has(n))
    const others = Object.keys(t).filter(sel => sel !== ':root' && sel !== '.dark')
    const badSelectors = others.filter(sel => !/^(:lang\([a-zA-Z-]+\),?\s*)+$/.test(sel))
    const notPerLanguage = others.flatMap(sel => [...t[sel]!.keys()].filter(n => !contract.perLanguage.includes(n)).map(n => `${sel} --ui-${n}`))
    expect({ missing, extra, fixedInDark, badSelectors, notPerLanguage }, 'Add a new token to contract.json first, then to every style; fixed tokens are not themed; :lang() rules set only perLanguage tokens').toEqual({ missing: [], extra: [], fixedInDark: [], badSelectors: [], notPerLanguage: [] })
  })

  it.each([['light', light], ['dark', dark]] as const)('keeps text readable in %s', (_mode, map) => {
    const low = PAIRS.flatMap(([fg, bg]) => {
      const a = map.get(fg)
      const b = map.get(bg)
      if (!a?.match(/^#[0-9a-f]{6}$/i) || !b?.match(/^#[0-9a-f]{6}$/i)) return [`${fg} on ${bg}: not #rrggbb, cannot measure`]
      const ratio = contrast(a, b)
      return ratio < 4.5 ? [`${fg} on ${bg}: ${ratio.toFixed(2)}:1`] : []
    })
    expect(low, 'Text roles stay at 4.5:1 on their background: darken (light) or lighten (dark) the text role').toEqual([])
  })

  it.each([['light', light], ['dark', { get: (n: string) => dark.get(n) ?? light.get(n) }]] as const)('keeps text on glass readable in %s', (_mode, map) => {
    const css = readFileSync(join(root, 'styles', style, 'tailwind.css'), 'utf8')
    const s = Number(/saturate\((\d+)%\)/.exec(css)?.[1] ?? 100) / 100
    const low = ON_GLASS.flatMap(([fg, layers, under]) => under.flatMap((behind) => {
      const parts = [fg, behind, ...layers].map(n => rgba(map.get(n) ?? ''))
      if (parts.some(p => !p)) return [`${fg} on ${layers.join(' + ')}: cannot measure`]
      const [text, base, ...glass] = parts as Rgba[]
      const bg = glass.reduce((acc, layer) => over(layer, acc), saturate(base!, s))
      const ratio = contrast(toHex(text!), toHex(bg))
      return ratio < 4.5 ? [`${fg} on ${layers.join(' + ')} over ${behind}: ${ratio.toFixed(2)}:1`] : []
    }))
    expect(low, 'Text on glass stays at 4.5:1: glass over the page, glass-strong over any colour. Make the glass layer less transparent').toEqual([])
  })
})
