// Runs the code nodes of the showcase workflow outside n8n, without any model call.
// A test letter with planted problems must get findings, and the fixed letter must come out clean.
// Usage: node tests/check-code-nodes.mjs
import fs from 'node:fs'
import assert from 'node:assert/strict'

const wf = JSON.parse(fs.readFileSync(new URL('../workflows/evidence-checked-cover-letter.json', import.meta.url), 'utf8'))
const code = Object.fromEntries(wf.nodes.filter((n) => n.type === 'n8n-nodes-base.code').map((n) => [n.name, n.parameters.jsCode]))

const out = {}
function run(name, json) {
  const $ = (node) => ({ item: { json: out[node] }, isExecuted: node in out })
  const result = new Function('$json', '$input', '$', code[name])(json, { item: { json } }, $)
  out[name] = result.json
  return result.json
}

const input = run('Example input', {})
const ctx = run('Build writing context', input)
assert.ok(ctx.systemPrompt.includes('Alex Example'), 'system prompt names the candidate')
assert.ok(ctx.writingPrompt.includes('Northwind Analytics'), 'prompt contains the job ad')

// A draft with four planted problems: semicolon, invented workshops, two stock phrases.
const draft = [
  'Dear Northwind Analytics team,',
  '',
  'I like the moment when a messy process becomes clear enough to draw on one page; that is why this role fits.',
  '',
  'At a logistics provider I led workshops for clients and supported more than 100 client projects per year.',
  '',
  'I am a highly motivated team player.',
  '',
  'Kind regards',
  'Alex Example',
].join('\n')
out['Write letter'] = { text: draft }
const findings = run('Collect findings', { output: { findings: [] } })
const problems = findings.findings.map((f) => f.problem)
assert.equal(findings.fixNeeded, true)
assert.ok(problems.some((p) => p.startsWith('Semicolon')), 'semicolon found')
assert.ok(problems.some((p) => p.includes('never led workshops')), 'invented workshops found')
assert.ok(problems.filter((p) => p.startsWith('Stock phrase')).length >= 2, 'stock phrases found')

// The fix removes exactly the flagged problems.
out['Fix flagged sentences'] = {
  text: draft
    .replace('; that is why this role fits', '. That is why this role fits')
    .replace('I led workshops for clients and s', 'I s')
    .replace('I am a highly motivated team player.\n\n', ''),
}
const final = run('Final letter', {})
assert.equal(final.revised, true)
assert.deepEqual(final.stillOpen, [])
assert.equal(final.status, 'ready for human review')

// A fix that rewrites everything must be flagged for a full read.
out['Fix flagged sentences'] = { text: 'Dear Northwind Analytics team,\n\n' + 'Completely new sentence number one. Another new one. And a third. And a fourth. And a fifth. And a sixth one here.\n\n'.repeat(3) + 'Kind regards\nAlex Example' }
const rewritten = run('Final letter', {})
assert.ok(rewritten.notes.some((n) => n.includes('Read the whole letter')), 'over-eager fix is flagged')

console.log('All checks passed:', problems.length, 'findings on the test draft, clean after the fix, over-eager fix flagged.')
