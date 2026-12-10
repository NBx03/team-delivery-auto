#!/usr/bin/env bash
# Hot backup script for AVTREN SQLite WAL database.
# Uses sqlite3 `.backup` (safe under WAL mode; never use plain `cp`).
#
# Crontab example (daily at 03:30 AM):
#   30 3 * * * /opt/avtren/infra/backup_db.sh >> /var/log/avtren-backup.log 2>&1

set -euo pipefail

DB_PATH="${DB_PATH:-/opt/avtren/backend/app.db}"
BACKUP_DIR="${BACKUP_DIR:-/opt/avtren/backups}"
RETENTION_DAYS="${RETENTION_DAYS:-7}"

if ! command -v sqlite3 >/dev/null 2>&1; then
    echo "[ERROR] sqlite3 binary is not installed" >&2
    exit 1
fi

if [ ! -f "$DB_PATH" ]; then
    echo "[ERROR] Database file not found: $DB_PATH" >&2
    exit 1
fi

mkdir -p "$BACKUP_DIR"

TIMESTAMP="$(date -u +%Y%m%d_%H%M%S)"
BACKUP_FILE="$BACKUP_DIR/avtren_${TIMESTAMP}.db"

sqlite3 "$DB_PATH" ".backup '$BACKUP_FILE'"
gzip -f "$BACKUP_FILE"

find "$BACKUP_DIR" -type f -name "avtren_*.db.gz" -mtime +"$RETENTION_DAYS" -delete

echo "[OK] Backup created: ${BACKUP_FILE}.gz"
