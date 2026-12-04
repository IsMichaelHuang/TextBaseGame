#!/usr/bin/env bash
# what: fail if a file has over 400 lines or a line over 80 characters
# Usage: check-limits.sh [dir]   (default: repo root)
# Checks tracked files and new files that Git does not track yet.
# Exempt: binary files, package-lock.json, docs/reference/*, and
# SHA-pinned "uses:" lines, which cannot wrap.
cd "${1:-$(dirname "$0")/..}" || exit 2
bad=0
while IFS= read -r f; do
  case "$f" in
    package-lock.json | docs/reference/*) continue ;;
  esac
  [ -f "$f" ] || continue
  # Binary files (images, fonts) have no lines to measure.
  LC_ALL=C grep -Iq . "$f" || continue
  # Strip UTF-8 continuation bytes so length counts characters, not bytes.
  out=$(LC_ALL=C awk -v f="$f" '
    { s = $0; gsub(/[\200-\277]/, "", s) }
    /uses: [^ ]+@[0-9a-f]+ # v[0-9.]+$/ { next }
    length(s) > 80 { print "WIDE " f ":" NR }
    END { if (NR > 400) print "LONG " f " (" NR ")" }
  ' "$f")
  if [ -n "$out" ]; then
    printf '%s\n' "$out"
    bad=1
  fi
done < <(git -c core.quotepath=off ls-files \
  --cached --others --exclude-standard)
exit "$bad"
