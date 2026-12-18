#!/usr/bin/env bash
# Update a project's copy of the playbook from this repo.
# Usage: tools/update-in-project.sh <target-repo-path> [--apply]
# Without --apply it only reports the version and which files differ (dry run).
# With --apply it replaces knowledge/standards/, knowledge/templates/, the clouds conventions and the playbook-* skills
# in the target. It never touches cloud folders the project has built.
# Local edits in those folders are overwritten: review the dry run first.
set -euo pipefail

SRC="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TARGET="${1:-}"
MODE="${2:-}"

if [[ -z "$TARGET" || ! -d "$TARGET/knowledge/standards" ]]; then
  echo "Usage: $0 <target-repo-path> [--apply]" >&2
  echo "The target must already contain knowledge/standards/. Projects on the older layout (playbook/, sf-clouds/, templates/)
  need install-into-project.sh first; then review and delete the old folders." >&2
  exit 1
fi

src_ver="$(tr -d '[:space:]' < "$SRC/knowledge/standards/VERSION")"
dst_ver="unknown"
[[ -f "$TARGET/knowledge/standards/VERSION" ]] && dst_ver="$(tr -d '[:space:]' < "$TARGET/knowledge/standards/VERSION")"
echo "Playbook version: target=$dst_ver  source=$src_ver"

is_user_skill() {  # a skill the user made is never replaced, even if its name collides
  [[ -f "$1/SKILL.md" ]] && grep -qE '^[[:space:]]+scope:[[:space:]]*user' "$1/SKILL.md"
}

pairs=("knowledge/standards" "knowledge/templates" "knowledge/clouds/CONVENTIONS.md" "tools/sf-clouds-index.js" "tools/skills-check.js")
for skill in "$SRC"/.claude/skills/playbook-*; do
  pairs+=(".claude/skills/$(basename "$skill")")
done

changed=0
for rel in "${pairs[@]}"; do
  case "$rel" in .claude/skills/*) if is_user_skill "$TARGET/$rel"; then echo "SKIP     $rel (user skill)"; continue; fi;; esac
  if [[ ! -e "$TARGET/$rel" ]]; then
    echo "NEW      $rel"; changed=1
  elif ! diff -rq "$SRC/$rel" "$TARGET/$rel" >/dev/null 2>&1; then
    echo "CHANGED  $rel"
    diff -rq "$SRC/$rel" "$TARGET/$rel" | sed 's/^/           /' || true
    changed=1
  fi
done

if [[ $changed -eq 0 ]]; then
  echo "Already up to date."
  exit 0
fi

if [[ "$MODE" != "--apply" ]]; then
  echo
  echo "Dry run only. Review the changes above, then re-run with --apply."
  echo "See knowledge/standards/CHANGELOG.md for what changed between versions."
  exit 0
fi

for rel in "${pairs[@]}"; do
  case "$rel" in .claude/skills/*) is_user_skill "$TARGET/$rel" && continue;; esac
  rm -rf "${TARGET:?}/$rel"
  mkdir -p "$(dirname "$TARGET/$rel")"
  cp -R "$SRC/$rel" "$TARGET/$rel"
  echo "UPDATED  $rel"
done
echo "Done. Commit the update in the target repo."
