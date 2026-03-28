/**
 * Setting definitions for expert mode - uses midi-qol localization keys
 * Options are defined as objects { value: localizationKey } for use with Foundry's selectOptions helper
 */

/**
 * Helper to convert array of keys to options object with label and hint.
 * The hint key is "prefix.expandedHints.key" — if no translation exists for the hint,
 * midiSelectOptions will omit the tooltip automatically.
 * @param {string} prefix - Localization key prefix
 * @param {string[]} keys - Array of option keys
 * @returns {Object} Options object { key: { label: "prefix.key", hint: "prefix.expandedHints.key" } }
 */
function keysToOptions(prefix, keys) {
  return Object.fromEntries(keys.map(key => [key, {
    label: `${prefix}.${key}`,
    hint: `${prefix}.expandedHints.${key}`
  }]));
}

export const SETTING_DEFINITIONS = {
  // ============================================
  // Player Settings
  // ============================================
  autoRollAttack: { type: "boolean", label: "midi-qol.AutoRollAttack.Name" },
  autoFastForward: {
    type: "multi-select",
    label: "midi-qol-setup-wizard.PlayerFastForward",
    options: {
      attack: "midi-qol.fastForwardOptions.attack",
      damage: "midi-qol.fastForwardOptions.damage",
      check: "midi-qol.fastForwardOptions.check",
      save: "midi-qol.fastForwardOptions.save",
      skill: "midi-qol.fastForwardOptions.skill",
      tool: "midi-qol.fastForwardOptions.tool"
    }
  },
  autoRollDamage: {
    type: "select",
    label: "midi-qol.AutoRollDamage.Name",
    options: keysToOptions("midi-qol.autoRollDamageOptions", ["none", "always", "saveOnly", "onHit"])
  },

  // ============================================
  // Check Hit/Save Settings
  // ============================================
  autoCheckHit: {
    type: "select",
    label: "midi-qol.AutoCheckHit.Name",
    options: keysToOptions("midi-qol.autoCheckHitOptions", ["none", "all", "whisper", "gmOnly"])
  },

  // ============================================
  // GM Settings
  // ============================================
  gmAutoAttack: { type: "boolean", label: "midi-qol.AutoAttack.Name" },
  gmAutoFastForward: {
    type: "multi-select",
    label: "midi-qol-setup-wizard.GMFastForward",
    options: {
      attack: "midi-qol.fastForwardOptions.attack",
      damage: "midi-qol.fastForwardOptions.damage",
      check: "midi-qol.fastForwardOptions.check",
      save: "midi-qol.fastForwardOptions.save",
      skill: "midi-qol.fastForwardOptions.skill",
      tool: "midi-qol.fastForwardOptions.tool"
    }
  },
  gmAutoDamage: {
    type: "select",
    label: "midi-qol.AutoDamage.Name",
    options: keysToOptions("midi-qol.autoRollDamageOptions", ["none", "always", "saveOnly", "onHit"])
  },
  preferredGM: {
    type: "select",
    label: "midi-qol.PreferredGM.Name",
    isDynamicGMList: true
  },

  // ============================================
  // Damage Application
  // ============================================
  autoApplyDamage: {
    type: "select",
    label: "midi-qol.AutoApplyDamage.Name",
    options: keysToOptions("midi-qol.autoApplyDamageOptions", [
      "none", "noCard", "noCardMisses", "yes", "yesCard", "yesCardMisses", "yesCardNPC"
    ])
  },
  averageDamage: {
    type: "select",
    label: "midi-qol.AverageDamage.Name",
    options: keysToOptions("midi-qol.AverageDamageOptions", ["none", "npc", "character", "all"])
  },
  rollOtherDamage: {
    type: "select",
    label: "midi-qol.RollOtherDamage.Name",
    options: keysToOptions("midi-qol.RollOtherDamageOptions", ["none", "always", "condition", "ifSave"])
  },
  damageImmunities: {
    type: "select",
    label: "midi-qol.DamageImmunities.Name",
    options: keysToOptions("midi-qol.damageImmunitiesOptions", ["none", "immunityDefault", "immunityPhysical"])
  },

  // ============================================
  // Targeting
  // ============================================
  autoTarget: {
    type: "select",
    label: "midi-qol.AutoTarget.Name",
    options: keysToOptions("midi-qol.autoTargetOptions", [
      "none", "always", "alwaysIgnoreIncapacitated", "alwaysIgnoreDefeated",
      "wallsBlock", "wallsBlockIgnoreIncapacitated", "wallsBlockIgnoreDefeated", "walledtemplates"
    ])
  },
  rangeTarget: {
    type: "select",
    label: "midi-qol.RangeTarget.Name",
    options: keysToOptions("midi-qol.rangeTargetOptions", [
      "none", "always", "alwaysIgnoreIncapacitated", "alwaysIgnoreDefeated",
      "wallsBlock", "wallsBlockIgnoreIncapacitated", "wallsBlockIgnoreDefeated"
    ])
  },
  requiresTargets: {
    type: "select",
    label: "midi-qol.RequiresTargets.Name",
    options: keysToOptions("midi-qol.requiresTargetsOptions", ["none", "combat", "tokens", "always"])
  },
  enforceSingleWeaponTarget: { type: "boolean", label: "midi-qol.EnforceSingleWeaponTarget.Name" },

  // ============================================
  // Saving Throws
  // ============================================
  autoCheckSaves: {
    type: "select",
    label: "midi-qol.AutoCheckSaves.Name",
    options: keysToOptions("midi-qol.autoCheckSavesOptions", ["none", "allNoRoll", "all", "allShow", "whisper", "gmOnly"])
  },
  playerRollSaves: {
    type: "select",
    label: "midi-qol.PlayerRollSaves.Name",
    options: keysToOptions("midi-qol.playerRollSavesOptions", [
      "none", "nonePublic", "noneDialogPublic", "noneDialogPrivate", "noneDialogSelf", "noneDialogBlind", "chat", "mtb", "ftb", "rer"
    ])
  },
  rollNPCSaves: {
    type: "select",
    label: "midi-qol.rollNPCSaves.Name",
    options: keysToOptions("midi-qol.rollNPCSavesOptions", ["none", "auto", "autoDialog", "mtb", "ftb", "rer"])
  },
  rollNPCLinkedSaves: {
    type: "select",
    label: "midi-qol.rollNPCLinkedSaves.Name",
    options: keysToOptions("midi-qol.rollNPCSavesOptions", ["none", "auto", "autoDialog", "mtb", "ftb", "rer"])
  },
  playerSaveTimeout: { type: "number", label: "midi-qol.PlayerSaveTimeout.Name", default: 30 },

  // ============================================
  // Roll Display
  // ============================================
  hideRollDetails: {
    type: "select",
    label: "midi-qol.HideRollDetails.Name",
    options: keysToOptions("midi-qol.hideRollDetailsOptions", [
      "none", "detailsDSN", "details", "d20Only", "hitDamage", "hitCriticalDamage", "attackTotalOnly", "d20AttackOnly", "all"
    ])
  },
  playerDamageCard: {
    type: "select",
    label: "midi-qol.PlayerDamageCard.Name",
    options: keysToOptions("midi-qol.playerDamageCardOptions", [
      "none", "playerresults", "playerbuttons", "npcplayerresults", "npcplayerbuttons"
    ])
  },
  playerCardDamageDifferent: {
    type: "boolean",
    label: "midi-qol-setup-wizard.PlayerCardDamageDifferent"
  },
  addChatDamageButtons: {
    type: "select",
    label: "midi-qol.AddChatDamageButtons.Name",
    options: keysToOptions("midi-qol.AddChatDamageButtonsOptions", ["none", "gm", "pc", "both"])
  },
  rollAlternate: {
    type: "select",
    label: "midi-qol.RollAlternate.Name",
    options: keysToOptions("midi-qol.RollAlternateOptions", ["off", "formula", "adv", "formulaadv"])
  },
  ghostRolls: { type: "boolean", label: "midi-qol.GhostRolls.Name" },
  highlightSuccess: { type: "boolean", label: "midi-qol.HighlightSuccess.Name" },
  mergeCardCondensed: { type: "boolean", label: "midi-qol.MergeCardCondensed.Name" },
  displaySaveAdvantage: { type: "boolean", label: "midi-qol.DisplaySaveAdvantage.Name" },
  displayBonusRolls: { type: "boolean", label: "midi-qol.DisplayBonusRolls.Name" },
  highLightCriticalAttackOnly: { type: "boolean", label: "midi-qol.HighLightCriticalAttackOnly.Name" },
  collapsibleTargets: { type: "boolean", label: "midi-qol.CollapsibleTargets.Name" },
  displayProperties: { type: "boolean", label: "midi-qol.DisplayProperties.Name" },
  gmAttackDamageCards: { type: "boolean", label: "midi-qol.GMAttackDamageCards.Name" },
  gmHide3dDice: { type: "boolean", label: "midi-qol.GMHide3dDice.Name" },
  gmRemoveButtons: {
    type: "select",
    label: "midi-qol.GMRemoveButtons.Name",
    options: keysToOptions("midi-qol.removeButtonsOptions", ["off", "attack", "damage", "all", "everything"])
  },
  removeButtons: {
    type: "select",
    label: "midi-qol.RemoveButtons.Name",
    options: keysToOptions("midi-qol.removeButtonsOptions", ["off", "attack", "damage", "all", "everything"])
  },
  showDSN: { type: "boolean", label: "midi-qol.ShowDSN.Name" },
  showFastForward: { type: "boolean", label: "midi-qol.ShowFastForward.Name" },
  showItemDetails: {
    type: "select",
    label: "midi-qol.ShowItemDetails.Name",
    options: keysToOptions("midi-qol.showItemDetailsOptions", ["none", "cardOnly", "pc", "all"])
  },
  usePlayerPortrait: { type: "boolean", label: "midi-qol.UsePlayerPortrait.Name" },
  useTokenNames: { type: "boolean", label: "midi-qol.UseTokenNames.Name" },
  attackPerTarget: { type: "boolean", label: "midi-qol.AttackPerTarget.Name" },
  mergeCardMulti: { type: "boolean", label: "midi-qol.MergeCardMulti.Name" },
  confirmAttackDamage: {
    type: "select",
    label: "midi-qol.ConfirmAttackDamage.Name",
    options: keysToOptions("midi-qol.ConfirmAttackDamageOptions", ["none", "gmOnly", "GMPlayer"])
  },

  // ============================================
  // Critical Damage (now in configSettings)
  // ============================================
  criticalDamage: {
    type: "select",
    label: "midi-qol.CriticalDamage.Name",
    options: keysToOptions("midi-qol.CriticalDamageChoices", [
      "default", "maxDamage", "maxCrit", "maxCritRoll", "maxAll", "doubleDice", "explode",
      "maxDamageExplode", "explodeCharacter", "explodeNPC", "baseDamage", "maxBaseRollCrit", "bestOfTwo"
    ]),
    excludeFromCustomCheck: true
  },
  criticalDamageGM: {
    type: "select",
    label: "midi-qol.CriticalDamageGM.Name",
    options: keysToOptions("midi-qol.CriticalDamageChoices", [
      "default", "maxDamage", "maxCrit", "maxCritRoll", "maxAll", "doubleDice", "explode",
      "maxDamageExplode", "explodeCharacter", "explodeNPC", "baseDamage", "maxBaseRollCrit", "bestOfTwo"
    ]),
    excludeFromCustomCheck: true
  },
  coloredBorders: {
    type: "select",
    label: "midi-qol.ColoredBorders.Name",
    options: keysToOptions("midi-qol.ColoredBordersOptions", [
      "none", "borders", "borderNamesText", "borderNamesBackground"
    ])
  },

  // ============================================
  // Ammunition & Resources
  // ============================================
  checkTwoHanded: { type: "boolean", label: "midi-qol.CheckTwoHanded.Name" },
  chooseAmmunition: { type: "boolean", label: "midi-qol-setup-wizard.ChooseAmmunition" },
  confirmAmmunition: { type: "boolean", labelPrefix: "midi-qol-setup-wizard.PrefixPlayer", label: "midi-qol.ConfirmAmmunition.Name" },
  gmConfirmAmmunition: { type: "boolean", labelPrefix: "midi-qol-setup-wizard.PrefixGM", label: "midi-qol.ConfirmAmmunition.Name" },
  consumeResource: {
    type: "select",
    labelPrefix: "midi-qol-setup-wizard.PrefixPlayer",
    label: "midi-qol.ConsumeResource.Name",
    options: keysToOptions("midi-qol.ConsumeResourceOptions", ["none", "spell", "item", "both"])
  },
  gmConsumeResource: {
    type: "select",
    labelPrefix: "midi-qol-setup-wizard.PrefixGM",
    label: "midi-qol.ConsumeResource.Name",
    options: keysToOptions("midi-qol.ConsumeResourceOptions", ["none", "spell", "item", "both"])
  },
  playerRequireAmmunition: { type: "boolean", labelPrefix: "midi-qol-setup-wizard.PrefixPlayer", label: "midi-qol.RequireAmmunition.Name" },
  gmRequireAmmunition: { type: "boolean", labelPrefix: "midi-qol-setup-wizard.PrefixGM", label: "midi-qol.RequireAmmunition.Name" },

  // ============================================
  // Concentration
  // ============================================
  removeConcentration: { type: "boolean", label: "midi-qol.RemoveConcentration.Name" },
  singleConcentrationRoll: { type: "boolean", label: "midi-qol.SingleConcentrationRoll.Name" },
  doConcentrationCheck: {
    type: "select",
    label: "midi-qol.DoConcentrationCheck.Name",
    options: keysToOptions("midi-qol.DoConcentrationCheckOptions", ["none", "chatOnly", "chat", "item"])
  },
  removeConcentrationEffects: {
    type: "select",
    label: "midi-qol.RemoveConcentrationEffects.Name",
    options: keysToOptions("midi-qol.RemoveConcentrationEffectsOptions", ["none", "effects", "effectsTemplates"])
  },
  tempHPDamageConcentrationCheck: { type: "boolean", label: "midi-qol.TempHPDamageConcentrationCheck.Name" },
  concentrationIncapacitatedConditionCheck: { type: "boolean", label: "midi-qol.ConcentrationIncapacitatedConditionCheck.Name" },
  savesBeforeDamage: { type: "boolean", label: "midi-qol.SavesBeforeDamage.Name" },

  // ============================================
  // Effects
  // ============================================
  autoItemEffects: {
    type: "select",
    label: "midi-qol.AutoEffects.Name",
    options: keysToOptions("midi-qol.AutoEffectsOptions", ["off", "applyNoButton", "applyRemove", "applyLeave"])
  },
  autoCEEffects: {
    type: "select",
    label: "midi-qol.AutoCEEffects.Name",
    options: keysToOptions("midi-qol.AutoCEEffectsOptions", ["none", "itempri", "cepri", "both"])
  },

  // ============================================
  // Reactions
  // ============================================
  doReactions: {
    type: "select",
    label: "midi-qol.DoReactions.Name",
    options: keysToOptions("midi-qol.DoReactionsOptions", ["all", "allMI", "none"])
  },
  gmDoReactions: {
    type: "select",
    label: "midi-qol.GMDoReactions.Name",
    options: keysToOptions("midi-qol.GMDoReactionsOptions", ["all", "allMI", "none"])
  },
  enforceReactions: {
    type: "select",
    label: "midi-qol.EnforceReactions.Name",
    options: keysToOptions("midi-qol.EnforceReactionsOptions", ["none", "displayOnly", "character", "all"])
  },
  enforceBonusActions: {
    type: "select",
    label: "midi-qol.EnforceBonusActions.Name",
    options: keysToOptions("midi-qol.EnforceReactionsOptions", ["none", "displayOnly", "character", "all"])
  },
  recordAOO: {
    type: "select",
    label: "midi-qol.RecordAOO.Name",
    options: keysToOptions("midi-qol.RecordAOOOptions", ["none", "character", "all"])
  },
  reactionTimeout: { type: "number", label: "midi-qol.ReactionTimeout.Name" },
  showReactionAttackRoll: {
    type: "select",
    label: "midi-qol.ShowReactionAttackRoll.Name",
    options: keysToOptions("midi-qol.ShowReactionAttackRollOptions", ["none", "d20", "all", "allCrit"])
  },

  // ============================================
  // Bleeding/Dead Settings
  // ============================================
  addWounded: { type: "number", label: "midi-qol.AddWounded.Name" },
  addWoundedStyle: {
    type: "select",
    label: "midi-qol-setup-wizard.AddWoundedStyle",
    options: keysToOptions("midi-qol.AddDeadOptions", ["none", "overlay", "normal"])
  },
  midiWoundedCondition: {
    type: "select",
    label: "midi-qol-setup-wizard.MidiWoundedCondition",
    isDynamicCondition: true // Will be populated from CONFIG.statusEffects
  },
  midiDeadCondition: {
    type: "select",
    label: "midi-qol-setup-wizard.MidiDeadCondition",
    isDynamicCondition: true
  },
  midiUnconsciousCondition: {
    type: "select",
    label: "midi-qol-setup-wizard.MidiUnconsciousCondition",
    isDynamicCondition: true
  },
  addDead: {
    type: "select",
    label: "midi-qol.AddDead.Name",
    options: keysToOptions("midi-qol.AddDeadOptions", ["none", "overlay", "normal"])
  },
  markPlayerDefeated: { type: "boolean", label: "midi-qol-setup-wizard.MarkPlayerDefeated" },
  markNonPlayerDefeated: { type: "boolean", label: "midi-qol-setup-wizard.MarkNPCDefeated" },

  // ============================================
  // Optional Rules
  // ============================================
  optionalRulesEnabled: { type: "boolean", label: "midi-qol.OptionalRules.Name" },
  checkFlanking: {
    type: "select",
    label: "midi-qol.CheckFlanking.Name",
    options: keysToOptions("midi-qol.CheckFlankingOptions", [
      "off", "advonly", "ceonly", "midiFlanking", "ceflanked", "midiFlanked", "ceflankedNoconga", "midiFlankedNoConga"
    ]),
    isOptionalRule: true
  },
  flankingBonus: {
    type: "select",
    label: "midi-qol.FlankingBonus.Name",
    options: {
      advantage: { label: "midi-qol.FlankingBonusOptions.advantage" },
      1: { label: "midi-qol.FlankingBonusOptions.1" },
      2: { label: "midi-qol.FlankingBonusOptions.2" },
      3: { label: "midi-qol.FlankingBonusOptions.3" },
      4: { label: "midi-qol.FlankingBonusOptions.4" },
      5: { label: "midi-qol.FlankingBonusOptions.5" }
    },
    isOptionalRule: true
  },
  coverCalculation: {
    type: "select",
    label: "midi-qol.CoverCalculation.Name",
    options: keysToOptions("midi-qol.CoverCalculationOptions", [
      "none", "simbuls-cover-calculator", "simplecover5e", "levelsautocover", "tokencover"
    ]),
    isOptionalRule: true
  },
  challengeModeArmor: {
    type: "select",
    label: "midi-qol.ChallengeModeArmor.Name",
    options: keysToOptions("midi-qol.ChallengeModeArmorOptions", ["none", "challenge", "scale", "scaleNoAR"]),
    isOptionalRule: true
  },
  checkRange: {
    type: "select",
    label: "midi-qol.CheckRange.Name",
    options: keysToOptions("midi-qol.CheckRangeOptions", ["none", "longfail", "longdisadv"]),
    isOptionalRule: true
  },
  nearbyFoe: { type: "number", label: "midi-qol.NearbyFoe.Name", isOptionalRule: true },
  nearbyAllyRanged: { type: "number", label: "midi-qol.NearbyAllyRanged.Name", isOptionalRule: true },
  wallsBlockRange: {
    type: "select",
    label: "midi-qol.WallsBlockRange.Name",
    options: keysToOptions("midi-qol.WallsBlockRangeOptionsNew", [
      "none", "center", "centerLevels", "levelsautocover", "simbuls-cover-calculator", "tokencover", "simplecover5e"
    ]),
    isOptionalRule: true
  },
  invisAdvantage: {
    type: "select",
    label: "midi-qol.InvisAdvantage.Name",
    options: keysToOptions("midi-qol.InvisAdvantageOptions", ["none", "RAW2014", "RAW2024", "vision"]),
    isOptionalRule: true
  },
  hiddenAdvantage: {
    type: "select",
    label: "midi-qol.HiddenAdvantage.Name",
    options: keysToOptions("midi-qol.HiddenAdvantageOptions", ["none", "effect", "perceptive"]),
    isOptionalRule: true
  },
  invisVision: { type: "boolean", label: "midi-qol.InvisVision.Name", isOptionalRule: true },
  incapacitated: {
    type: "select",
    label: "midi-qol.Incapacitated.Name",
    options: keysToOptions("midi-qol.IncapacitatedOptions", ["nothing", "enforce", "warn"]),
    isOptionalRule: true
  },
  optionalCritRule: { type: "number", label: "midi-qol.OptionalCritRule.Name", isOptionalRule: true },
  criticalNat20: { type: "boolean", label: "midi-qol.CriticalNat20.Name", isOptionalRule: true },
  criticalSaves: { type: "boolean", label: "midi-qol.CriticalSaves.Name", isOptionalRule: true },
  distanceIncludesHeight: { type: "boolean", label: "midi-qol.DistanceIncludesHeight.Name", isOptionalRule: true },
  distanceMeasurement: {
    type: "select",
    label: "midi-qol.DistanceMeasurement.Name",
    options: keysToOptions("midi-qol.DistanceMeasurementOptions", ["default", "center", "perimeter"]),
    isOptionalRule: true
  },
  activeDefence: { type: "boolean", label: "midi-qol.ActiveDefence.Name", isOptionalRule: true },

  // ============================================
  // Summons & Transformations
  // ============================================
  autoRemoveSummonedCreature: { type: "boolean", label: "midi-qol-setup-wizard.AutoRemoveSummonedCreature" },
  autoUndoTransformations: { type: "boolean", label: "midi-qol.AutoUndoTransformations.Name" },

  // ============================================
  // Workflow Timing
  // ============================================
  waitForDamageApplication: { type: "boolean", label: "midi-qol.WaitForDamageApplication.Name" },

  // ============================================
  // dnd5e System Settings
  // ============================================
  "dnd5e.challengeVisibility": {
    type: "select",
    label: "midi-qol-setup-wizard.dnd5e.challengeVisibility.Name",
    options: keysToOptions("midi-qol-setup-wizard.dnd5e.challengeVisibilityOptions", ["all", "player", "none"]),
    isDnd5eSetting: true,
    excludeFromCustomCheck: true
  },
  "dnd5e.attackRollVisibility": {
    type: "select",
    label: "midi-qol-setup-wizard.dnd5e.attackRollVisibility.Name",
    options: keysToOptions("midi-qol-setup-wizard.dnd5e.attackRollVisibilityOptions", ["all", "hideAC", "none"]),
    isDnd5eSetting: true
  }
};
