# Syncing with upstream Payload

- `main` is a pristine mirror of `payloadcms/payload` `main`. Never commit to it.
- `audiviz/main` is our integration branch and the GitHub default branch. All AudiViz work and all
  releases happen here.
- Sync at least on every upstream security release. Watch
  https://github.com/payloadcms/payload/security/advisories.

## Set up a fresh clone

`audiviz/main` is the default branch, so a plain clone checks it out. Fetch over HTTPS, push over SSH:

```sh
git clone https://github.com/CristianProdius/fucking-amazing-cms.git
cd fucking-amazing-cms
git remote set-url --push origin git@github.com:CristianProdius/fucking-amazing-cms.git
git remote add upstream https://github.com/payloadcms/payload.git
git branch --track main origin/main
```

The last line creates the local mirror branch. Once `upstream` is fetched, both remotes have a `main`
and `git switch main` can no longer guess which one you mean.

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

During this merge "ours" is AudiViz and "theirs" is upstream. When two rows match a file, the more
specific row wins: `test/audiviz` is ours although the rest of `test/` is upstream's.

| Path                                                                                     | Policy        | Command                                                    |
| ---------------------------------------------------------------------------------------- | ------------- | ---------------------------------------------------------- |
| `packages/ui`, `packages/next`, `packages/translations`                                  | keep ours     | `git checkout --ours -- <file>`                            |
| everything else                                                                          | take upstream | `git checkout --theirs -- <file>`                          |
| `pnpm-lock.yaml`                                                                         | take upstream | see "Lockfile last" below                                  |
| `docs/audiviz`, `tools/audiviz`, `test/audiviz`, `.github/workflows/audiviz-release.yml` | keep ours     | `git checkout --ours -- <file>` (upstream never has these) |

List the conflicts with `git diff --name-only --diff-filter=U`, resolve each file, then
`git add <file>`.

### Modify/delete conflicts

`git status` shows these as "deleted by them" or "deleted by us". One side has no version of the file,
so `git checkout --ours` or `--theirs` can fail. Choose whether the file stays:

- The file goes: `git rm <file>`.
- The file stays: `git add <file>`. If it is missing from the working tree, restore it first with
  `git checkout --ours -- <file>` or `--theirs`, whichever side still has it.

When upstream moved or split an admin file that we changed, do not keep the old copy: nothing imports
it any more. Remove it with `git rm`, then port our changes into the file's new location. To see them:

```sh
git diff "$(git merge-base audiviz/main upstream/main)" audiviz/main -- <old file>
```

### Lockfile last

Resolve `pnpm-lock.yaml` after every other conflict, because `pnpm install` reads the `package.json`
files:

```sh
git checkout --theirs -- pnpm-lock.yaml
pnpm install
git add pnpm-lock.yaml
```

### Security fixes in files we kept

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
