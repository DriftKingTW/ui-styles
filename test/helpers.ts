import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import postcss, { type Root } from 'postcss'

export const root = join(import.meta.dirname, '..')
export const contract = JSON.parse(readFileSync(join(root, 'contract.json'), 'utf8')) as { themed: string[], fixed: string[], perLanguage: string[] }
export const styles = readdirSync(join(root, 'styles'), { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name)

export function parse(file: string): Root {
  return postcss.parse(readFileSync(join(root, file), 'utf8'), { from: file })
}

/** The --ui-* tokens a style's tokens.css sets, by selector (`:root`, `.dark`). */
export function tokens(style: string): Record<string, Map<string, string>> {
  const out: Record<string, Map<string, string>> = {}
  parse(`styles/${style}/tokens.css`).walkRules((rule) => {
    const map = out[rule.selector] ??= new Map()
    rule.walkDecls(/^--ui-/, d => void map.set(d.prop.slice(5), d.value.replace(/\s+/g, ' ')))
  })
  return out
}
