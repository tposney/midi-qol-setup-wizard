# midi settings the wizard leaves out

The wizard covers the choices a new world needs; everything else stays in midi's settings, and Apply never changes it (it writes only what was changed in the wizard). Checked against midi-qol-dnd6 14.6.9 `ConfigSettings` (2026-11-09).

| Group | Settings |
|---|---|
| Damage tuning | `damageImmunityMultiplier`, `damageResistanceMultiplier`, `damageVulnerabilityMultiplier`, `defaultSaveMult`, `saveDROrder`, `singleDamageCalculation`, `requireMagical`, optional `maxDRValue` |
| Templates | `autoRemoveTemplate`, `autoRemoveInstantaneousTemplate`, `constrainTemplatePlacement`, `templateSnapping`, optional `templateOriginHeight` |
| Gridless and height | `griddedGridless`, `gridlessFudge`, optional `visionTestHeight`, `surfaceOcclusion` |
| Active Defence tuning | optional `activeDefenceModifier`, `activeDefenceShow`, `activeDefenceDC` (the wizard only switches Active Defence on) |
| Flanking display | optional `showFlankingHighlight` |
| Vitality | optional `vitalityItem`, `vitalityDeadCondition`, `vitalityDeathRequires` |
| Other rules | optional `actionSpecialDurationImmediate`, `autoRerollInitiative`, `mountedUseMountSpace`; `ignoreSpellReactionRestriction`, `concentrationAutomation`, `activationAutomation` |
| Blind rolls | `rollChecksBlind`, `rollSavesBlind`, `rollSkillsBlind`, `blindRollDisplay` |
| Workflow behaviour | `autoCompleteWorkflow`, `playerWaitGM`, `playerWaitShowPlayers`, `paranoidGM`, `undoWorkflow`, `undoChatColor`, `defaultOtherActivity` |
| Cards and sheets | `mergeCardMulti`, `addFakeDice`, `showReactionChatMessage`, `addSheetButtons`, `activityNamePrefix`, `midiPropertiesTabRole`, `itemTypeList`, `hideNPCNames` |
| Rules text | `rulesTextFill`, `rulesTextCompendium` |
| Macros | `allowUseMacro`, `allowActorUseMacro` |
| Condition Editor | `conditionEditorEnabled` |
| Statistics | `keepRollStats`, `saveStatsEvery`, `playerStatsOnly` |
| Sounds | `useCustomSounds` and the sound panel |
| Module settings (Configure Settings) | `ChatCardUpdates`, `ReplaceDefaultActivities`, `DragDropTarget`, the debug, macro and token document set settings |

To check for new midi settings, compare the `ConfigSettings` class in `midi-qol-dnd6/src/module/settings.ts` (top-level fields and `optionalRules`) with the keys in `scripts/setting-definitions.js`.
