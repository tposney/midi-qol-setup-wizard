/**
 * Setting definitions for expert mode - uses midi-qol localization keys
 * Options are defined as [value, localizationKey] pairs
 */
export const SETTING_DEFINITIONS = {
  // Player settings
  autoRollAttack: { type: "boolean", label: "midi-qol.AutoRollAttack.Name" },
  autoFastForward: {
    type: "select",
    label: "midi-qol.AutoFastForward.Name",
    options: [
      ["off", "midi-qol.clickOptions.off"],
      ["attack", "midi-qol.clickOptions.attack"],
      ["damage", "midi-qol.clickOptions.damage"],
      ["all", "midi-qol.clickOptions.all"]
    ]
  },
  autoRollDamage: {
    type: "select",
    label: "midi-qol.AutoRollDamage.Name",
    options: [
      ["none", "midi-qol.autoRollDamageOptions.none"],
      ["onHit", "midi-qol.autoRollDamageOptions.onHit"],
      ["always", "midi-qol.autoRollDamageOptions.always"]
    ]
  },
  // Check hit/save settings
  autoCheckHit: {
    type: "select",
    label: "midi-qol.AutoCheckHit.Name",
    options: [
      ["none", "midi-qol.autoCheckHitOptions.none"],
      ["all", "midi-qol.autoCheckHitOptions.all"],
      ["whisper", "midi-qol.autoCheckHitOptions.whisper"],
      ["gmOnly", "midi-qol.autoCheckHitOptions.gmOnly"]
    ]
  },
  // GM settings
  gmAutoAttack: { type: "boolean", label: "midi-qol.AutoAttack.Name" },
  gmAutoFastForwardAttack: { type: "boolean", label: "midi-qol.AutoFastForwardAttack.Name" },
  gmAutoDamage: {
    type: "select",
    label: "midi-qol.AutoDamage.Name",
    options: [
      ["none", "midi-qol.autoRollDamageOptions.none"],
      ["onHit", "midi-qol.autoRollDamageOptions.onHit"],
      ["always", "midi-qol.autoRollDamageOptions.always"]
    ]
  },
  gmAutoFastForwardDamage: { type: "boolean", label: "midi-qol.AutoFastForwardDamage.Name" },
  autoFastForwardAbilityRolls: { type: "boolean", label: "midi-qol.AutoFastForwardAbilityRolls.Name", isMidiTopLevel: true },
  // Damage application
  autoApplyDamage: {
    type: "select",
    label: "midi-qol.AutoApplyDamage.Name",
    options: [
      ["no", "midi-qol.autoApplyDamageOptions.none"],
      ["noCard", "midi-qol.autoApplyDamageOptions.noCard"],
      ["yesCard", "midi-qol.autoApplyDamageOptions.yesCard"],
      ["yesCardNPC", "midi-qol.autoApplyDamageOptions.yesCardNPC"]
    ]
  },
  rollOtherDamage: {
    type: "select",
    label: "midi-qol.RollOtherDamage.Name",
    options: [
      ["none", "midi-qol.RollOtherDamageOptions.none"],
      ["always", "midi-qol.RollOtherDamageOptions.always"],
      ["condition", "midi-qol.RollOtherDamageOptions.condition"],
      ["ifSave", "midi-qol.RollOtherDamageOptions.ifSave"]
    ]
  },
  damageImmunities: {
    type: "select",
    label: "midi-qol.DamageImmunities.Name",
    options: [
      ["none", "midi-qol.damageImmunitiesOptions.none"],
      ["immunityDefault", "midi-qol.damageImmunitiesOptions.immunityDefault"],
      ["immunityPhysical", "midi-qol.damageImmunitiesOptions.immunityPhysical"]
    ]
  },
  autoTarget: {
    type: "select",
    label: "midi-qol.AutoTarget.Name",
    options: [
      ["none", "midi-qol.autoTargetOptions.none"],
      ["wallsBlock", "midi-qol.autoTargetOptions.wallsBlock"],
      ["wallsBlockIgnoreDefeated", "midi-qol.autoTargetOptions.wallsBlockIgnoreDefeated"]
    ]
  },
  rangeTarget: {
    type: "select",
    label: "midi-qol.RangeTarget.Name",
    options: [
      ["none", "midi-qol.rangeTargetOptions.none"],
      ["always", "midi-qol.rangeTargetOptions.always"],
      ["alwaysIgnoreDefeated", "midi-qol.rangeTargetOptions.alwaysIgnoreDefeated"]
    ]
  },
  requiresTargets: {
    type: "select",
    label: "midi-qol.RequiresTargets.Name",
    options: [
      ["none", "midi-qol.requiresTargetsOptions.none"],
      ["combat", "midi-qol.requiresTargetsOptions.combat"],
      ["tokens", "midi-qol.requiresTargetsOptions.tokens"],
      ["always", "midi-qol.requiresTargetsOptions.always"]
    ]
  },
  autoCheckSaves: {
    type: "select",
    label: "midi-qol.AutoCheckSaves.Name",
    options: [
      ["none", "midi-qol.autoCheckSavesOptions.none"],
      ["whisper", "midi-qol.autoCheckSavesOptions.whisper"],
      ["all", "midi-qol.autoCheckSavesOptions.all"],
      ["allShow", "midi-qol.autoCheckSavesOptions.allShow"]
    ]
  },
  playerRollSaves: {
    type: "select",
    label: "midi-qol.PlayerRollSaves.Name",
    options: [
      ["none", "midi-qol.playerRollSavesOptions.none"],
      ["nonePublic", "midi-qol.playerRollSavesOptions.nonePublic"],
      ["noneDialogPublic", "midi-qol.playerRollSavesOptions.noneDialogPublic"],
      ["noneDialogPrivate", "midi-qol.playerRollSavesOptions.noneDialogPrivate"],
      ["noneDialogSelf", "midi-qol.playerRollSavesOptions.noneDialogSelf"],
      ["chat", "midi-qol.playerRollSavesOptions.chat"],
      ["mtb", "midi-qol.playerRollSavesOptions.mtb"],
      ["ftb", "midi-qol.playerRollSavesOptions.ftb"],
      ["rer", "midi-qol.playerRollSavesOptions.rer"]
    ]
  },
  rollNPCSaves: {
    type: "select",
    label: "midi-qol.rollNPCSaves.Name",
    options: [
      ["none", "midi-qol.rollNPCSavesOptions.none"],
      ["auto", "midi-qol.rollNPCSavesOptions.auto"],
      ["autoDialog", "midi-qol.rollNPCSavesOptions.autoDialog"],
      ["mtb", "midi-qol.rollNPCSavesOptions.mtb"],
      ["ftb", "midi-qol.rollNPCSavesOptions.ftb"],
      ["rer", "midi-qol.rollNPCSavesOptions.rer"]
    ]
  },
  rollNPCLinkedSaves: {
    type: "select",
    label: "midi-qol.rollNPCLinkedSaves.Name",
    options: [
      ["none", "midi-qol.rollNPCSavesOptions.none"],
      ["auto", "midi-qol.rollNPCSavesOptions.auto"],
      ["autoDialog", "midi-qol.rollNPCSavesOptions.autoDialog"],
      ["mtb", "midi-qol.rollNPCSavesOptions.mtb"],
      ["ftb", "midi-qol.rollNPCSavesOptions.ftb"],
      ["rer", "midi-qol.rollNPCSavesOptions.rer"]
    ]
  },
  hideRollDetails: {
    type: "select",
    label: "midi-qol.HideRollDetails.Name",
    options: [
      ["none", "midi-qol.hideRollDetailsOptions.none"],
      ["detailsDSN", "midi-qol.hideRollDetailsOptions.detailsDSN"],
      ["details", "midi-qol.hideRollDetailsOptions.details"],
      ["d20Only", "midi-qol.hideRollDetailsOptions.d20Only"],
      ["hitDamage", "midi-qol.hideRollDetailsOptions.hitDamage"],
      ["hitCriticalDamage", "midi-qol.hideRollDetailsOptions.hitCriticalDamage"],
      ["all", "midi-qol.hideRollDetailsOptions.all"]
    ]
  },
  playerDamageCard: {
    type: "select",
    label: "midi-qol.PlayerDamageCard.Name",
    options: [
      ["none", "midi-qol.playerDamageCardOptions.none"],
      ["playerresults", "midi-qol.playerDamageCardOptions.playerresults"],
      ["playerbuttons", "midi-qol.playerDamageCardOptions.playerbuttons"],
      ["npcplayerresults", "midi-qol.playerDamageCardOptions.npcplayerresults"],
      ["npcplayerbuttons", "midi-qol.playerDamageCardOptions.npcplayerbuttons"]
    ]
  },
  addChatDamageButtons: {
    type: "select",
    label: "midi-qol.AddChatDamageButtons.Name",
    options: [
      ["none", "midi-qol.AddChatDamageButtonsOptions.none"],
      ["gm", "midi-qol.AddChatDamageButtonsOptions.gm"],
      ["pc", "midi-qol.AddChatDamageButtonsOptions.pc"],
      ["both", "midi-qol.AddChatDamageButtonsOptions.both"]
    ]
  },
  removeConcentration: { type: "boolean", label: "midi-qol.RemoveConcentration.Name" },
  singleConcentrationRoll: { type: "boolean", label: "midi-qol.SingleConcentrationRoll.Name" },
  doConcentrationCheck: {
    type: "select",
    label: "midi-qol.DoConcentrationCheck.Name",
    options: [
      ["none", "midi-qol.DoConcentrationCheckOptions.none"],
      ["chatOnly", "midi-qol.DoConcentrationCheckOptions.chatOnly"],
      ["chat", "midi-qol.DoConcentrationCheckOptions.chat"],
      ["item", "midi-qol.DoConcentrationCheckOptions.item"]
    ]
  },
  removeConcentrationEffects: {
    type: "select",
    label: "midi-qol.RemoveConcentrationEffects.Name",
    options: [
      ["none", "midi-qol.RemoveConcentrationEffectsOptions.none"],
      ["effects", "midi-qol.RemoveConcentrationEffectsOptions.effects"],
      ["effectsTemplates", "midi-qol.RemoveConcentrationEffectsOptions.effectsTemplates"]
    ]
  },
  tempHPDamageConcentrationCheck: { type: "boolean", label: "midi-qol.TempHPDamageConcentrationCheck.Name" },
  concentrationIncapacitatedConditionCheck: { type: "boolean", label: "midi-qol.ConcentrationIncapacitatedConditionCheck.Name" },
  mergeCard: { type: "boolean", label: "midi-qol.MergeCard.Name" },
  mergeCardMulti: { type: "boolean", label: "midi-qol.MergeCardMulti.Name" },
  confirmAttackDamage: {
    type: "select",
    label: "midi-qol.ConfirmAttackDamage.Name",
    options: [
      ["none", "midi-qol.ConfirmAttackDamageOptions.none"],
      ["gmOnly", "midi-qol.ConfirmAttackDamageOptions.gmOnly"],
      ["GMPlayer", "midi-qol.ConfirmAttackDamageOptions.GMPlayer"]
    ]
  },
  attackPerTarget: { type: "boolean", label: "midi-qol.AttackPerTarget.Name" },
  ghostRolls: { type: "boolean", label: "midi-qol.GhostRolls.Name" },
  highlightSuccess: { type: "boolean", label: "midi-qol.HighlightSuccess.Name" },
  mergeCardCondensed: { type: "boolean", label: "midi-qol.MergeCardCondensed.Name" },
  displaySaveAdvantage: { type: "boolean", label: "midi-qol.DisplaySaveAdvantage.Name" },
  displayBonusRolls: { type: "boolean", label: "midi-qol.DisplayBonusRolls.Name" },
  // Critical damage settings (top-level midi-qol settings)
  criticalDamage: {
    type: "select",
    label: "midi-qol.CriticalDamage.Name",
    options: [
      ["default", "midi-qol.CriticalDamageChoices.default"],
      ["maxDamage", "midi-qol.CriticalDamageChoices.maxDamage"],
      ["maxCrit", "midi-qol.CriticalDamageChoices.maxCrit"],
      ["maxAll", "midi-qol.CriticalDamageChoices.maxAll"],
      ["doubleDice", "midi-qol.CriticalDamageChoices.doubleDice"],
      ["explode", "midi-qol.CriticalDamageChoices.explode"],
      ["baseDamage", "midi-qol.CriticalDamageChoices.baseDamage"]
    ],
    isMidiTopLevel: true
  },
  criticalDamageGM: {
    type: "select",
    label: "midi-qol.CriticalDamageGM.Name",
    options: [
      ["default", "midi-qol.CriticalDamageChoices.default"],
      ["maxDamage", "midi-qol.CriticalDamageChoices.maxDamage"],
      ["maxCrit", "midi-qol.CriticalDamageChoices.maxCrit"],
      ["maxAll", "midi-qol.CriticalDamageChoices.maxAll"],
      ["doubleDice", "midi-qol.CriticalDamageChoices.doubleDice"],
      ["explode", "midi-qol.CriticalDamageChoices.explode"],
      ["baseDamage", "midi-qol.CriticalDamageChoices.baseDamage"]
    ],
    isMidiTopLevel: true
  },
  coloredBorders: {
    type: "select",
    label: "midi-qol.ColoredBorders.Name",
    options: [
      ["none", "midi-qol.ColoredBordersOptions.none"],
      ["borders", "midi-qol.ColoredBordersOptions.borders"],
      ["borderNamesText", "midi-qol.ColoredBordersOptions.borderNamesText"],
      ["targetsOnly", "midi-qol.ColoredBordersOptions.targetsOnly"],
      ["targetsBorderNamesText", "midi-qol.ColoredBordersOptions.targetsBorderNamesText"]
    ],
    isMidiTopLevel: true
  },
  autoItemEffects: {
    type: "select",
    label: "midi-qol.AutoEffects.Name",
    options: [
      ["off", "midi-qol.AutoEffectsOptions.off"],
      ["applyRemove", "midi-qol.AutoEffectsOptions.applyRemove"]
    ]
  },
  autoCEEffects: {
    type: "select",
    label: "midi-qol.AutoCEEffects.Name",
    options: [
      ["none", "midi-qol.AutoCEEffectsOptions.none"],
      ["itempri", "midi-qol.AutoCEEffectsOptions.itempri"],
      ["cepri", "midi-qol.AutoCEEffectsOptions.cepri"]
    ]
  },
  // Reaction settings
  doReactions: {
    type: "select",
    label: "midi-qol.DoReactions.Name",
    options: [
      ["all", "midi-qol.DoReactionsOptions.all"],
      ["allMI", "midi-qol.DoReactionsOptions.allMI"],
      ["none", "midi-qol.DoReactionsOptions.none"]
    ]
  },
  gmDoReactions: {
    type: "select",
    label: "midi-qol.GMDoReactions.Name",
    options: [
      ["all", "midi-qol.GMDoReactionsOptions.all"],
      ["allMI", "midi-qol.GMDoReactionsOptions.allMI"],
      ["none", "midi-qol.GMDoReactionsOptions.none"]
    ]
  },
  // Bleeding/Dead settings
  addWounded: { type: "number", label: "midi-qol.AddWounded.Name" },
  addWoundedStyle: {
    type: "select",
    label: "midi-qol-setup-wizard.AddWoundedStyle",
    options: [
      ["none", "midi-qol.AddDeadOptions.none"],
      ["overlay", "midi-qol.AddDeadOptions.overlay"],
      ["normal", "midi-qol.AddDeadOptions.normal"]
    ]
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
    options: [
      ["none", "midi-qol.AddDeadOptions.none"],
      ["overlay", "midi-qol.AddDeadOptions.overlay"],
      ["normal", "midi-qol.AddDeadOptions.normal"]
    ]
  },
  markPlayerDefeated: { type: "boolean", label: "midi-qol-setup-wizard.MarkPlayerDefeated" },
  markNonPlayerDefeated: { type: "boolean", label: "midi-qol-setup-wizard.MarkNPCDefeated" },
  optionalRulesEnabled: { type: "boolean", label: "midi-qol.OptionalRules.Name" },
  // Optional Rules settings
  checkFlanking: {
    type: "select",
    label: "midi-qol.CheckFlanking.Name",
    options: [
      ["off", "midi-qol.CheckFlankingOptions.off"],
      ["advonly", "midi-qol.CheckFlankingOptions.advonly"],
      ["ceonly", "midi-qol.CheckFlankingOptions.ceonly"],
      ["midiFlanking", "midi-qol.CheckFlankingOptions.midiFlanking"],
      ["ceflanked", "midi-qol.CheckFlankingOptions.ceflanked"],
      ["midiFlanked", "midi-qol.CheckFlankingOptions.midiFlanked"],
      ["ceflankedNoconga", "midi-qol.CheckFlankingOptions.ceflankedNoconga"],
      ["midiFlankedNoConga", "midi-qol.CheckFlankingOptions.midiFlankedNoConga"]
    ],
    isOptionalRule: true
  },
  coverCalculation: {
    type: "select",
    label: "midi-qol.CoverCalculation.Name",
    options: [
      ["none", "midi-qol.CoverCalculationOptions.none"],
      ["simbuls-cover-calculator", "midi-qol.CoverCalculationOptions.simbuls-cover-calculator"],
      ["simplecover5e", "midi-qol.CoverCalculationOptions.simplecover5e"],
      ["levelsautocover", "midi-qol.CoverCalculationOptions.levelsautocover"],
      ["tokencover", "midi-qol.CoverCalculationOptions.tokencover"],
      ["tokenvisibility", "midi-qol.CoverCalculationOptions.tokenvisibility"]
    ],
    isOptionalRule: true
  },
  challengeModeArmor: {
    type: "select",
    label: "midi-qol.ChallengeModeArmor.Name",
    options: [
      ["none", "midi-qol.ChallengeModeArmorOptions.none"],
      ["challenge", "midi-qol.ChallengeModeArmorOptions.challenge"],
      ["scale", "midi-qol.ChallengeModeArmorOptions.scale"],
      ["scaleNoAR", "midi-qol.ChallengeModeArmorOptions.scaleNoAR"]
    ],
    isOptionalRule: true
  },
  checkRange: {
    type: "select",
    label: "midi-qol.CheckRange.Name",
    options: [
      ["none", "midi-qol.CheckRangeOptions.none"],
      ["longfail", "midi-qol.CheckRangeOptions.longfail"],
      ["longdisadv", "midi-qol.CheckRangeOptions.longdisadv"]
    ],
    isOptionalRule: true
  },
  nearbyFoe: { type: "number", label: "midi-qol.NearbyFoe.Name", isOptionalRule: true },
  nearbyAllyRanged: { type: "number", label: "midi-qol.NearbyAllyRanged.Name", isOptionalRule: true },
  wallsBlockRange: {
    type: "select",
    label: "midi-qol.WallsBlockRange.Name",
    options: [
      ["none", "midi-qol.WallsBlockRangeOptionsNew.none"],
      ["center", "midi-qol.WallsBlockRangeOptionsNew.center"],
      ["centerLevels", "midi-qol.WallsBlockRangeOptionsNew.centerLevels"],
      ["levelsautocover", "midi-qol.WallsBlockRangeOptionsNew.levelsautocover"],
      ["simbuls-cover-calculator", "midi-qol.WallsBlockRangeOptionsNew.simbuls-cover-calculator"],
      ["tokencover", "midi-qol.WallsBlockRangeOptionsNew.tokencover"],
      ["tokenvisibility", "midi-qol.WallsBlockRangeOptionsNew.tokenvisibility"],
      ["simplecover5e", "midi-qol.WallsBlockRangeOptionsNew.simplecover5e"]
    ],
    isOptionalRule: true
  },
  invisAdvantage: {
    type: "select",
    label: "midi-qol.InvisAdvantage.Name",
    options: [
      ["none", "midi-qol.InvisAdvantageOptions.none"],
      ["RAW", "midi-qol.InvisAdvantageOptions.RAW"],
      ["vision", "midi-qol.InvisAdvantageOptions.vision"]
    ],
    isOptionalRule: true
  },
  hiddenAdvantage: {
    type: "select",
    label: "midi-qol.HiddenAdvantage.Name",
    options: [
      ["none", "midi-qol.HiddenAdvantageOptions.none"],
      ["effect", "midi-qol.HiddenAdvantageOptions.effect"],
      ["perceptive", "midi-qol.HiddenAdvantageOptions.perceptive"]
    ],
    isOptionalRule: true
  },
  incapacitated: {
    type: "select",
    label: "midi-qol.Incapacitated.Name",
    options: [
      ["nothing", "midi-qol.IncapacitatedOptions.nothing"],
      ["enforce", "midi-qol.IncapacitatedOptions.enforce"],
      ["warn", "midi-qol.IncapacitatedOptions.warn"]
    ],
    isOptionalRule: true
  },
  optionalCritRule: { type: "number", label: "midi-qol.OptionalCritRule.Name", isOptionalRule: true },
  criticalNat20: { type: "boolean", label: "midi-qol.CriticalNat20.Name", isOptionalRule: true },
  criticalSaves: { type: "boolean", label: "midi-qol.CriticalSaves.Name", isOptionalRule: true },
  distanceIncludesHeight: { type: "boolean", label: "midi-qol.DistanceIncludesHeight.Name", isOptionalRule: true },
  activeDefence: { type: "boolean", label: "midi-qol.ActiveDefence.Name", isOptionalRule: true },
  // dnd5e system settings
  "dnd5e.challengeVisibility": {
    type: "select",
    label: "midi-qol-setup-wizard.dnd5e.challengeVisibility.Name",
    options: [
      ["all", "midi-qol-setup-wizard.dnd5e.challengeVisibilityOptions.all"],
      ["player", "midi-qol-setup-wizard.dnd5e.challengeVisibilityOptions.player"],
      ["none", "midi-qol-setup-wizard.dnd5e.challengeVisibilityOptions.none"]
    ],
    isDnd5eSetting: true
  },
  "dnd5e.attackRollVisibility": {
    type: "select",
    label: "midi-qol-setup-wizard.dnd5e.attackRollVisibility.Name",
    options: [
      ["all", "midi-qol-setup-wizard.dnd5e.attackRollVisibilityOptions.all"],
      ["hideAC", "midi-qol-setup-wizard.dnd5e.attackRollVisibilityOptions.hideAC"],
      ["none", "midi-qol-setup-wizard.dnd5e.attackRollVisibilityOptions.none"]
    ],
    isDnd5eSetting: true
  }
};
