# Midi-QOL Setup Wizard - Settings Reference

## Profile Dropdowns (Tab 1)

These top-level dropdowns on the Automation Profile tab control multiple configSettings each.

### Auto Roll Attacks & Damage
Controls automatic rolling of attack and damage dice.

| State | configSettings |
|-------|----------------|
| None | `autoRollAttack: false`, `autoRollDamage: "none"*`, `gmAutoAttack: false`, `gmAutoDamage: "none"*` |
| Enabled | `autoRollAttack: true`, `autoRollDamage: "onHit"`, `gmAutoAttack: true`, `gmAutoDamage: "onHit"` |

*Note: If CPR (Cauldron of Plentiful Resources) is active, "none" values become "onHit" for compatibility.

### Auto Target
Controls automatic targeting of tokens in templates and within range.

| State | configSettings |
|-------|----------------|
| None | `autoTarget: "none"`, `rangeTarget: "none"` |
| Enabled | `autoTarget: "wallsBlockIgnoreDefeated"`, `rangeTarget: "alwaysIgnoreDefeated"` |

*Also propagates to Targeting tab.*

### Check Hits
Controls automatic hit checking against target AC.

| State | configSettings |
|-------|----------------|
| None | `autoCheckHit: "none"` |
| Enabled | `autoCheckHit: "all"` |

*Also propagates to Check Hits tab.*

### Check Saves
Controls automatic saving throw rolling and checking.

| State | configSettings |
|-------|----------------|
| None | `autoCheckSaves: "none"` |
| Enabled | `autoCheckSaves: "all"` |

*Also propagates to Saving Throws tab.*

### Apply Damage
Controls automatic damage application to tokens.

| State | configSettings |
|-------|----------------|
| None | `autoApplyDamage: "no"` |
| Enabled | `autoApplyDamage: "yesCard"` |

*Also propagates to Damage Application tab.*

### Apply Effects
Controls automatic effect application from items.

| State | configSettings |
|-------|----------------|
| None | `autoItemEffects: "off"`, `autoCEEffects: "none"` |
| Enabled | `autoItemEffects: "applyRemove"`, `autoCEEffects: "itempri"` |

---

## Inline Settings by Tab

### Tab 4: Check Hits, Flanking & Cover
- `autoCheckHit` - Auto Check Hits
- `doReactions` - Player Reactions
- `gmDoReactions` - GM/NPC Reactions
- `optionalRules.checkFlanking` - Check Flanking
- `optionalRules.coverCalculation` - Cover Calculation

### Tab 5: Saving Throws
- `autoCheckSaves` - Auto Check Saves

---

## All configSettings Reference Table

### Top-Level configSettings

| configSetting | Top Level | Detailed | Tab(s) |
|---------------|-----------|----------|--------|
| `autoRollAttack` | Profile dropdown | Profile detailed | 1 |
| `autoRollDamage` | Profile dropdown | Profile detailed | 1 |
| `gmAutoAttack` | Profile dropdown | Profile detailed | 1 |
| `gmAutoDamage` | Profile dropdown | Profile detailed | 1 |
| `autoFastForward` | - | Yes | 1 |
| `autoFastForwardAbilityRolls` | - | Yes | 1 |
| `gmAutoFastForwardAttack` | - | Yes | 1 |
| `gmAutoFastForwardDamage` | - | Yes | 1 |
| `confirmAttackDamage` | - | Yes | 1 |
| `autoTarget` | Profile dropdown | Profile detailed, Targeting detailed | 1, 3 |
| `rangeTarget` | Profile dropdown | Profile detailed, Targeting detailed | 1, 3 |
| `requiresTargets` | - | Yes | 3 |
| `autoCheckHit` | Profile dropdown, Inline | Profile detailed | 1, 4 |
| `autoCheckSaves` | Profile dropdown, Inline | Profile detailed | 1, 5 |
| `autoApplyDamage` | Profile dropdown | Profile detailed, Damage detailed | 1, 6 |
| `autoItemEffects` | Profile dropdown | Profile detailed | 1 |
| `autoCEEffects` | Profile dropdown | Profile detailed | 1 |
| `doReactions` | Inline | - | 4 |
| `gmDoReactions` | Inline | - | 4 |
| `highlightSuccess` | - | Yes | 4 |
| `coloredBorders` | - | Yes | 4 |
| `attackPerTarget` | - | Yes | 4 |
| `hideRollDetails` | - | Yes | 3 |
| `mergeCard` | - | Yes | 3 |
| `mergeCardCondensed` | - | Yes | 3 |
| `ghostRolls` | - | Yes | 3 |
| `playerDamageCard` | - | Yes | 3, 6 |
| `addChatDamageButtons` | - | Yes | 3, 6 |
| `displayBonusRolls` | - | Yes | 3 |
| `criticalDamage` | - | Yes | 3 |
| `criticalDamageGM` | - | Yes | 3 |
| `playerRollSaves` | - | Yes | 5 |
| `rollNPCSaves` | - | Yes | 5 |
| `displaySaveAdvantage` | - | Yes | 5 |
| `damageImmunities` | - | Yes | 6 |
| `addWounded` | - | Yes | 6 |
| `addWoundedStyle` | - | Yes | 6 |
| `midiWoundedCondition` | - | Yes | 6 |
| `addDead` | - | Yes | 6 |
| `midiDeadCondition` | - | Yes | 6 |
| `midiUnconsciousCondition` | - | Yes | 6 |
| `markPlayerDefeated` | - | Yes | 6 |
| `markNonPlayerDefeated` | - | Yes | 6 |
| `doConcentrationCheck` | - | Yes | 7 |
| `removeConcentration` | - | Yes | 7 |
| `singleConcentrationRoll` | - | Yes | 7 |
| `removeConcentrationEffects` | - | Yes | 7 |
| `tempHPDamageConcentrationCheck` | - | Yes | 7 |
| `concentrationIncapacitatedConditionCheck` | - | Yes | 7 |
| `targetConfirmation` | Secondary choice | - | 3 |

### configSettings.optionalRules.* Settings

These settings are stored under `configSettings.optionalRules` in midi-qol.

| configSetting | Top Level | Detailed | Tab(s) |
|---------------|-----------|----------|--------|
| `optionalRules.checkFlanking` | Inline | - | 4 |
| `optionalRules.coverCalculation` | Inline | - | 4 |
| `optionalRules.checkRange` | - | Yes | 8 |
| `optionalRules.nearbyFoe` | - | Yes | 8 |
| `optionalRules.nearbyAllyRanged` | - | Yes | 8 |
| `optionalRules.wallsBlockRange` | - | Yes | 8 |
| `optionalRules.invisAdvantage` | - | Yes | 8 |
| `optionalRules.hiddenAdvantage` | - | Yes | 8 |
| `optionalRules.optionalCritRule` | - | Yes | 8 |
| `optionalRules.criticalNat20` | - | Yes | 8 |
| `optionalRules.criticalSaves` | - | Yes | 8 |
| `optionalRules.incapacitated` | - | Yes | 8 |
| `optionalRules.distanceIncludesHeight` | - | Yes | 8 |
| `optionalRules.challengeModeArmor` | - | Yes | 8 |

### dnd5e System Settings

| configSetting | Top Level | Detailed | Tab(s) |
|---------------|-----------|----------|--------|
| `dnd5e.attackRollVisibility` | - | Yes | 3, 4 |
| `dnd5e.challengeVisibility` | - | Yes | 5 |

---

## Tab Reference

1. **Automation Profile** - Overall automation level and feature toggles
2. **Installed Modules** - Module status display (no settings)
3. **Roll Display / Targeting** - Display options and targeting behavior
4. **Check Hits, Flanking & Cover** - Hit checking, reactions, flanking, cover
5. **Saving Throws** - Save rolling and display
6. **Damage Application** - Damage application and wounded/dead tracking
7. **Concentration** - Concentration check automation
8. **Optional Rules** - Range, visibility, and house rules

---

## Settings Not Available in Wizard

The following midi-qol configSettings are not currently exposed in the wizard:

### Top-Level Settings
- `rollOtherDamage`
- `mergeCardMulti`
- `optionalRulesEnabled` (set automatically based on other optional rule settings)

### optionalRules Settings Not in Wizard
- `optionalRules.invisVision` - Invisible tokens see invisible tokens
- `optionalRules.removeHiddenInvis` - Remove hidden/invisible after attack
- `optionalRules.maxDRValue` - Max DR value
- `optionalRules.DRAllPerDamageDetail` - DR applied per damage detail
- `optionalRules.activeDefence` - Active Defence
- `optionalRules.activeDefenceModifier` - Active Defence modifier
- `optionalRules.activeDefenceDC` - Active Defence DC display
- `optionalRules.activeDefenceShow` - Active Defence roll visibility
- `optionalRules.vitalityItem` - Vitality pool item name
- `optionalRules.vitalityDeadCondition` - Vitality dead condition
- `optionalRules.vitalityDeathRequires` - Vitality death requirements
- `optionalRules.enableddbGL` - DDB Game Log integration
