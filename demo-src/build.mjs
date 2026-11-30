// Builds demo/index.html: runs the real code nodes of the workflow on the example run and puts the
// results into the page template. No model call, no network.
// Usage from the repository root: node demo-src/build.mjs
import fs from 'node:fs'
import assert from 'node:assert/strict'
import { rating, draft, factCheck, fixed } from './run-input.mjs'

const root = new URL('..', import.meta.url)
const wf = JSON.parse(fs.readFileSync(new URL('workflows/evidence-checked-cover-letter.json', root), 'utf8'))
const code = Object.fromEntries(wf.nodes.filter((n) => n.type === 'n8n-nodes-base.code').map((n) => [n.name, n.parameters.jsCode]))

const out = {}
function run(name, json) {
  const $ = (node) => ({ item: { json: out[node] }, isExecuted: node in out })
  const r = new Function('$json', '$input', '$', code[name])(json, { item: { json } }, $)
  out[name] = r.json
  return r.json
}

const input = run('Example input', {})
const ctx = run('Build writing context', input)
out['Write letter'] = { text: draft }
const collected = run('Collect findings', { output: factCheck })
out['Fix flagged sentences'] = { text: fixed }
const final = run('Final letter', {})

assert.equal(collected.fixNeeded, true)
assert.deepEqual(final.stillOpen, [], 'the example fix must close every finding')
assert.equal(final.revised, true)

const sentences = (t) => t.split(/(?<=[.!?])\s+|\n+/).map((s) => s.trim()).filter(Boolean)
const before = new Set(sentences(draft))
const changed = sentences(final.letter).filter((s) => !before.has(s))

const data = {
  candidate: input.candidateName,
  company: input.company,
  jobTitle: input.jobTitle,
  jobAd: input.jobAd,
  facts: input.facts,
  rating,
  promptChars: ctx.writingPrompt.length + ctx.systemPrompt.length,
  draft,
  findings: collected.findings,
  final: final.letter,
  changed,
  flagged: collected.findings.filter((f) => f.sentence).length,
  status: final.status,
  notes: final.notes,
}

const tpl = fs.readFileSync(new URL('demo-src/template.html', root), 'utf8')
assert.ok(tpl.includes('/*__RUN__*/null'))
const html = tpl.replace('/*__RUN__*/null', () => JSON.stringify(data).replace(/</g, '\\u003c'))
fs.mkdirSync(new URL('demo/', root), { recursive: true })
fs.writeFileSync(new URL('demo/index.html', root), html)
fs.writeFileSync(new URL('demo/.nojekyll', root), '')
fs.copyFileSync(new URL('docs/images/social-preview.png', root), new URL('demo/social-preview.png', root))
console.log('demo/index.html', html.length, 'characters |', collected.findings.length, 'findings |', changed.length, 'sentences changed |', final.status)
