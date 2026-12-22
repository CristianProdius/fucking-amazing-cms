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

## Use it in AudiViz

```sh
node tools/audiviz/overrides.mjs 4.0.0-beta.15.audiviz.1
```

Paste the printed `pnpm.overrides` block into the root `package.json` of AudiViz. pnpm 11 no longer
reads that field: there, put the same entries under `overrides:` in `pnpm-workspace.yaml`.

## If publishing fails after the tag was pushed

Nobody can have installed the version yet, so delete the tag and run the release again:

```sh
git push origin --delete audiviz-v4.0.0-beta.15.audiviz.1
git tag -d audiviz-v4.0.0-beta.15.audiviz.1
```
