const { test } = require('node:test')
const assert = require('node:assert/strict')
const { syncDeveloper } = require('../tools/sync-developer.cjs')

// Model two branches and the server's conditional write without any GitHub credentials.
function repository() {
  const main = {
    oid: 'release',
    tree: { oid: 'same-files' },
    parents: { totalCount: 2, nodes: [{ oid: 'previous-release' }, { oid: 'reviewed' }] }
  }
  const developer = { oid: 'reviewed', tree: { oid: 'same-files' } }
  const writes = []
  function request(query, variables) {
    if (query.includes('query Branches')) return { node: { main: { target: main }, developer: { target: developer } } }
    writes.push(variables)
    assert.match(query, /name: "refs\/heads\/developer"/)
    assert.match(query, /beforeOid: \$reviewed/)
    assert.match(query, /afterOid: \$release/)
    assert.match(query, /force: false/)
    if (variables.reviewed !== developer.oid) throw new Error('Concurrent update rejected')
    developer.oid = variables.release
  }
  return { main, developer, writes, request }
}

test('a release advances only the reviewed developer tip and a rerun does nothing', () => {
  const { developer, writes, request } = repository()
  syncDeveloper('repo', 'release', request)
  syncDeveloper('repo', 'release', request)
  assert.equal(developer.oid, 'release')
  assert.deepEqual(writes, [{ repositoryId: 'repo', reviewed: 'reviewed', release: 'release' }])
})

test('new developer commits are preserved even when their files are identical', () => {
  const { developer, writes, request } = repository()
  developer.oid = 'new-work'
  syncDeveloper('repo', 'release', request)
  assert.equal(developer.oid, 'new-work')
  assert.equal(writes.length, 0)
})

test('a push between the read and the write wins without a second write', () => {
  const { developer, writes, request } = repository()
  syncDeveloper('repo', 'release', (query, variables) => {
    if (query.includes('mutation')) developer.oid = 'last-second-push'
    return request(query, variables)
  })
  assert.equal(developer.oid, 'last-second-push')
  assert.equal(writes.length, 1)
})

test('stale runs, non-merge commits and unexpected file changes never update developer', () => {
  const { main, writes, request } = repository()
  syncDeveloper('repo', 'old-release', request)
  main.parents.totalCount = 1
  syncDeveloper('repo', 'release', request)
  main.parents.totalCount = 2
  main.tree.oid = 'different-files'
  assert.throws(() => syncDeveloper('repo', 'release', request), /merged files differ/)
  assert.equal(writes.length, 0)
})

test('a permissions error is visible when developer has not moved', () => {
  const { request } = repository()
  assert.throws(() => syncDeveloper('repo', 'release', (query, variables) => {
    if (query.includes('mutation')) throw new Error('Permission denied')
    return request(query, variables)
  }), /Permission denied/)
})
