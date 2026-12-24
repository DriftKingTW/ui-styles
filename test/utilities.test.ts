import type { AtRule, Container, Rule } from 'postcss'
import { describe, expect, it } from 'vitest'
import { parse, styles } from './helpers.js'

/** Each declaration with what it sits in: "@media (…) &:active prop: value". */
function decls(node: Container, context: string): string[] {
  const out: string[] = []
  node.each((child) => {
    if (child.type === 'decl') out.push(`${context}${child.prop}: ${child.value.replace(/\s+/g, ' ')}`)
    if (child.type === 'atrule') out.push(...decls(child, `${context}@${child.name} ${child.params} `.replace(/ {2,}/g, ' ')))
    if (child.type === 'rule') out.push(...decls(child, `${context}${(child as Rule).selector} `))
  })
  return out
}

describe.each(styles)('style %s', (style) => {
  it('has the same utilities in tailwind.css and utilities.css', () => {
    const utilities = new Map<string, string[]>()
    parse(`styles/${style}/tailwind.css`).walkAtRules('utility', (u: AtRule) => void utilities.set(u.params, decls(u, '').sort()))

    const classes = new Map<string, string[]>()
    parse(`styles/${style}/utilities.css`).walkRules((rule) => {
      const m = /^\.([a-z0-9-]+)(.*)$/.exec(rule.selector)
      if (!m) return
      const [, name, rest] = m as unknown as [string, string, string]
      let context = ''
      for (let p = rule.parent; p && p.type === 'atrule'; p = p.parent) context = `@${(p as AtRule).name} ${(p as AtRule).params} ${context}`.replace(/ {2,}/g, ' ')
      if (rest) context += `&${rest} `
      classes.set(name, [...(classes.get(name) ?? []), ...decls(rule, context)].sort())
    })

    expect(utilities.size, 'tailwind.css defines its utilities with @utility').toBeGreaterThan(0)
    expect(Object.fromEntries(classes), `utilities.css is out of date: run python3 scripts/utilities.py ${style}`).toEqual(Object.fromEntries(utilities))
  })
})
