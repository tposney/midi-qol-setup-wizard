/**
 * Midi-QOL Setup Wizard
 * A step-by-step configuration wizard for midi-qol settings
 */

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

// Import from separate modules
import { SETTING_DEFINITIONS } from "./setting-definitions.js";
import { MODULE_DEFINITIONS, AUTOMATION_PROFILES } from "./module-definitions.js";
import { WIZARD_STEPS } from "./wizard-steps.js";
import { isCPRActive, getCPRIncompatibilities } from "./cpr-compatibility.js";

const MODULE_ID = "midi-qol-setup-wizard";

// Cover module IDs in priority order (matches the order in MODULE_DEFINITIONS.cover)
const COVER_MODULE_IDS = ["simplecover5e", "levelsautocover", "tokencover", "simbuls-cover-calculator"];

// Saving throw module option values mapped to their required module IDs
const SAVING_THROW_MODULES = {
  "mtb": "monks-tokenbar",
  "ftb": "flash-rolls-5e",
  "rer": "epic-rolls-5e"
};

// Settings that use saving throw module options
const SAVING_THROW_SETTINGS = ["playerRollSaves", "rollNPCSaves", "rollNPCLinkedSaves"];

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
 * Check if a saving throw module option's required module is active
 * @param {string} optionValue - The option value (e.g., "mtb", "ftb", "rer")
 * @returns {boolean} True if the required module is active
 */
function isSavingThrowModuleActive(optionValue) {
  const moduleId = SAVING_THROW_MODULES[optionValue];
  if (!moduleId) return true; // Not a module-dependent option
  return game.modules.get(moduleId)?.active ?? false;
}

export class MidiSetupWizard extends HandlebarsApplicationMixin(ApplicationV2) {
  #currentStep = 0;
  #simpleChoices = {};
  #secondaryChoices = {};
  #detailedSettings = {};
  #detailedMode = {};
  #checkboxOptions = {};
  #initialState = null;
  #settingsSaved = false;
  #requiredModulesActive = true;
  #settingsHookId = null;
  #isApplyingSettings = false; // Flag to prevent re-initialization during our own apply
  #pendingModuleChanges = {}; // Track pending module activation/deactivation changes
  #originalModuleStates = {}; // Store original module states when wizard opens

  constructor(options = {}) {
    super(options);
    this.#requiredModulesActive = this.#checkRequiredModules();

    // If required modules aren't active, force to modules tab (index 0)
    if (!this.#requiredModulesActive) {
      this.#currentStep = 0; // Modules tab
    }

    // Store original module states for all modules we care about
    this.#captureOriginalModuleStates();

    this.#initializeState();
    if (this.#requiredModulesActive) {
      this.#initializeFromCurrentSettings();
    }
    this.#saveInitialState();

    // Register hook to listen for midi-qol setting changes
    this.#settingsHookId = Hooks.on("midi-qol.ConfigSettingsChanged", () => {
      if (this.#isApplyingSettings) return;
      if (this.#settingsSaved) return; // Don't re-initialize after settings were applied via wizard
      if (this.#requiredModulesActive) {
        this.#initializeFromCurrentSettings();
        this.#saveInitialState();
        this.render();
      }
    });
  }

  #checkRequiredModules() {
    for (const mod of MODULE_DEFINITIONS.required) {
      const moduleData = game.modules.get(mod.id);
      if (!moduleData?.active) return false;

      // Check version if minVersion is specified
      const minVersion = mod.minVersion || "0.0.0";
      if (minVersion !== "0.0" && minVersion !== "0.0.0") {
        if (foundry.utils.isNewerVersion(minVersion, moduleData.version || "0.0.0")) {
          return false;
        }
      }
    }
    return true;
  }

  #captureOriginalModuleStates() {
    // Capture the active state of all modules we display in the wizard
    const allModules = [
      ...MODULE_DEFINITIONS.required,
      ...MODULE_DEFINITIONS.featureSupport,
      ...MODULE_DEFINITIONS.automationLibraries,
      ...MODULE_DEFINITIONS.savingThrows,
      ...MODULE_DEFINITIONS.cover,
      ...MODULE_DEFINITIONS.optional
    ];
    for (const mod of allModules) {
      const moduleData = game.modules.get(mod.id);
      this.#originalModuleStates[mod.id] = moduleData?.active ?? false;
    }
  }

  #getEffectiveModuleState(moduleId) {
    // Return the effective state: pending change if exists, otherwise original state
    if (moduleId in this.#pendingModuleChanges) {
      return this.#pendingModuleChanges[moduleId];
    }
    return this.#originalModuleStates[moduleId] ?? (game.modules.get(moduleId)?.active ?? false);
  }

  // ============================================
  // Static Properties
  // ============================================

  static DEFAULT_OPTIONS = {
    id: "midi-qol-setup-wizard",
    tag: "form",
    window: {
      title: "midi-qol-setup-wizard.Title",
      contentClasses: ["midi-setup-wizard"],
      resizable: true
    },
    position: {
      width: 650,
      height: 700
    },
    form: {
      closeOnSubmit: false,
      handler: MidiSetupWizard.#onSubmit
    }
  };

  static PARTS = {
    wizard: {
      template: "modules/midi-qol-setup-wizard/templates/wizard.hbs",
      // Preserve scroll position during re-render for all scrollable containers
      scrollable: ["", ".wizard-detailed", ".wizard-modules"]
    }
  };

  get title() {
    return game.i18n.localize("midi-qol-setup-wizard.Title");
  }

  async _onExportSettings() {
    try {
      const midiAPI = globalThis.MidiQOL;
      if (!midiAPI?.TroubleShooter?.exportTroubleShooterData) {
        throw new Error("TroubleShooter.exportTroubleShooterData not available in MidiQOL API");
      }
      midiAPI.TroubleShooter.exportTroubleShooterData();
      ui.notifications.info(game.i18n.localize("midi-qol-setup-wizard.ExportSettingsSuccess"));
    } catch (e) {
      console.error("midi-qol-setup-wizard: Failed to export settings", e);
      ui.notifications.error(game.i18n.localize("midi-qol-setup-wizard.ExportSettingsError"));
    }
  }

  async _onLoadSettings() {
    const midiAPI = globalThis.MidiQOL;
    if (!midiAPI?.importSettingsFromJSON) {
      console.error("midi-qol-setup-wizard: importSettingsFromJSON not available in MidiQOL API");
      ui.notifications.error(game.i18n.localize("midi-qol-setup-wizard.LoadSettingsError"));
      return;
    }

    // Create file input for selecting the JSON file
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json";

    input.addEventListener("change", async (event) => {
      const file = event.target.files[0];
      if (!file) return;

      try {
        const text = await file.text();
        const json = JSON.parse(text);

        // Confirm before applying
        const confirmed = await foundry.applications.api.DialogV2.confirm({
          window: { title: game.i18n.localize("midi-qol-setup-wizard.LoadSettingsConfirmTitle") },
          content: game.i18n.localize("midi-qol-setup-wizard.LoadSettingsConfirmContent"),
          yes: { label: game.i18n.localize("midi-qol-setup-wizard.LoadSettingsApply") },
          no: { label: game.i18n.localize("Cancel") }
        });

        if (confirmed) {
          await midiAPI.importSettingsFromJSON(json);
          ui.notifications.info(game.i18n.localize("midi-qol-setup-wizard.LoadSettingsSuccess"));
          // Re-initialize wizard state from the imported settings
          this.#initializeFromCurrentSettings();
          this.#saveInitialState();
          this.render();
        }
      } catch (parseError) {
        console.error("midi-qol-setup-wizard: Failed to parse settings file", parseError);
        ui.notifications.error(game.i18n.localize("midi-qol-setup-wizard.LoadSettingsParseError"));
      }
    });

    input.click();
  }

  // ============================================
  // Initialization Methods
  // ============================================

  #initializeState() {
    for (const step of WIZARD_STEPS) {
      this.#detailedMode[step.id] = false;

      if (step.checkboxOptions) {
        this.#checkboxOptions[step.id] = {};
        for (const opt of step.checkboxOptions) {
          this.#checkboxOptions[step.id][opt.id] = opt.defaultEnabled;
        }
      }

      if (step.secondaryChoices) {
        this.#secondaryChoices[step.id] = step.secondaryChoices.defaultValue;
      }
    }
  }

  #initializeFromCurrentSettings() {
    try {
      const currentSettings = game.settings.get("midi-qol", "ConfigSettings");
      const targetConfirmation = game.settings.get("midi-qol", "TargetConfirmation") || {};

      for (const step of WIZARD_STEPS) {
        this.#detailedSettings[step.id] = {};

        const allStepSettings = this.#getStepSettingKeys(step);
        for (const settingKey of allStepSettings) {
          const def = SETTING_DEFINITIONS[settingKey];
          if (!def) continue;

          let currentValue;
          if (def.isDnd5eSetting) {
            const dnd5eKey = settingKey.replace("dnd5e.", "");
            currentValue = game.settings.get("dnd5e", dnd5eKey);
          } else if (def.isOptionalRule) {
            currentValue = currentSettings.optionalRules?.[settingKey] ?? this.#getDefaultForSetting(settingKey);
          } else if (def.isMidiTopLevel) {
            const settingPascalCase = settingKey.charAt(0).toUpperCase() + settingKey.slice(1);
            currentValue = game.settings.get("midi-qol", settingPascalCase);
          } else {
            currentValue = currentSettings[settingKey] ?? this.#getDefaultForSetting(settingKey);
          }

          this.#detailedSettings[step.id][settingKey] = currentValue;
        }

        this.#simpleChoices[step.id] = this.#findMatchingChoice(step);

        if (step.checkboxOptions && step.getSettingsForCheckbox) {
          for (const opt of step.checkboxOptions) {
            const enabled = this.#isCheckboxEnabledFromSettings(step, opt.id);
            this.#checkboxOptions[step.id][opt.id] = enabled;
          }
        }
      }

      for (const step of WIZARD_STEPS) {
        if (step.secondaryChoices && step.getSettingsForSecondaryChoice) {
          this.#secondaryChoices[step.id] = this.#findMatchingSecondaryChoice(step, targetConfirmation);
        }
      }

      this.#simpleChoices.profile = this.#findMatchingProfile() || "full";

    } catch (e) {
      console.warn("midi-qol-setup-wizard: Could not read current settings, using defaults", e);
      this.#simpleChoices.profile = "full";
      this.#applyProfileDefaults("full");
    }
  }

  #saveInitialState() {
    this.#initialState = {
      simpleChoices: JSON.parse(JSON.stringify(this.#simpleChoices)),
      secondaryChoices: JSON.parse(JSON.stringify(this.#secondaryChoices)),
      detailedSettings: JSON.parse(JSON.stringify(this.#detailedSettings)),
      checkboxOptions: JSON.parse(JSON.stringify(this.#checkboxOptions))
    };
  }

  #hasUnsavedChanges() {
    if (this.#settingsSaved) return false;
    if (!this.#initialState) return false;

    const currentState = {
      simpleChoices: this.#simpleChoices,
      secondaryChoices: this.#secondaryChoices,
      detailedSettings: this.#detailedSettings,
      checkboxOptions: this.#checkboxOptions
    };

    return JSON.stringify(currentState) !== JSON.stringify(this.#initialState);
  }

  // ============================================
  // Setting Helpers
  // ============================================

  #getStepSettingKeys(step) {
    const keys = new Set();

    if (step.expertSettingsSections) {
      for (const section of step.expertSettingsSections) {
        for (const key of section.settings) keys.add(key);
      }
    }

    if (step.expertSettings) {
      for (const key of step.expertSettings) keys.add(key);
    }

    if (step.inlineSettings) {
      for (const key of step.inlineSettings) keys.add(key);
    }

    if (step.getSettingsForChoice) {
      // Get sample settings from choices or dropdownOptions
      const firstOption = step.choices?.length > 0
        ? step.choices[0].value
        : step.dropdownOptions?.[0]?.value;
      if (firstOption) {
        const sampleSettings = step.getSettingsForChoice(firstOption);
        for (const key of Object.keys(sampleSettings)) keys.add(key);
      }
    }

    if (step.checkboxOptions && step.getSettingsForCheckbox) {
      for (const opt of step.checkboxOptions) {
        const checkboxSettings = step.getSettingsForCheckbox(opt.id, true);
        for (const key of Object.keys(checkboxSettings)) keys.add(key);
      }
    }

    return keys;
  }

  #getDefaultForSetting(settingKey) {
    const def = SETTING_DEFINITIONS[settingKey];
    if (!def) return null;

    if (def.type === "boolean") return false;
    if (def.type === "number") return 0;
    if (def.type === "select" && def.options?.length > 0) {
      return def.options[0][0];
    }
    return null;
  }

  #findMatchingChoice(step) {
    if (!step.getSettingsForChoice) return step.choices[0]?.value;

    const currentSettings = this.#detailedSettings[step.id];
    if (!currentSettings) return step.choices[0]?.value;

    for (const choice of step.choices) {
      const choiceSettings = step.getSettingsForChoice(choice.value);
      let matches = true;

      for (const [key, expectedValue] of Object.entries(choiceSettings)) {
        if (currentSettings[key] !== expectedValue) {
          matches = false;
          break;
        }
      }

      if (matches) return choice.value;
    }

    return step.choices[0]?.value;
  }

  #isCheckboxEnabledFromSettings(step, checkboxId) {
    const currentSettings = this.#detailedSettings[step.id];

    if (step.isCheckboxEnabled) {
      return step.isCheckboxEnabled(checkboxId, currentSettings);
    }

    if (!step.getSettingsForCheckbox) return false;

    const enabledSettings = step.getSettingsForCheckbox(checkboxId, true);
    const disabledSettings = step.getSettingsForCheckbox(checkboxId, false);

    let enabledScore = 0;
    let disabledScore = 0;

    for (const [key, enabledValue] of Object.entries(enabledSettings)) {
      if (currentSettings[key] === enabledValue) enabledScore++;
    }

    for (const [key, disabledValue] of Object.entries(disabledSettings)) {
      if (currentSettings[key] === disabledValue) disabledScore++;
    }

    return enabledScore > disabledScore;
  }

  #findMatchingSecondaryChoice(step, targetConfirmation) {
    if (!step.getSettingsForSecondaryChoice) return step.secondaryChoices.defaultValue;

    for (const choice of step.secondaryChoices.choices) {
      const choiceSettings = step.getSettingsForSecondaryChoice(choice.value);

      if (choiceSettings.targetConfirmation) {
        let matches = true;
        for (const [key, value] of Object.entries(choiceSettings.targetConfirmation)) {
          if (targetConfirmation[key] !== value) {
            matches = false;
            break;
          }
        }
        if (matches) return choice.value;
      }
    }

    return step.secondaryChoices.defaultValue;
  }

  #findMatchingProfile() {
    for (const [profileKey, profile] of Object.entries(AUTOMATION_PROFILES)) {
      let matches = true;

      for (const [stepId, expectedChoice] of Object.entries(profile.defaults)) {
        if (this.#simpleChoices[stepId] !== expectedChoice) {
          matches = false;
          break;
        }
      }

      if (matches) return profileKey;
    }

    return null;
  }

  #applyProfileDefaults(profileKey) {
    const profile = AUTOMATION_PROFILES[profileKey];
    if (!profile) return;

    // Set simple choices from profile defaults
    for (const [stepId, choiceValue] of Object.entries(profile.defaults)) {
      this.#simpleChoices[stepId] = choiceValue;
    }

    this.#detailedSettings = {};

    // First pass: Apply base settings for all steps
    for (const step of WIZARD_STEPS) {
      if (step.getSettingsForChoice) {
        const choiceValue = this.#simpleChoices[step.id];
        if (choiceValue) {
          this.#detailedSettings[step.id] = { ...step.getSettingsForChoice(choiceValue) };
        }
      }

      if (step.checkboxOptions && step.getSettingsForCheckbox) {
        for (const opt of step.checkboxOptions) {
          const enabled = this.#checkboxOptions[step.id]?.[opt.id] ?? opt.defaultEnabled;
          const checkboxSettings = step.getSettingsForCheckbox(opt.id, enabled);
          this.#detailedSettings[step.id] = {
            ...this.#detailedSettings[step.id],
            ...checkboxSettings
          };
        }
      }

      if (profile.settingDefaults?.[step.id]) {
        this.#detailedSettings[step.id] = {
          ...this.#detailedSettings[step.id],
          ...profile.settingDefaults[step.id]
        };
      }
    }

    // Second pass: Process profile dropdowns (after all target steps have their settings)
    for (const step of WIZARD_STEPS) {
      if (step.profileDropdowns) {
        for (const dropdown of step.profileDropdowns) {
          if (dropdown.targetStep) {
            let dropdownSettings;

            if (dropdown.isMultiOption) {
              // For multi-option dropdowns, determine the current value from already-applied settings
              // then get the full settings for that value
              const targetSettings = this.#detailedSettings[dropdown.targetStep] || {};
              const currentValue = dropdown.getCurrentValue(targetSettings);
              dropdownSettings = dropdown.getSettingsForValue(currentValue);
            } else {
              // Standard none/enabled dropdown
              const profileSettings = this.#detailedSettings[step.id] || {};
              const isEnabled = dropdown.isEnabled(profileSettings);
              dropdownSettings = isEnabled ? dropdown.enabledSettings() : dropdown.noneSettings();
            }

            this.#detailedSettings[dropdown.targetStep] = {
              ...this.#detailedSettings[dropdown.targetStep],
              ...dropdownSettings
            };

            // Also sync to the profile step so the dropdown shows the correct value
            this.#detailedSettings[step.id] = {
              ...this.#detailedSettings[step.id],
              ...dropdownSettings
            };
          }
        }
      }
    }
  }

  #isCustomSettings(step) {
    if (!step.getSettingsForChoice) return false;

    // Get the list of options to check against - either choices or dropdownOptions
    const options = (step.choices && step.choices.length > 0)
      ? step.choices
      : (step.useDropdown && step.dropdownOptions)
        ? step.dropdownOptions
        : null;

    if (!options || options.length === 0) return false;

    const currentSettings = this.#detailedSettings[step.id];
    if (!currentSettings) return false;

    for (const option of options) {
      const presetSettings = step.getSettingsForChoice(option.value);

      let fullPresetSettings = { ...presetSettings };
      if (step.checkboxOptions && step.getSettingsForCheckbox) {
        for (const opt of step.checkboxOptions) {
          const checkboxEnabled = this.#checkboxOptions[step.id]?.[opt.id] ?? opt.defaultEnabled;
          const checkboxSettings = step.getSettingsForCheckbox(opt.id, checkboxEnabled);
          fullPresetSettings = { ...fullPresetSettings, ...checkboxSettings };
        }
      }

      let matches = true;
      for (const [key, presetValue] of Object.entries(fullPresetSettings)) {
        // Skip settings marked as excludeFromCustomCheck
        const def = SETTING_DEFINITIONS[key];
        if (def?.excludeFromCustomCheck) continue;

        if (currentSettings[key] !== presetValue) {
          matches = false;
          break;
        }
      }

      if (matches) return false;
    }

    return true;
  }

  /**
   * Find which preset (if any) matches the current detailed settings
   * @param {Object} step - The current step configuration
   * @returns {string|null} The value of the matching preset, or null if none match
   */
  #findMatchingPreset(step) {
    if (!step.getSettingsForChoice) return null;

    const options = (step.choices && step.choices.length > 0)
      ? step.choices
      : (step.useDropdown && step.dropdownOptions)
        ? step.dropdownOptions
        : null;

    if (!options || options.length === 0) return null;

    const currentSettings = this.#detailedSettings[step.id];
    if (!currentSettings) return null;

    for (const option of options) {
      const presetSettings = step.getSettingsForChoice(option.value);

      let fullPresetSettings = { ...presetSettings };
      if (step.checkboxOptions && step.getSettingsForCheckbox) {
        for (const opt of step.checkboxOptions) {
          const checkboxEnabled = this.#checkboxOptions[step.id]?.[opt.id] ?? opt.defaultEnabled;
          const checkboxSettings = step.getSettingsForCheckbox(opt.id, checkboxEnabled);
          fullPresetSettings = { ...fullPresetSettings, ...checkboxSettings };
        }
      }

      let matches = true;
      for (const [key, presetValue] of Object.entries(fullPresetSettings)) {
        const def = SETTING_DEFINITIONS[key];
        if (def?.excludeFromCustomCheck) continue;

        if (currentSettings[key] !== presetValue) {
          matches = false;
          break;
        }
      }

      if (matches) return option.value;
    }

    return null;
  }

  /**
   * Get the list of customizations (differences between selected preset and current settings)
   * @param {Object} step - The current step configuration
   * @returns {Array} Array of {key, label, presetValue, presetLabel, currentValue, currentLabel}
   */
  #getCustomizations(step) {
    if (!step.getSettingsForChoice) return [];
    // Check for choices or dropdownOptions
    const hasOptions = (step.choices && step.choices.length > 0) || (step.dropdownOptions && step.dropdownOptions.length > 0);
    if (!hasOptions) return [];

    const selectedChoice = this.#simpleChoices[step.id];
    if (!selectedChoice) return [];

    const currentSettings = this.#detailedSettings[step.id];
    if (!currentSettings) return [];

    // Get preset settings for the selected choice
    let presetSettings = step.getSettingsForChoice(selectedChoice);
    if (!presetSettings) return [];

    // Include checkbox settings in the preset
    if (step.checkboxOptions && step.getSettingsForCheckbox) {
      for (const opt of step.checkboxOptions) {
        const checkboxEnabled = this.#checkboxOptions[step.id]?.[opt.id] ?? opt.defaultEnabled;
        const checkboxSettings = step.getSettingsForCheckbox(opt.id, checkboxEnabled);
        presetSettings = { ...presetSettings, ...checkboxSettings };
      }
    }

    const customizations = [];
    for (const [key, presetValue] of Object.entries(presetSettings)) {
      // Skip settings marked as excludeFromCustomCheck
      const def = SETTING_DEFINITIONS[key];
      if (def?.excludeFromCustomCheck) continue;

      const currentValue = currentSettings[key];
      if (currentValue !== presetValue) {
        // Get human-readable labels for the values
        const settingLabel = def?.label ? game.i18n.localize(def.label) : key;
        let presetLabel = String(presetValue);
        let currentLabel = String(currentValue);

        // If it's a select, try to get the option labels
        if (def?.type === "select" && def.options) {
          const presetOptKey = def.options[presetValue];
          const currentOptKey = def.options[currentValue];
          if (presetOptKey) presetLabel = game.i18n.localize(presetOptKey);
          if (currentOptKey) currentLabel = game.i18n.localize(currentOptKey);
        } else if (def?.type === "boolean") {
          presetLabel = presetValue ? "✓" : "✗";
          currentLabel = currentValue ? "✓" : "✗";
        }

        customizations.push({
          key,
          label: settingLabel,
          presetValue,
          presetLabel,
          currentValue,
          currentLabel
        });
      }
    }

    return customizations;
  }

  // ============================================
  // Context Building Helpers
  // ============================================

  #buildSettingData(settingKey, stepId) {
    const def = SETTING_DEFINITIONS[settingKey];
    if (!def) return null;

    const currentValue = this.#detailedSettings[stepId]?.[settingKey];
    let settingOptions = null;

    if (def.type === "select") {
      if (def.isDnd5eSetting) {
        // Use dnd5e's own choices object directly
        const dnd5eSettingKey = settingKey.replace("dnd5e.", "");
        const settingConfig = game.settings.settings.get(`dnd5e.${dnd5eSettingKey}`);
        if (settingConfig?.choices) {
          settingOptions = settingConfig.choices;
        }
      } else if (def.isDynamicCondition) {
        // Build options object dynamically from CONFIG.statusEffects
        settingOptions = { "none": "None" };
        for (const effect of CONFIG.statusEffects) {
          if (effect.id) {
            settingOptions[effect.id] = effect.name ?? effect.label ?? effect.id;
          }
        }
      } else if (def.options) {
        // For coverCalculation and wallsBlockRange, mark inactive modules in labels
        if (settingKey === "coverCalculation" || settingKey === "wallsBlockRange") {
          settingOptions = {};
          for (const [value, labelKey] of Object.entries(def.options)) {
            if (COVER_MODULE_IDS.includes(value) && !isCoverModuleActive(value)) {
              // Localize the label and append "(Not Active)" for inactive modules
              const localizedLabel = game.i18n.localize(labelKey);
              const notActiveText = game.i18n.localize("midi-qol-setup-wizard.NotActive");
              settingOptions[value] = `${localizedLabel} (${notActiveText})`;
            } else {
              settingOptions[value] = labelKey;
            }
          }
        } else if (SAVING_THROW_SETTINGS.includes(settingKey)) {
          // For saving throw settings, mark inactive module options
          settingOptions = {};
          for (const [value, labelKey] of Object.entries(def.options)) {
            if (SAVING_THROW_MODULES[value] && !isSavingThrowModuleActive(value)) {
              // Localize the label and append "(Not Active)" for inactive modules
              const localizedLabel = game.i18n.localize(labelKey);
              const notActiveText = game.i18n.localize("midi-qol-setup-wizard.NotActive");
              settingOptions[value] = `${localizedLabel} (${notActiveText})`;
            } else {
              settingOptions[value] = labelKey;
            }
          }
        } else {
          // Use options object directly - selectOptions helper will localize
          settingOptions = def.options;
        }
      }
    }

    // Derive hint key from label key (replace .Name with .Hint)
    let hint = null;
    if (def.label && def.label.endsWith(".Name")) {
      const hintKey = def.label.replace(".Name", ".Hint");
      const hintText = game.i18n.localize(hintKey);
      // Only include hint if it was actually translated (not just returned as-is)
      if (hintText !== hintKey) {
        hint = hintText;
      }
    }

    return {
      key: settingKey,
      label: game.i18n.localize(def.label),
      type: def.type,
      currentValue,
      options: settingOptions,
      checked: def.type === "boolean" ? currentValue : false,
      hint
    };
  }

  #buildDetailedSections(step) {
    const sections = [];
    if (!step.expertSettingsSections) return sections;

    for (const section of step.expertSettingsSections) {
      const sectionSettings = [];
      for (const settingKey of section.settings) {
        const settingData = this.#buildSettingData(settingKey, step.id);
        if (settingData) sectionSettings.push(settingData);
      }
      sections.push({
        title: game.i18n.localize(section.title),
        settings: sectionSettings
      });
    }
    return sections;
  }

  #buildDetailedSettings(step) {
    const settings = [];
    if (!step.expertSettings) return settings;

    for (const settingKey of step.expertSettings) {
      const settingData = this.#buildSettingData(settingKey, step.id);
      if (settingData) settings.push(settingData);
    }
    return settings;
  }

  #buildInlineSettings(step) {
    const settings = [];
    if (!step.inlineSettings) return settings;

    for (const settingKey of step.inlineSettings) {
      const settingData = this.#buildSettingData(settingKey, step.id);
      if (settingData) settings.push(settingData);
    }
    return settings;
  }

  #buildCheckboxOptions(step) {
    const options = [];
    if (!step.checkboxOptions) return options;

    for (const opt of step.checkboxOptions) {
      options.push({
        id: opt.id,
        label: game.i18n.localize(opt.label),
        description: opt.description ? game.i18n.localize(opt.description) : null,
        checked: this.#checkboxOptions[step.id]?.[opt.id] ?? opt.defaultEnabled
      });
    }
    return options;
  }

  #buildSecondaryChoices(step) {
    if (!step.secondaryChoices) return null;

    const currentSecondaryValue = this.#secondaryChoices[step.id] ?? step.secondaryChoices.defaultValue;
    return {
      title: game.i18n.localize(step.secondaryChoices.title),
      choices: step.secondaryChoices.choices.map(c => ({
        ...c,
        label: game.i18n.localize(c.label),
        description: game.i18n.localize(c.description),
        selected: currentSecondaryValue === c.value
      }))
    };
  }

  #buildDropdownOptions(step, isCustom) {
    if (!step.useDropdown) return { options: {}, currentValue: null };

    const currentDropdownValue = this.#simpleChoices[step.id];
    const isDropdownCustom = isCustom && !step.dropdownOptions.some(opt => opt.value === currentDropdownValue);

    // Build options object {value: localizationKey}
    const options = {};
    for (const opt of step.dropdownOptions) {
      options[opt.value] = opt.label;
    }
    options["custom"] = "midi-qol-setup-wizard.Custom";

    return {
      options,
      currentValue: isDropdownCustom ? "custom" : currentDropdownValue
    };
  }

  #buildProfileDropdowns(step) {
    const dropdowns = [];
    if (!step.profileDropdowns) return dropdowns;

    const currentSettings = this.#detailedSettings[step.id] || {};
    for (const dropdown of step.profileDropdowns) {
      // Handle multi-option dropdowns (like applyDamage with 4 choices)
      if (dropdown.isMultiOption) {
        const currentValue = dropdown.getCurrentValue(currentSettings);
        const isCustom = !dropdown.dropdownOptions.some(opt => opt.value === currentValue);

        // Build options object {value: localizationKey}
        const options = {};
        for (const opt of dropdown.dropdownOptions) {
          options[opt.value] = opt.label;
        }
        options["custom"] = "midi-qol-setup-wizard.ProfileDropdown.Custom";

        dropdowns.push({
          id: dropdown.id,
          label: game.i18n.localize(dropdown.label),
          description: dropdown.description ? game.i18n.localize(dropdown.description) : null,
          isMultiOption: true,
          currentValue: isCustom ? "custom" : currentValue,
          options
        });
      } else {
        // Standard none/enabled/custom dropdown
        let currentState;
        if (dropdown.isNone(currentSettings)) {
          currentState = "none";
        } else if (dropdown.isEnabled(currentSettings)) {
          currentState = "enabled";
        } else {
          currentState = "custom";
        }

        dropdowns.push({
          id: dropdown.id,
          label: game.i18n.localize(dropdown.label),
          description: dropdown.description ? game.i18n.localize(dropdown.description) : null,
          currentValue: currentState,
          options: {
            "enabled": "midi-qol-setup-wizard.ProfileDropdown.Enabled",
            "none": "midi-qol-setup-wizard.ProfileDropdown.None",
            "custom": "midi-qol-setup-wizard.ProfileDropdown.Custom"
          }
        });
      }
    }
    return dropdowns;
  }

  #buildModulesData() {
    /**
     * Build module data with pre-computed display properties
     * @param {object} mod - Module definition
     * @param {boolean} isRequired - Whether this is a required module (can't be deactivated)
     */
    const buildModuleData = (mod, isRequired = false) => {
      const moduleData = game.modules.get(mod.id);
      const installed = !!moduleData;
      // Use effective state (considers pending changes) for display
      const active = this.#getEffectiveModuleState(mod.id);
      const installedVersion = moduleData?.version || "0.0.0";
      const minVersion = mod.minVersion || "0.0.0";

      let outdated = false;
      if (installed && minVersion !== "0.0" && minVersion !== "0.0.0") {
        outdated = foundry.utils.isNewerVersion(minVersion, installedVersion);
      }

      // Pre-compute display properties for cleaner templates
      let statusIcon, statusClass, badgeKey, badgeClass;

      if (outdated) {
        statusIcon = "fas fa-exclamation-triangle";
        statusClass = "outdated";
        badgeKey = "midi-qol-setup-wizard.Modules.OutOfDate";
        badgeClass = "outdated";
      } else if (active) {
        statusIcon = "fas fa-check-circle";
        statusClass = "active";
        badgeKey = "midi-qol-setup-wizard.Modules.Active";
        badgeClass = "active";
      } else if (installed) {
        statusIcon = isRequired ? "fas fa-times-circle" : "far fa-circle";
        statusClass = "inactive";
        badgeKey = "midi-qol-setup-wizard.Modules.Installed";
        badgeClass = "installed";
      } else {
        statusIcon = "fas fa-times-circle";
        statusClass = "inactive";
        badgeKey = "midi-qol-setup-wizard.Modules.NotInstalled";
        badgeClass = "missing";
      }

      // Determine if module can be toggled (installed, and not an active required module)
      const canToggle = installed && !(isRequired && active);
      const tooltip = canToggle
        ? (active ? "midi-qol-setup-wizard.Modules.ClickToDeactivate" : "midi-qol-setup-wizard.Modules.ClickToActivate")
        : null;

      return {
        id: mod.id,
        name: mod.name,
        description: game.i18n.localize(mod.description),
        active,
        installed,
        outdated,
        isRequired,
        recommended: mod.recommended || false,
        statusIcon,
        statusClass,
        badgeKey,
        badgeClass,
        canToggle,
        tooltip
      };
    };

    const sortByName = (a, b) => a.name.localeCompare(b.name);

    return {
      // Sections array for cleaner template iteration
      sections: [
        {
          icon: "fas fa-exclamation-circle",
          titleKey: "midi-qol-setup-wizard.Modules.Required",
          modules: MODULE_DEFINITIONS.required.map(m => buildModuleData(m, true)).sort(sortByName)
        },
        {
          icon: "fas fa-cogs",
          titleKey: "midi-qol-setup-wizard.Modules.FeatureSupport",
          hintKey: "midi-qol-setup-wizard.Modules.FeatureSupportHint",
          modules: MODULE_DEFINITIONS.featureSupport.map(m => buildModuleData(m, false)).sort(sortByName)
        },
        {
          icon: "fas fa-book-open",
          titleKey: "midi-qol-setup-wizard.Modules.AutomationLibraries",
          modules: MODULE_DEFINITIONS.automationLibraries.map(m => buildModuleData(m, false)).sort(sortByName)
        },
        {
          icon: "fas fa-dice-d20",
          titleKey: "midi-qol-setup-wizard.Modules.SavingThrows",
          modules: MODULE_DEFINITIONS.savingThrows.map(m => buildModuleData(m, false)).sort(sortByName)
        },
        {
          icon: "fas fa-shield-alt",
          titleKey: "midi-qol-setup-wizard.Modules.Cover",
          modules: MODULE_DEFINITIONS.cover.map(m => buildModuleData(m, false)).sort(sortByName)
        },
        {
          icon: "fas fa-puzzle-piece",
          titleKey: "midi-qol-setup-wizard.Modules.Optional",
          modules: MODULE_DEFINITIONS.optional.map(m => buildModuleData(m, false)).sort(sortByName)
        }
      ],
      allRequiredActive: MODULE_DEFINITIONS.required.every(mod => {
        const moduleData = game.modules.get(mod.id);
        if (!moduleData?.active) return false;
        const minVersion = mod.minVersion || "0.0.0";
        if (minVersion === "0.0" || minVersion === "0.0.0") return true;
        return !foundry.utils.isNewerVersion(minVersion, moduleData.version || "0.0.0");
      }),
      cprActive: isCPRActive()
    };
  }

  // ============================================
  // Context Preparation
  // ============================================

  async _prepareContext(options) {
    const step = WIZARD_STEPS[this.#currentStep];
    const currentStepNum = this.#currentStep + 1;
    const totalSteps = WIZARD_STEPS.length;

    const hasCustomizations = this.#isCustomSettings(step);
    const customizations = hasCustomizations ? this.#getCustomizations(step) : [];
    const isDetailedMode = this.#detailedMode[step.id] || step.alwaysShowSections;

    // Build context data using helper methods
    const detailedSectionsData = isDetailedMode ? this.#buildDetailedSections(step) : [];
    const detailedSettingsData = isDetailedMode ? this.#buildDetailedSettings(step) : [];
    const inlineSettingsData = this.#buildInlineSettings(step);
    const checkboxOptionsData = this.#buildCheckboxOptions(step);
    const secondaryChoicesData = this.#buildSecondaryChoices(step);
    const dropdownOptionsData = this.#buildDropdownOptions(step, hasCustomizations);
    const profileDropdownsData = this.#buildProfileDropdowns(step);
    const modulesData = step.isModulesStep ? this.#buildModulesData() : null;

    // Handle rules step checkbox state for "Use Optional Rules" preset
    const rulesCheckboxEnabled = step.id === "rules" && step.checkboxOptions?.some(opt =>
      this.#checkboxOptions[step.id]?.[opt.id]
    );

    // Check for CPR incompatibilities
    const currentSettings = this.#detailedSettings[step.id] || {};
    const cprIncompatibilities = getCPRIncompatibilities(currentSettings, SETTING_DEFINITIONS);
    const cprWarningsData = cprIncompatibilities.map(inc => ({
      setting: inc.label,
      message: game.i18n.format("midi-qol-setup-wizard.CPRWarning.SettingIncompatible", {
        setting: inc.label,
        value: inc.currentValue
      })
    }));

    return {
      step: {
        ...step,
        title: game.i18n.localize(step.title),
        description: game.i18n.localize(step.description),
        choices: step.choices.map(c => {
          const choiceData = {
            ...c,
            label: game.i18n.localize(c.label),
            description: game.i18n.localize(c.description),
            selected: !rulesCheckboxEnabled && this.#simpleChoices[step.id] === c.value
          };

          // Add inline setting data if the choice has one
          if (c.inlineSetting) {
            const settingKey = c.inlineSetting;
            const def = SETTING_DEFINITIONS[settingKey];
            if (def && def.type === "select") {
              // Use filtered options if available (returns array), otherwise use definition options (object)
              const filteredOptions = step.getFilteredOptions?.(settingKey);
              let options;
              let currentValue;

              if (filteredOptions) {
                // Filtered options are arrays [[value, labelKey], ...] - convert to object
                options = Object.fromEntries(filteredOptions);
                currentValue = this.#detailedSettings[step.id]?.[settingKey] ?? filteredOptions[0]?.[0];
              } else {
                // Definition options are already objects {value: labelKey}
                options = def.options;
                currentValue = this.#detailedSettings[step.id]?.[settingKey] ?? Object.keys(def.options)[0];
              }

              choiceData.inlineSettingData = {
                key: settingKey,
                label: game.i18n.localize(def.label),
                options,
                currentValue
              };
            }
          }

          return choiceData;
        })
      },
      currentStep: currentStepNum,
      totalSteps,
      progressPercent: Math.round((currentStepNum / totalSteps) * 100),
      isProfileStep: step.isProfileStep || false,
      detailedMode: isDetailedMode,
      detailedSettings: detailedSettingsData,
      detailedSections: detailedSectionsData,
      hasSections: detailedSectionsData.length > 0,
      showSettingHints: step.showSettingHints || false,
      hasCustomizations,
      customizations,
      hideCustomChoice: step.hideCustomChoice || false,
      checkboxOptions: checkboxOptionsData,
      hasCheckboxOptions: checkboxOptionsData.length > 0,
      secondaryChoices: secondaryChoicesData,
      hasSecondaryChoices: secondaryChoicesData !== null,
      inlineSettings: inlineSettingsData,
      useDropdown: step.useDropdown || false,
      dropdownOptions: dropdownOptionsData,
      profileDropdowns: profileDropdownsData,
      hasProfileDropdowns: profileDropdownsData.length > 0,
      hasInlineSettings: inlineSettingsData.length > 0,
      hideDetailedToggle: step.alwaysShowSections || (!step.expertSettings && !step.expertSettingsSections),
      isModulesStep: step.isModulesStep || false,
      modules: modulesData,
      cprWarnings: cprWarningsData,
      hasCPRWarnings: cprWarningsData.length > 0,
      cprActive: isCPRActive(),
      requiredModulesActive: this.#requiredModulesActive
    };
  }

  // ============================================
  // Event Handler Setup Methods
  // ============================================

  #setupProfileDropdownHandlers(step) {
    this.element.querySelector(".profile-dropdown")?.addEventListener("change", (event) => {
      const value = event.currentTarget.value;
      if (value === "custom") return;

      this.#simpleChoices[step.id] = value;

      if (step.isProfileStep) {
        this.#applyProfileDefaults(value);
      } else if (step.getSettingsForChoice) {
        this.#detailedSettings[step.id] = { ...step.getSettingsForChoice(value) };
      }

      this.render();
    });

    this.element.querySelectorAll(".wizard-profile-dropdown").forEach(el => {
      el.addEventListener("change", (event) => {
        const dropdownId = event.currentTarget.dataset.dropdown;
        const value = event.currentTarget.value;

        if (value === "custom") return;

        const dropdownDef = step.profileDropdowns?.find(d => d.id === dropdownId);
        if (dropdownDef) {
          let dropdownSettings;

          // Handle multi-option dropdowns (like applyDamage with 4 choices)
          if (dropdownDef.isMultiOption) {
            dropdownSettings = dropdownDef.getSettingsForValue(value);
          } else {
            // Standard none/enabled dropdown
            dropdownSettings = value === "none"
              ? dropdownDef.noneSettings()
              : dropdownDef.enabledSettings();
          }

          this.#detailedSettings[step.id] = {
            ...this.#detailedSettings[step.id],
            ...dropdownSettings
          };

          if (dropdownDef.targetStep) {
            this.#detailedSettings[dropdownDef.targetStep] = {
              ...this.#detailedSettings[dropdownDef.targetStep],
              ...dropdownSettings
            };

            // For multi-option dropdowns, also update the target step's simple choice
            // so the radio button on Tab 7 stays in sync
            if (dropdownDef.isMultiOption) {
              this.#simpleChoices[dropdownDef.targetStep] = value;
            }
          }
        }

        this.render();
      });
    });
  }

  #setupChoiceHandlers(step) {
    this.element.querySelectorAll(".wizard-choice").forEach(el => {
      el.addEventListener("click", (event) => {
        const value = event.currentTarget.dataset.value;

        if (value === "custom") {
          if (!this.#detailedMode[step.id]) {
            this.#detailedMode[step.id] = true;
            this.render();
          }
          return;
        }

        this.#simpleChoices[step.id] = value;

        if (step.isProfileStep) {
          this.#applyProfileDefaults(value);
        } else {
          if (step.id === "rules" && value === "standard") {
            if (step.checkboxOptions) {
              for (const opt of step.checkboxOptions) {
                this.#checkboxOptions[step.id][opt.id] = false;
              }
            }
          }

          if (step.getSettingsForChoice) {
            let newSettings = { ...step.getSettingsForChoice(value) };

            if (step.checkboxOptions && step.getSettingsForCheckbox) {
              for (const opt of step.checkboxOptions) {
                const enabled = this.#checkboxOptions[step.id]?.[opt.id] ?? opt.defaultEnabled;
                const checkboxSettings = step.getSettingsForCheckbox(opt.id, enabled);
                newSettings = { ...newSettings, ...checkboxSettings };
              }
            }

            // Merge with existing settings to preserve settings not returned by getSettingsForChoice
            // (e.g., autoCheckSaves on Tab 6 which is controlled by inline setting, not radio buttons)
            this.#detailedSettings[step.id] = {
              ...this.#detailedSettings[step.id],
              ...newSettings
            };

            // Bidirectional sync: update profile step's settings for any dropdown targeting this step
            const profileStep = WIZARD_STEPS.find(s => s.isProfileStep);
            if (profileStep?.profileDropdowns) {
              for (const dropdown of profileStep.profileDropdowns) {
                if (dropdown.targetStep === step.id) {
                  // Sync the relevant settings to the profile step
                  const settingsToSync = dropdown.isMultiOption
                    ? dropdown.getSettingsForValue(value)
                    : (step.getSettingsForChoice ? step.getSettingsForChoice(value) : {});

                  this.#detailedSettings[profileStep.id] = {
                    ...this.#detailedSettings[profileStep.id],
                    ...settingsToSync
                  };
                }
              }
            }
          }
        }

        this.render();
      });
    });

    // Handler for inline settings within choices (e.g., playerRollSaves dropdown)
    this.element.querySelectorAll(".choice-inline-setting-control").forEach(el => {
      el.addEventListener("change", (event) => {
        event.stopPropagation(); // Prevent triggering the choice click handler
        const settingKey = event.currentTarget.dataset.setting;
        const value = event.currentTarget.value;

        this.#detailedSettings[step.id] = {
          ...this.#detailedSettings[step.id],
          [settingKey]: value
        };

        // Also sync to profile step if there's a dropdown targeting this step
        const profileStep = WIZARD_STEPS.find(s => s.isProfileStep);
        if (profileStep?.profileDropdowns) {
          for (const dropdown of profileStep.profileDropdowns) {
            if (dropdown.targetStep === step.id) {
              this.#detailedSettings[profileStep.id] = {
                ...this.#detailedSettings[profileStep.id],
                [settingKey]: value
              };
            }
          }
        }

        this.render();
      });

      // Prevent click from bubbling up to choice container
      el.addEventListener("click", (event) => {
        event.stopPropagation();
      });
    });
  }

  #setupCheckboxHandlers(step) {
    this.element.querySelectorAll(".wizard-checkbox-option").forEach(el => {
      el.addEventListener("change", (event) => {
        const checkboxId = event.currentTarget.dataset.checkbox;
        const enabled = event.currentTarget.checked;

        if (!this.#checkboxOptions[step.id]) {
          this.#checkboxOptions[step.id] = {};
        }
        this.#checkboxOptions[step.id][checkboxId] = enabled;

        if (step.getSettingsForCheckbox) {
          const checkboxSettings = step.getSettingsForCheckbox(checkboxId, enabled);
          this.#detailedSettings[step.id] = {
            ...this.#detailedSettings[step.id],
            ...checkboxSettings
          };
        }

        // Check if settings now match a different preset and update selection
        const matchingPreset = this.#findMatchingPreset(step);
        if (matchingPreset && matchingPreset !== this.#simpleChoices[step.id]) {
          this.#simpleChoices[step.id] = matchingPreset;
        }

        this.render();
      });
    });
  }

  #setupSecondaryChoiceHandlers(step) {
    this.element.querySelectorAll(".wizard-secondary-choice").forEach(el => {
      el.addEventListener("click", (event) => {
        const value = event.currentTarget.dataset.value;
        this.#secondaryChoices[step.id] = value;
        this.render();
      });
    });
  }

  #setupDetailedSettingHandlers(step) {
    this.element.querySelectorAll(".detailed-setting-control").forEach(el => {
      el.addEventListener("change", (event) => {
        const settingKey = event.currentTarget.dataset.setting;
        const def = SETTING_DEFINITIONS[settingKey];
        let value;

        if (def.type === "boolean") {
          value = event.currentTarget.checked;
        } else if (def.type === "number") {
          value = Number(event.currentTarget.value);
        } else {
          value = event.currentTarget.value;
        }

        if (!this.#detailedSettings[step.id]) {
          this.#detailedSettings[step.id] = {};
        }
        this.#detailedSettings[step.id][settingKey] = value;

        // Bidirectional sync
        const profileStep = WIZARD_STEPS.find(s => s.isProfileStep);
        if (profileStep?.profileDropdowns) {
          for (const dropdown of profileStep.profileDropdowns) {
            if (dropdown.targetStep === step.id) {
              if (!this.#detailedSettings[profileStep.id]) {
                this.#detailedSettings[profileStep.id] = {};
              }
              this.#detailedSettings[profileStep.id][settingKey] = value;
            }
          }
        }

        // Enable optionalRulesEnabled if an optional rule is enabled
        if (def?.isOptionalRule && step.id === "rules") {
          const isEnabled = def.type === "boolean" ? value :
            def.type === "number" ? value > 0 :
            !["none", "off", "nothing"].includes(value);
          if (isEnabled) {
            this.#detailedSettings[step.id].optionalRulesEnabled = true;
          }
        }

        // Check if settings now match a different preset and update selection
        const matchingPreset = this.#findMatchingPreset(step);
        if (matchingPreset && matchingPreset !== this.#simpleChoices[step.id]) {
          this.#simpleChoices[step.id] = matchingPreset;
        }

        this.render();
      });
    });
  }

  #setupModuleToggleHandlers(step) {
    // Only handle module toggles on the modules step
    if (!step.isModulesStep) return;

    this.element.querySelectorAll(".module-status.clickable").forEach(el => {
      el.addEventListener("click", async (event) => {
        event.stopPropagation();
        const moduleItem = event.currentTarget.closest(".module-item");
        const moduleId = moduleItem?.dataset.moduleId;
        if (!moduleId) return;

        const moduleData = game.modules.get(moduleId);
        if (!moduleData) return; // Module not installed

        // Get the current effective state (considers pending changes)
        const currentEffectiveState = this.#getEffectiveModuleState(moduleId);

        // Check if this is a required module - don't allow deactivation
        const isRequired = MODULE_DEFINITIONS.required.some(m => m.id === moduleId);
        if (isRequired && currentEffectiveState) {
          ui.notifications.warn(game.i18n.localize("midi-qol-setup-wizard.Modules.CannotDeactivateRequired"));
          return;
        }

        // Toggle from the effective state
        const newState = !currentEffectiveState;
        const originalState = this.#originalModuleStates[moduleId];

        // Get current module configuration
        const moduleConfig = foundry.utils.deepClone(game.settings.get("core", "moduleConfiguration"));
        moduleConfig[moduleId] = newState;

        // Save the new configuration
        await game.settings.set("core", "moduleConfiguration", moduleConfig);

        // Track pending changes: if new state matches original, remove from pending; otherwise add
        if (newState === originalState) {
          delete this.#pendingModuleChanges[moduleId];
        } else {
          this.#pendingModuleChanges[moduleId] = newState;
        }

        // Show notification
        const action = newState ? "Activated" : "Deactivated";
        ui.notifications.info(game.i18n.format("midi-qol-setup-wizard.Modules.ModuleToggled", {
          module: moduleData.title,
          action: game.i18n.localize(`midi-qol-setup-wizard.Modules.${action}`)
        }));

        // Re-render to update the display (specify parts to trigger proper scroll preservation)
        this.render({ parts: ["wizard"] });
      });
    });
  }

  #hasPendingModuleChanges() {
    return Object.keys(this.#pendingModuleChanges).length > 0;
  }

  async #promptModuleReload() {
    if (!this.#hasPendingModuleChanges()) return true;

    const reload = await foundry.applications.api.DialogV2.confirm({
      id: "reload-world-confirm",
      modal: true,
      window: { title: game.i18n.localize("midi-qol-setup-wizard.Modules.ReloadRequired.Title") },
      position: { width: 400 },
      content: `<p>${game.i18n.localize("midi-qol-setup-wizard.Modules.ReloadRequired.Content")}</p>`
    });

    if (reload) {
      if (game.user.can("SETTINGS_MODIFY")) game.socket.emit("reload");
      foundry.utils.debouncedReload();
      return false; // Don't continue navigation, we're reloading
    }

    // User chose not to reload - clear pending changes since they've been applied but not activated
    this.#pendingModuleChanges = {};
    return true;
  }

  #setupNavigationHandlers() {
    const modulesStepIndex = WIZARD_STEPS.findIndex(s => s.isModulesStep);

    this.element.querySelector(".wizard-prev")?.addEventListener("click", async () => {
      // Block navigation if required modules aren't active
      if (!this.#requiredModulesActive) return;

      // Prompt for reload when leaving modules tab
      if (this.#currentStep === modulesStepIndex && this.#hasPendingModuleChanges()) {
        const canContinue = await this.#promptModuleReload();
        if (!canContinue) return;
      }

      // Loop back to last step if on first step, otherwise go to previous
      if (this.#currentStep === 0) {
        this.#currentStep = WIZARD_STEPS.length - 1;
      } else {
        this.#currentStep--;
      }
      this.render();
    });

    this.element.querySelector(".wizard-next")?.addEventListener("click", async () => {
      // Block navigation if required modules aren't active
      if (!this.#requiredModulesActive) return;

      // Prompt for reload when leaving modules tab
      if (this.#currentStep === modulesStepIndex && this.#hasPendingModuleChanges()) {
        const canContinue = await this.#promptModuleReload();
        if (!canContinue) return;
      }

      // Loop back to first step if on last step, otherwise go to next
      if (this.#currentStep === WIZARD_STEPS.length - 1) {
        this.#currentStep = 0;
      } else {
        this.#currentStep++;
      }
      this.render();
    });

    this.element.querySelector(".wizard-detailed-toggle")?.addEventListener("click", () => {
      const step = WIZARD_STEPS[this.#currentStep];
      this.#detailedMode[step.id] = !this.#detailedMode[step.id];
      this.render();
    });
  }

  // ============================================
  // Render
  // ============================================

  _onRender(context, options) {
    super._onRender(context, options);
    const step = WIZARD_STEPS[this.#currentStep];

    this.#setupProfileDropdownHandlers(step);
    this.#setupChoiceHandlers(step);
    this.#setupCheckboxHandlers(step);
    this.#setupSecondaryChoiceHandlers(step);
    this.#setupDetailedSettingHandlers(step);
    this.#setupModuleToggleHandlers(step);
    this.#setupNavigationHandlers();
    this.#setupHeaderButtons();
    this.#setupCustomizationsHandler(step);
  }

  #setupCustomizationsHandler(step) {
    this.element.querySelector(".wizard-show-customizations")?.addEventListener("click", () => {
      this.#showCustomizationsDialog(step);
    });
  }

  #showCustomizationsDialog(step) {
    const customizations = this.#getCustomizations(step);
    if (customizations.length === 0) {
      // If no more customizations, close any existing dialog and re-render
      if (this._customizationsDialog) {
        this._customizationsDialog.close();
        this._customizationsDialog = null;
      }
      this.render();
      return;
    }

    // Build the dialog content
    const content = `
      <p>${game.i18n.localize("midi-qol-setup-wizard.CustomizationsDialogDesc")}</p>
      <div class="customizations-dialog-content">
        ${customizations.map(c => `
          <div class="customization-item" data-setting-key="${c.key}">
            <span class="customization-label">${c.label}:</span>
            <span class="customization-preset">${c.presetLabel}</span>
            <i class="fas fa-arrow-right"></i>
            <span class="customization-current">${c.currentLabel}</span>
            <button type="button" class="customization-revert" data-key="${c.key}" data-preset-value="${typeof c.presetValue === 'boolean' ? c.presetValue : c.presetValue}" data-preset-type="${typeof c.presetValue}" title="${game.i18n.localize("midi-qol-setup-wizard.RevertToDefault")}">
              <i class="fas fa-undo"></i>
            </button>
          </div>
        `).join("")}
      </div>
    `;

    // Close existing dialog if any
    if (this._customizationsDialog) {
      this._customizationsDialog.close();
    }

    this._customizationsDialog = new foundry.applications.api.DialogV2({
      window: {
        title: game.i18n.localize("midi-qol-setup-wizard.CustomizationsDialogTitle"),
        icon: "fas fa-sliders"
      },
      content,
      buttons: [{
        action: "close",
        label: "Close",
        icon: "fas fa-times"
      }],
      position: { width: 500 }
    });

    this._customizationsDialog.render(true).then(() => {
      // Add click handlers for revert buttons
      const dialogElement = this._customizationsDialog.element;
      dialogElement.querySelectorAll(".customization-revert").forEach(btn => {
        btn.addEventListener("click", (event) => {
          const key = event.currentTarget.dataset.key;
          const presetType = event.currentTarget.dataset.presetType;
          let presetValue = event.currentTarget.dataset.presetValue;

          // Convert value back to correct type
          if (presetType === "boolean") {
            presetValue = presetValue === "true";
          } else if (presetType === "number") {
            presetValue = Number(presetValue);
          }

          // Revert the setting
          this.#detailedSettings[step.id][key] = presetValue;

          // Re-render the wizard to update the UI
          this.render();

          // Refresh the dialog with updated customizations
          this.#showCustomizationsDialog(step);
        });
      });
    });
  }

  #setupHeaderButtons() {
    // Only add buttons if required modules are active
    if (!this.#requiredModulesActive) return;

    // Find the window header
    const header = this.element.closest(".application")?.querySelector(".window-header");
    if (!header) return;

    // Check if buttons already exist (to avoid duplicates on re-render)
    if (header.querySelector(".wizard-header-btn")) return;

    // Find the close button to insert before it
    const closeButton = header.querySelector('button[data-action="close"]');
    if (!closeButton) return;

    // Create Export button
    const exportBtn = document.createElement("button");
    exportBtn.type = "button";
    exportBtn.className = "wizard-header-btn";
    exportBtn.dataset.tooltip = game.i18n.localize("midi-qol-setup-wizard.ExportSettingsHint");
    exportBtn.innerHTML = `<i class="fas fa-download"></i> ${game.i18n.localize("midi-qol-setup-wizard.ExportSettingsLabel")}`;
    exportBtn.addEventListener("click", () => this._onExportSettings());

    // Create Load button
    const loadBtn = document.createElement("button");
    loadBtn.type = "button";
    loadBtn.className = "wizard-header-btn";
    loadBtn.dataset.tooltip = game.i18n.localize("midi-qol-setup-wizard.LoadSettingsHint");
    loadBtn.innerHTML = `<i class="fas fa-upload"></i> ${game.i18n.localize("midi-qol-setup-wizard.LoadSettingsLabel")}`;
    loadBtn.addEventListener("click", () => this._onLoadSettings());

    // Create Apply Settings button (green)
    const applyBtn = document.createElement("button");
    applyBtn.type = "button";
    applyBtn.className = "wizard-header-btn wizard-apply-btn";
    applyBtn.dataset.tooltip = game.i18n.localize("midi-qol-setup-wizard.ApplySettingsHint");
    applyBtn.innerHTML = `<i class="fas fa-check"></i> ${game.i18n.localize("midi-qol-setup-wizard.Finish")}`;
    applyBtn.addEventListener("click", async () => {
      await this.#applySettings();
      await game.settings.set(MODULE_ID, "hasRunWizard", true);
      // Mark as saved and update initial state to prevent "unsaved changes" prompt
      this.#settingsSaved = true;
      this.#saveInitialState();
      ui.notifications.info(game.i18n.localize("midi-qol-setup-wizard.SettingsApplied"));
    });

    // Insert before close button
    closeButton.before(exportBtn, loadBtn, applyBtn);
  }

  async close(options = {}) {
    if (this.#hasUnsavedChanges()) {
      const shouldSave = await foundry.applications.api.DialogV2.confirm({
        window: { title: game.i18n.localize("midi-qol-setup-wizard.UnsavedChanges.Title") },
        content: game.i18n.localize("midi-qol-setup-wizard.UnsavedChanges.Content"),
        yes: {
          label: game.i18n.localize("midi-qol-setup-wizard.UnsavedChanges.Keep"),
          callback: () => true
        },
        no: {
          label: game.i18n.localize("midi-qol-setup-wizard.UnsavedChanges.Discard"),
          callback: () => false
        }
      });
      if (shouldSave) {
        await this.#applySettings();
        await game.settings.set(MODULE_ID, "hasRunWizard", true);
        ui.notifications.info(game.i18n.localize("midi-qol-setup-wizard.SettingsApplied"));
      }
    }
    // Unregister the settings hook
    if (this.#settingsHookId !== null) {
      Hooks.off("midi-qol.ConfigSettingsChanged", this.#settingsHookId);
      this.#settingsHookId = null;
    }
    return super.close(options);
  }

  // ============================================
  // Settings Application
  // ============================================

  async #applySettings() {
    // Set flag to prevent hook from re-initializing while we apply settings
    this.#isApplyingSettings = true;
    try {
      await this.#doApplySettings();
    } finally {
      this.#isApplyingSettings = false;
    }
  }

  async #doApplySettings() {
    const settingsToApply = {};
    const dnd5eSettings = {};
    const optionalRulesSettings = {};
    const midiTopLevelSettings = {};

    console.log("midi-qol-setup-wizard: Applying settings...");
    console.log("midi-qol-setup-wizard: #detailedSettings =", JSON.parse(JSON.stringify(this.#detailedSettings)));

    for (const step of WIZARD_STEPS) {
      const stepSettings = this.#detailedSettings[step.id];
      if (stepSettings) {
        console.log(`midi-qol-setup-wizard: Step ${step.id} settings:`, stepSettings);
        for (const [key, value] of Object.entries(stepSettings)) {
          const def = SETTING_DEFINITIONS[key];
          if (def?.isDnd5eSetting) {
            const settingKey = key.replace("dnd5e.", "");
            dnd5eSettings[settingKey] = value;
          } else if (def?.isOptionalRule) {
            optionalRulesSettings[key] = value;
          } else if (def?.isMidiTopLevel) {
            midiTopLevelSettings[key] = value;
          } else {
            settingsToApply[key] = value;
          }
        }
      }
    }

    console.log("midi-qol-setup-wizard: ConfigSettings to apply:", settingsToApply);
    console.log("midi-qol-setup-wizard: dnd5e settings:", dnd5eSettings);
    console.log("midi-qol-setup-wizard: optionalRules settings:", optionalRulesSettings);
    console.log("midi-qol-setup-wizard: midi top-level settings:", midiTopLevelSettings);

    const currentSettings = game.settings.get("midi-qol", "ConfigSettings");

    if (Object.keys(optionalRulesSettings).length > 0) {
      settingsToApply.optionalRules = foundry.utils.mergeObject(
        currentSettings.optionalRules || {},
        optionalRulesSettings,
        { overwrite: true, inplace: false }
      );
    }

    let newSettings = foundry.utils.mergeObject(currentSettings, settingsToApply, { overwrite: true, inplace: false });

    // Log CPR incompatibilities (user's choice is respected)
    if (isCPRActive()) {
      const incompatibilities = getCPRIncompatibilities(newSettings, SETTING_DEFINITIONS);
      if (incompatibilities.length > 0) {
        console.warn("midi-qol-setup-wizard: CPR is active but some settings are incompatible:", incompatibilities);
      }
    }

    console.log("midi-qol-setup-wizard: Final merged ConfigSettings:", newSettings);

    await game.settings.set("midi-qol", "ConfigSettings", newSettings);
    console.log("midi-qol-setup-wizard: ConfigSettings applied successfully");

    for (const [key, value] of Object.entries(midiTopLevelSettings)) {
      try {
        const settingKey = key.charAt(0).toUpperCase() + key.slice(1);
        await game.settings.set("midi-qol", settingKey, value);
      } catch (e) {
        console.warn(`midi-qol-setup-wizard: Could not set midi-qol.${key}:`, e);
      }
    }

    for (const [key, value] of Object.entries(dnd5eSettings)) {
      try {
        await game.settings.set("dnd5e", key, value);
      } catch (e) {
        console.warn(`midi-qol-setup-wizard: Could not set dnd5e.${key}:`, e);
      }
    }

    console.log("midi-qol-setup-wizard: #secondaryChoices =", JSON.parse(JSON.stringify(this.#secondaryChoices)));
    for (const step of WIZARD_STEPS) {
      if (step.secondaryChoices && step.getSettingsForSecondaryChoice) {
        const secondaryValue = this.#secondaryChoices[step.id] ?? step.secondaryChoices.defaultValue;
        const secondarySettings = step.getSettingsForSecondaryChoice(secondaryValue);
        console.log(`midi-qol-setup-wizard: Secondary choice for ${step.id}: ${secondaryValue}`, secondarySettings);

        if (secondarySettings.targetConfirmation) {
          try {
            const currentTargetConf = game.settings.get("midi-qol", "TargetConfirmation") || {};
            const newTargetConf = foundry.utils.mergeObject(currentTargetConf, secondarySettings.targetConfirmation, { overwrite: true, inplace: false });
            console.log("midi-qol-setup-wizard: Applying TargetConfirmation:", newTargetConf);
            await game.settings.set("midi-qol", "TargetConfirmation", newTargetConf);
            console.log("midi-qol-setup-wizard: TargetConfirmation applied successfully");
          } catch (e) {
            console.warn(`midi-qol-setup-wizard: Could not set targetConfirmation:`, e);
          }
        }
      }
    }
    console.log("midi-qol-setup-wizard: All settings applied!");
  }

  static async #onSubmit(event, form, formData) {
    // Form submission handled by button clicks
  }
}

// ============================================
// Hooks Registration
// ============================================

Hooks.once("init", async () => {
  // Register all wizard template partials
  await loadTemplates({
    // Main step content partials
    "midi-qol-setup-wizard.wizard-modules": "modules/midi-qol-setup-wizard/templates/wizard-modules.hbs",
    "midi-qol-setup-wizard.wizard-header": "modules/midi-qol-setup-wizard/templates/partials/wizard-header.hbs",
    "midi-qol-setup-wizard.wizard-cpr-warnings": "modules/midi-qol-setup-wizard/templates/partials/wizard-cpr-warnings.hbs",
    "midi-qol-setup-wizard.wizard-dropdown": "modules/midi-qol-setup-wizard/templates/partials/wizard-dropdown.hbs",
    "midi-qol-setup-wizard.wizard-choices": "modules/midi-qol-setup-wizard/templates/partials/wizard-choices.hbs",
    "midi-qol-setup-wizard.wizard-checkboxes": "modules/midi-qol-setup-wizard/templates/partials/wizard-checkboxes.hbs",
    "midi-qol-setup-wizard.wizard-inline-settings": "modules/midi-qol-setup-wizard/templates/partials/wizard-inline-settings.hbs",
    "midi-qol-setup-wizard.wizard-secondary-choices": "modules/midi-qol-setup-wizard/templates/partials/wizard-secondary-choices.hbs",
    "midi-qol-setup-wizard.wizard-detailed": "modules/midi-qol-setup-wizard/templates/partials/wizard-detailed.hbs",
    "midi-qol-setup-wizard.wizard-footer": "modules/midi-qol-setup-wizard/templates/partials/wizard-footer.hbs",
    // Reusable component partials
    "midi-qol-setup-wizard.form-control": "modules/midi-qol-setup-wizard/templates/partials/form-control.hbs",
    "midi-qol-setup-wizard.radio-choice": "modules/midi-qol-setup-wizard/templates/partials/radio-choice.hbs",
    // Module list partials
    "midi-qol-setup-wizard.module-section": "modules/midi-qol-setup-wizard/templates/partials/module-section.hbs",
    "midi-qol-setup-wizard.module-item": "modules/midi-qol-setup-wizard/templates/partials/module-item.hbs"
  });

  game.settings.register(MODULE_ID, "hasRunWizard", {
    name: "Has Run Wizard",
    scope: "world",
    config: false,
    type: Boolean,
    default: false
  });

  game.settings.registerMenu(MODULE_ID, "launchWizard", {
    name: "midi-qol-setup-wizard.LaunchWizard.Name",
    label: "midi-qol-setup-wizard.LaunchWizard.Label",
    hint: "midi-qol-setup-wizard.LaunchWizard.Hint",
    icon: "fas fa-magic",
    type: MidiSetupWizard,
    restricted: true
  });
});

Hooks.once("ready", async () => {
  if (!game.user.isGM) return;

  const hasRun = game.settings.get(MODULE_ID, "hasRunWizard");
  if (!hasRun) {
    new MidiSetupWizard().render(true);
  }
});

Hooks.on("midi-qol-setup-wizard.launch", () => {
  new MidiSetupWizard().render(true);
});
