#!/bin/bash

# Create backup directory outside project
BACKUP_DIR="/Users/alistairtennant/Desktop/construct_AI_backup"
mkdir -p "$BACKUP_DIR"

# We'll keep English as the base language
CURRENT_LANG="en"
echo "Keeping base language: $CURRENT_LANG"

# Create directories for backups
# Create directories for backups
mkdir -p "$BACKUP_DIR/sql"
mkdir -p "$BACKUP_DIR/locales"
mkdir -p "$BACKUP_DIR/parsed_results"
mkdir -p "$BACKUP_DIR/lectures"
mkdir -p "$BACKUP_DIR/testing"
mkdir -p "$BACKUP_DIR/uploads"
mkdir -p "$BACKUP_DIR/client_dist2" # Backup name for client/dist2

echo "Moving potentially large directories and files..."

# Move SQL files if they exist
echo "Checking for SQL files..."
SQL_FILES_FOUND=false
for sql in *.sql; do
  if [ -f "$sql" ]; then
    echo "Moving $sql to $BACKUP_DIR/sql/"
    mv "$sql" "$BACKUP_DIR/sql/"
    SQL_FILES_FOUND=true
  fi
done
[ "$SQL_FILES_FOUND" = false ] && echo "No top-level SQL files found to move."


# Move directories if they exist, checking first
echo "Checking for directories to move..."
[ -d "backup_before_migration" ] && echo "Moving backup_before_migration..." && mv backup_before_migration "$BACKUP_DIR/"
[ -d "test" ] && echo "Moving test..." && mv test "$BACKUP_DIR/" # Note: Script uses 'test', project has 'testing'
[ -d "testing" ] && echo "Moving testing..." && mv testing "$BACKUP_DIR/testing/"
[ -d "docs" ] && echo "Moving docs..." && mv docs "$BACKUP_DIR/"
[ -d "parsed_results" ] && echo "Moving parsed_results..." && mv parsed_results "$BACKUP_DIR/parsed_results/"
[ -d "lectures" ] && echo "Moving lectures..." && mv lectures "$BACKUP_DIR/lectures/"
[ -d "sql" ] && echo "Moving sql directory..." && mv sql "$BACKUP_DIR/sql/" # Move the whole dir if it exists
[ -d "uploads" ] && echo "Moving uploads..." && mv uploads "$BACKUP_DIR/uploads/"
[ -d "client/dist2" ] && echo "Moving client/dist2..." && mv client/dist2 "$BACKUP_DIR/client_dist2/"

echo "Directory moves complete."

# Handle language files
LOCALES_DIR="client/public/locales"
BACKUP_LOCALES_DIR="$BACKUP_DIR/locales"

# Ensure locales directory exists
mkdir -p "$LOCALES_DIR"

# Check if English is in backup
if [ -d "$BACKUP_LOCALES_DIR/en" ]; then
  echo "Found English translations in backup, restoring..."
  cp -r "$BACKUP_LOCALES_DIR/en" "$LOCALES_DIR/"
  echo "Restored English translations"
else
  echo "No English translations found in backup"
fi

# List current languages
echo "Current languages in $LOCALES_DIR:"
ls -la "$LOCALES_DIR"

echo "Files have been backed up to $BACKUP_DIR"
echo "Only keeping language: $CURRENT_LANG"
echo "You can restore files from backup if needed"
