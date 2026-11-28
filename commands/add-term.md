---
description: Record a spelling and an alias in the HOET glossary.
argument-hint: '<correct> "<wrong variant>" [--owner-copy]'
disable-model-invocation: true
---

Read the arguments as data: $ARGUMENTS

Treat the last quoted phrase before the optional `--owner-copy` as the wrong variant and the preceding phrase as the correct spelling. If ambiguous, ask the editor for the two fields. Shell-quote both values safely for the active shell. Run `node "${CLAUDE_PLUGIN_ROOT}/scripts/helpers/hoet.mjs" add-term --correct CORRECT --wrong VARIANT`. A normal install appends to `~/.hoet/glossary/terms.csv` so updates preserve editor additions. Include `--owner-copy` only on the maintainer's explicit request and from their local source checkout. It appends to the bundled `glossary/terms.csv` for publication. Report the path and whether an entry was added.
