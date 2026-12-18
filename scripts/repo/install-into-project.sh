#!/usr/bin/env bash
# Copy the playbook into another SFDX project.
# Usage: scripts/repo/install-into-project.sh <target-repo-path> [--force]
# Copies: playbook/, templates/, .claude/skills/playbook-*, and CLAUDE.md (from templates/claude).
# Merges .claude/settings.json only if the target has none. Never touches force-app/.
set -euo pipefail

SRC="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
TARGET="${1:-}"
FORCE="${2:-}"

if [[ -z "$TARGET" || ! -d "$TARGET" ]]; then
  echo "Usage: $0 <target-repo-path> [--force]" >&2
  exit 1
fi
if [[ ! -f "$TARGET/sfdx-project.json" ]]; then
  echo "Warning: $TARGET has no sfdx-project.json. Continuing anyway." >&2
fi

copy_dir() {  # copy_dir <src> <dst>
  local src="$1" dst="$2"
  if [[ -e "$dst" && "$FORCE" != "--force" ]]; then
    echo "SKIP  $dst exists (use --force to overwrite)"
    return
  fi
  mkdir -p "$(dirname "$dst")"
  rm -rf "$dst"
  cp -R "$src" "$dst"
  echo "COPY  $dst"
}

copy_dir "$SRC/playbook"  "$TARGET/playbook"
copy_dir "$SRC/templates" "$TARGET/templates"

for skill in "$SRC"/.claude/skills/playbook-*; do
  copy_dir "$skill" "$TARGET/.claude/skills/$(basename "$skill")"
done

if [[ ! -f "$TARGET/.claude/settings.json" ]]; then
  mkdir -p "$TARGET/.claude"
  cp "$SRC/.claude/settings.json" "$TARGET/.claude/settings.json"
  echo "COPY  $TARGET/.claude/settings.json"
else
  echo "NOTE  $TARGET/.claude/settings.json exists. Merge extraKnownMarketplaces and enabledPlugins by hand."
fi

if [[ ! -f "$TARGET/CLAUDE.md" ]]; then
  cp "$SRC/templates/claude/CLAUDE.md" "$TARGET/CLAUDE.md"
  echo "COPY  $TARGET/CLAUDE.md"
else
  echo "NOTE  $TARGET/CLAUDE.md exists. Add the playbook workflow from templates/claude/CLAUDE.md."
fi

mkdir -p "$TARGET/projects"
[[ -f "$TARGET/projects/.gitkeep" ]] || touch "$TARGET/projects/.gitkeep"
echo "Done. Open the target in Claude Code and run playbook-intake with your requirements."
