# Updating Typepost

## Work on the game

Use `developer` for game changes, dependency updates and tests. If you have write access, you can push there directly. For a separate feature branch, start it from `developer` and open the feature PR **into developer**. The protected `main` branch is the version players see on GitHub Pages.

```sh
git fetch origin
git switch developer
git pull --ff-only origin developer
```

Keep the branch after merging. Deletion and force pushes are blocked on both long-lived branches. If your local branch has unpublished work and the pull stops, keep your changes and merge `origin/developer` locally before pushing.

## Run and maintain the tests

Use Node.js 24. After cloning or changing the lockfile, run `npm ci` and `npx playwright install chromium`. Then run `npm run check`. The runner executes every top-level `.cjs`, `.js` and `.mjs` file in `tests/`. Put shared helpers in a subdirectory. A failure leaves the other suites free to run and fails the overall command. An empty test directory also fails.

When a feature changes the expected behavior, update its test **in the same PR**. For a bug fix, first reproduce the bug with a failing test, then fix the game. Explain which behavior the new assertion protects. For example, an extra delivery should be playable and saved, and the stamp should arrive only after completing the longer stop. The playthrough reads its itinerary from the route.

Push fixes to `developer` even if the previous checks failed. The release PR uses the proposed game, tests, lockfile and workflow together. GitHub starts a new run for each revision. You can also run **Game tests** manually in [Actions](https://github.com/KZTP47/typepost/actions/workflows/tests.yml).

To check an existing deployment, set `TYPEPOST_URL` to the published project root before running `npm run check`. The playthrough and save tests will open that address in fresh browser profiles. The other suites still check the local files. Leave this variable unset for development so the browser tests exercise your proposed changes.

## Release to players

1. Push the changes to `developer`. Open the [developer to main comparison](https://github.com/KZTP47/typepost/compare/main...developer) and create the release PR. Keep it up to date with `main`.
2. **Release to main** checks that the source is exactly `KZTP47/typepost:developer`. It tests GitHub’s proposed merge. Standalone development runs and branches named `developer` on forks cannot satisfy the release workflow.
3. **KZTP47** reviews the diff and the test results. Open the waiting [release run](https://github.com/KZTP47/typepost/actions/workflows/release.yml), choose **Review deployments**, select **main-approval** and approve it. This step records permission to merge. The game goes live only after the merge. The owner can do this for a PR they opened themselves.
4. Wait for **Typepost release gate** to turn green. KZTP47 can then merge the PR on GitHub. GitHub Pages republishes [the game](https://kztp47.github.io/typepost/). The [sync workflow](https://github.com/KZTP47/typepost/actions/workflows/sync-developer.yml) brings `developer` up to the merge commit automatically.

## What happens after a merge

GitHub creates one extra commit on `main` to record the merge. The sync job moves `developer` forward to that commit if its files match and it still points at the exact revision you released. GitHub checks the expected revision again when applying the update. The job never force pushes.

If someone pushes new work first, the sync stops and keeps that work. If GitHub then shows `developer` behind `main`, bring the release into your work before the next PR. Start with a clean working tree and run the following commands.

```sh
git switch developer
git fetch origin
git merge origin/developer
git merge origin/main
git push origin developer
```

Resolve any merge conflicts on `developer` before continuing. If you have local changes you want to keep, commit them before starting these steps.

## If a release is blocked

- **A test broke.** Read the first failure in **Test the proposed merge**. Fix the regression or replace an obsolete assertion on `developer`. Commit the fix and push again. The entire suite reruns and the revised code needs fresh approval.
- **The runner or a dependency changed.** Update `.github/workflows/tests.yml` or the locked dependencies on `developer`. For a transient infrastructure error, use **Re-run failed jobs**. If the PR conflicts with `main`, merge `origin/main` into `developer` and push the resolution.
- **The check never started.** Confirm the PR points from this repository’s `developer` into `main`. Check the workflow syntax and avoid CI skip instructions in commit messages. Push a fresh commit after correcting the cause. Close and reopen the PR to retrigger the workflow if needed.
- **A workflow needs a new name.** Keep the final job name **Typepost release gate** stable. The [branch rules](https://github.com/KZTP47/typepost/rules) require only that check from GitHub Actions. If you must replace it, run both names in parallel, verify the replacement on a PR, require the new check before retiring the old one, then remove the old job in a later PR.

The rules for who can merge are separate from the rules that require a PR and a successful release check. Nobody has a bypass for the latter. Only KZTP47 reviews the `main-approval` environment. Administrator bypass is disabled for that review. The final job checks every dependency for success, so skipped, failed or cancelled dependencies cannot pass it.
