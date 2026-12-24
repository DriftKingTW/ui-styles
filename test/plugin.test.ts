import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { root, styles } from './helpers.js'

const marketplace = JSON.parse(readFileSync(join(root, '.claude-plugin/marketplace.json'), 'utf8')) as { plugins: { name: string, source: string }[] }

describe.each(marketplace.plugins)('plugin $name', ({ name, source }) => {
  const dir = join(root, source)

  it('has a manifest with its name', () => {
    const manifest = JSON.parse(readFileSync(join(dir, '.claude-plugin/plugin.json'), 'utf8')) as { name: string }
    expect(manifest.name).toBe(name)
  })

  it('gives every skill a name and a description', () => {
    const skills = readdirSync(join(dir, 'skills'))
    expect(skills.length).toBeGreaterThan(0)
    for (const skill of skills) {
      const text = readFileSync(join(dir, 'skills', skill, 'SKILL.md'), 'utf8')
      expect(text, `${skill}/SKILL.md starts with frontmatter naming the skill`).toMatch(new RegExp(`^---\\nname: ${skill}\\ndescription: .{40,}\\n---\\n`))
    }
  })
})

it('has a rules file in the style skill for every style', () => {
  const skill = readFileSync(join(root, 'plugin/skills/style/SKILL.md'), 'utf8')
  for (const style of styles) {
    expect(existsSync(join(root, 'plugin/skills/style', `${style}.md`)), `plugin/skills/style/${style}.md`).toBe(true)
    expect(skill, `the style table in style/SKILL.md lists ${style}`).toContain(`| ${style} | [${style}.md](${style}.md) |`)
  }
})
