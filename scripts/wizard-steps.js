import { isCPRActive, applyCPRCompatibility } from "./cpr-compatibility.js";

// Cover module IDs in priority order (matches Tab 2 display order)
const COVER_MODULE_IDS = ["simplecover5e", "levelsautocover", "tokencover", "simbuls-cover-calculator"];

// ============================================================================
// Preset Constants - Settings for each choice value
// ============================================================================

/**
 * Profile step presets (Step 2)
 * Note: These get run through applyCPRCompatibility() after retrieval
 */
const PROFILE_PRESETS = {
  full: {
    autoRollAttack: true,
    autoFastForward: "all",
    autoFastForwardAbilityRolls: true,
    autoRollDamage: "onHit",
    confirmAttackDamage: "none",
    gmAutoAttack: true,
    gmAutoFastForwardAttack: true,
    gmAutoDamage: "onHit",
    gmAutoFastForwardDamage: true,
    autoCheckHit: "all",
    autoTarget: "wallsBlockIgnoreDefeated",
    rangeTarget: "alwaysIgnoreDefeated",
    checkRange: "longfail",
    nearbyFoe: 5,
    autoCheckSaves: "allShow",
    autoApplyDamage: "yesCard",
    autoItemEffects: "applyRemove",
    autoCEEffects: "itempri",
    addChatDamageButtons: "gm",
    attackPerTarget: false,
    autoRemoveSummonedCreature: true,
    autoUndoTransformations: true,
    enforceBonusActions: "displayOnly",
    enforceReactions: "displayOnly",
    recordAOO: "all"
  },
  semi: {
    autoRollAttack: true,
    autoFastForward: "attack",
    autoFastForwardAbilityRolls: false,
    autoRollDamage: "onHit",
    confirmAttackDamage: "gmOnly",
    gmAutoAttack: true,
    gmAutoFastForwardAttack: true,
    gmAutoDamage: "onHit",
    gmAutoFastForwardDamage: true,
    autoCheckHit: "all",
    autoTarget: "none",
    rangeTarget: "none",
    checkRange: "none",
    nearbyFoe: 5,
    autoCheckSaves: "allShow",
    autoApplyDamage: "yesCardNPC",
    autoItemEffects: "applyRemove",
    autoCEEffects: "none",
    addChatDamageButtons: "gm",
    attackPerTarget: false,
    enforceBonusActions: "displayOnly",
    enforceReactions: "displayOnly",
    recordAOO: "all"
  },
  minimal: {
    autoRollAttack: false,
    autoFastForward: "off",
    autoFastForwardAbilityRolls: false,
    autoRollDamage: "none",
    confirmAttackDamage: "none",
    gmAutoAttack: false,
    gmAutoFastForwardAttack: false,
    gmAutoDamage: "none",
    gmAutoFastForwardDamage: false,
    autoCheckHit: "none",
    autoTarget: "none",
    rangeTarget: "none",
    checkRange: "none",
    nearbyFoe: 0,
    autoCheckSaves: "none",
    autoApplyDamage: "no",
    autoItemEffects: "off",
    autoCEEffects: "none",
    addChatDamageButtons: "gm",
    attackPerTarget: false,
    enforceBonusActions: "none",
    enforceReactions: "none",
    recordAOO: "none"
  }
};

/**
 * Display step presets (Step 3)
 */
const DISPLAY_PRESETS = {
  full: {
    hideRollDetails: "none",
    "dnd5e.attackRollVisibility": "all",
    mergeCardCondensed: false,
    ghostRolls: false,
    highlightSuccess: true,
    coloredBorders: "borderNamesText",
    playerDamageCard: "npcplayerbuttons",
    addChatDamageButtons: "gm",
    displayBonusRolls: true,
    rollAlternate: "adv",
    criticalDamage: "default",
    criticalDamageGM: "default",
    highLightCriticalAttackOnly: false
  },
  limited: {
    hideRollDetails: "hitDamage",
    "dnd5e.attackRollVisibility": "hideAC",
    mergeCardCondensed: false,
    ghostRolls: true,
    highlightSuccess: true,
    coloredBorders: "none",
    playerDamageCard: "none",
    addChatDamageButtons: "gm",
    displayBonusRolls: false,
    rollAlternate: "formulaadv",
    criticalDamage: "default",
    criticalDamageGM: "default",
    highLightCriticalAttackOnly: true
  },
  minimal: {
    hideRollDetails: "all",
    "dnd5e.attackRollVisibility": "none",
    mergeCardCondensed: true,
    ghostRolls: true,
    highlightSuccess: false,
    coloredBorders: "none",
    playerDamageCard: "none",
    addChatDamageButtons: "gm",
    displayBonusRolls: false,
    rollAlternate: "formulaadv",
    criticalDamage: "default",
    criticalDamageGM: "default",
    highLightCriticalAttackOnly: true
  }
};

/**
 * Targeting step presets (Step 4)
 */
const TARGETING_PRESETS = {
  auto: {
    autoTarget: "wallsBlockIgnoreDefeated",
    rangeTarget: "alwaysIgnoreDefeated",
    requiresTargets: "always",
    enforceSingleWeaponTarget: true,
    checkRange: "longfail"
  },
  mixed: {
    autoTarget: "wallsBlockIgnoreDefeated",
    rangeTarget: "alwaysIgnoreDefeated",
    requiresTargets: "combat",
    enforceSingleWeaponTarget: false,
    checkRange: "none"
  },
  manual: {
    autoTarget: "none",
    rangeTarget: "none",
    requiresTargets: "none",
    enforceSingleWeaponTarget: false,
    checkRange: "none"
  }
};

/**
 * Target confirmation presets (Step 4 secondary choice)
 */
const TARGET_CONFIRMATION_BASE = {
  enabled: false,
  always: false,
  noneTargeted: false,
  hasAttack: false,
  hasCreatureTarget: false,
  targetSelf: false,
  hasAoE: false,
  hasRangedAoE: false,
  longRange: false,
  inCover: false,
  allies: false,
  mixedDisposition: false
};

const TARGET_CONFIRMATION_PRESETS = {
  disabled: { targetConfirmation: { ...TARGET_CONFIRMATION_BASE } },
  whenNeeded: {
    targetConfirmation: {
      ...TARGET_CONFIRMATION_BASE,
      enabled: true,
      noneTargeted: true,
      hasAttack: true,
      hasCreatureTarget: true,
      longRange: true,
      inCover: true,
      mixedDisposition: true
    }
  },
  always: {
    targetConfirmation: {
      ...TARGET_CONFIRMATION_BASE,
      enabled: true,
      always: true
    }
  }
};

/**
 * Saves step presets (Step 6)
 */
const SAVES_PRESETS = {
  auto: {
    playerRollSaves: "auto",
    rollNPCSaves: "auto",
    rollNPCLinkedSaves: "auto",
    "dnd5e.challengeVisibility": "all",
    displaySaveAdvantage: true
  },
  gm: {
    playerRollSaves: "none",
    rollNPCSaves: "auto",
    rollNPCLinkedSaves: "auto",
    "dnd5e.challengeVisibility": "none",
    displaySaveAdvantage: true
  },
  player: {
    playerRollSaves: "noneDialogPrivate",
    rollNPCSaves: "auto",
    rollNPCLinkedSaves: "auto",
    "dnd5e.challengeVisibility": "all",
    displaySaveAdvantage: true
  }
};

/**
 * Damage step presets (Step 7)
 */
const DAMAGE_PRESETS = {
  auto: {
    autoApplyDamage: "yesCard",
    playerDamageCard: "playerresults",
    playerCardDamageDifferent: false,
    addChatDamageButtons: "gm",
    damageImmunities: "immunityPhysical"
  },
  autoNPC: {
    autoApplyDamage: "yesCardNPC",
    playerDamageCard: "playerresults",
    playerCardDamageDifferent: false,
    addChatDamageButtons: "gm",
    damageImmunities: "immunityPhysical"
  },
  card: {
    autoApplyDamage: "noCard",
    playerDamageCard: "none",
    playerCardDamageDifferent: false,
    addChatDamageButtons: "gm",
    damageImmunities: "immunityPhysical"
  },
  no: {
    autoApplyDamage: "none",
    playerDamageCard: "none",
    playerCardDamageDifferent: false,
    addChatDamageButtons: "gm",
    damageImmunities: "none"
  }
};

/**
 * Concentration step presets (Step 8)
 */
const CONCENTRATION_PRESETS = {
  full: {
    doConcentrationCheck: "item",
    removeConcentration: true,
    singleConcentrationRoll: true,
    removeConcentrationEffects: "effectsTemplates",
    tempHPDamageConcentrationCheck: true,
    concentrationIncapacitatedConditionCheck: true
  },
  prompt: {
    doConcentrationCheck: "chat",
    removeConcentration: true,
    singleConcentrationRoll: false,
    removeConcentrationEffects: "effects",
    tempHPDamageConcentrationCheck: false,
    concentrationIncapacitatedConditionCheck: true
  },
  manual: {
    doConcentrationCheck: "none",
    removeConcentration: false,
    singleConcentrationRoll: false,
    removeConcentrationEffects: "none",
    tempHPDamageConcentrationCheck: false,
    concentrationIncapacitatedConditionCheck: false
  }
};

// ============================================================================

/**
 * Check if a cover module is active
 * @param {string} moduleId - The module ID to check
 * @returns {boolean} True if the module is active
 */
function isCoverModuleActive(moduleId) {
  if (moduleId === "none") return true;
  return game.modules.get(moduleId)?.active ?? false;
}

/**
 * Get the first active cover module from the priority list
 * @returns {string} The first active cover module ID, or "none" if none are active
 */
function getFirstActiveCoverModule() {
  for (const moduleId of COVER_MODULE_IDS) {
    if (isCoverModuleActive(moduleId)) return moduleId;
  }
  return "none";
}

/**
 * Factory function to create a profile dropdown with none/enabled/custom states
 * @param {Object} config - Configuration for the dropdown
 * @param {string} config.id - Unique ID for the dropdown
 * @param {string} config.label - Localization key for label
 * @param {string} [config.description] - Localization key for description
 * @param {string} [config.targetStep] - Step ID to sync settings to
 * @param {Object} config.settings - Object mapping setting keys to [noneValue, enabledValue]
 * @param {Function} [config.noneSettingsOverride] - Custom function for none settings (for CPR compatibility etc)
 * @param {Function} [config.enabledSettingsOverride] - Custom function for enabled settings (for dynamic values)
 * @param {Function} [config.isEnabledOverride] - Custom function to check if settings match enabled state
 * @returns {Object} Profile dropdown definition
 */
function createProfileDropdown({ id, label, description, targetStep, settings, noneSettingsOverride, enabledSettingsOverride, isEnabledOverride }) {
  return {
    id,
    label,
    description,
    targetStep,
    noneSettings: noneSettingsOverride || (() => {
      const result = {};
      for (const [key, [noneValue]] of Object.entries(settings)) {
        result[key] = noneValue;
      }
      return result;
    }),
    enabledSettings: enabledSettingsOverride || (() => {
      const result = {};
      for (const [key, [, enabledValue]] of Object.entries(settings)) {
        result[key] = enabledValue;
      }
      return result;
    }),
    isNone: (s) => {
      // Check if all settings match their none values
      for (const [key, [noneValue]] of Object.entries(settings)) {
        if (s[key] !== noneValue) return false;
      }
      return true;
    },
    isEnabled: isEnabledOverride || ((s) => {
      // Check if all settings match their enabled values
      for (const [key, [, enabledValue]] of Object.entries(settings)) {
        if (s[key] !== enabledValue) return false;
      }
      return true;
    })
  };
}

/**
 * Step definitions with simple choices and expert settings mappings
 */
export const WIZARD_STEPS = [
  // Step 1: Installed Modules
  {
    id: "modules",
    title: "midi-qol-setup-wizard.Steps.Modules.Title",
    description: "midi-qol-setup-wizard.Steps.Modules.Description",
    isModulesStep: true,
    choices: [],
    hideCustomChoice: true,
    getSettingsForChoice() {
      return {};
    }
  },
  // Step 2: Automation Profile
  {
    id: "profile",
    title: "midi-qol-setup-wizard.Steps.Profile.Title",
    description: "midi-qol-setup-wizard.Steps.Profile.Description",
    isProfileStep: true,
    useDropdown: true,
    dropdownSetting: "automationLevel",
    dropdownOptions: [
      { value: "full", label: "midi-qol-setup-wizard.Profiles.Full" },
      { value: "semi", label: "midi-qol-setup-wizard.Profiles.Semi" },
      { value: "minimal", label: "midi-qol-setup-wizard.Profiles.Minimal" }
    ],
    profileDropdowns: [
      createProfileDropdown({
        id: "autoRollAttacksDamage",
        label: "midi-qol-setup-wizard.Profile.AutoRollAttacksDamage",
        description: "midi-qol-setup-wizard.Profile.AutoRollAttacksDamageDesc",
        settings: {
          autoRollAttack: [false, true],
          autoFastForward: ["off", "all"],
          autoRollDamage: ["none", "onHit"],
          gmAutoAttack: [false, true],
          gmAutoFastForwardAttack: [false, true],
          gmAutoDamage: ["none", "onHit"],
          gmAutoFastForwardDamage: [false, true]
        },
        // Custom none settings for CPR compatibility
        noneSettingsOverride: () => {
          const damageValue = isCPRActive() ? "onHit" : "none";
          return {
            autoRollAttack: false,
            autoFastForward: "off",
            autoRollDamage: damageValue,
            gmAutoAttack: false,
            gmAutoFastForwardAttack: false,
            gmAutoDamage: damageValue,
            gmAutoFastForwardDamage: false
          };
        }
      }),
      // Multi-option dropdown for autoTarget - matches Tab 4 radio buttons exactly
      {
        id: "autoTarget",
        label: "midi-qol-setup-wizard.Profile.AutoTarget",
        description: "midi-qol-setup-wizard.Profile.AutoTargetDesc",
        targetStep: "targeting",
        isMultiOption: true,
        dropdownOptions: [
          { value: "auto", label: "midi-qol-setup-wizard.Steps.Targeting.Auto" },
          { value: "mixed", label: "midi-qol-setup-wizard.Steps.Targeting.Mixed" },
          { value: "manual", label: "midi-qol-setup-wizard.Steps.Targeting.Manual" }
        ],
        // Returns settings for a given dropdown value - matches Tab 4's getSettingsForChoice
        getSettingsForValue(value) {
          return { ...TARGETING_PRESETS[value] };
        },
        // Determines which dropdown value matches current settings
        getCurrentValue(settings) {
          const autoTarget = settings.autoTarget;
          const requiresTargets = settings.requiresTargets;
          if (autoTarget === "none") return "manual";
          if (requiresTargets === "always") return "auto";
          return "mixed"; // auto-target enabled but no target requirement
        }
      },
      // Multi-option dropdown for checkHits - matches autoCheckHit options on Tab 5
      {
        id: "checkHits",
        label: "midi-qol-setup-wizard.Profile.CheckHits",
        description: "midi-qol-setup-wizard.Profile.CheckHitsDesc",
        targetStep: "checkHits",
        isMultiOption: true,
        dropdownOptions: [
          { value: "all", label: "midi-qol.autoCheckHitOptions.all" },
          { value: "whisper", label: "midi-qol.autoCheckHitOptions.whisper" },
          { value: "gmOnly", label: "midi-qol.autoCheckHitOptions.gmOnly" },
          { value: "none", label: "midi-qol.autoCheckHitOptions.none" }
        ],
        // Returns settings for a given dropdown value
        // If anything but "none" is selected, enable reactions/flanking/cover
        getSettingsForValue(value) {
          const isEnabled = value !== "none";
          return {
            autoCheckHit: value,
            doReactions: isEnabled ? "all" : "none",
            gmDoReactions: isEnabled ? "all" : "none",
            checkFlanking: isEnabled ? "midiFlanking" : "off",
            coverCalculation: isEnabled ? getFirstActiveCoverModule() : "none"
          };
        },
        // Determines which dropdown value matches current settings
        getCurrentValue(settings) {
          return settings.autoCheckHit || "none";
        }
      },
      // Multi-option dropdown for checkSaves - matches autoCheckSaves options on Tab 6
      {
        id: "checkSaves",
        label: "midi-qol-setup-wizard.Profile.CheckSaves",
        description: "midi-qol-setup-wizard.Profile.CheckSavesDesc",
        targetStep: "saves",
        isMultiOption: true,
        dropdownOptions: [
          { value: "allShow", label: "midi-qol.autoCheckSavesOptions.allShow" },
          { value: "all", label: "midi-qol.autoCheckSavesOptions.all" },
          { value: "allNoRoll", label: "midi-qol.autoCheckSavesOptions.allNoRoll" },
          { value: "whisper", label: "midi-qol.autoCheckSavesOptions.whisper" },
          { value: "gmOnly", label: "midi-qol.autoCheckSavesOptions.gmOnly" },
          { value: "none", label: "midi-qol.autoCheckSavesOptions.none" }
        ],
        // Returns settings for a given dropdown value - only controls autoCheckSaves
        getSettingsForValue(value) {
          return {
            autoCheckSaves: value
          };
        },
        // Determines which dropdown value matches current settings
        getCurrentValue(settings) {
          return settings.autoCheckSaves || "none";
        }
      },
      // Multi-option dropdown for applyDamage - matches Tab 7 radio buttons exactly
      {
        id: "applyDamage",
        label: "midi-qol-setup-wizard.Profile.ApplyDamage",
        description: "midi-qol-setup-wizard.Profile.ApplyDamageDesc",
        targetStep: "damage",
        isMultiOption: true,
        dropdownOptions: [
          { value: "auto", label: "midi-qol-setup-wizard.Steps.Damage.Auto" },
          { value: "autoNPC", label: "midi-qol-setup-wizard.Steps.Damage.AutoNPC" },
          { value: "card", label: "midi-qol-setup-wizard.Steps.Damage.Card" },
          { value: "no", label: "midi-qol-setup-wizard.Steps.Damage.No" }
        ],
        // Returns settings for a given dropdown value - matches Tab 7's getSettingsForChoice
        // Note: Does NOT include wounded/dead settings - those are controlled by Tab 7's checkbox
        getSettingsForValue(value) {
          return { ...DAMAGE_PRESETS[value] };
        },
        // Determines which dropdown value matches current settings
        getCurrentValue(settings) {
          const autoApplyDamage = settings.autoApplyDamage;
          if (autoApplyDamage === "yesCard") return "auto";
          if (autoApplyDamage === "yesCardNPC") return "autoNPC";
          if (autoApplyDamage === "noCard") return "card";
          if (autoApplyDamage === "no") return "no";
          return "card"; // default
        }
      },
      createProfileDropdown({
        id: "applyEffects",
        label: "midi-qol-setup-wizard.Profile.ApplyEffects",
        description: "midi-qol-setup-wizard.Profile.ApplyEffectsDesc",
        settings: {
          autoItemEffects: ["off", "applyRemove"],
          autoCEEffects: ["none", "itempri"]
        }
      })
    ],
    choices: [],
    expertSettingsSections: [
      {
        title: "midi-qol-setup-wizard.DetailedSection.Player",
        settings: ["autoRollAttack", "autoFastForward", "autoFastForwardAbilityRolls", "autoRollDamage", "confirmAttackDamage"]
      },
      {
        title: "midi-qol-setup-wizard.DetailedSection.GM",
        settings: ["gmAutoAttack", "gmAutoFastForwardAttack", "gmAutoDamage", "gmAutoFastForwardDamage"]
      },
      {
        title: "midi-qol-setup-wizard.DetailedSection.AttackRolls",
        settings: ["autoCheckHit", "autoTarget", "rangeTarget"]
      },
      {
        title: "midi-qol-setup-wizard.DetailedSection.DamageEffects",
        settings: ["autoCheckSaves", "autoApplyDamage", "averageDamage", "autoItemEffects", "autoCEEffects"]
      },
      {
        title: "midi-qol-setup-wizard.DetailedSection.AmmunitionResources",
        settings: ["checkTwoHanded", "chooseAmmunition", "confirmAmmunition", "gmConfirmAmmunition", "consumeResource", "gmConsumeResource", "playerRequireAmmunition", "gmRequireAmmunition"]
      }
    ],
    getSettingsForChoice(value) {
      return applyCPRCompatibility({ ...PROFILE_PRESETS[value] });
    }
  },
  // Step 3: Roll Display
  {
    id: "display",
    title: "midi-qol-setup-wizard.Steps.Display.Title",
    description: "midi-qol-setup-wizard.Steps.Display.Description",
    choices: [
      { value: "full", label: "midi-qol-setup-wizard.Steps.Display.Full", description: "midi-qol-setup-wizard.Steps.Display.FullDesc" },
      { value: "limited", label: "midi-qol-setup-wizard.Steps.Display.Limited", description: "midi-qol-setup-wizard.Steps.Display.LimitedDesc" },
      { value: "minimal", label: "midi-qol-setup-wizard.Steps.Display.Minimal", description: "midi-qol-setup-wizard.Steps.Display.MinimalDesc" }
    ],
    expertSettingsSections: [
      {
        title: "midi-qol-setup-wizard.DetailedSection.AttackRolls",
        settings: ["hideRollDetails", "dnd5e.attackRollVisibility", "mergeCardCondensed", "ghostRolls", "rollAlternate", "highLightCriticalAttackOnly"]
      },
      {
        title: "midi-qol-setup-wizard.DetailedSection.DamageRolls",
        settings: ["playerDamageCard", "addChatDamageButtons", "displayBonusRolls"]
      },
      {
        title: "midi-qol-setup-wizard.DetailedSection.CriticalDamage",
        settings: ["criticalDamage", "criticalDamageGM"]
      },
      {
        title: "midi-qol-setup-wizard.DetailedSection.ChatCardDisplay",
        settings: ["collapsibleTargets", "displayProperties", "showItemDetails", "usePlayerPortrait", "useTokenNames"]
      },
      {
        title: "midi-qol-setup-wizard.DetailedSection.GMDisplay",
        settings: ["gmAttackDamageCards", "gmHide3dDice", "gmRemoveButtons", "removeButtons"]
      },
      {
        title: "midi-qol-setup-wizard.DetailedSection.DiceDisplay",
        settings: ["showDSN", "showFastForward"]
      }
    ],
    getSettingsForChoice(value) {
      return { ...DISPLAY_PRESETS[value] };
    }
  },
  // Step 4: Targeting
  {
    id: "targeting",
    title: "midi-qol-setup-wizard.Steps.Targeting.Title",
    description: "midi-qol-setup-wizard.Steps.Targeting.Description",
    choices: [
      { value: "auto", label: "midi-qol-setup-wizard.Steps.Targeting.Auto", description: "midi-qol-setup-wizard.Steps.Targeting.AutoDesc" },
      { value: "mixed", label: "midi-qol-setup-wizard.Steps.Targeting.Mixed", description: "midi-qol-setup-wizard.Steps.Targeting.MixedDesc" },
      { value: "manual", label: "midi-qol-setup-wizard.Steps.Targeting.Manual", description: "midi-qol-setup-wizard.Steps.Targeting.ManualDesc" }
    ],
    secondaryChoices: {
      id: "targetConfirmation",
      title: "midi-qol-setup-wizard.Steps.Targeting.ConfirmTitle",
      choices: [
        { value: "disabled", label: "midi-qol-setup-wizard.Steps.Targeting.ConfirmDisabled", description: "midi-qol-setup-wizard.Steps.Targeting.ConfirmDisabledDesc" },
        { value: "whenNeeded", label: "midi-qol-setup-wizard.Steps.Targeting.ConfirmWhenNeeded", description: "midi-qol-setup-wizard.Steps.Targeting.ConfirmWhenNeededDesc" },
        { value: "always", label: "midi-qol-setup-wizard.Steps.Targeting.ConfirmAlways", description: "midi-qol-setup-wizard.Steps.Targeting.ConfirmAlwaysDesc" }
      ],
      defaultValue: "disabled"
    },
    expertSettingsSections: [
      {
        title: "midi-qol-setup-wizard.DetailedSection.Targeting",
        settings: ["autoTarget", "rangeTarget", "requiresTargets", "enforceSingleWeaponTarget", "checkRange"]
      },
      {
        title: "midi-qol-setup-wizard.DetailedSection.RangeBlocking",
        settings: ["wallsBlockRange"]
      }
    ],
    getSettingsForChoice(value) {
      return { ...TARGETING_PRESETS[value] };
    },
    getSettingsForSecondaryChoice(value) {
      return TARGET_CONFIRMATION_PRESETS[value];
    }
  },
  // Step 5: Check Hits, Flanking & Cover
  {
    id: "checkHits",
    title: "midi-qol-setup-wizard.Steps.CheckHits.Title",
    description: "midi-qol-setup-wizard.Steps.CheckHits.Description",
    choices: [],
    hideCustomChoice: true,
    inlineSettings: ["autoCheckHit", "doReactions", "gmDoReactions", "checkFlanking", "coverCalculation"],
    expertSettingsSections: [
      {
        title: "midi-qol-setup-wizard.DetailedSection.ActiveDefence",
        settings: ["activeDefence"]
      },
      {
        title: "midi-qol-setup-wizard.DetailedSection.HitDisplay",
        settings: ["dnd5e.attackRollVisibility", "autoCheckHit", "highlightSuccess", "coloredBorders", "attackPerTarget"]
      },
      {
        title: "midi-qol-setup-wizard.DetailedSection.ReactionsActions",
        settings: ["enforceReactions", "enforceBonusActions", "recordAOO", "reactionTimeout", "showReactionAttackRoll"]
      }
    ],
    getSettingsForChoice() {
      return {
        autoCheckHit: "all",
        "dnd5e.attackRollVisibility": "all",
        highlightSuccess: true,
        coloredBorders: "borderNamesText",
        doReactions: "all",
        gmDoReactions: "all",
        checkFlanking: "off",
        coverCalculation: "none",
        attackPerTarget: false,
        activeDefence: false
      };
    }
  },
  // Step 6: Saving Throws
  {
    id: "saves",
    title: "midi-qol-setup-wizard.Steps.Saves.Title",
    description: "midi-qol-setup-wizard.Steps.Saves.Description",
    inlineSettings: ["autoCheckSaves"],
    choices: [
      { value: "auto", label: "midi-qol-setup-wizard.Steps.Saves.Auto", description: "midi-qol-setup-wizard.Steps.Saves.AutoDesc" },
      { value: "gm", label: "midi-qol-setup-wizard.Steps.Saves.GM", description: "midi-qol-setup-wizard.Steps.Saves.GMDesc" },
      { value: "player", label: "midi-qol-setup-wizard.Steps.Saves.Player", description: "midi-qol-setup-wizard.Steps.Saves.PlayerDesc", inlineSetting: "playerRollSaves" }
    ],
    // Filter playerRollSaves options - show all options but mark inactive modules
    getFilteredOptions(settingKey) {
      if (settingKey !== "playerRollSaves") return null;
      const notActiveText = game.i18n.localize("midi-qol-setup-wizard.NotActive");
      const allOptions = [
        ["noneDialogPrivate", "midi-qol.playerRollSavesOptions.noneDialogPrivate"],
        ["noneDialogPublic", "midi-qol.playerRollSavesOptions.noneDialogPublic"],
        ["chat", "midi-qol.playerRollSavesOptions.chat"]
      ];
      // Add module-dependent options - mark inactive modules
      const moduleOptions = [
        { value: "mtb", labelKey: "midi-qol.playerRollSavesOptions.mtb", moduleId: "monks-tokenbar" },
        { value: "ftb", labelKey: "midi-qol.playerRollSavesOptions.ftb", moduleId: "flash-rolls-5e" },
        { value: "rer", labelKey: "midi-qol.playerRollSavesOptions.rer", moduleId: "epic-rolls-5e" }
      ];
      for (const opt of moduleOptions) {
        if (game.modules.get(opt.moduleId)?.active) {
          allOptions.push([opt.value, opt.labelKey]);
        } else {
          // Localize and append "(Not Active)" for inactive modules
          const localizedLabel = game.i18n.localize(opt.labelKey);
          allOptions.push([opt.value, `${localizedLabel} (${notActiveText})`]);
        }
      }
      return allOptions;
    },
    expertSettingsSections: [
      {
        title: "midi-qol-setup-wizard.DetailedSection.SavingThrows",
        settings: ["playerRollSaves", "rollNPCSaves", "rollNPCLinkedSaves", "playerSaveTimeout"]
      },
      {
        title: "midi-qol-setup-wizard.DetailedSection.SaveDisplay",
        settings: ["dnd5e.challengeVisibility", "displaySaveAdvantage"]
      }
    ],
    getSettingsForChoice(value) {
      return { ...SAVES_PRESETS[value] };
    }
  },
  // Step 7: Damage Application
  {
    id: "damage",
    title: "midi-qol-setup-wizard.Steps.Damage.Title",
    description: "midi-qol-setup-wizard.Steps.Damage.Description",
    choices: [
      { value: "auto", label: "midi-qol-setup-wizard.Steps.Damage.Auto", description: "midi-qol-setup-wizard.Steps.Damage.AutoDesc" },
      { value: "autoNPC", label: "midi-qol-setup-wizard.Steps.Damage.AutoNPC", description: "midi-qol-setup-wizard.Steps.Damage.AutoNPCDesc" },
      { value: "card", label: "midi-qol-setup-wizard.Steps.Damage.Card", description: "midi-qol-setup-wizard.Steps.Damage.CardDesc" },
      { value: "no", label: "midi-qol-setup-wizard.Steps.Damage.No", description: "midi-qol-setup-wizard.Steps.Damage.NoDesc" }
    ],
    checkboxOptions: [
      {
        id: "enableBleedingDead",
        label: "midi-qol-setup-wizard.Steps.Damage.EnableBleedingDead",
        description: "midi-qol-setup-wizard.Steps.Damage.EnableBleedingDeadDesc",
        defaultEnabled: true
      }
    ],
    expertSettingsSections: [
      {
        title: "midi-qol-setup-wizard.DetailedSection.DamageApplication",
        settings: ["autoApplyDamage", "playerDamageCard", "playerCardDamageDifferent", "addChatDamageButtons", "damageImmunities"]
      },
      {
        title: "midi-qol-setup-wizard.DetailedSection.BleedingDead",
        settings: [
          "addWounded",
          "addWoundedStyle",
          "midiWoundedCondition",
          "addDead",
          "midiDeadCondition",
          "midiUnconsciousCondition",
          "markPlayerDefeated",
          "markNonPlayerDefeated"
        ]
      }
    ],
    getSettingsForChoice(value) {
      return { ...DAMAGE_PRESETS[value] };
    },
    getSettingsForCheckbox(checkboxId, enabled) {
      if (checkboxId === "enableBleedingDead") {
        return {
          addWounded: enabled ? 50 : 0,
          addWoundedStyle: enabled ? "overlay" : "none",
          midiWoundedCondition: enabled ? "bleeding" : "none",
          addDead: enabled ? "overlay" : "none",
          midiDeadCondition: enabled ? "dead" : "none",
          midiUnconsciousCondition: enabled ? "unconscious" : "none",
          markPlayerDefeated: false,
          markNonPlayerDefeated: enabled
        };
      }
      return {};
    }
  },
  // Step 8: Concentration
  {
    id: "concentration",
    title: "midi-qol-setup-wizard.Steps.Concentration.Title",
    description: "midi-qol-setup-wizard.Steps.Concentration.Description",
    choices: [
      { value: "full", label: "midi-qol-setup-wizard.Steps.Concentration.Full", description: "midi-qol-setup-wizard.Steps.Concentration.FullDesc" },
      { value: "prompt", label: "midi-qol-setup-wizard.Steps.Concentration.Prompt", description: "midi-qol-setup-wizard.Steps.Concentration.PromptDesc" },
      { value: "manual", label: "midi-qol-setup-wizard.Steps.Concentration.Manual", description: "midi-qol-setup-wizard.Steps.Concentration.ManualDesc" }
    ],
    expertSettings: [
      "doConcentrationCheck",
      "removeConcentration",
      "singleConcentrationRoll",
      "removeConcentrationEffects",
      "tempHPDamageConcentrationCheck",
      "concentrationIncapacitatedConditionCheck",
      "savesBeforeDamage"
    ],
    getSettingsForChoice(value) {
      return { ...CONCENTRATION_PRESETS[value] };
    }
  },
  // Step 9: Other Settings
  {
    id: "rules",
    title: "midi-qol-setup-wizard.Steps.Rules.Title",
    description: "midi-qol-setup-wizard.Steps.Rules.Description",
    choices: [],
    hideCustomChoice: true,
    alwaysShowSections: true,
    showSettingHints: true,
    expertSettingsSections: [
      {
        title: "midi-qol-setup-wizard.DetailedSection.Range",
        settings: ["checkRange", "nearbyFoe", "nearbyAllyRanged", "wallsBlockRange"]
      },
      {
        title: "midi-qol-setup-wizard.DetailedSection.Visibility",
        settings: ["invisAdvantage", "hiddenAdvantage", "invisVision"]
      },
      {
        title: "midi-qol-setup-wizard.DetailedSection.HouseRules",
        settings: ["optionalCritRule", "criticalNat20", "criticalSaves", "incapacitated", "distanceIncludesHeight", "challengeModeArmor"]
      },
      {
        title: "midi-qol-setup-wizard.DetailedSection.SummonsTransformations",
        settings: ["autoRemoveSummonedCreature", "autoUndoTransformations"]
      },
      {
        title: "midi-qol-setup-wizard.DetailedSection.WorkflowTiming",
        settings: ["waitForDamageApplication"]
      }
    ],
    getSettingsForChoice() {
      return {
        optionalRulesEnabled: false
      };
    }
  }
];
