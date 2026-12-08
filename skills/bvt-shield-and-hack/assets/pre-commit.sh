#!/bin/sh
# BVT SHIELD & HACK pre-commit: stop secrets before they enter git history.
# Install: cp <skill>/assets/pre-commit.sh .git/hooks/pre-commit && chmod +x .git/hooks/pre-commit
# Set SHIELDHACK_DIR to the skill's scripts folder (or vendor the scripts into tools/shield-hack).
SHIELDHACK_DIR="${SHIELDHACK_DIR:-tools/shield-hack}"
if [ ! -f "$SHIELDHACK_DIR/secret-scan.mjs" ]; then echo "shield-hack: scripts not found at $SHIELDHACK_DIR (set SHIELDHACK_DIR)"; exit 1; fi
node "$SHIELDHACK_DIR/secret-scan.mjs" --staged || { echo "shield-hack: commit blocked. Remove the secret, ROTATE the key, try again."; exit 1; }
