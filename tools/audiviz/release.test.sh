#!/usr/bin/env bash
# Tests for the pure functions in release.sh. Run: bash tools/audiviz/release.test.sh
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
make_tarball wrong-version with-dist '{"version":"4.0.0-beta.15"}'

expect_pass 'accepts a good tarball' verify_tarball "$WORK_DIR/good.tgz" "$VERSION"
expect_fail 'rejects a tarball without dist/' verify_tarball "$WORK_DIR/no-dist.tgz" "$VERSION"
expect_fail 'rejects a workspace: range' verify_tarball "$WORK_DIR/workspace.tgz" "$VERSION"
expect_fail 'rejects a catalog: range' verify_tarball "$WORK_DIR/catalog.tgz" "$VERSION"
expect_fail 'rejects a wrong version' verify_tarball "$WORK_DIR/wrong-version.tgz" "$VERSION"
expect_fail 'rejects a missing file' verify_tarball "$WORK_DIR/missing.tgz" "$VERSION"

if [[ "$FAILURES" -gt 0 ]]; then
  echo "$FAILURES test(s) failed"
  exit 1
fi
echo 'All release.sh tests passed'
