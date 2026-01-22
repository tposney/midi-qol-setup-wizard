# Midi-QOL Setup Wizard - Settings by Choice

This document shows what midi-qol settings are applied for each top-level choice in the wizard.

---

## Step 1: Installed Modules

No settings are applied. This step displays module status only.

---

## Step 2: Automation Profile

Top-level dropdown that sets overall automation level.

### Full Automation
```
autoRollAttack: true
autoFastForward: "all"
autoFastForwardAbilityRolls: true
autoRollDamage: "onHit"
confirmAttackDamage: "none"
gmAutoAttack: true
gmAutoFastForwardAttack: true
gmAutoDamage: "onHit"
gmAutoFastForwardDamage: true
autoItemEffects: "applyRemove"
autoCEEffects: "itempri"
nearbyFoe: 5
attackPerTarget: false
autoRemoveSummonedCreature: true
autoUndoTransformations: true
enforceBonusActions: "displayOnly"
enforceReactions: "displayOnly"
recordAOO: "all"
```

### Semi Automation
```
autoRollAttack: true
autoFastForward: "attack"
autoFastForwardAbilityRolls: false
autoRollDamage: "onHit"
confirmAttackDamage: "gmOnly"
gmAutoAttack: true
gmAutoFastForwardAttack: true
gmAutoDamage: "onHit"
gmAutoFastForwardDamage: true
autoItemEffects: "applyRemove"
autoCEEffects: "none"
nearbyFoe: 5
attackPerTarget: false
enforceBonusActions: "displayOnly"
enforceReactions: "displayOnly"
recordAOO: "all"
```

### Minimal Automation
```
autoRollAttack: false
autoFastForward: "off"
autoFastForwardAbilityRolls: false
autoRollDamage: "none"
confirmAttackDamage: "none"
gmAutoAttack: false
gmAutoFastForwardAttack: false
gmAutoDamage: "none"
gmAutoFastForwardDamage: false
autoItemEffects: "off"
autoCEEffects: "none"
nearbyFoe: 0
attackPerTarget: false
enforceBonusActions: "none"
enforceReactions: "none"
recordAOO: "none"
```

*Note: If CPR (Cauldron of Plentiful Resources) is active, `autoRollDamage` and `gmAutoDamage` are set to "onHit" instead of "none" for compatibility.*

### Profile Dropdowns

The Profile tab has dropdowns that control groups of settings. Some delegate to downstream steps.

#### Auto Roll Attacks & Damage (None/Enabled)

| State | Settings |
|-------|----------|
| None | `autoRollAttack: false`, `autoFastForward: "off"`, `autoRollDamage: "none"*`, `gmAutoAttack: false`, `gmAutoFastForwardAttack: false`, `gmAutoDamage: "none"*`, `gmAutoFastForwardDamage: false` |
| Enabled | `autoRollAttack: true`, `autoFastForward: "all"`, `autoRollDamage: "onHit"`, `gmAutoAttack: true`, `gmAutoFastForwardAttack: true`, `gmAutoDamage: "onHit"`, `gmAutoFastForwardDamage: true` |

*CPR compatibility: "none" becomes "onHit" when CPR is active.

#### Auto Target (Multi-option, syncs to Targeting step)

| Value | Settings |
|-------|----------|
| Auto | `autoTarget: "wallsBlockIgnoreDefeated"`, `rangeTarget: "alwaysIgnoreDefeated"`, `requiresTargets: "always"`, `enforceSingleWeaponTarget: true`, `checkRange: "longfail"` |
| Mixed | `autoTarget: "wallsBlockIgnoreDefeated"`, `rangeTarget: "alwaysIgnoreDefeated"`, `requiresTargets: "combat"`, `enforceSingleWeaponTarget: false`, `checkRange: "none"` |
| Manual | `autoTarget: "none"`, `rangeTarget: "none"`, `requiresTargets: "none"`, `enforceSingleWeaponTarget: false`, `checkRange: "none"` |

#### Check Hits (Multi-option, syncs to Check Hits step)

| Value | Settings |
|-------|----------|
| all/whisper/gmOnly | `autoCheckHit: <value>`, `doReactions: "all"`, `gmDoReactions: "all"`, `checkFlanking: "midiFlanking"`, `coverCalculation: <first active cover module or "none">` |
| none | `autoCheckHit: "none"`, `doReactions: "none"`, `gmDoReactions: "none"`, `checkFlanking: "off"`, `coverCalculation: "none"` |

#### Check Saves (Multi-option, syncs to Saves step)

| Value | Settings |
|-------|----------|
| allShow/all/allNoRoll/whisper/gmOnly/none | `autoCheckSaves: <value>` |

#### Apply Damage (Multi-option, syncs to Damage step)

| Value | Settings |
|-------|----------|
| auto | `autoApplyDamage: "yesCard"`, `playerDamageCard: "playerresults"`, `damageImmunities: "immunityPhysical"`, `playerCardDamageDifferent: false`, `addChatDamageButtons: "gm"` |
| autoNPC | `autoApplyDamage: "yesCardNPC"`, `playerDamageCard: "playerresults"`, `damageImmunities: "immunityPhysical"`, `playerCardDamageDifferent: false`, `addChatDamageButtons: "gm"` |
| card | `autoApplyDamage: "noCard"`, `playerDamageCard: "none"`, `damageImmunities: "immunityPhysical"`, `playerCardDamageDifferent: false`, `addChatDamageButtons: "gm"` |
| no | `autoApplyDamage: "none"`, `playerDamageCard: "none"`, `damageImmunities: "none"`, `playerCardDamageDifferent: false`, `addChatDamageButtons: "gm"` |

#### Apply Effects (None/Enabled)

| State | Settings |
|-------|----------|
| None | `autoItemEffects: "off"`, `autoCEEffects: "none"` |
| Enabled | `autoItemEffects: "applyRemove"`, `autoCEEffects: "itempri"` |

---

## Step 3: Roll Display

Controls visibility of roll information to players.

### Full Display
```
hideRollDetails: "none"
dnd5e.attackRollVisibility: "all"
mergeCardCondensed: false
ghostRolls: false
highlightSuccess: true
coloredBorders: "borderNamesText"
displayBonusRolls: true
rollAlternate: "adv"
highLightCriticalAttackOnly: false
addChatDamageButtons: "gm"
criticalDamage: "default"
criticalDamageGM: "default"
```

### Limited Display
```
hideRollDetails: "hitDamage"
dnd5e.attackRollVisibility: "hideAC"
mergeCardCondensed: false
ghostRolls: true
highlightSuccess: true
coloredBorders: "none"
displayBonusRolls: false
rollAlternate: "formulaadv"
highLightCriticalAttackOnly: true
addChatDamageButtons: "gm"
criticalDamage: "default"
criticalDamageGM: "default"
```

### Minimal Display
```
hideRollDetails: "all"
dnd5e.attackRollVisibility: "none"
mergeCardCondensed: true
ghostRolls: true
highlightSuccess: false
coloredBorders: "none"
displayBonusRolls: false
rollAlternate: "formulaadv"
highLightCriticalAttackOnly: true
addChatDamageButtons: "gm"
criticalDamage: "default"
criticalDamageGM: "default"
```

---

## Step 4: Targeting

Controls how targets are selected.

### Auto Targeting
```
autoTarget: "wallsBlockIgnoreDefeated"
rangeTarget: "alwaysIgnoreDefeated"
requiresTargets: "always"
enforceSingleWeaponTarget: true
checkRange: "longfail"
```

### Mixed Targeting
```
autoTarget: "wallsBlockIgnoreDefeated"
rangeTarget: "alwaysIgnoreDefeated"
requiresTargets: "combat"
enforceSingleWeaponTarget: false
checkRange: "none"
```

### Manual Targeting
```
autoTarget: "none"
rangeTarget: "none"
requiresTargets: "none"
enforceSingleWeaponTarget: false
checkRange: "none"
```

### Target Confirmation (Secondary Choice)

| Choice | targetConfirmation Settings |
|--------|----------------------------|
| Disabled | `enabled: false`, `always: false`, all other flags `false` |
| When Needed | `enabled: true`, `noneTargeted: true`, `hasAttack: true`, `hasCreatureTarget: true`, `longRange: true`, `inCover: true`, `mixedDisposition: true` |
| Always | `enabled: true`, `always: true` |

---

## Step 5: Check Hits, Flanking & Cover

This step uses inline settings (no top-level choices). Default values:

```
autoCheckHit: "all"
dnd5e.attackRollVisibility: "all"
highlightSuccess: true
coloredBorders: "borderNamesText"
doReactions: "all"
gmDoReactions: "all"
checkFlanking: "off"
coverCalculation: "none"
attackPerTarget: false
activeDefence: false
```

Inline settings on this step: `autoCheckHit`, `doReactions`, `gmDoReactions`, `checkFlanking`, `coverCalculation`

---

## Step 6: Saving Throws

Controls who rolls saving throws.

*Note: `autoCheckSaves` is controlled by the "Check Saves" dropdown on the Profile tab or via the inline setting on this tab.*

### Auto Roll Saves
```
playerRollSaves: "auto"
rollNPCSaves: "auto"
rollNPCLinkedSaves: "auto"
dnd5e.challengeVisibility: "all"
displaySaveAdvantage: true
```

### GM Rolls Saves
```
playerRollSaves: "none"
rollNPCSaves: "auto"
rollNPCLinkedSaves: "auto"
dnd5e.challengeVisibility: "none"
displaySaveAdvantage: true
```

### Players Roll Saves
```
playerRollSaves: "noneDialogPrivate"
rollNPCSaves: "auto"
rollNPCLinkedSaves: "auto"
dnd5e.challengeVisibility: "all"
displaySaveAdvantage: true
```

Inline setting on this step: `autoCheckSaves`

---

## Step 7: Damage Application

Controls how damage is applied to tokens.

### Auto Apply
```
autoApplyDamage: "yesCard"
playerDamageCard: "playerresults"
damageImmunities: "immunityPhysical"
playerCardDamageDifferent: false
addChatDamageButtons: "gm"
```

### Auto NPCs, Manual PCs
```
autoApplyDamage: "yesCardNPC"
playerDamageCard: "playerresults"
damageImmunities: "immunityPhysical"
playerCardDamageDifferent: false
addChatDamageButtons: "gm"
```

### Show Card Only
```
autoApplyDamage: "noCard"
playerDamageCard: "none"
damageImmunities: "immunityPhysical"
playerCardDamageDifferent: false
addChatDamageButtons: "gm"
```

### No Damage Application
```
autoApplyDamage: "none"
playerDamageCard: "none"
damageImmunities: "none"
playerCardDamageDifferent: false
addChatDamageButtons: "gm"
```

### Bleeding & Dead Checkbox

| State | Settings |
|-------|----------|
| Enabled | `addWounded: 50`, `addWoundedStyle: "overlay"`, `midiWoundedCondition: "bleeding"`, `addDead: "overlay"`, `midiDeadCondition: "dead"`, `midiUnconsciousCondition: "unconscious"`, `markPlayerDefeated: false`, `markNonPlayerDefeated: true` |
| Disabled | `addWounded: 0`, `addWoundedStyle: "none"`, `midiWoundedCondition: "none"`, `addDead: "none"`, `midiDeadCondition: "none"`, `midiUnconsciousCondition: "none"`, `markPlayerDefeated: false`, `markNonPlayerDefeated: false` |

---

## Step 8: Concentration

Controls concentration check automation.

### Full Automation
```
doConcentrationCheck: "item"
removeConcentration: true
singleConcentrationRoll: true
removeConcentrationEffects: "effectsTemplates"
tempHPDamageConcentrationCheck: true
concentrationIncapacitatedConditionCheck: true
```

### Prompt
```
doConcentrationCheck: "chat"
removeConcentration: true
singleConcentrationRoll: false
removeConcentrationEffects: "effects"
tempHPDamageConcentrationCheck: false
concentrationIncapacitatedConditionCheck: true
```

### Manual
```
doConcentrationCheck: "none"
removeConcentration: false
singleConcentrationRoll: false
removeConcentrationEffects: "none"
tempHPDamageConcentrationCheck: false
concentrationIncapacitatedConditionCheck: false
```

---

## Step 9: Other Settings

This step uses section-based settings (no top-level choices). All settings default to off/none.

### Range Settings
- `checkRange` - Check weapon/spell range
- `nearbyFoe` - Ranged attacks have disadvantage when enemy nearby
- `nearbyAllyRanged` - Ignore nearby foe if ally is adjacent
- `wallsBlockRange` - Walls block range calculations

### Visibility Settings
- `invisAdvantage` - Invisible attackers have advantage
- `hiddenAdvantage` - Hidden attackers have advantage
- `invisVision` - How invisibility affects vision

### House Rules
- `optionalCritRule` - Optional critical hit rules
- `criticalNat20` - Natural 20 always crits
- `criticalSaves` - Critical saves auto-succeed
- `incapacitated` - Incapacitated grants advantage to attackers
- `distanceIncludesHeight` - Include height in distance calculations
- `challengeModeArmor` - Challenge mode armor rules

### Summons & Transformations
- `autoRemoveSummonedCreature` - Auto remove summoned creatures
- `autoUndoTransformations` - Auto undo transformations

### Workflow Timing
- `waitForDamageApplication` - Wait for damage to be applied before continuing
