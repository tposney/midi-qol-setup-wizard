# Claude Code Session Notes for midi-qol-setup-wizard

**Important**: Read this file at the start of each session.

## Related Projects

This module is a setup wizard for midi-qol on Foundry 14 with dnd5e 6 only (no dnd5e 5.x or Foundry 13 support). Check every setting key, option value and lang key against midi's dnd6 branch:
```
/home/timp/foundry-data/foundryalpha/Data/modulesrc/midi-qol-dnd6/src/module/settings.ts
/home/timp/foundry-data/foundryalpha/Data/modulesrc/midi-qol-dnd6/CLAUDE.md
```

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
- `notcovered.md` - midi settings the wizard deliberately leaves out

## User Instructions

### Git Operations
- **Do not automatically commit or push changes** without user approval
- The user wants to review diffs before committing

## Decisions

- **Per-browser settings are always read from this browser, never restored from the wizard's saved state** — `wizardState` is a world setting, shared by every browser; Target Confirmation (the targeting step's secondary choice) is a client setting. Restoring the saved secondary choice over the detected one made Apply write another browser's choice ("always" put every use behind a confirmation dialog in the test browser, 2026-11-12). Secondary choices are detected from the current setting and not saved.
