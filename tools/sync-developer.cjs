const { execFileSync } = require('node:child_process')

const readBranches = `
  query Branches($repositoryId: ID!) {
    node(id: $repositoryId) {
      ... on Repository {
        main: ref(qualifiedName: "refs/heads/main") {
          target { ... on Commit { oid tree { oid } parents(first: 2) { totalCount nodes { oid } } } }
        }
        developer: ref(qualifiedName: "refs/heads/developer") {
          target { ... on Commit { oid tree { oid } } }
        }
      }
    }
  }`

const advanceDeveloper = `
  mutation AdvanceDeveloper($repositoryId: ID!, $reviewed: GitObjectID!, $release: GitObjectID!) {
    updateRefs(input: {
      repositoryId: $repositoryId
      refUpdates: [{
        name: "refs/heads/developer"
        beforeOid: $reviewed
        afterOid: $release
        force: false
      }]
    }) { clientMutationId }
  }`

function github(query, variables) {
  const response = execFileSync('gh', ['api', 'graphql', '--input', '-'], {
    input: JSON.stringify({ query, variables }),
    encoding: 'utf8'
  })
  return JSON.parse(response).data
}

function syncDeveloper(repositoryId, release, request = github) {
  const read = () => request(readBranches, { repositoryId }).node
  const branches = read()
  const main = branches.main.target
  const developer = branches.developer?.target
  if (main.oid !== release) return 'Skipped an older release.'
  if (developer?.oid === release) return 'Already in sync.'
  if (main.parents.totalCount !== 2) return 'Skipped a commit that was not a PR merge.'

  // A merge commit records the previous main tip first and the reviewed PR tip second.
  const reviewed = main.parents.nodes[1].oid
  if (developer?.oid !== reviewed) return 'Developer has moved. Left it untouched.'
  if (developer.tree.oid !== main.tree.oid) throw new Error('The merged files differ. Check the release manually.')

  // GitHub checks beforeOid at write time. A push after the read must also win.
  try {
    request(advanceDeveloper, { repositoryId, reviewed, release })
  } catch (error) {
    if (read().developer?.target.oid !== reviewed) return 'Developer changed during sync. Stopped without retrying.'
    throw error
  }
  return 'Advanced developer to ' + release
}

if (require.main === module) console.log(syncDeveloper(process.env.REPOSITORY_ID, process.env.GITHUB_SHA))
module.exports = { syncDeveloper }
