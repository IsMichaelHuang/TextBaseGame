import { execFileSync, spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'

const script = resolve('scripts/check-limits.sh')
let dir: string

// The file stays untracked: the script must see it before the first add.
function put(name: string, text: string) {
  const path = join(dir, name)
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, text)
}

function run() {
  const r = spawnSync('bash', [script, dir], { encoding: 'utf8' })
  return { out: r.stdout + r.stderr, code: r.status }
}

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'limits-'))
  execFileSync('git', ['init', '-q'], { cwd: dir })
})
afterEach(() => rmSync(dir, { recursive: true, force: true }))

describe('check-limits.sh', () => {
  it('flags a 401-line file as LONG', () => {
    put('a.txt', 'x\n'.repeat(401))
    expect(run()).toEqual({ out: 'LONG a.txt (401)\n', code: 1 })
  })

  it('flags an 81-character line as WIDE, even untracked', () => {
    put('a.txt', `ok\n${'x'.repeat(81)}\n`)
    expect(run()).toEqual({ out: 'WIDE a.txt:2\n', code: 1 })
  })

  it('passes a file at both limits', () => {
    put('a.txt', `${'x'.repeat(80)}\n`.repeat(400))
    expect(run()).toEqual({ out: '', code: 0 })
  })

  it('passes a wide file in docs/reference', () => {
    put('docs/reference/a.html', `${'x'.repeat(200)}\n`)
    expect(run()).toEqual({ out: '', code: 0 })
  })
})
