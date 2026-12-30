import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { expect, it } from 'vitest'
import { scripts } from '../../package.json'

const guides = [
  ...readdirSync('.'),
  ...readdirSync('docs', { recursive: true, encoding: 'utf8' }).map((name) => join('docs', name)),
].filter((name) => /\.md$/i.test(name))

it.each(guides)('%s dùng hướng dẫn hiện hành, tệp và lệnh có thật', (file) => {
  const text = readFileSync(file, 'utf8')
  expect(text).not.toMatch(/(?:^|[\s(·])v\d+\b|changelog\.md|bản cũ/imu)
  for (const [, command] of text.matchAll(/npm run ([\w:-]+)/g)) {
    expect(scripts, command).toHaveProperty(command)
  }
  for (const [, path] of text.matchAll(/\]\((?!https?:)([^)#]+)(?:#[^)]*)?\)/g)) {
    expect(existsSync(join(dirname(file), path)), path).toBe(true)
  }
})
