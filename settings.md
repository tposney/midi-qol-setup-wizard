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
autoFastForward: ["attack", "damage"]
autoRollDamage: "onHit"
confirmAttackDamage: "none"
gmAutoAttack: true
gmAutoFastForward: ["attack", "damage", "check", "save", "skill", "tool"]
gmAutoDamage: "onHit"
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
autoFastForward: ["attack"]
autoRollDamage: "onHit"
confirmAttackDamage: "gmOnly"
gmAutoAttack: true
gmAutoFastForward: ["attack", "damage"]
gmAutoDamage: "onHit"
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
autoFastForward: []
autoRollDamage: "none"
confirmAttackDamage: "none"
gmAutoAttack: false
gmAutoFastForward: []
gmAutoDamage: "none"
autoItemEffects: "off"
autoCEEffects: "none"
nearbyFoe: 0
attackPerTarget: false
enforceBonusActions: "none"
enforceReactions: "none"
recordAOO: "none"
```

*Note: If CPR (Cauldron of Plentiful Resources) is active, `autoRollDamage` and `gmAutoDamage` are set to "onHit" instead of "none" for compatibility.*
*CPR also changes Semi's `confirmAttackDamage: "gmOnly"` to `"none"`.*

*Settings a midi version doesn't have are skipped (not shown, matched or written): `addChatDamageButtons` on dnd5e 6; *Targets you can see* and *dnd5e cover status only* before midi 14.6.4 / 14.0.16.*

### Profile Dropdowns

The Profile tab has dropdowns that control groups of settings. Some delegate to downstream steps.

#### Auto Roll Attacks & Damage (None/Enabled)

| State | Settings |
|-------|----------|
| None | `autoRollAttack: false`, `autoRollDamage: "none"*`, `gmAutoAttack: false`, `gmAutoDamage: "none"*` (fast forward unchanged) |
| Enabled | `autoRollAttack: true`, `autoRollDamage: "onHit"`, `gmAutoAttack: true`, `gmAutoDamage: "onHit"` (fast forward unchanged) |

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
| any | `autoCheckHit: <value>` (reactions, flanking and cover are set on the Check Hits step) |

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
gmAttackDisplay: "full"
gmDamageDisplay: "full"
gmAttackDsn: "show"
gmDamageDsn: "show"
dnd5e.attackRollVisibility: "all"
mergeCardCondensed: false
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
gmAttackDisplay: "hitMiss"
gmDamageDisplay: "totalOnly"
gmAttackDsn: "ghost"
gmDamageDsn: "ghost"
dnd5e.attackRollVisibility: "hideAC"
mergeCardCondensed: false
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
gmAttackDisplay: "hidden"
gmDamageDisplay: "hidden"
gmAttackDsn: "ghost"
gmDamageDsn: "ghost"
dnd5e.attackRollVisibility: "none"
mergeCardCondensed: true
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
doReactions: "all"
gmDoReactions: "all"
checkFlanking: "off"
coverCalculation: "none"
attackPerTarget: false
activeDefence: false
```

Inline settings on this step: `autoCheckHit`, `doReactions`, `gmDoReactions`, `checkFlanking`, `flankingBonus`, `coverCalculation`

`coverCalculation` also offers *dnd5e cover status only* (the Total Cover status makes a target untargetable) when midi supports it (14.6.4 / 14.0.16 and later).

---

## Step 6: Saving Throws

Controls who rolls saving throws.

*Note: `autoCheckSaves` is controlled by the "Check Saves" dropdown on the Profile tab or via the inline setting on this tab.*

### Auto Roll Saves
```
playerRollSaves: "nonePublic"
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

This step uses section-based settings (no top-level choices). It sets nothing by itself. When applying, the wizard turns on midi's *Optional Rules* if any rule midi reads through it (flanking, nearby foe/ally, invisible/hidden advantage, challenge-mode armour, the crit rules, active defence) is on.

### Range Settings
- `checkRange` - Check weapon/spell range
- `nearbyFoe` - Ranged attacks have disadvantage when enemy nearby
- `nearbyAllyRanged` - Ignore nearby foe if ally is adjacent
- `wallsBlockRange` - Walls block range calculations

### Visibility Settings
- `invisAdvantage` - Invisible attackers have advantage
- `hiddenAdvantage` - Hidden attackers have advantage
- `invisVision` - How invisibility affects vision
- `targetMustBeSeen` - Whether activities needing targets you can see are enforced, warn, or not checked (midi 14.6.4 / 14.0.16 and later; hidden otherwise)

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
