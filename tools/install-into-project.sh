#!/usr/bin/env bash
# Copy the playbook into another SFDX project.
# Usage: tools/install-into-project.sh <target-repo-path> [--force] [--no-clone]
# Copies: knowledge/standards/, knowledge/templates/, the clouds conventions, the two node tools, .claude/skills/playbook-*,
# and CLAUDE.md (from knowledge/templates/claude). Never touches cloud folders the project has built, or its force-app/.
# Merges .claude/settings.json only if the target has none. Never touches force-app/.
# Also clones forcedotcom/sf-skills into <target>/sf-skills (shallow, gitignored) so playbook-lookup can read it.
# Skip with --no-clone. Override the source with SF_SKILLS_REPO=<url or path>.
set -euo pipefail

SRC="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TARGET="${1:-}"
shift || true
FORCE=""
NOCLONE=""
for a in "$@"; do
  case "$a" in
    --force) FORCE="--force" ;;
    --no-clone) NOCLONE=1 ;;
  esac
done
SF_SKILLS_REPO="${SF_SKILLS_REPO:-https://github.com/forcedotcom/sf-skills}"

if [[ -z "$TARGET" || ! -d "$TARGET" ]]; then
  echo "Usage: $0 <target-repo-path> [--force] [--no-clone]" >&2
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

copy_dir "$SRC/knowledge/standards" "$TARGET/knowledge/standards"
copy_dir "$SRC/knowledge/templates" "$TARGET/knowledge/templates"
# Clouds: only the shared files. Cloud folders built in the target are the project's own and are never replaced.
mkdir -p "$TARGET/knowledge/clouds"
copy_dir "$SRC/knowledge/clouds/CONVENTIONS.md" "$TARGET/knowledge/clouds/CONVENTIONS.md"
copy_dir "$SRC/knowledge/clouds/README.md"      "$TARGET/knowledge/clouds/README.md"
copy_dir "$SRC/tools/sf-clouds-index.js" "$TARGET/tools/sf-clouds-index.js"
copy_dir "$SRC/tools/skills-check.js"     "$TARGET/tools/skills-check.js"

is_user_skill() {  # a skill the user made is never overwritten, even if its name collides
  [[ -f "$1/SKILL.md" ]] && grep -qE '^[[:space:]]+scope:[[:space:]]*user' "$1/SKILL.md"
}

for skill in "$SRC"/.claude/skills/playbook-*; do
  dst="$TARGET/.claude/skills/$(basename "$skill")"
  if is_user_skill "$dst"; then echo "SKIP  $dst is a user skill"; continue; fi
  copy_dir "$skill" "$dst"
done

# The sf-skills library: cloned into the project, never committed, read by playbook-lookup.
if [[ -n "$NOCLONE" ]]; then
  echo "SKIP  sf-skills clone (--no-clone)"
elif [[ -d "$TARGET/sf-skills/skills" ]]; then
  echo "OK    $TARGET/sf-skills is already there"
elif git clone --depth 1 "$SF_SKILLS_REPO" "$TARGET/sf-skills" >/dev/null 2>&1; then
  echo "CLONE $TARGET/sf-skills"
else
  echo "NOTE  could not clone sf-skills (offline or no access). playbook-lookup will try again when it needs it, or run:"
  echo "      git clone --depth 1 $SF_SKILLS_REPO sf-skills"
fi
touch "$TARGET/.gitignore"
if ! grep -qxF '/sf-skills/' "$TARGET/.gitignore"; then
  printf '\n# Local clone of forcedotcom/sf-skills (read by playbook-lookup); never commit it\n/sf-skills/\n' >> "$TARGET/.gitignore"
  echo "EDIT  $TARGET/.gitignore (added /sf-skills/)"
fi

if [[ ! -f "$TARGET/.claude/settings.json" ]]; then
  mkdir -p "$TARGET/.claude"
  cp "$SRC/.claude/settings.json" "$TARGET/.claude/settings.json"
  echo "COPY  $TARGET/.claude/settings.json"
else
  echo "NOTE  $TARGET/.claude/settings.json exists. Merge extraKnownMarketplaces and enabledPlugins by hand."
fi

if [[ ! -f "$TARGET/CLAUDE.md" ]]; then
  cp "$SRC/knowledge/templates/claude/CLAUDE.md" "$TARGET/CLAUDE.md"
  echo "COPY  $TARGET/CLAUDE.md"
else
  echo "NOTE  $TARGET/CLAUDE.md exists. Add the playbook workflow from knowledge/templates/claude/CLAUDE.md."
fi

mkdir -p "$TARGET/projects"
[[ -f "$TARGET/projects/.gitkeep" ]] || touch "$TARGET/projects/.gitkeep"
echo "Done. Open the target in Claude Code and run playbook-intake with your requirements."
