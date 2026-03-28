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
import { registerTour } from "./wizard-tour.js";

const MODULE_ID = "midi-qol-setup-wizard";

/** Compare two setting values, handling arrays by value rather than reference */
function settingValuesEqual(a, b) {
  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((v, i) => v === b[i]);
  }
  return a === b;
}

/**
 * Extract the localization key for an option's label.
 * Handles both plain string options ("midi-qol.foo") and object options ({ label: "midi-qol.foo", hint: "..." }).
 */
function getOptionLabelKey(optionValue) {
  if (typeof optionValue === "object" && optionValue !== null) return optionValue.label;
  return optionValue;
}

/** Get localized label for a setting, with optional prefix */
function getSettingLabel(def, key) {
  if (!def?.label) return key;
  const label = game.i18n.localize(def.label);
  if (def.labelPrefix) {
    return `${game.i18n.localize(def.labelPrefix)} ${label}`;
  }
  return label;
}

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

// Convenient Effects option values that require dfreds-convenient-effects
const CE_OPTION_KEYS = ["ceonly", "ceflanked", "ceflankedNoconga", "itempri", "cepri", "both"];

// Settings that have Convenient Effects-dependent options
const CE_SETTINGS = ["checkFlanking", "autoCEEffects"];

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
  #shadowSettings = {};  // Flat shadow copy: {settingKey: value} - single source of truth for all settings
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

      // Collect ALL setting keys from ALL steps (deduplicated)
      const allSettingKeys = new Set();
      for (const step of WIZARD_STEPS) {
        for (const key of this.#getStepSettingKeys(step)) {
          allSettingKeys.add(key);
        }
      }

      // Load each setting once into the flat shadow
      this.#shadowSettings = {};
      for (const settingKey of allSettingKeys) {
        const def = SETTING_DEFINITIONS[settingKey];
        if (!def) continue;
        this.#shadowSettings[settingKey] = this.#readSettingValue(settingKey, def, currentSettings);
      }

      // Try to restore saved wizard state (profile and step choices)
      // Only restore if we have valid saved choices (not empty/undefined)
      const savedState = game.settings.get(MODULE_ID, "wizardState") || {};
      const hasSavedState = savedState.simpleChoices && Object.keys(savedState.simpleChoices).length > 0;

      if (hasSavedState) {
        // Restore saved choices
        if (savedState.simpleChoices) {
          this.#simpleChoices = { ...savedState.simpleChoices };
        }
        if (savedState.secondaryChoices) {
          this.#secondaryChoices = { ...this.#secondaryChoices, ...savedState.secondaryChoices };
        }
        if (savedState.checkboxOptions) {
          for (const [stepId, opts] of Object.entries(savedState.checkboxOptions)) {
            if (!this.#checkboxOptions[stepId]) this.#checkboxOptions[stepId] = {};
            Object.assign(this.#checkboxOptions[stepId], opts);
          }
        }
        // Restore last viewed step, or default to step 2 (profile step, index 1) for returning users
        if (typeof savedState.lastStep === "number" && savedState.lastStep >= 0 && savedState.lastStep < WIZARD_STEPS.length) {
          this.#currentStep = savedState.lastStep;
        } else {
          // Default to profile step (index 1) for returning users
          this.#currentStep = 1;
        }
        console.log("midi-qol-setup-wizard: Restored saved wizard state:", savedState);
      } else {
        // No saved state - determine choices from current settings
        for (const step of WIZARD_STEPS) {
          this.#simpleChoices[step.id] = this.#findMatchingChoice(step);

          if (step.checkboxOptions && step.getSettingsForCheckbox) {
            for (const opt of step.checkboxOptions) {
              const enabled = this.#isCheckboxEnabledFromSettings(step, opt.id);
              this.#checkboxOptions[step.id][opt.id] = enabled;
            }
          }
        }

        // Handle secondary choices (like TargetConfirmation)
        for (const step of WIZARD_STEPS) {
          if (step.secondaryChoices && step.getSettingsForSecondaryChoice) {
            this.#secondaryChoices[step.id] = this.#findMatchingSecondaryChoice(step, targetConfirmation);
          }
        }

        // On first run, set recommended defaults
        // Profile defaults to "custom" - don't change any settings, lets users see their current settings
        this.#simpleChoices.profile = "custom";
        // Saves defaults to "player" - players roll their own saves (recommended)
        this.#simpleChoices.saves = "player";
      }

    } catch (e) {
      console.warn("midi-qol-setup-wizard: Could not read current settings, using defaults", e);
      // Even on error, default to "custom" to avoid overwriting settings
      this.#simpleChoices.profile = "custom";
    }
  }

  #saveInitialState() {
    this.#initialState = {
      simpleChoices: JSON.parse(JSON.stringify(this.#simpleChoices)),
      secondaryChoices: JSON.parse(JSON.stringify(this.#secondaryChoices)),
      shadowSettings: JSON.parse(JSON.stringify(this.#shadowSettings)),
      checkboxOptions: JSON.parse(JSON.stringify(this.#checkboxOptions))
    };
  }

  #hasUnsavedChanges() {
    if (this.#settingsSaved) return false;
    if (!this.#initialState) return false;

    const currentState = {
      simpleChoices: this.#simpleChoices,
      secondaryChoices: this.#secondaryChoices,
      shadowSettings: this.#shadowSettings,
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

    // Use explicit default if defined
    if (def.default !== undefined) return def.default;

    if (def.type === "boolean") return false;
    if (def.type === "number") return 0;
    if (def.type === "multi-select") return [];
    if (def.type === "select" && def.options?.length > 0) {
      return def.options[0][0];
    }
    return null;
  }

  /**
   * Read a setting value from the appropriate source based on its definition flags
   * @param {string} settingKey - The setting key
   * @param {Object} def - The setting definition from SETTING_DEFINITIONS
   * @param {Object} configSettings - The current midi-qol ConfigSettings object
   * @returns {*} The current value of the setting
   */
  #readSettingValue(settingKey, def, configSettings) {
    if (def?.isDnd5eSetting) {
      const dnd5eKey = settingKey.replace("dnd5e.", "");
      return game.settings.get("dnd5e", dnd5eKey);
    } else if (def?.isOptionalRule) {
      return configSettings.optionalRules?.[settingKey] ?? this.#getDefaultForSetting(settingKey);
    } else if (def?.isMidiTopLevel) {
      const pascalKey = settingKey.charAt(0).toUpperCase() + settingKey.slice(1);
      return game.settings.get("midi-qol", pascalKey);
    } else {
      return configSettings[settingKey] ?? this.#getDefaultForSetting(settingKey);
    }
  }

  #findMatchingChoice(step) {
    if (!step.getSettingsForChoice) return step.choices[0]?.value;

    for (const choice of step.choices) {
      const choiceSettings = step.getSettingsForChoice(choice.value);
      let matches = true;

      for (const [key, expectedValue] of Object.entries(choiceSettings)) {
        if (!settingValuesEqual(this.#shadowSettings[key], expectedValue)) {
          matches = false;
          break;
        }
      }

      if (matches) return choice.value;
    }

    return step.choices[0]?.value;
  }

  #isCheckboxEnabledFromSettings(step, checkboxId) {
    if (step.isCheckboxEnabled) {
      return step.isCheckboxEnabled(checkboxId, this.#shadowSettings);
    }

    if (!step.getSettingsForCheckbox) return false;

    const enabledSettings = step.getSettingsForCheckbox(checkboxId, true);
    const disabledSettings = step.getSettingsForCheckbox(checkboxId, false);

    let enabledScore = 0;
    let disabledScore = 0;

    for (const [key, enabledValue] of Object.entries(enabledSettings)) {
      if (this.#shadowSettings[key] === enabledValue) enabledScore++;
    }

    for (const [key, disabledValue] of Object.entries(disabledSettings)) {
      if (this.#shadowSettings[key] === disabledValue) disabledScore++;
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

    // Reset shadow settings
    this.#shadowSettings = {};

    // First pass (forward): Apply preset settings for each step
    for (const step of WIZARD_STEPS) {
      // Apply the step's preset settings
      if (step.getSettingsForChoice) {
        const choiceValue = this.#simpleChoices[step.id];
        if (choiceValue) {
          const presetSettings = step.getSettingsForChoice(choiceValue);
          for (const [key, val] of Object.entries(presetSettings)) {
            this.#shadowSettings[key] = val;
          }
        }
      }

      // Apply checkbox settings
      if (step.checkboxOptions && step.getSettingsForCheckbox) {
        for (const opt of step.checkboxOptions) {
          const enabled = this.#checkboxOptions[step.id]?.[opt.id] ?? opt.defaultEnabled;
          const checkboxSettings = step.getSettingsForCheckbox(opt.id, enabled);
          for (const [key, val] of Object.entries(checkboxSettings)) {
            this.#shadowSettings[key] = val;
          }
        }
      }

      // Apply profile-specific setting overrides for this step
      if (profile.settingDefaults?.[step.id]) {
        for (const [key, val] of Object.entries(profile.settingDefaults[step.id])) {
          this.#shadowSettings[key] = val;
        }
      }
    }

    // Second pass (backward): Verify simpleChoices match what was applied
    // This catches any cases where settingDefaults changed which preset matches
    for (let i = WIZARD_STEPS.length - 1; i >= 0; i--) {
      const step = WIZARD_STEPS[i];
      if (step.choices?.length > 0) {
        const matchingChoice = this.#findMatchingChoice(step);
        if (matchingChoice) {
          this.#simpleChoices[step.id] = matchingChoice;
        }
      }
    }
  }

  #isCustomSettings(step) {
    return this.#findMatchingPreset(step) === null;
  }

  /**
   * Find which preset (if any) matches the current shadow settings
   * @param {Object} step - The current step configuration
   * @returns {string|null} The value of the matching preset, or null if none match
   */
  #findMatchingPreset(step) {
    if (!step.getSettingsForChoice) return null;

    const options = (step.choices?.length > 0) ? step.choices
      : (step.useDropdown && step.dropdownOptions) ? step.dropdownOptions
      : null;
    if (!options?.length) return null;

    for (const option of options) {
      const presetSettings = step.getSettingsForChoice(option.value);
      let fullPresetSettings = { ...presetSettings };

      if (step.checkboxOptions && step.getSettingsForCheckbox) {
        for (const opt of step.checkboxOptions) {
          const checkboxEnabled = this.#checkboxOptions[step.id]?.[opt.id] ?? opt.defaultEnabled;
          Object.assign(fullPresetSettings, step.getSettingsForCheckbox(opt.id, checkboxEnabled));
        }
      }

      const matches = Object.entries(fullPresetSettings).every(([key, presetValue]) => {
        if (SETTING_DEFINITIONS[key]?.excludeFromCustomCheck) return true;
        return settingValuesEqual(this.#shadowSettings[key], presetValue);
      });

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

      const currentValue = this.#shadowSettings[key];
      if (!settingValuesEqual(currentValue, presetValue)) {
        // Get human-readable labels for the values
        const settingLabel = getSettingLabel(def, key);
        let presetLabel = String(presetValue);
        let currentLabel = String(currentValue);

        // If it's a select, try to get the option labels
        if (def?.type === "multi-select" && def.options) {
          const labelArray = (arr) => (Array.isArray(arr) ? arr : []).map(v => def.options[v] ? game.i18n.localize(getOptionLabelKey(def.options[v])) : v).join(", ") || "None";
          presetLabel = labelArray(presetValue);
          currentLabel = labelArray(currentValue);
        } else if (def?.type === "select" && def.options) {
          const presetLabelKey = getOptionLabelKey(def.options[presetValue]);
          const currentLabelKey = getOptionLabelKey(def.options[currentValue]);
          if (presetLabelKey) presetLabel = game.i18n.localize(presetLabelKey);
          if (currentLabelKey) currentLabel = game.i18n.localize(currentLabelKey);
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

  #buildSettingData(settingKey) {
    const def = SETTING_DEFINITIONS[settingKey];
    if (!def) return null;

    const currentValue = this.#shadowSettings[settingKey];
    let settingOptions = null;

    if (def.type === "multi-select") {
      // Use options object directly - localized in the template
      settingOptions = def.options ?? {};
    } else if (def.type === "select") {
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
      } else if (def.isDynamicGMList) {
        // Build options from active GM users
        settingOptions = { "": game.i18n.localize("None") };
        for (const user of game.users.filter(u => u.isGM)) {
          settingOptions[user.id] = user.name;
        }
      } else if (def.options) {
        // For coverCalculation and wallsBlockRange, mark inactive modules in labels
        if (settingKey === "coverCalculation" || settingKey === "wallsBlockRange") {
          settingOptions = {};
          for (const [value, optDef] of Object.entries(def.options)) {
            if (COVER_MODULE_IDS.includes(value) && !isCoverModuleActive(value)) {
              // Localize the label and append "(Not Active)" for inactive modules
              const localizedLabel = game.i18n.localize(getOptionLabelKey(optDef));
              const notActiveText = game.i18n.localize("midi-qol-setup-wizard.NotActive");
              if (typeof optDef === "object") {
                settingOptions[value] = { ...optDef, label: `${localizedLabel} (${notActiveText})` };
              } else {
                settingOptions[value] = `${localizedLabel} (${notActiveText})`;
              }
            } else {
              settingOptions[value] = optDef;
            }
          }
        } else if (SAVING_THROW_SETTINGS.includes(settingKey)) {
          // For saving throw settings, mark inactive module options
          settingOptions = {};
          for (const [value, optDef] of Object.entries(def.options)) {
            if (SAVING_THROW_MODULES[value] && !isSavingThrowModuleActive(value)) {
              // Localize the label and append "(Not Active)" for inactive modules
              const localizedLabel = game.i18n.localize(getOptionLabelKey(optDef));
              const notActiveText = game.i18n.localize("midi-qol-setup-wizard.NotActive");
              if (typeof optDef === "object") {
                settingOptions[value] = { ...optDef, label: `${localizedLabel} (${notActiveText})` };
              } else {
                settingOptions[value] = `${localizedLabel} (${notActiveText})`;
              }
            } else {
              settingOptions[value] = optDef;
            }
          }
        } else if (settingKey === "autoTarget" && !(game.modules.get("walledtemplates")?.active)) {
          // Mark walledtemplates option as "not active" when the module is not active
          settingOptions = {};
          for (const [value, optDef] of Object.entries(def.options)) {
            if (value === "walledtemplates") {
              const localizedLabel = game.i18n.localize(getOptionLabelKey(optDef));
              const notActiveText = game.i18n.localize("midi-qol-setup-wizard.NotActive");
              if (typeof optDef === "object") {
                settingOptions[value] = { ...optDef, label: `${localizedLabel} (${notActiveText})` };
              } else {
                settingOptions[value] = `${localizedLabel} (${notActiveText})`;
              }
            } else {
              settingOptions[value] = optDef;
            }
          }
        } else if (CE_SETTINGS.includes(settingKey) && !(game.modules.get("dfreds-convenient-effects")?.active)) {
          // Mark CE-dependent options as "not active" when Convenient Effects is inactive
          settingOptions = {};
          for (const [value, optDef] of Object.entries(def.options)) {
            if (CE_OPTION_KEYS.includes(value)) {
              const localizedLabel = game.i18n.localize(getOptionLabelKey(optDef));
              const notActiveText = game.i18n.localize("midi-qol-setup-wizard.NotActive");
              if (typeof optDef === "object") {
                settingOptions[value] = { ...optDef, label: `${localizedLabel} (${notActiveText})` };
              } else {
                settingOptions[value] = `${localizedLabel} (${notActiveText})`;
              }
            } else {
              settingOptions[value] = optDef;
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
      label: getSettingLabel(def, settingKey),
      type: def.type,
      currentValue,
      options: settingOptions,
      checked: def.type === "boolean" ? currentValue : false,
      hint
    };
  }

  #buildSettingsList(keys) {
    if (!keys?.length) return [];
    return keys.map(k => this.#buildSettingData(k)).filter(Boolean);
  }

  #buildDetailedSections(step) {
    if (!step.expertSettingsSections) return [];
    return step.expertSettingsSections.map(section => ({
      title: game.i18n.localize(section.title),
      settings: this.#buildSettingsList(section.settings)
    }));
  }

  #buildDetailedSettings(step) {
    return this.#buildSettingsList(step.expertSettings);
  }

  #buildInlineSettings(step) {
    return this.#buildSettingsList(step.inlineSettings);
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

    // Get the current profile to check if dropdowns differ from profile defaults
    const currentProfile = this.#simpleChoices.profile;
    const profile = AUTOMATION_PROFILES[currentProfile];
    const profileDefaults = profile?.defaults || {};

    for (const dropdown of step.profileDropdowns) {
      // Handle multi-option dropdowns (like applyDamage with 4 choices)
      if (dropdown.isMultiOption) {
        const currentValue = dropdown.getCurrentValue(this.#shadowSettings);
        const isCustom = !dropdown.dropdownOptions.some(opt => opt.value === currentValue);

        // Check if this dropdown's value differs from the profile default
        let differsFromProfile = false;
        if (dropdown.targetStep && currentProfile !== "custom") {
          const defaultValue = profileDefaults[dropdown.targetStep];
          const hasMatchingOption = dropdown.dropdownOptions.some(opt => opt.value === defaultValue);

          if (hasMatchingOption) {
            // The profile default directly matches a dropdown option (e.g., targeting, damage)
            differsFromProfile = currentValue !== defaultValue;
          } else {
            // Look in settingDefaults for this step (e.g., checkHits, saves)
            // These dropdowns control settings like autoCheckHit, autoCheckSaves
            const stepDefaults = profile?.settingDefaults?.[dropdown.targetStep];
            if (stepDefaults) {
              // Find a setting value that matches a dropdown option
              for (const value of Object.values(stepDefaults)) {
                if (dropdown.dropdownOptions.some(opt => opt.value === value)) {
                  differsFromProfile = currentValue !== value;
                  break;
                }
              }
            }
          }
        }

        // Build options object {value: {label, hint}} or {value: localizationKey}
        const options = {};
        for (const opt of dropdown.dropdownOptions) {
          if (opt.hint) {
            options[opt.value] = { label: opt.label, hint: opt.hint };
          } else {
            options[opt.value] = opt.label;
          }
        }
        options["custom"] = "midi-qol-setup-wizard.ProfileDropdown.Custom";

        dropdowns.push({
          id: dropdown.id,
          label: game.i18n.localize(dropdown.label),
          description: dropdown.description ? game.i18n.localize(dropdown.description) : null,
          isMultiOption: true,
          currentValue: isCustom ? "custom" : currentValue,
          differsFromProfile,
          options
        });
      } else {
        // Standard none/enabled/custom dropdown
        let currentState;
        if (dropdown.isNone(this.#shadowSettings)) {
          currentState = "none";
        } else if (dropdown.isEnabled(this.#shadowSettings)) {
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
            "enabled": { label: "midi-qol-setup-wizard.ProfileDropdown.Enabled", hint: "midi-qol-setup-wizard.ProfileDropdown.expandedHints.Enabled" },
            "none": { label: "midi-qol-setup-wizard.ProfileDropdown.None", hint: "midi-qol-setup-wizard.ProfileDropdown.expandedHints.None" },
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

      // Status display config
      const statusKey = outdated ? "outdated" : active ? "active" : installed ? "installed" : "missing";
      const STATUS_CONFIG = {
        outdated: { icon: "fas fa-exclamation-triangle", class: "outdated", badge: "OutOfDate", badgeClass: "outdated" },
        active: { icon: "fas fa-check-circle", class: "active", badge: "Active", badgeClass: "active" },
        installed: { icon: isRequired ? "fas fa-times-circle" : "far fa-circle", class: "inactive", badge: "Installed", badgeClass: "installed" },
        missing: { icon: "fas fa-times-circle", class: "inactive", badge: "NotInstalled", badgeClass: "missing" }
      };
      const status = STATUS_CONFIG[statusKey];
      const statusIcon = status.icon;
      const statusClass = status.class;
      const badgeKey = `midi-qol-setup-wizard.Modules.${status.badge}`;
      const badgeClass = status.badgeClass;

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
    // Always build detailed settings data so it's available when toggled via CSS (no re-render needed)
    const detailedSectionsData = this.#buildDetailedSections(step);
    const detailedSettingsData = this.#buildDetailedSettings(step);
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
    const cprIncompatibilities = getCPRIncompatibilities(this.#shadowSettings, SETTING_DEFINITIONS);
    const cprWarningsData = cprIncompatibilities.map(inc => ({
      setting: inc.label,
      message: game.i18n.format("midi-qol-setup-wizard.CPRWarning.SettingIncompatible", {
        setting: inc.label,
        value: inc.currentValue
      })
    }));

    // Calculate previous and next step numbers (1-indexed, wrapping)
    const prevStepNum = this.#currentStep === 0 ? totalSteps : currentStepNum - 1;
    const nextStepNum = this.#currentStep === totalSteps - 1 ? 1 : currentStepNum + 1;
    const isLastStep = this.#currentStep === totalSteps - 1;
    const prevStepLabel = game.i18n.format("midi-qol-setup-wizard.ReturnToStep", { step: prevStepNum });
    const nextStepLabel = isLastStep
      ? game.i18n.format("midi-qol-setup-wizard.ReturnToStep", { step: 1 })
      : game.i18n.format("midi-qol-setup-wizard.AdvanceToStep", { step: nextStepNum });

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
                currentValue = this.#shadowSettings[settingKey] ?? filteredOptions[0]?.[0];
              } else {
                // Definition options are already objects {value: labelKey}
                options = def.options;
                currentValue = this.#shadowSettings[settingKey] ?? Object.keys(def.options)[0];
              }

              choiceData.inlineSettingData = {
                key: settingKey,
                label: getSettingLabel(def, settingKey),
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
      prevStep: prevStepNum,
      nextStep: nextStepNum,
      prevStepLabel,
      nextStepLabel,
      progressPercent: Math.round((currentStepNum / totalSteps) * 100),
      isProfileStep: step.isProfileStep || false,
      canReapplyProfile: step.isProfileStep && this.#simpleChoices[step.id] !== "custom",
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
      // Hide the toggle button if always showing sections OR if there's no detailed content
      hideDetailedToggle: step.alwaysShowSections || (!step.expertSettings && !step.expertSettingsSections),
      // Show the detailed wrapper if there's content to display
      hasDetailedContent: (detailedSectionsData.length > 0 || detailedSettingsData.length > 0),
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
    this.element.querySelector(".profile-dropdown")?.addEventListener("change", async (event) => {
      const dropdown = event.currentTarget;
      const value = dropdown.value;
      const previousValue = this.#simpleChoices[step.id];

      // Selecting "custom" doesn't change any settings - just update the choice and re-render
      if (value === "custom") {
        this.#simpleChoices[step.id] = value;
        this.render();
        return;
      }

      // Note: We don't check for value === previousValue here because HTML select 'change' events
      // only fire when the value actually changes. Re-selecting the same profile is handled by
      // the .wizard-reapply-profile button instead.
      if (step.isProfileStep && previousValue !== "custom") {
        // Changing from one profile to another - warn about overwriting
        const confirmed = await foundry.applications.api.DialogV2.confirm({
          window: { title: game.i18n.localize("midi-qol-setup-wizard.ConfirmProfileChange.Title") },
          content: game.i18n.localize("midi-qol-setup-wizard.ConfirmProfileChange.Content"),
          yes: { label: game.i18n.localize("midi-qol-setup-wizard.ConfirmProfileChange.Yes") },
          no: { label: game.i18n.localize("midi-qol-setup-wizard.ConfirmProfileChange.No") }
        });

        if (!confirmed) {
          // Revert dropdown to previous value
          dropdown.value = previousValue;
          return;
        }
      }
      // No warning needed when changing from "custom" to a profile

      this.#simpleChoices[step.id] = value;

      if (step.isProfileStep) {
        this.#applyProfileDefaults(value);
      } else if (step.getSettingsForChoice) {
        // Apply preset settings to shadow
        const presetSettings = step.getSettingsForChoice(value);
        for (const [key, val] of Object.entries(presetSettings)) {
          this.#shadowSettings[key] = val;
        }
      }

      this.render();
    });

    // Reapply profile button handler
    this.element.querySelector(".wizard-reapply-profile")?.addEventListener("click", async () => {
      const currentProfile = this.#simpleChoices[step.id];
      if (!currentProfile || currentProfile === "custom") return;

      const confirmed = await foundry.applications.api.DialogV2.confirm({
        window: { title: game.i18n.localize("midi-qol-setup-wizard.ConfirmReapplyProfile.Title") },
        content: game.i18n.localize("midi-qol-setup-wizard.ConfirmReapplyProfile.Content"),
        yes: { label: game.i18n.localize("midi-qol-setup-wizard.ConfirmReapplyProfile.Yes") },
        no: { label: game.i18n.localize("midi-qol-setup-wizard.ConfirmReapplyProfile.No") }
      });

      if (confirmed) {
        this.#applyProfileDefaults(currentProfile);
        this.render();
      }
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

          // Apply dropdown settings to shadow (single source of truth)
          for (const [key, val] of Object.entries(dropdownSettings)) {
            this.#shadowSettings[key] = val;
          }

          // For multi-option dropdowns, update the target step's simple choice
          // so the radio button on the target tab stays in sync
          if (dropdownDef.isMultiOption && dropdownDef.targetStep) {
            this.#simpleChoices[dropdownDef.targetStep] = value;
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
            // Apply preset settings to shadow
            const presetSettings = step.getSettingsForChoice(value);
            for (const [key, val] of Object.entries(presetSettings)) {
              this.#shadowSettings[key] = val;
            }

            // Apply checkbox settings to shadow
            if (step.checkboxOptions && step.getSettingsForCheckbox) {
              for (const opt of step.checkboxOptions) {
                const enabled = this.#checkboxOptions[step.id]?.[opt.id] ?? opt.defaultEnabled;
                const checkboxSettings = step.getSettingsForCheckbox(opt.id, enabled);
                for (const [key, val] of Object.entries(checkboxSettings)) {
                  this.#shadowSettings[key] = val;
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

        // Update shadow directly
        this.#shadowSettings[settingKey] = value;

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

        // Apply checkbox settings to shadow
        if (step.getSettingsForCheckbox) {
          const checkboxSettings = step.getSettingsForCheckbox(checkboxId, enabled);
          for (const [key, val] of Object.entries(checkboxSettings)) {
            this.#shadowSettings[key] = val;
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
        } else if (def.type === "multi-select") {
          // Foundry's <multi-select> .value returns an array
          value = event.currentTarget.value;
        } else {
          value = event.currentTarget.value;
        }

        // Update shadow directly
        this.#shadowSettings[settingKey] = value;

        // Enable optionalRulesEnabled if an optional rule is enabled
        if (def?.isOptionalRule && step.id === "rules") {
          const isEnabled = def.type === "boolean" ? value :
            def.type === "number" ? value > 0 :
            !["none", "off", "nothing"].includes(value);
          if (isEnabled) {
            this.#shadowSettings.optionalRulesEnabled = true;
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
    const totalSteps = WIZARD_STEPS.length;

    const navigate = async (direction) => {
      if (!this.#requiredModulesActive) return;
      if (this.#currentStep === modulesStepIndex && this.#hasPendingModuleChanges()) {
        if (!await this.#promptModuleReload()) return;
      }
      this.#currentStep = (this.#currentStep + direction + totalSteps) % totalSteps;
      this.render();
    };

    this.element.querySelector(".wizard-prev")?.addEventListener("click", () => navigate(-1));
    this.element.querySelector(".wizard-next")?.addEventListener("click", () => navigate(1));
    this.element.querySelector(".wizard-detailed-toggle")?.addEventListener("click", (event) => {
      const step = WIZARD_STEPS[this.#currentStep];
      this.#detailedMode[step.id] = !this.#detailedMode[step.id];

      // Toggle the collapsed class instead of re-rendering
      const wrapper = this.element.querySelector(".wizard-detailed-wrapper");
      wrapper?.classList.toggle("collapsed", !this.#detailedMode[step.id]);

      // Update the button text
      const btn = event.currentTarget;
      const textSpan = btn.querySelector(".toggle-text");
      if (textSpan) {
        textSpan.textContent = this.#detailedMode[step.id] ? btn.dataset.hideText : btn.dataset.showText;
      }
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
            <button type="button" class="customization-revert" data-key="${c.key}" data-preset-value='${Array.isArray(c.presetValue) ? JSON.stringify(c.presetValue) : c.presetValue}' data-preset-type="${Array.isArray(c.presetValue) ? 'array' : typeof c.presetValue}" title="${game.i18n.localize("midi-qol-setup-wizard.RevertToDefault")}">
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

    const stepIndex = WIZARD_STEPS.findIndex(s => s.id === step.id) + 1;
    const stepTitle = game.i18n.localize(step.title);
    const dialogTitle = `${stepIndex}/${WIZARD_STEPS.length} ${stepTitle} - ${game.i18n.localize("midi-qol-setup-wizard.CustomizationsDialogTitle")}`;

    this._customizationsDialog = new foundry.applications.api.DialogV2({
      window: {
        title: dialogTitle,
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
          } else if (presetType === "array") {
            presetValue = JSON.parse(presetValue);
          }

          // Revert the setting in shadow
          this.#shadowSettings[key] = presetValue;

          // Remove the item from DOM
          const itemElement = event.currentTarget.closest(".customization-item");
          itemElement.remove();

          // Close the dialog if no items remain
          if (dialogElement.querySelectorAll(".customization-item").length === 0) {
            this._customizationsDialog.close();
            this._customizationsDialog = null;
          }

          // Re-render the wizard to update the UI
          this.render();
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

    const closeButton = header.querySelector('button[data-action="close"]');
    if (!closeButton) return;

    const createBtn = (icon, labelKey, hintKey, onClick, extraClass = "") => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `wizard-header-btn${extraClass ? ` ${extraClass}` : ""}`;
      btn.dataset.tooltip = game.i18n.localize(hintKey);
      btn.innerHTML = `<i class="fas fa-${icon}"></i> ${game.i18n.localize(labelKey)}`;
      btn.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        onClick();
      });
      return btn;
    };

    const exportBtn = createBtn("download", "midi-qol-setup-wizard.ExportSettingsLabel", "midi-qol-setup-wizard.ExportSettingsHint", () => this._onExportSettings());
    const loadBtn = createBtn("upload", "midi-qol-setup-wizard.LoadSettingsLabel", "midi-qol-setup-wizard.LoadSettingsHint", () => this._onLoadSettings());
    const applyBtn = createBtn("check", "midi-qol-setup-wizard.Finish", "midi-qol-setup-wizard.ApplySettingsHint", async () => {
      const confirmed = await this.#showApplyConfirmationDialog();
      if (!confirmed) return;
      await this.#applySettings();
      await game.settings.set(MODULE_ID, "hasRunWizard", true);
      this.#settingsSaved = true;
      this.#saveInitialState();
      ui.notifications.info(game.i18n.localize("midi-qol-setup-wizard.SettingsApplied"));
    }, "wizard-apply-btn");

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
        const confirmed = await this.#showApplyConfirmationDialog();
        if (confirmed) {
          await this.#applySettings();
          await game.settings.set(MODULE_ID, "hasRunWizard", true);
          ui.notifications.info(game.i18n.localize("midi-qol-setup-wizard.SettingsApplied"));
        }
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

  /**
   * Compute the list of settings that will change when applied.
   * Compares the current game settings with the wizard's shadow settings.
   * @returns {Array<{key: string, label: string, oldValue: any, oldLabel: string, newValue: any, newLabel: string}>}
   */
  #computeSettingsChanges() {
    const changes = [];
    const currentSettings = game.settings.get("midi-qol", "ConfigSettings");

    for (const [key, newValue] of Object.entries(this.#shadowSettings)) {
      const def = SETTING_DEFINITIONS[key];
      if (!def) continue;

      // Get the current value from the appropriate source
      const oldValue = this.#readSettingValue(key, def, currentSettings);

      // Skip if values are the same
      if (settingValuesEqual(oldValue, newValue)) continue;

      // Get human-readable labels
      const settingLabel = getSettingLabel(def, key);
      let oldLabel = this.#formatSettingValue(oldValue, def);
      let newLabel = this.#formatSettingValue(newValue, def);

      changes.push({
        key,
        label: settingLabel,
        oldValue,
        oldLabel,
        newValue,
        newLabel
      });
    }

    // Sort changes alphabetically by label
    changes.sort((a, b) => a.label.localeCompare(b.label));

    return changes;
  }

  /**
   * Format a setting value for display in the confirmation dialog.
   * @param {*} value - The setting value
   * @param {Object} def - The setting definition
   * @returns {string} A human-readable label for the value
   */
  #formatSettingValue(value, def) {
    if (value === undefined || value === null) return "—";

    if (def?.type === "multi-select" && def.options) {
      const arr = Array.isArray(value) ? value : [];
      if (arr.length === 0) return "None";
      return arr.map(v => def.options[v] ? game.i18n.localize(getOptionLabelKey(def.options[v])) : v).join(", ");
    }

    if (def?.type === "select" && def.options) {
      const labelKey = getOptionLabelKey(def.options[value]);
      if (labelKey) return game.i18n.localize(labelKey);
    }

    if (def?.type === "boolean") {
      return value ? "✓ Enabled" : "✗ Disabled";
    }

    if (def?.type === "number") {
      return String(value);
    }

    return String(value);
  }

  /**
   * Show a confirmation dialog listing all settings changes before applying.
   * @returns {Promise<boolean>} True if user confirms, false otherwise
   */
  async #showApplyConfirmationDialog() {
    const changes = this.#computeSettingsChanges();

    // If no changes, notify and return false (don't need to apply)
    if (changes.length === 0) {
      ui.notifications.info(game.i18n.localize("midi-qol-setup-wizard.ConfirmApply.NoChanges"));
      return false;
    }

    // Build the dialog content with a table of changes
    const tableRows = changes.map(c => `
      <tr>
        <td class="setting-name">${c.label}</td>
        <td class="old-value">${c.oldLabel}</td>
        <td class="arrow">→</td>
        <td class="new-value">${c.newLabel}</td>
      </tr>
    `).join("");

    const content = `
      <p>${game.i18n.localize("midi-qol-setup-wizard.ConfirmApply.Content")}</p>
      <div class="confirm-apply-changes" style="max-height: 50vh; overflow-y: auto;">
        <table class="changes-table">
          <thead>
            <tr>
              <th>Setting</th>
              <th>Current</th>
              <th></th>
              <th>New</th>
            </tr>
          </thead>
          <tbody>
            ${tableRows}
          </tbody>
        </table>
      </div>
      <style>
        .changes-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 12px;
        }
        .changes-table th, .changes-table td {
          padding: 4px 8px;
          text-align: left;
          border-bottom: 1px solid var(--color-border-light-tertiary);
        }
        .changes-table th {
          background: var(--color-cool-5);
          font-weight: bold;
        }
        .changes-table .setting-name {
          font-weight: 500;
        }
        .changes-table .old-value {
          color: var(--color-text-dark-secondary);
        }
        .changes-table .arrow {
          text-align: center;
          color: var(--color-text-dark-secondary);
          width: 20px;
        }
        .changes-table .new-value {
          color: var(--color-text-dark-primary);
          font-weight: 500;
        }
      </style>
    `;

    return foundry.applications.api.DialogV2.confirm({
      window: {
        title: game.i18n.localize("midi-qol-setup-wizard.ConfirmApply.Title"),
        icon: "fas fa-check-circle"
      },
      content,
      yes: {
        label: game.i18n.localize("midi-qol-setup-wizard.ConfirmApply.Apply"),
        icon: "fas fa-check"
      },
      no: {
        label: game.i18n.localize("midi-qol-setup-wizard.ConfirmApply.Cancel"),
        icon: "fas fa-times"
      },
      position: { width: 550 }
    });
  }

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
    console.log("midi-qol-setup-wizard: #shadowSettings =", JSON.parse(JSON.stringify(this.#shadowSettings)));

    // Iterate over the flat shadow settings
    for (const [key, value] of Object.entries(this.#shadowSettings)) {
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

    // Save wizard state (profile and step choices) for restoration
    const wizardState = {
      simpleChoices: this.#simpleChoices,
      secondaryChoices: this.#secondaryChoices,
      checkboxOptions: this.#checkboxOptions,
      lastStep: this.#currentStep
    };
    await game.settings.set(MODULE_ID, "wizardState", wizardState);
    console.log("midi-qol-setup-wizard: Wizard state saved:", wizardState);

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

  game.settings.register(MODULE_ID, "wizardState", {
    name: "Wizard State",
    hint: "Stores the wizard's profile and step choices for restoration",
    scope: "world",
    config: false,
    type: Object,
    default: {}
  });

  game.settings.registerMenu(MODULE_ID, "launchWizard", {
    name: "midi-qol-setup-wizard.LaunchWizard.Name",
    label: "midi-qol-setup-wizard.LaunchWizard.Label",
    hint: "midi-qol-setup-wizard.LaunchWizard.Hint",
    icon: "fas fa-magic",
    type: MidiSetupWizard,
    restricted: true
  });

  // Reset wizard to first-load state
  class ResetWizardState extends FormApplication {
    async render() {
      const confirmed = await foundry.applications.api.DialogV2.confirm({
        window: { title: game.i18n.localize("midi-qol-setup-wizard.ResetWizard.Title") },
        content: `<p>${game.i18n.localize("midi-qol-setup-wizard.ResetWizard.Content")}</p>`,
        yes: { label: game.i18n.localize("midi-qol-setup-wizard.ResetWizard.Confirm") },
        no: { label: game.i18n.localize("Cancel") }
      });

      if (confirmed) {
        // Reset hasRunWizard flag
        await game.settings.set(MODULE_ID, "hasRunWizard", false);
        // Clear wizard state
        await game.settings.set(MODULE_ID, "wizardState", {});
        // Reset midi-qol settings to defaults if available
        if (typeof MidiQOL?.resetConfigSettingsToDefaults === "function") {
          await MidiQOL.resetConfigSettingsToDefaults();
        }
        ui.notifications.info(game.i18n.localize("midi-qol-setup-wizard.ResetWizard.Success"));
      }
    }
  }

  game.settings.registerMenu(MODULE_ID, "resetWizard", {
    name: "midi-qol-setup-wizard.ResetWizard.Name",
    label: "midi-qol-setup-wizard.ResetWizard.Label",
    hint: "midi-qol-setup-wizard.ResetWizard.Hint",
    icon: "fas fa-undo",
    type: ResetWizardState,
    restricted: true
  });

  // Register the tour
  await registerTour(MidiSetupWizard);
});

Hooks.once("ready", async () => {
  if (!game.user.isGM) return;

  const hasRun = game.settings.get(MODULE_ID, "hasRunWizard");
  if (!hasRun) {
    // On first load, start the tour which will open the wizard
    const tour = game.tours.get("midi-qol-setup-wizard.wizard-tour");
    if (tour) {
      tour.start();
    } else {
      // Fallback if tour isn't available
      new MidiSetupWizard().render(true);
    }
  }
});

Hooks.on("midi-qol-setup-wizard.launch", () => {
  new MidiSetupWizard().render(true);
});
