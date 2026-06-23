#!/bin/sh
# Morning snapshot job — invoked by launchd (which has a minimal PATH/env).
# Logs to ~/Library/Logs/wc2026-snapshot.log so you can see each run's result.
export PATH="/usr/local/bin:/usr/bin:/bin:$PATH"
cd "/Users/daradabiri/Claude - Agents (Law Study)/world-cup-2026-hub" || exit 1
echo "----- $(date) -----" >> "$HOME/Library/Logs/wc2026-snapshot.log"
npm run snapshot >> "$HOME/Library/Logs/wc2026-snapshot.log" 2>&1
