#!/usr/bin/env bash
# Builds, packs and publishes an AudiViz release of this Payload fork.
#
#   tools/audiviz/release.sh [--dry-run] <version>
#   tools/audiviz/release.sh --dry-run 4.0.0-beta.15.audiviz.1
#
# --dry-run builds, packs and verifies, but does not tag, push or create a release.
# Tarballs land in .temp/audiviz-release/<version>/ (gitignored).
#
# Must stay compatible with bash 3.2, the version macOS ships.
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "$SCRIPT_DIR/../.." && pwd)"
GITHUB_REPO='CristianProdius/fucking-amazing-cms'

die() {
  echo "ERROR: $*" >&2
  exit 1
}

# The dot before `audiviz` matters. Semver compares prerelease identifiers left to right, and a
# longer list wins when the shared ones are equal (semver.org, rule 11.4), so:
#   4.0.0-beta.15 < 4.0.0-beta.15.audiviz.1 < 4.0.0-beta.16
# With a hyphen, `15-audiviz` is one text identifier, which sorts above every numeric beta.
is_valid_version() {
  [[ "$1" =~ ^[0-9]+\.[0-9]+\.[0-9]+-beta\.[0-9]+\.audiviz\.[1-9][0-9]*$ ]]
}

# verify_tarball <tarball> <version>
verify_tarball() {
  local tarball="$1" version="$2" listing manifest

  # Read into variables first: `tar | grep -q` fails under pipefail when grep exits early.
  listing="$(tar -tzf "$tarball")" || return 1
  manifest="$(tar -xzOf "$tarball" package/package.json)" || return 1

  if ! grep -q '^package/dist/.' <<<"$listing"; then
    echo "$tarball: no dist/ folder" >&2
    return 1
  fi
  if ! node "$SCRIPT_DIR/verify-manifest.mjs" "$version" <<<"$manifest"; then
    echo "$tarball: package.json is not publishable" >&2
    return 1
  fi
}

# The whole tree has to be clean, not only packages/: the release is built from a commit, and
# restore_versions discards every uncommitted edit to package.json and packages/.
check_clean_tree() {
  local changes
  changes="$(git status --porcelain)" || return 1
  if [[ -n "$changes" ]]; then
    echo "$changes" >&2
    return 1
  fi
}

# Publishing is only allowed from the tip of audiviz/main on origin. The explicit refspec updates
# origin/audiviz/main whatever fetch configuration the clone has.
check_release_head() {
  local head released
  if ! git fetch --quiet --no-tags origin '+refs/heads/audiviz/main:refs/remotes/origin/audiviz/main'; then
    echo 'cannot fetch audiviz/main from origin' >&2
    return 1
  fi
  head="$(git rev-parse HEAD)" || return 1
  released="$(git rev-parse origin/audiviz/main)" || return 1
  if [[ "$head" != "$released" ]]; then
    echo "HEAD is $head, but origin/audiviz/main is $released" >&2
    return 1
  fi
}

restore_versions() {
  git -C "$ROOT_DIR" checkout --quiet -- package.json packages
}

main() {
  local dry_run=false version='' arg
  for arg in "$@"; do
    case "$arg" in
      --dry-run) dry_run=true ;;
      -*) die "unknown option: $arg" ;;
      *)
        [[ -z "$version" ]] || die 'pass exactly one version'
        version="$arg"
        ;;
    esac
  done

  [[ -n "$version" ]] || die 'usage: tools/audiviz/release.sh [--dry-run] <version>'
  is_valid_version "$version" ||
    die "invalid version '$version', expected something like 4.0.0-beta.15.audiviz.1"

  cd "$ROOT_DIR"

  check_clean_tree ||
    die 'the working tree is dirty, commit or stash first: this script discards uncommitted edits to package.json and packages/ when it exits'

  local base
  base="$(node -p "require('./package.json').version")"
  [[ "${version%.audiviz.*}" == "$base" ]] ||
    die "version $version does not match the checked-out Payload version $base"

  # Check everything that can block publishing before the long build.
  local tag="audiviz-v$version" remote_tag
  if [[ "$dry_run" == false ]]; then
    check_release_head || die 'releases are published only from the tip of origin/audiviz/main'
    gh auth status >/dev/null || die 'gh is not logged in'
    [[ -z "$(git tag --list "$tag")" ]] || die "tag $tag already exists locally"
    remote_tag="$(git ls-remote --tags origin "refs/tags/$tag")" || die 'cannot reach origin'
    [[ -z "$remote_tag" ]] || die "tag $tag already exists on origin, bump the counter"
  fi

  local out_dir="$ROOT_DIR/.temp/audiviz-release/$version"
  rm -rf "$out_dir"
  mkdir -p "$out_dir"

  echo 'Do not edit package.json or packages/ until this finishes: uncommitted edits there are discarded on exit'
  trap restore_versions EXIT
  pnpm exec tsx tools/audiviz/set-version.ts "$version"

  pnpm install --frozen-lockfile
  pnpm build:all --output-logs=errors-only

  local pkg
  while read -r pkg; do
    pnpm -C "packages/$pkg" pack --pack-destination "$out_dir"
  done <"$SCRIPT_DIR/packages.txt"

  local tarball count=0
  for tarball in "$out_dir"/*.tgz; do
    verify_tarball "$tarball" "$version" || die "verification failed for $tarball"
    count=$((count + 1))
  done
  local expected
  expected="$(grep -c . "$SCRIPT_DIR/packages.txt")"
  [[ "$count" -eq "$expected" ]] || die "expected $expected tarballs, found $count"
  echo "Verified $count tarballs in $out_dir"

  if [[ "$dry_run" == true ]]; then
    echo "Dry run: skipped tag, push and GitHub release for $tag"
    return
  fi

  # HEAD is the clean source commit: the version stamps are never committed.
  git tag "$tag"
  git push origin "refs/tags/$tag"
  gh release create "$tag" "$out_dir"/*.tgz \
    -R "$GITHUB_REPO" \
    --verify-tag \
    --prerelease \
    --title "$version" \
    --notes "AudiViz build of Payload $base from commit $(git rev-parse HEAD)."
  echo "Released $tag"
}

if [[ "${BASH_SOURCE[0]}" == "$0" ]]; then
  main "$@"
fi
