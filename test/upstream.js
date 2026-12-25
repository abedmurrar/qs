'use strict'

// Runs qs 6.17.2's own suite (test/utils.js, test/stringify.js and
// test/parse.js, on tape, as upstream runs them) inside node:test, so
// `node --test` counts it and its coverage. Each top-level tape test is a
// node:test test, which fails with the tape assertions that failed in it
// (and in its subtests). Upstream's 2 skipped assertions stay skipped.
//
// The three files are upstream's with `var` turned into `let` and `const`,
// Biome's formatting, and `Buffer` loaded from `node:buffer`.

const { test } = require('node:test')
const assert = require('node:assert')
const { inspect } = require('node:util')
const tape = require('tape')

function runTape() {
  return new Promise((resolve, reject) => {
    const rows = []
    const stream = tape.createStream({ objectMode: true })
    stream.on('data', (row) => rows.push(row))
    stream.on('error', reject)
    stream.on('end', () => resolve(rows))
    require('./utils')
    require('./stringify')
    require('./parse')
  })
}

test('qs 6.17.2 test suite', async (t) => {
  const rows = await runTape()

  // every tape test, with the top-level test it belongs to
  const tests = new Map()
  for (const row of rows) {
    if (row.type === 'test') {
      const parent = row.parent === undefined ? undefined : tests.get(row.parent)
      tests.set(row.id, { name: row.name, top: parent ? parent.top : row.id })
    }
  }

  const tops = new Map()
  let assertions = 0
  let skipped = 0
  for (const row of rows) {
    if (row.type === 'test' && row.parent === undefined) {
      tops.set(row.id, { name: row.name, failures: [], count: 0 })
    } else if (row.type === 'assert') {
      const top = tops.get(tests.get(row.test).top)
      top.count += 1
      assertions += 1
      if (row.skip) {
        skipped += 1
      } else if (!row.ok && !row.todo) {
        top.failures.push(
          `${tests.get(row.test).name}: ${row.name} (${row.operator})\n` +
            `  actual:   ${inspect(row.actual, { depth: 5 })}\n` +
            `  expected: ${inspect(row.expected, { depth: 5 })}` +
            (row.error && row.error.stack ? `\n${row.error.stack}` : '')
        )
      }
    }
  }

  for (const top of tops.values()) {
    await t.test(`${top.name} (${top.count} assertions)`, () => {
      assert.deepStrictEqual(top.failures, [], top.failures.join('\n\n'))
    })
  }

  t.diagnostic(`${assertions} assertions in ${tops.size} tests, ${skipped} skipped`)
  assert.ok(assertions >= 2267, `expected qs 6.17.2's 2267 assertions, ran ${assertions}`)
})
