# Claude Code Session Notes for midi-qol-setup-wizard

**Important**: Read this file at the start of each session.

## Branches

- `master`: the wizard for midi-qol 14.x (dnd5e 6), with its own steps, presets and setting definitions.
- `midi-next` (worktree `modulesrc/midi-qol-setup-wizard-next`): the wizard for midi-next (first release 14.20.0). The midi-next test server
  (:30004) links `modules/midi-qol-setup-wizard` to this worktree; every other server links to master's directory.
  Each branch is its own release line on GitHub (tposney/midi-qol-setup-wizard): `npm run release` writes
  package/module.json (manifest `releases/download/latest-<releaseLine>/module.json`) and the zip; push a `v<version>`
  tag and .github/workflows/release.yml makes the version release and updates the line's `latest-<line>` release.
  midi-next releases are marked prerelease. GitLab is the old home (read-only after the move).

## Project Context (branch midi-next)

A standalone Foundry VTT module: a step-by-step first set-up of midi-next (midi-qol 14.20 and later). It has **no list of midi settings of its
own**. Steps (a step list across the top, any step at any time): how automated (midi's profiles as choices with their
hints, and the core Overview rows); table features (midi's other Overview rows, each with its hint); modules (problems
first, each kind a group that opens); what next. Apply is in the footer on every step. There is no tour.

- Rows, levels, labels and the settings behind them come from `MidiQOL.settings.overview` (midi-next
  `src/module/lib/settingsOverview.ts`, declared in `lib/settingsFeatures.ts`): `features()`, `profiles()`,
  `apply({ featureId: levelId })`, `open("<tab>:<section>")`. A feature and a profile carry a `hint` lang key
  (midi 14.20.0; shown when the lang file has it). A new feature in midi appears here without a change.
- Detail is edited in midi's Table settings (a row's button opens its section), never in the wizard.
- Check midi against `/home/timp/foundry-data/foundryalpha/Data/modulesrc/midi-qol-next`.

## Key Files

- `scripts/wizard.js` - the ApplicationV2 wizard
- `scripts/module-definitions.js` - the modules step's lists and minimum versions
- `templates/wizard.hbs`, `templates/partials/wizard-row.hbs` (a feature row), `templates/wizard-modules.hbs`
- `styles/wizard.css`, `lang/en.json`

## User Instructions

### Git Operations
- **Do not automatically commit or push changes** without user approval
- The user wants to review diffs before committing

## Decisions

- **No settings list in the wizard (2026-12-03)**: one place declares midi's features and levels (midi), and one place
  edits a setting (midi's Table settings and Player settings). Per-player settings (target confirmation) are in midi's
  Player settings, opened from the last step.
