import { test } from 'node:test'
import assert from 'node:assert/strict'
import { compare } from './check-size.mjs'

const budget = { 'app.js': 1000, 'app.css': 100 }

test('files under or at their budget pass', () => {
  const { lines, problems } = compare({ 'app.js': { raw: 1000, gzip: 300 }, 'app.css': { raw: 50, gzip: 20 } }, budget)
  assert.deepEqual(problems, [])
  assert.equal(lines[0], 'app.js: 1000 bytes (300 gzip), budget 1000')
})

test('a file over its budget fails with the size, the budget and what to do', () => {
  const { problems } = compare({ 'app.js': { raw: 1001, gzip: 300 }, 'app.css': { raw: 50, gzip: 20 } }, budget)
  assert.deepEqual(problems, [
    'app.js is 1001 bytes, over its budget of 1000. Load the new code only when it is needed, or raise the budget in app/size-budget.json in this PR and say why.'
  ])
})

test('a file with no budget entry fails', () => {
  const { problems } = compare({ 'app.js': { raw: 10, gzip: 5 } }, { 'app.css': 100 })
  assert.deepEqual(problems, ['app.js has no budget. Add one to app/size-budget.json.'])
})
