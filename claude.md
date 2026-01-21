# Claude Code Session Notes for midi-qol-setup-wizard

**Important**: Read this file at the start of each session.

## Related Projects

This module is a setup wizard for midi-qol. For midi-qol source code and API documentation, see:
```
/home/timp/foundry-data/foundryalpha/Data/modulesrc/midi-qol-13x/claude.md
```

**IMPORTANT**: The midi-qol source code is in `midi-qol-13x/src`, NOT `midi-qol/src` (which is an obsolete v12 codebase).

## Project Context

midi-qol-setup-wizard is a standalone Foundry VTT module that provides a step-by-step wizard to guide users through midi-qol configuration.

## Key Files

- `scripts/wizard.js` - Main ApplicationV2 wizard class
- `scripts/wizard-steps.js` - Step definitions and settings mappings
- `scripts/setting-definitions.js` - Setting type definitions for expert mode
- `templates/wizard.hbs` - Handlebars template
- `styles/wizard.css` - Wizard styling
- `lang/en.json` - Localization strings
- `settings.md` - Documentation of what settings each choice applies

## User Instructions

### Git Operations
- **Do not automatically commit or push changes** without user approval
- The user wants to review diffs before committing
