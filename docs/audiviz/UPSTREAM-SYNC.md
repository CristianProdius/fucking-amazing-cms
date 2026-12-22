# Syncing with upstream Payload

- `main` is a pristine mirror of `payloadcms/payload` `main`. Never commit to it.
- `audiviz/main` is our integration branch and the GitHub default branch. All AudiViz work and all
  releases happen here.
- Sync at least on every upstream security release. Watch
  https://github.com/payloadcms/payload/security/advisories.

## 1. Update the mirror

```sh
git fetch upstream
git switch main
git merge --ff-only upstream/main
git push origin main
```

If `--ff-only` fails, someone committed to `main`. Move that commit to `audiviz/main` first.

## 2. Merge into a sync branch

```sh
git switch audiviz/main
git pull --ff-only origin audiviz/main
git switch -c audiviz/sync-upstream
git merge upstream/main
```

## 3. Resolve conflicts

During this merge "ours" is AudiViz and "theirs" is upstream.

| Path                                                    | Policy        | Command                                                        |
| ------------------------------------------------------- | ------------- | -------------------------------------------------------------- |
| `packages/ui`, `packages/next`, `packages/translations` | keep ours     | `git checkout --ours -- <file>`                                |
| every other package, `test/`, `tools/`, `.github/`      | take upstream | `git checkout --theirs -- <file>`                              |
| `pnpm-lock.yaml`                                        | take upstream | `git checkout --theirs -- pnpm-lock.yaml`, then `pnpm install` |
| `docs/audiviz`, `tools/audiviz`, `test/audiviz`         | keep ours     | `git checkout --ours -- <file>` (upstream never has these)     |

List the conflicts with `git diff --name-only --diff-filter=U`, resolve each file, then
`git add <file>`.

Keeping ours in an admin package can drop an upstream security fix. For every admin file you
resolved with `--ours`, read what upstream changed and port fixes by hand:

```sh
git diff "$(git merge-base audiviz/main upstream/main)" upstream/main -- <file>
```

## 4. Verify and finish

If git stopped for conflicts, finish the merge. `--no-verify` skips the commit hook, which would
otherwise reformat every upstream file in the merge:

```sh
git commit --no-edit --no-verify
```

Then build and test:

```sh
pnpm install
pnpm build:all
bash tools/audiviz/release.test.sh
```

Run the `audiviz` integration suite as described in [DEV-LOOP.md](./DEV-LOOP.md), then:

```sh
git switch audiviz/main
git merge --ff-only audiviz/sync-upstream
git push origin audiviz/main
git branch -d audiviz/sync-upstream
```

If upstream bumped its version, the next release starts at counter 1 again, for example
`4.0.0-beta.16.audiviz.1`. See [RELEASING.md](./RELEASING.md).
