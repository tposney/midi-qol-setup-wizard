import { isCPRActive, applyCPRCompatibility } from "./cpr-compatibility.js";

/**
 * Factory function to create a profile dropdown with none/enabled/custom states
 * @param {Object} config - Configuration for the dropdown
 * @param {string} config.id - Unique ID for the dropdown
 * @param {string} config.label - Localization key for label
 * @param {string} [config.description] - Localization key for description
 * @param {string} [config.targetStep] - Step ID to sync settings to
 * @param {Object} config.settings - Object mapping setting keys to [noneValue, enabledValue]
 * @param {Function} [config.noneSettingsOverride] - Custom function for none settings (for CPR compatibility etc)
 * @returns {Object} Profile dropdown definition
 */
function createProfileDropdown({ id, label, description, targetStep, settings, noneSettingsOverride }) {
  const settingKeys = Object.keys(settings);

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
    enabledSettings: () => {
      const result = {};
      for (const [key, [, enabledValue]] of Object.entries(settings)) {
        result[key] = enabledValue;
      }
      return result;
    },
    isNone: (s) => {
      // Check if all settings match their none values
      for (const [key, [noneValue]] of Object.entries(settings)) {
        if (s[key] !== noneValue) return false;
      }
      return true;
    },
    isEnabled: (s) => {
      // Check if all settings match their enabled values
      for (const [key, [, enabledValue]] of Object.entries(settings)) {
        if (s[key] !== enabledValue) return false;
      }
      return true;
    }
  };
}

/**
 * Step definitions with simple choices and expert settings mappings
 */
export const WIZARD_STEPS = [
  // Step 1: Automation Profile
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
          autoRollDamage: ["none", "onHit"],
          gmAutoAttack: [false, true],
          gmAutoDamage: ["none", "onHit"]
        },
        // Custom none settings for CPR compatibility
        noneSettingsOverride: () => {
          const damageValue = isCPRActive() ? "onHit" : "none";
          return {
            autoRollAttack: false,
            autoRollDamage: damageValue,
            gmAutoAttack: false,
            gmAutoDamage: damageValue
          };
        }
      }),
      createProfileDropdown({
        id: "autoTarget",
        label: "midi-qol-setup-wizard.Profile.AutoTarget",
        description: "midi-qol-setup-wizard.Profile.AutoTargetDesc",
        targetStep: "targeting",
        settings: {
          autoTarget: ["none", "wallsBlockIgnoreDefeated"],
          rangeTarget: ["none", "alwaysIgnoreDefeated"]
        }
      }),
      createProfileDropdown({
        id: "checkHits",
        label: "midi-qol-setup-wizard.Profile.CheckHits",
        description: "midi-qol-setup-wizard.Profile.CheckHitsDesc",
        targetStep: "checkHits",
        settings: {
          autoCheckHit: ["none", "all"]
        }
      }),
      createProfileDropdown({
        id: "checkSaves",
        label: "midi-qol-setup-wizard.Profile.CheckSaves",
        description: "midi-qol-setup-wizard.Profile.CheckSavesDesc",
        targetStep: "saves",
        settings: {
          autoCheckSaves: ["none", "allShow"]
        }
      }),
      createProfileDropdown({
        id: "applyDamage",
        label: "midi-qol-setup-wizard.Profile.ApplyDamage",
        description: "midi-qol-setup-wizard.Profile.ApplyDamageDesc",
        targetStep: "damage",
        settings: {
          autoApplyDamage: ["no", "yesCard"]
        }
      }),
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
        settings: ["autoCheckSaves", "autoApplyDamage", "autoItemEffects", "autoCEEffects"]
      }
    ],
    getSettingsForChoice(value) {
      const settings = {
        autoRollAttack: value === "full" || value === "semi",
        autoFastForward: value === "full" ? "all" : value === "semi" ? "attack" : "off",
        autoFastForwardAbilityRolls: value === "full",
        autoRollDamage: value === "full" || value === "semi" ? "onHit" : "none",
        confirmAttackDamage: value === "full" ? "none" : value === "semi" ? "gmOnly" : "none",
        gmAutoAttack: value === "full" || value === "semi",
        gmAutoFastForwardAttack: value === "full" || value === "semi",
        gmAutoDamage: value === "full" || value === "semi" ? "onHit" : "none",
        gmAutoFastForwardDamage: value === "full" || value === "semi",
        autoCheckHit: value === "full" || value === "semi" ? "all" : "none",
        autoTarget: value === "full" ? "wallsBlockIgnoreDefeated" : "none",
        rangeTarget: value === "full" ? "alwaysIgnoreDefeated" : "none",
        autoCheckSaves: value === "full" || value === "semi" ? "all" : "none",
        autoApplyDamage: value === "full" ? "yesCard" : value === "semi" ? "yesCardNPC" : "no",
        autoItemEffects: value === "full" || value === "semi" ? "applyRemove" : "off",
        autoCEEffects: value === "full" ? "itempri" : "none"
      };
      return applyCPRCompatibility(settings);
    }
  },
  // Step 2: Installed Modules
  {
    id: "modules",
    title: "midi-qol-setup-wizard.Steps.Modules.Title",
    description: "midi-qol-setup-wizard.Steps.Modules.Description",
    isModulesStep: true,
    choices: [],
    hideCustomChoice: true,
    alwaysShowSections: true,
    getSettingsForChoice(value) {
      return {};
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
        settings: ["hideRollDetails", "dnd5e.attackRollVisibility", "mergeCard", "mergeCardCondensed", "ghostRolls"]
      },
      {
        title: "midi-qol-setup-wizard.DetailedSection.DamageRolls",
        settings: ["playerDamageCard", "addChatDamageButtons", "displayBonusRolls"]
      },
      {
        title: "midi-qol-setup-wizard.DetailedSection.CriticalDamage",
        settings: ["criticalDamage", "criticalDamageGM"]
      }
    ],
    getSettingsForChoice(value) {
      return {
        hideRollDetails: value === "minimal" ? "all" : value === "limited" ? "hitDamage" : "none",
        "dnd5e.attackRollVisibility": value === "minimal" ? "none" : value === "limited" ? "hideAC" : "all",
        mergeCard: true,
        mergeCardCondensed: value === "minimal",
        ghostRolls: value === "minimal" || value === "limited",
        highlightSuccess: value !== "minimal",
        coloredBorders: value === "full" ? "borderNamesText" : "none",
        playerDamageCard: value === "full" ? "npcplayerbuttons" : "none",
        addChatDamageButtons: value === "full" ? "both" : "none",
        displayBonusRolls: value === "full",
        criticalDamage: "default",
        criticalDamageGM: "default"
      };
    }
  },
  // Step 4: Targeting
  {
    id: "targeting",
    title: "midi-qol-setup-wizard.Steps.Targeting.Title",
    description: "midi-qol-setup-wizard.Steps.Targeting.Description",
    choices: [
      { value: "auto", label: "midi-qol-setup-wizard.Steps.Targeting.Auto", description: "midi-qol-setup-wizard.Steps.Targeting.AutoDesc" },
      { value: "manual", label: "midi-qol-setup-wizard.Steps.Targeting.Manual", description: "midi-qol-setup-wizard.Steps.Targeting.ManualDesc" },
      { value: "mixed", label: "midi-qol-setup-wizard.Steps.Targeting.Mixed", description: "midi-qol-setup-wizard.Steps.Targeting.MixedDesc" }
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
    expertSettings: ["autoTarget", "rangeTarget", "requiresTargets"],
    getSettingsForChoice(value) {
      return {
        autoTarget: value === "manual" ? "none" : "wallsBlockIgnoreDefeated",
        rangeTarget: value === "auto" ? "alwaysIgnoreDefeated" : "none",
        requiresTargets: value === "manual" ? "always" : "none"
      };
    },
    getSettingsForSecondaryChoice(value) {
      const baseConfirmation = {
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

      if (value === "disabled") {
        return { targetConfirmation: baseConfirmation };
      } else if (value === "whenNeeded") {
        return {
          targetConfirmation: {
            ...baseConfirmation,
            enabled: true,
            noneTargeted: true,
            hasAttack: true,
            hasCreatureTarget: true,
            longRange: true,
            inCover: true,
            mixedDisposition: true
          }
        };
      } else { // always
        return {
          targetConfirmation: {
            ...baseConfirmation,
            enabled: true,
            always: true
          }
        };
      }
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
      }
    ],
    getSettingsForChoice(value) {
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
      { value: "gm", label: "midi-qol-setup-wizard.Steps.Saves.GM", description: "midi-qol-setup-wizard.Steps.Saves.GMDesc" },
      { value: "player", label: "midi-qol-setup-wizard.Steps.Saves.Player", description: "midi-qol-setup-wizard.Steps.Saves.PlayerDesc" },
      { value: "auto", label: "midi-qol-setup-wizard.Steps.Saves.Auto", description: "midi-qol-setup-wizard.Steps.Saves.AutoDesc" }
    ],
    expertSettingsSections: [
      {
        title: "midi-qol-setup-wizard.DetailedSection.SavingThrows",
        settings: ["autoCheckSaves", "playerRollSaves", "rollNPCSaves", "rollNPCLinkedSaves"]
      },
      {
        title: "midi-qol-setup-wizard.DetailedSection.SaveDisplay",
        settings: ["dnd5e.challengeVisibility", "displaySaveAdvantage"]
      }
    ],
    getSettingsForChoice(value) {
      return {
        autoCheckSaves: "allShow",
        playerRollSaves: value === "auto" ? "auto" : value === "player" ? "noneDialogPrivate" : "none",
        rollNPCSaves: "auto",
        rollNPCLinkedSaves: "auto",
        "dnd5e.challengeVisibility": value === "gm" ? "none" : "all",
        displaySaveAdvantage: true
      };
    }
  },
  // Step 7: Damage Application
  {
    id: "damage",
    title: "midi-qol-setup-wizard.Steps.Damage.Title",
    description: "midi-qol-setup-wizard.Steps.Damage.Description",
    choices: [
      { value: "auto", label: "midi-qol-setup-wizard.Steps.Damage.Auto", description: "midi-qol-setup-wizard.Steps.Damage.AutoDesc" },
      { value: "card", label: "midi-qol-setup-wizard.Steps.Damage.Card", description: "midi-qol-setup-wizard.Steps.Damage.CardDesc" },
      { value: "click", label: "midi-qol-setup-wizard.Steps.Damage.Click", description: "midi-qol-setup-wizard.Steps.Damage.ClickDesc" }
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
        settings: ["autoApplyDamage", "playerDamageCard", "addChatDamageButtons", "damageImmunities"]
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
      return {
        autoApplyDamage: value === "auto" ? "yesCard" : value === "click" ? "yesCardNPC" : "noCard",
        playerDamageCard: "none",
        addChatDamageButtons: value === "card" ? "both" : "none",
        damageImmunities: value === "auto" ? "immunityPhysical" : "none"
      };
    },
    getSettingsForCheckbox(checkboxId, enabled) {
      if (checkboxId === "enableBleedingDead") {
        return {
          addWounded: enabled ? 50 : 0,
          addWoundedStyle: enabled ? "normal" : "none",
          midiWoundedCondition: enabled ? "wounded" : "none",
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
      "concentrationIncapacitatedConditionCheck"
    ],
    getSettingsForChoice(value) {
      if (value === "full") {
        return {
          doConcentrationCheck: "item",
          removeConcentration: true,
          singleConcentrationRoll: true,
          removeConcentrationEffects: "effectsTemplates",
          tempHPDamageConcentrationCheck: true,
          concentrationIncapacitatedConditionCheck: true
        };
      } else if (value === "prompt") {
        return {
          doConcentrationCheck: "chat",
          removeConcentration: true,
          singleConcentrationRoll: false,
          removeConcentrationEffects: "effects",
          tempHPDamageConcentrationCheck: false,
          concentrationIncapacitatedConditionCheck: true
        };
      } else { // manual
        return {
          doConcentrationCheck: "none",
          removeConcentration: false,
          singleConcentrationRoll: false,
          removeConcentrationEffects: "none",
          tempHPDamageConcentrationCheck: false,
          concentrationIncapacitatedConditionCheck: false
        };
      }
    }
  },
  // Step 9: Optional Rules
  {
    id: "rules",
    title: "midi-qol-setup-wizard.Steps.Rules.Title",
    description: "midi-qol-setup-wizard.Steps.Rules.Description",
    choices: [],
    hideCustomChoice: true,
    alwaysShowSections: true,
    expertSettingsSections: [
      {
        title: "midi-qol-setup-wizard.DetailedSection.Range",
        settings: ["checkRange", "nearbyFoe", "nearbyAllyRanged", "wallsBlockRange"]
      },
      {
        title: "midi-qol-setup-wizard.DetailedSection.Visibility",
        settings: ["invisAdvantage", "hiddenAdvantage"]
      },
      {
        title: "midi-qol-setup-wizard.DetailedSection.HouseRules",
        settings: ["optionalCritRule", "criticalNat20", "criticalSaves", "incapacitated", "distanceIncludesHeight", "challengeModeArmor"]
      }
    ],
    getSettingsForChoice(value) {
      return {
        optionalRulesEnabled: false
      };
    }
  }
];
