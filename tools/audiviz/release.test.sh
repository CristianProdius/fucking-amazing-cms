#!/usr/bin/env bash
# Tests for the check functions in release.sh. Run: bash tools/audiviz/release.test.sh
set -euo pipefail

TEST_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck source=tools/audiviz/release.sh
source "$TEST_DIR/release.sh"

WORK_DIR="$(mktemp -d)"
trap 'rm -rf "$WORK_DIR"' EXIT

VERSION='4.0.0-beta.15.audiviz.1'
FAILURES=0

expect_pass() {
  local label="$1"
  shift
  if "$@" >/dev/null 2>&1; then
    echo "ok   - $label"
  else
    echo "FAIL - $label (expected success)"
    FAILURES=$((FAILURES + 1))
  fi
}

expect_fail() {
  local label="$1"
  shift
  if "$@" >/dev/null 2>&1; then
    echo "FAIL - $label (expected failure)"
    FAILURES=$((FAILURES + 1))
  else
    echo "ok   - $label"
  fi
}

# make_tarball <name> <with-dist|no-dist> <package.json content>
make_tarball() {
  local root="$WORK_DIR/$1"
  mkdir -p "$root/package"
  printf '%s\n' "$3" >"$root/package/package.json"
  if [[ "$2" == 'with-dist' ]]; then
    mkdir -p "$root/package/dist"
    echo 'export {}' >"$root/package/dist/index.js"
  fi
  tar -czf "$WORK_DIR/$1.tgz" -C "$root" package
}

expect_pass 'accepts 4.0.0-beta.15.audiviz.1' is_valid_version '4.0.0-beta.15.audiviz.1'
expect_pass 'accepts 4.0.0-beta.16.audiviz.12' is_valid_version '4.0.0-beta.16.audiviz.12'
expect_fail 'rejects a hyphen before audiviz' is_valid_version '4.0.0-beta.15-audiviz.1'
expect_fail 'rejects a missing counter' is_valid_version '4.0.0-beta.15.audiviz'
expect_fail 'rejects counter 0' is_valid_version '4.0.0-beta.15.audiviz.0'
expect_fail 'rejects a leading v' is_valid_version 'v4.0.0-beta.15.audiviz.1'
expect_fail 'rejects a plain upstream version' is_valid_version '4.0.0-beta.15'
expect_fail 'rejects shell metacharacters' is_valid_version '4.0.0-beta.15.audiviz.1;ls'

make_tarball good with-dist "{\"version\":\"$VERSION\",\"dependencies\":{\"payload\":\"$VERSION\"}}"
make_tarball no-dist no-dist "{\"version\":\"$VERSION\"}"
make_tarball workspace with-dist "{\"version\":\"$VERSION\",\"dependencies\":{\"payload\":\"workspace:*\"}}"
make_tarball catalog with-dist "{\"version\":\"$VERSION\",\"dependencies\":{\"zod\":\"catalog:\"}}"
make_tarball peer-workspace with-dist "{\"version\":\"$VERSION\",\"peerDependencies\":{\"payload\":\"workspace:*\"}}"
make_tarball wrong-version with-dist '{"version":"4.0.0-beta.15"}'
make_tarball nested-version with-dist "{\"version\":\"4.0.0-beta.15\",\"config\":{\"version\":\"$VERSION\"}}"
make_tarball invalid-json with-dist "{\"version\":\"$VERSION\""

expect_pass 'accepts a good tarball' verify_tarball "$WORK_DIR/good.tgz" "$VERSION"
expect_fail 'rejects a tarball without dist/' verify_tarball "$WORK_DIR/no-dist.tgz" "$VERSION"
expect_fail 'rejects a workspace: range' verify_tarball "$WORK_DIR/workspace.tgz" "$VERSION"
expect_fail 'rejects a catalog: range' verify_tarball "$WORK_DIR/catalog.tgz" "$VERSION"
expect_fail 'rejects a workspace: range in peerDependencies' verify_tarball "$WORK_DIR/peer-workspace.tgz" "$VERSION"
expect_fail 'rejects a wrong version' verify_tarball "$WORK_DIR/wrong-version.tgz" "$VERSION"
expect_fail 'rejects the right version in a nested field only' verify_tarball "$WORK_DIR/nested-version.tgz" "$VERSION"
expect_fail 'rejects invalid JSON' verify_tarball "$WORK_DIR/invalid-json.tgz" "$VERSION"
expect_fail 'rejects a missing file' verify_tarball "$WORK_DIR/missing.tgz" "$VERSION"

# A bare origin and a clone, so the check runs against real refs without touching the network.
git_quiet() {
  git -c user.name=test -c user.email=test@example.com -c commit.gpgsign=false \
    -c core.hooksPath=/dev/null "$@" >/dev/null 2>&1
}
commit_in() {
  git_quiet -C "$1" commit --allow-empty -m "$2"
}
head_check_in() {
  (cd "$1" && check_release_head)
}

ORIGIN="$WORK_DIR/origin.git"
CLONE="$WORK_DIR/clone"
OTHER="$WORK_DIR/other"
git_quiet init --bare "$ORIGIN"
git_quiet init "$CLONE"
git_quiet -C "$CLONE" checkout -b audiviz/main
git_quiet -C "$CLONE" remote add origin "$ORIGIN"
commit_in "$CLONE" first

expect_fail 'rejects HEAD when origin has no audiviz/main' head_check_in "$CLONE"
git_quiet -C "$CLONE" push origin audiviz/main
expect_pass 'accepts HEAD equal to origin/audiviz/main' head_check_in "$CLONE"
commit_in "$CLONE" unpushed
expect_fail 'rejects an unpushed commit' head_check_in "$CLONE"
git_quiet -C "$CLONE" push origin audiviz/main

# Only a fetch can reveal this commit: the clone's own origin/audiviz/main still equals its HEAD.
git_quiet clone --branch audiviz/main "$ORIGIN" "$OTHER"
commit_in "$OTHER" newer
git_quiet -C "$OTHER" push origin audiviz/main
expect_fail 'rejects HEAD behind origin/audiviz/main' head_check_in "$CLONE"

clean_check_in() {
  (cd "$1" && check_clean_tree)
}

TREE="$WORK_DIR/tree"
git_quiet init "$TREE"
mkdir -p "$TREE/packages/ui"
echo one >"$TREE/packages/ui/index.ts"
git_quiet -C "$TREE" add packages
commit_in "$TREE" first
expect_pass 'accepts a clean tree' clean_check_in "$TREE"
echo two >"$TREE/packages/ui/index.ts"
expect_fail 'rejects an uncommitted edit under packages/' clean_check_in "$TREE"
git_quiet -C "$TREE" checkout -- packages
echo new >"$TREE/packages/ui/new.ts"
expect_fail 'rejects an untracked file under packages/' clean_check_in "$TREE"

if [[ "$FAILURES" -gt 0 ]]; then
  echo "$FAILURES test(s) failed"
  exit 1
fi
echo 'All release.sh tests passed'
