# Changelog

## v1.0.2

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
