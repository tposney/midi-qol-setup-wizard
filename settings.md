# Midi-QOL Setup Wizard - Settings by Choice

This document shows what midi-qol settings are applied for each top-level choice in the wizard.

---

## Step 1: Automation Profile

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
autoCheckHit: "all"
autoTarget: "wallsBlockIgnoreDefeated"
rangeTarget: "alwaysIgnoreDefeated"
autoCheckSaves: "allShow"
autoApplyDamage: "yesCard"
autoItemEffects: "applyRemove"
autoCEEffects: "itempri"
addChatDamageButtons: "gm"
attackPerTarget: false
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
autoCheckHit: "all"
autoTarget: "none"
rangeTarget: "none"
autoCheckSaves: "allShow"
autoApplyDamage: "yesCardNPC"
autoItemEffects: "applyRemove"
autoCEEffects: "none"
addChatDamageButtons: "gm"
attackPerTarget: false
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
autoCheckHit: "none"
autoTarget: "none"
rangeTarget: "none"
autoCheckSaves: "none"
autoApplyDamage: "no"
autoItemEffects: "off"
autoCEEffects: "none"
addChatDamageButtons: "gm"
attackPerTarget: false
```

*Note: If CPR (Cauldron of Plentiful Resources) is active, `autoRollDamage` and `gmAutoDamage` are set to "onHit" instead of "none" for compatibility.*

### Profile Dropdowns (None/Enabled toggles)

These dropdowns on the Profile tab allow enabling/disabling groups of settings:

| Dropdown | None Settings | Enabled Settings |
|----------|--------------|------------------|
| Auto Roll Attacks & Damage | `autoRollAttack: false`, `autoFastForward: "off"`, `autoRollDamage: "none"*`, `gmAutoAttack: false`, `gmAutoFastForwardAttack: false`, `gmAutoDamage: "none"*`, `gmAutoFastForwardDamage: false` | `autoRollAttack: true`, `autoFastForward: "all"`, `autoRollDamage: "onHit"`, `gmAutoAttack: true`, `gmAutoFastForwardAttack: true`, `gmAutoDamage: "onHit"`, `gmAutoFastForwardDamage: true` |
| Auto Target | `autoTarget: "none"`, `rangeTarget: "none"` | `autoTarget: "wallsBlockIgnoreDefeated"`, `rangeTarget: "alwaysIgnoreDefeated"` |
| Check Hits | `autoCheckHit: "none"`, `coverCalculation: "none"` | `autoCheckHit: "all"`, `coverCalculation: <first active cover module or "none">` |
| Check Saves | `autoCheckSaves: "none"` | `autoCheckSaves: "allShow"` |
| Apply Damage | `autoApplyDamage: "noCard"`, `playerDamageCard: "none"`, `addChatDamageButtons: "gm"`, `damageImmunities: "none"`, `addWounded: 0`, `addWoundedStyle: "none"`, `midiWoundedCondition: "none"`, `addDead: "none"`, `midiDeadCondition: "none"`, `midiUnconsciousCondition: "none"`, `markPlayerDefeated: false`, `markNonPlayerDefeated: false` | `autoApplyDamage: "yesCard"`, `playerDamageCard: "none"`, `addChatDamageButtons: "gm"`, `damageImmunities: "immunityPhysical"`, `addWounded: 50`, `addWoundedStyle: "overlay"`, `midiWoundedCondition: "bleeding"`, `addDead: "overlay"`, `midiDeadCondition: "dead"`, `midiUnconsciousCondition: "unconscious"`, `markPlayerDefeated: false`, `markNonPlayerDefeated: true` |
| Apply Effects | `autoItemEffects: "off"`, `autoCEEffects: "none"` | `autoItemEffects: "applyRemove"`, `autoCEEffects: "itempri"` |

*CPR compatibility: "none" becomes "onHit" when CPR is active.

---

## Step 2: Installed Modules

No settings are applied. This step displays module status only.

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
playerDamageCard: "npcplayerbuttons"
addChatDamageButtons: "gm"
displayBonusRolls: true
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
playerDamageCard: "none"
addChatDamageButtons: "gm"
displayBonusRolls: false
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
playerDamageCard: "none"
addChatDamageButtons: "gm"
displayBonusRolls: false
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
requiresTargets: "none"
```

### Manual Targeting
```
autoTarget: "none"
rangeTarget: "none"
requiresTargets: "always"
```

### Mixed Targeting
```
autoTarget: "wallsBlockIgnoreDefeated"
rangeTarget: "none"
requiresTargets: "none"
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

---

## Step 6: Saving Throws

Controls who rolls saving throws.

*Note: `autoCheckSaves` is NOT set by the top-level choice here. It is controlled by the "Check Saves" dropdown on Tab 1 (Profile) or via the inline setting on this tab.*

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

### Auto Roll Saves
```
playerRollSaves: "auto"
rollNPCSaves: "auto"
rollNPCLinkedSaves: "auto"
dnd5e.challengeVisibility: "all"
displaySaveAdvantage: true
```

---

## Step 7: Damage Application

Controls how damage is applied to tokens.

### Auto Apply
```
autoApplyDamage: "yesCard"
playerDamageCard: "none"
addChatDamageButtons: "gm"
damageImmunities: "immunityPhysical"
```

### Auto NPCs, Manual PCs
```
autoApplyDamage: "yesCardNPC"
playerDamageCard: "none"
addChatDamageButtons: "gm"
damageImmunities: "none"
```

### Show Card Only
```
autoApplyDamage: "noCard"
playerDamageCard: "none"
addChatDamageButtons: "gm"
damageImmunities: "none"
```

### No Damage Application
```
autoApplyDamage: "no"
playerDamageCard: "none"
addChatDamageButtons: "gm"
damageImmunities: "none"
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

## Step 9: Optional Rules

This step uses section-based settings (no top-level choices). All settings default to off/none.

### Range Settings
- `checkRange` - Check weapon/spell range
- `nearbyFoe` - Ranged attacks have disadvantage when enemy nearby
- `nearbyAllyRanged` - Ignore nearby foe if ally is adjacent
- `wallsBlockRange` - Walls block range calculations

### Visibility Settings
- `invisAdvantage` - Invisible attackers have advantage
- `hiddenAdvantage` - Hidden attackers have advantage

### House Rules
- `optionalCritRule` - Optional critical hit rules
- `criticalNat20` - Natural 20 always crits
- `criticalSaves` - Critical saves auto-succeed
- `incapacitated` - Incapacitated grants advantage to attackers
- `distanceIncludesHeight` - Include height in distance calculations
- `challengeModeArmor` - Challenge mode armor rules
