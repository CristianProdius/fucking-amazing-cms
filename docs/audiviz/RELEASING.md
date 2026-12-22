# Releasing the fork for AudiViz

AudiViz installs 11 packages of this fork from tarballs attached to a GitHub prerelease. The list is
in `tools/audiviz/packages.txt`.

## Version

`<upstream version>.audiviz.<counter>`, for example `4.0.0-beta.15.audiviz.1`.

The separator before `audiviz` is a dot, not a hyphen. Semver compares prerelease identifiers one by
one ([rule 11.4](https://semver.org/#spec-item-11)), which gives this order:

```text
4.0.0-beta.15 < 4.0.0-beta.15.audiviz.1 < 4.0.0-beta.16 < 4.0.0-beta.15-audiviz.1
```

With a hyphen, `15-audiviz` becomes a text identifier and sorts above every numbered beta.

Never rebuild a published version: lockfiles store the hash of each tarball. Bump the counter.

## Release

From GitHub, which is the default:

```sh
gh workflow run audiviz-release.yml -R CristianProdius/fucking-amazing-cms --ref audiviz/main \
  -f version=4.0.0-beta.15.audiviz.1 -f dry_run=false
```

From a laptop, on a clean and pushed `audiviz/main`:

```sh
tools/audiviz/release.sh --dry-run 4.0.0-beta.15.audiviz.1
tools/audiviz/release.sh 4.0.0-beta.15.audiviz.1
```

A real release fetches `audiviz/main` and stops unless `HEAD` is exactly `origin/audiviz/main`, so
merge and push first. `--dry-run` skips this check and works on any branch.

The script stamps the version on every package upstream publishes, because Payload checks at startup
that all its packages have the same version. The stamps are reverted when the script exits and are never committed.

The script refuses to start on a dirty working tree. Do not edit `package.json` or `packages/` while it
runs: reverting the stamps discards every uncommitted edit there.

## Use it in AudiViz

```sh
node tools/audiviz/overrides.mjs 4.0.0-beta.15.audiviz.1
```

Paste the printed `pnpm.overrides` block into the root `package.json` of AudiViz. pnpm 11 no longer
reads that field: there, put the same entries under `overrides:` in `pnpm-workspace.yaml`.

## If publishing fails after the tag was pushed

First check what reached GitHub. `gh` creates a draft, uploads the tarballs and then publishes it, so an
interrupted upload can leave a draft behind:

```sh
gh release list -R CristianProdius/fucking-amazing-cms --json tagName,isDraft
```

- `isDraft` is `false`: the version is published and may be installed. Leave it alone and bump the
  counter if you need another build.
- `isDraft` is `true`: delete the draft, then the tag.
- The version is not listed: delete only the tag.

```sh
# Only if there is a draft
gh release delete audiviz-v4.0.0-beta.15.audiviz.1 -R CristianProdius/fucking-amazing-cms --yes

git push origin --delete audiviz-v4.0.0-beta.15.audiviz.1
git tag -d audiviz-v4.0.0-beta.15.audiviz.1  # only if the tag exists locally (releases run from GitHub Actions leave none)
```

Then run the release again.
