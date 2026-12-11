# Changelog

## v2.0.0 (branch midi-next, for midi-qol 14.20)

- Moved to GitHub: https://github.com/tposney/midi-qol-setup-wizard (releases, issues); updates come from there
- Requires midi-qol 14.20 and dnd5e 6.1
- The wizard asks midi-qol's own Overview rows (how automated the table is, then the table features), in midi's words: it has no list of settings of its own. Four steps: modules, how automated, table features, apply
- A row's button opens its section of midi-qol's Table settings; the last step opens the Table settings and the Player settings
- Removed: the detailed (expert) settings, the customizations list, export and load (midi-qol's Overview has them), the reset menu (midi-qol's Overview has it), the Cauldron of Plentiful Resources setting warnings (midi-qol's TroubleShooter reports what other modules need), the saved wizard state

## v1.0.2

- Requires Foundry 14, dnd5e 6 and midi-qol 14.6.9 (Foundry 13 and dnd5e 5.x support dropped)
- Wizard event handling uses ApplicationV2 actions and form change handling
- Coven's Automation Toolkit (CAT) listed as strongly recommended (automation libraries); Sequencer listed; Active Auras and Simbul's Cover Calculator removed
- README: midi-qol link on GitHub (midi-qol moved there)
- Module minimums follow midi-qol's: AutoCover (Levels Auto Cover) 5.0.1, DAE 14.6.7, CAT 0.1.3, Cauldron of Plentiful Resources 2.0.0
- New settings: Apply condition rules and Enforce death saves (Other), Save summary style and Chat card summaries (Saves), Show attack roll details (Display), Flanking requires target can sense flanker (Check Hits)
- Active modules midi-qol lists as incompatible are warned about on the modules step
- Activating a module warns about the modules it needs that aren't active
- The Target Confirmation choice says it applies to this browser only

### Fixes
- Target Confirmation (a setting of each browser) is read from this browser: the wizard's saved choices, shared by the world, no longer replace it, so Apply no longer sets another browser's choice
- Activating or deactivating a module in the list no longer scrolls the wizard back to the top
- Choosing a profile no longer turns midi's optional rules off; applying turns them on when the wizard turns on a rule midi gates on them (flanking, nearby foe, …)
- Choosing a profile no longer blanks the settings it doesn't preset
- Roll display presets set midi's current GM display settings (attack/damage display and Dice So Nice); the removed `hideRollDetails`, `ghostRolls`, `gmHide3dDice` and `showDSN` are gone
- The hit checking preset no longer overwrites the roll display choice; the Check Hits dropdown only sets hit checking
- Saves "Auto-Roll All" uses a valid midi value (`nonePublic`); `displayBonusRolls` is written to midi's optional rules
- The damage dropdown recognises "No Damage Application" and shows Custom for other values
- Apply writes only the settings that changed (and Target Confirmation, which could not be saved on its own); later edits in the same session are protected again, and a midi settings change elsewhere no longer wipes unsaved edits
- Settings midi no longer has are removed (`displaySaveAdvantage`, `addChatDamageButtons`, the `centerLevels` walls option, Times Up)
- Only GMs can open the wizard and its tour
- Hidden advantage offers midi's per-observer choices; roll display presets no longer write the deprecated `rollAlternate` values
- A profile dropdown whose value isn't one of its step's cards selects the matching card; changing a card's inline setting no longer marks the step Custom
- Applying with optional rules turned on lists the rules that take effect with them
- Module activation shows the state after reload, also when reopened, and closing the wizard offers the reload
- Step cards follow settings changed elsewhere; Enter in the unsaved-changes prompt keeps the changes
- Clearing a number field keeps its value; Reset reports failure when midi-qol isn't active; the customizations dialog closes with the wizard
- CPR warnings use the setting's full label and readable values; the tour scrolls to the detailed settings
- Setting labels that showed raw keys use midi's labels
- The wizard opens once on first load whether or not settings are applied; declining the module reload keeps the module toggles right, and activating a required module offers the reload
- The tour is in the release zip, skips steps whose element is missing and undoes its demo change
- Theme colours that didn't exist; the confirmation table in dark mode; one scroll area; keyboard access and labels for choices and controls; untranslated strings; Prev/Next no longer wrap around
- `module.json` requires midi-qol

### Midi settings
- Cover calculation offers *dnd5e cover status only* when midi supports it (14.6.4 / 14.0.16 and later)
- Rules step, Visibility: added *Targets you can see* (midi 14.6.4 / 14.0.16 and later; hidden with older midi)

### Confirmation Dialog
- Added a confirmation dialog before applying settings that shows a table of all changes (current value → new value)

### Fast Forward Settings
- Replaced separate boolean fast-forward settings (`autoFastForward` select, `gmAutoFastForwardAttack`, `gmAutoFastForwardDamage`, `autoFastForwardAbilityRolls`) with multi-select controls
- Player and GM each get a single multi-select for fast-forward categories: attack, damage, check, save, skill, tool
- Fast-forward multi-selects are displayed inline on the Rolls step after the Auto Roll Attacks and Damage dropdown

### Navigation
- Previous/Next buttons now show the target step number (e.g., "Return to Step 2", "Advance to Step 4") instead of generic "Previous"/"Next" labels

### Setting Definitions Updates
- Added all missing options for `autoTarget` and `rangeTarget` (incapacitated variants, walled templates)
- Added missing `rollPlayerSaves` option: `noneDialogBlind`
- Added missing `hideRollDetails` options: `attackTotalOnly`, `d20AttackOnly`
- Added missing `autoRollDamage`/`gmAutoDamage` option: `saveOnly`
- Added missing `criticalDamage`/`criticalDamageGM` options: `maxCritRoll`, `maxDamageExplode`, `explodeCharacter`, `explodeNPC`, `maxBaseRollCrit`, `bestOfTwo`
- Added missing `autoItemEffects` options: `applyNoButton`, `applyLeave`
- Added missing `autoCEEffects` option: `both`
- Added missing `coloredBorders` option: `borderNamesBackground` (removed `targetsOnly`, `targetsBorderNamesText`)
- Added missing `invisAdvantage` options: `RAW2014`, `RAW2024` (replaced `RAW`)
- Added missing `coverCalculation`/`wallsBlockRange` option: `tokenvisibility`
- Added `preferredGM` setting with dynamic GM user list in the GM section
- Moved `criticalDamage`/`criticalDamageGM`/`coloredBorders` from top-level midi settings to configSettings

### Label Improvements
- Added "Player:" and "GM:" prefixes to ammunition/resource settings to distinguish paired settings
- Player/GM fast-forward settings have distinct labels

### Module Definitions
- Updated minimum midi-qol version requirement to 13.0.43
- Updated minimum DAE version requirement to 13.0.19
- Added `macro-autocomplete` module to feature support list

### Array Value Handling
- Fixed comparison logic throughout wizard to handle array-valued settings (used by multi-select) via value equality instead of reference equality
- Fixed preset detection, customization display, and revert buttons for array-valued settings
- Fixed data attribute serialization for array values in revert buttons

### Other
- Removed `PreferredGM` from not-covered settings list (now covered)
- Removed `chooseAmmunition` from the ammunition expert settings section (still tracked by presets, just not shown in detailed view)
- Version bumped to 1.0.2

## v1.0.1

- Initial public release
