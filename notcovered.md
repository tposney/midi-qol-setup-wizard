# ConfigSettings NOT Settable from the Wizard

## Settings by Category with Profile Values

Use this table to specify what value each setting should have for each automation profile.

### Sound Settings (Separate Sound Config Panel - intentionally excluded)

| Setting | Full | Semi | Minimal | Notes |
|---------|------|------|---------|-------|
| `criticalSound` | | | | Sound to play on critical hits |
| `customSoundsPlaylist` | | | | Custom sounds playlist |
| `diceSound` | | | | Sound to play for dice rolls |
| `fumbleSound` | | | | Sound to play on fumbles |
| `itemUseSound` | | | | Sound to play when using items |
| `potionUseSound` | | | | Sound to play when using potions |
| `spellHitSound` | | | | Sound to play when spell hits |
| `spellUseSound` | | | | Sound to play when casting spells |
| `spellUseSoundRanged` | | | | Sound to play when casting ranged spells |
| `useCustomSounds` | | | | Override system sounds with custom sounds |
| `weaponHitSound` | | | | Sound to play when weapon hits |
| `weaponUseSound` | | | | Sound to play when using weapons |
| `weaponUseSoundRanged` | | | | Sound to play when using ranged weapons |

### Workflow & Automation

| Setting | Full | Semi | Minimal | Notes |
|---------|------|------|---------|-------|
| `activationAutomation` | | | | Automatically activate activities with rest/encounter/turn activation costs |
| `autoCompleteWorkflow` | | | | Mark workflows as complete if rolled before completion |
| `autoRemoveTemplate` | | | | Auto-remove templates after use |
| `autoRemoveInstantaneousTemplate` | | | | Remove instantaneous duration templates at end of item roll |

### Damage Multipliers

| Setting | Full | Semi | Minimal | Notes |
|---------|------|------|---------|-------|
| `damageImmunityMultiplier` | | | | Multiplier for damage immunity (default: 0.0) |
| `damageResistanceMultiplier` | | | | Multiplier for damage resistance (default: 0.5) |
| `damageVulnerabilityMultiplier` | | | | Multiplier for damage vulnerability (default: 2) |
| `defaultSaveMultiplier` | | | | Fraction of damage on successful save (default: 0.5) |
| `mergeCardMultiDamage` | | | | Merge multi-damage on card |
| `saveDROrder` | | | | Order in which damage reduction is applied |
| `damageCardStyle` | | | | Damage card style |

### Reactions & Actions

| Setting | Full | Semi | Minimal | Notes |
|---------|------|------|---------|-------|
| `ignoreSpellReactionRestriction` | | | | Allow reaction spells without available slots |
| `showReactionChatMessage` | | | | Show reaction chat message |
| `convenientEffectsReaction` | | | | Convenient effects reaction name |

### Saving Throws (Blind Rolls - Array Settings)

| Setting | Full | Semi | Minimal | Notes |
|---------|------|------|---------|-------|
| `rollChecksBlind` | | | | Roll ability checks as blind rolls |
| `rollSavesBlind` | | | | Roll saving throws as blind rolls |
| `rollSkillsBlind` | | | | Roll skill checks as blind rolls |

### Macros & Advanced

| Setting | Full | Semi | Minimal | Notes |
|---------|------|------|---------|-------|
| `allowUseMacro` | | | | Enable macro name field for on-use macros |
| `allowActorUseMacro` | | | | Allow actor-specific use macros |
| `checkSaveText` | | | | Search item description for save type |
| `addFakeDice` | | | | Add fake dice rolls for hidden rolls |
| `paranoidGM` | | | | Paranoid GM mode - extra privacy for GM rolls |
| `skillAbilityCheckAdvantage` | | | | Skills inherit ability check advantage/disadvantage |

### Statistics & Debug

| Setting | Full | Semi | Minimal | Notes |
|---------|------|------|---------|-------|
| `keepRollStats` | | | | Record attack and damage roll data for actors |
| `playerStatsOnly` | | | | Only keep statistics for player owned actors |
| `saveStatsEvery` | | | | Save statistics every N rolls |

### Undo System

| Setting | Full | Semi | Minimal | Notes |
|---------|------|------|---------|-------|
| `undoChatColor` | | | | Delete or recolour undone chat cards |
| `undoWorkflow` | | | | Enable undo workflow functionality |

### Optional Rules (not in wizard)

| Setting | Full | Semi | Minimal | Notes |
|---------|------|------|---------|-------|
| `actionSpecialDurationImmediate` | | | | Expire effects immediately without waiting for damage |
| `activeDefenceModifier` | | | | Active defence DC modifier |
| `activeDefenceShow` | | | | Active defence roll visibility |
| `ActiveDefenceDC` | | | | Show active defence DC in chat card |
| `autoRerollInitiative` | | | | Auto reroll initiative at start of new round |
| `DRAllPerDamageDetail` | | | | DRALL applies per damage detail vs once |
| `maxDRValue` | | | | Maximum damage reduction value |
| `removeHiddenInvis` | | | | Remove hidden/invisible after attacking |
| `vitalityItem` | | | | Item name for vitality system |
| `vitalityDeadCondition` | | | | Condition when vitality reaches 0 |
| `vitalityDeathRequires` | | | | Death requirements for vitality system |

### Miscellaneous

| Setting | Full | Semi | Minimal | Notes |
|---------|------|------|---------|-------|
| `activityNamePrefix` | | | | Prefix midi-qol activities name with "Midi" |
| `enableDDBGL` | | | | Accept rolls from ddb-game-log |
| `fixStickyKeys` | | | | Resolve alt/ctrl/shift stuck 'on' |
| `griddedGridless` | | | | Use square grid for distance in gridless scenes |
| `gridlessFudge` | | | | Fudge factor for gridless distance checks |
| `itemTypeList` | | | | List of item types that can trigger workflows |
| `keyMapping` | | | | Key mapping for advantage/disadvantage/critical/versatile |
| `midiPropertiesTabRole` | | | | Lowest role for midi-qol properties tab access |
| `requireMagical` | | | | Default magical damage requirements |
| `useTemplateRangedTargeting` | | | | Use template for ranged targeting |

### Top-Level Midi Settings (not ConfigSettings)

| Setting | Full | Semi | Minimal | Notes |
|---------|------|------|---------|-------|
| `EnableWorkflow` | | | | Enable automation of rolls (client setting) |
| `PreferredGM` | | | | Preferred GM for socket calls |
| `ReplaceDefaultActivities` | | | | Replace existing activities with midi versions |
| `showGM` (nsaFlag) | | | | GM sees all whispered messages |
| `ForceHideRoll` | | | | Display nothing to non-recipients for private/blind/self-rolls |
| `DragDropTarget` | | | | Allow dragging items onto tokens to attack |
| `AutoRemoveTargets` | | | | Auto un-target at end of turn |
| `DebounceInterval` | | | | Chat message update interval (ms) |
| `Debug` | | | | Debug logging level |
| `SaveToChatCard` | | | | Save workflow state to chat card for reload |
| `UseWeakReferences` | | | | Use WeakReferences for workflows |
| `playerControlsInvisibleTokens` | | | | Allow players to control invisible tokens |
| `pruneChatLog` | | | | Automatically prune chat messages |

---

## Settings COVERED by the Wizard

The wizard covers the following categories across its steps:

### Step 1: Automation Profile
- Profile dropdowns for targeting, check hits, saves, damage, auto-roll, effects

### Step 2: Modules
- Module activation/deactivation recommendations

### Step 3: Attack & Damage Display
- `hideRollDetails`, `dnd5e.attackRollVisibility`, `mergeCardCondensed`, `ghostRolls`
- `rollAlternate`, `highLightCriticalAttackOnly`, `addChatDamageButtons`, `displayBonusRolls`
- `criticalDamage`, `criticalDamageGM`, `coloredBorders`, `highlightSuccess`
- Various chat card display options

### Step 4: Targeting
- `autoTarget`, `rangeTarget`, `requiresTargets`, `checkRange`, `wallsBlockRange`
- `enforceSingleWeaponTarget`, Target Confirmation settings

### Step 5: Check Hits
- `autoCheckHit`, `doReactions`, `gmDoReactions`, `checkFlanking`, `coverCalculation`
- `activeDefence`, `attackPerTarget`, `enforceReactions`, `enforceBonusActions`, `recordAOO`

### Step 6: Saving Throws
- `autoCheckSaves`, `playerRollSaves`, `rollNPCSaves`, `rollNPCLinkedSaves`
- `playerSaveTimeout`, `displaySaveAdvantage`, `dnd5e.challengeVisibility`

### Step 7: Damage Application
- `autoApplyDamage`, `playerDamageCard`, `playerCardDamageDifferent`
- `addChatDamageButtons`, `damageImmunities`, bleeding/dead conditions

### Step 8: Concentration
- `doConcentrationCheck`, `removeConcentration`, `removeConcentrationEffects`
- `singleConcentrationRoll`, `tempHPDamageConcentrationCheck`
- `concentrationIncapacitatedConditionCheck`, `savesBeforeDamage`

### Step 9: Optional Rules
- `checkFlanking`, `nearbyFoe`, `nearbyAllyRanged`, `checkRange`
- `invisAdvantage`, `hiddenAdvantage`, `invisVision`
- `challengeModeArmor`, `incapacitated`, `optionalCritRule`
- `criticalNat20`, `criticalSaves`, `distanceIncludesHeight`

---

**Summary:** The wizard focuses on the most commonly needed settings for typical automation workflows. Sound settings have their own dedicated panel. Advanced/niche settings, statistics, undo system, and certain optional rules are intentionally excluded to keep the wizard focused and approachable.
