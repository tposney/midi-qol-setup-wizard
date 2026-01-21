# ConfigSettings NOT Settable from the Wizard

## Sound Settings (Separate Sound Config Panel - intentionally excluded)
- `criticalSound` - Sound to play on critical hits (default: "")
- `customSoundsPlaylist` - Custom sounds playlist (default: "none")
- `diceSound` - Sound to play for dice rolls (default: "")
- `fumbleSound` - Sound to play on fumbles (default: "")
- `itemUseSound` - Sound to play when using items (default: "")
- `potionUseSound` - Sound to play when using potions (default: "")
- `spellHitSound` - Sound to play when spell hits (default: "")
- `spellUseSound` - Sound to play when casting spells (default: "")
- `spellUseSoundRanged` - Sound to play when casting ranged spells (default: "")
- `useCustomSounds` - If set will override system sounds. Configure sounds from the 'Configure Midi Custom Sounds' Application (default: true)
- `weaponHitSound` - Sound to play when weapon hits (default: "")
- `weaponUseSound` - Sound to play when using weapons (default: "")
- `weaponUseSoundRanged` - Sound to play when using ranged weapons (default: "")

## Workflow & Automation
- `activationAutomation` - Automatically activate activities with short/long rest or encounter start or turn start/end activation costs (default: "chat")
- `autoCompleteWorkflow` - Workflows will be marked as complete if rolled before completion, no extra rolls will be performed (default: true)
- `autoRemoveTemplate` - Auto-remove templates after use (default: true)
- `autoRemoveInstantaneousTemplate` - Templates placed by an item with duration instantaneous are removed at the end of the item roll (default: false)

## Damage & Multipliers
- `damageCardStyle` - Damage card style (default: "flexbox")
- `damageImmunityMultiplier` - Multiplier for damage immunity (default: 0.0)
- `damageResistanceMultiplier` - Multiplier for damage resistance (default: 0.5)
- `damageVulnerabilityMultiplier` - Multiplier for damage vulnerability (default: 2)
- `defaultSaveMultiplier` - If there are no other modifiers a saving throw will do this fraction of the damage of the original attack (default: 0.5)
- `mergeCardMultiDamage` - Merge multi-damage on card (default: false)
- `saveDROrder` - Order in which damage reduction is applied. dm.midi is midi specific damage reduction, dm is dnd5e damage reduction (default: "DRSaveDr")

## Reactions & Actions
- `ignoreSpellReactionRestriction` - Do not require available spell slots or preparation when choosing reaction spells (default: false)
- `showReactionChatMessage` - Show reaction chat message (default: false)
- `convenientEffectsReaction` - Convenient effects reaction name (default: "Reaction")

## Saving Throws (Blind Rolls - Array Settings)
- `rollChecksBlind` - Roll ability checks as blind rolls (default: [])
- `rollSavesBlind` - Roll saving throws as blind rolls (default: [])
- `rollSkillsBlind` - Roll skill checks as blind rolls (default: [])

## Macros & Advanced
- `allowUseMacro` - When enabled adds a macro name field which will be called on use (default: false)
- `allowActorUseMacro` - Allow actor-specific use macros (default: false)
- `checkSaveText` - Search item description for save type - 'half as much damage' and if present spell does 1/2 damage on save. If unchecked assume a save does default save modifier damage (default: false)
- `addFakeDice` - Add fake dice rolls for hidden rolls (default: false)
- `paranoidGM` - Paranoid GM mode - extra privacy for GM rolls (default: false)
- `skillAbilityCheckAdvantage` - If an actor has advantage/disadvantage on ability checks, skills based on that ability also have advantage/disadvantage (default: true)

## Statistics & Debug
- `keepRollStats` - Record attack and damage roll data for actors (default: false)
- `playerStatsOnly` - Only keep statistics for player owned actors (default: false)
- `saveStatsEvery` - Save statistics every N rolls. Each attack and damage counts as a roll. Suggest 10-20 or greater (default: 20)

## Undo System
- `undoChatColor` - Delete means remove the chat card on undo. Otherwise, the undone chats are recoloured (default: "Delete")
- `undoWorkflow` - Enable undo workflow functionality (default: false)

## Miscellaneous
- `activityNamePrefix` - Prefix midi-qol activities name with Midi. Change requires reload (default: true)
- `enableDDBGL` - Accept attack/damage/saving throws from ddb-game-log to trigger midi workflows in foundry (default: false)
- `fixStickyKeys` - If set midi will attempt to resolve alt/ctrl/shift being stuck 'on' (default: true)
- `griddedGridless` - If set midi will use the square grid for all distance calculations in gridless scenes (default: false)
- `gridlessFudge` - Subtract the fudge factor from the measured distance when checking range. Specified in grid scale units (ft/m) (default: 0)
- `itemTypeList` - List of item types that can trigger workflows (default: undefined)
- `keyMapping` - Key mapping for advantage/disadvantage/critical/versatile (default: defaultKeyMapping)
- `midiPropertiesTabRole` - Lowest user role than can access an Item's midi-qol properties tab. Requires reload on change (default: CONST.USER_ROLES.PLAYER)
- `requireMagical` - Off: non-weapons do magical damage by default. Non Spell: only spells do magical damage by default. All: no item does magical damage by default (default: "off")
- `useTemplateRangedTargeting` - Use template for ranged targeting (default: false)

## Optional Rules (not in wizard)
- `actionSpecialDurationImmediate` - Don't wait for damage roll before expiring attack/hit/action special duration effects (default: false)
- `activeDefenceModifier` - The active defence DC will be attack bonus + (22 - this modifier). Suggested values are 12, 10 or 0 (default: 12)
- `activeDefenceShow` - If set to 'Self Roll' the roll will be hidden from the GM regardless of other settings (default: "selfroll")
- `ActiveDefenceDC` - If set the active defence DC will be shown in the chat card (default: true)
- `autoRerollInitiative` - Auto reroll initiative for all combatants at the start of a new round. Warning: can break round/turn effect expiry (default: false)
- `DRAllPerDamageDetail` - Unchecked means DRALL applies just once to the total damage (default: true)
- `maxDRValue` - Maximum damage reduction value (default: false)
- `removeHiddenInvis` - Remove hidden/invisible status after making an attack (default: true)
- `vitalityItem` - Set to the exact name of an item with uses (case-sensitive). Damage applied to a target with 0 HP reduces the item's uses. When the item's uses reach 0 the target is dead (default: "")
- `vitalityDeadCondition` - The condition to apply when vitality reaches 0. Defaults to 'Dead' (default: "dead")
- `vitalityDeathRequires` - What conditions are required for death when using vitality. 'Vitality Only' means death when vitality=0. 'Vitality and HP' means death only when both vitality=0 AND HP=0 (default: "vitalityOnly")

## Top-Level Midi Settings (not ConfigSettings)
- `EnableWorkflow` - If enabled automation of rolls can be configured in the Workflow Settings panel (client setting) (default: true)
- `PreferredGM` - Preferred GM for socket calls. If 'none' the first gm on the current scene will be used (default: "")
- `ReplaceDefaultActivities` - Any existing activities (Attack, Damage, Save, Check, Utility) will instead use the midi versions. Required to automate SRD items (default: true)
- `showGM` (nsaFlag) - GM sees all whispered messages sent even if the game settings say the GM won't see them (default: false)
- `ForceHideRoll` - Display nothing to non-recipients for private/blind/self-rolls (default: true)
- `DragDropTarget` - Allow dragging an item onto a token to attack it (default: false)
- `AutoRemoveTargets` - At the end of your turn choose which targets to automatically un-target (default: "dead")
- `DebounceInterval` - Chat message updates will only happen this often (ms) (default: 0)
- `Debug` - Set to None unless you want to fill up the console log. All enables CONFIG.hooks.debug (default: "None")
- `SaveToChatCard` - Save the workflow state to the chat card so it can be restored on reload (default: false)
- `UseWeakReferences` - Use WeakReferences to store workflows - should save some memory (requires SaveToChatCard) (default: false)
- `playerControlsInvisibleTokens` - Allow players to control invisible tokens (Experimental) (default: false)
- `pruneChatLog` - Automatically prune chat messages to limit those in memory (default: true)

---

**Summary:** Approximately 80+ settings from ConfigSettings are not directly settable from the wizard. Many of these fall into categories that are intentionally excluded (sound settings have their own panel), are advanced/niche settings, or are internal/deprecated. The wizard focuses on the most commonly needed settings for typical automation workflows.
