/**
 * Midi-QOL Setup Wizard
 * A step-by-step configuration wizard for midi-qol settings
 */

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

// Import from separate modules
import { SETTING_DEFINITIONS } from "./setting-definitions.js";
import { MODULE_DEFINITIONS, AUTOMATION_PROFILES, INCOMPATIBLE_MODULES } from "./module-definitions.js";
import { WIZARD_STEPS, settingValuesEqual } from "./wizard-steps.js";
import { isCPRActive, getCPRIncompatibilities } from "./cpr-compatibility.js";
import { registerTour, startTour } from "./wizard-tour.js";

const MODULE_ID = "midi-qol-setup-wizard";

const MODULE_STATUS = {
  outdated: { icon: "fas fa-exclamation-triangle", class: "outdated", badge: "OutOfDate", badgeClass: "outdated" },
  active: { icon: "fas fa-check-circle", class: "active", badge: "Active", badgeClass: "active" },
  installed: { icon: "far fa-circle", requiredIcon: "fas fa-times-circle", class: "inactive", badge: "Installed", badgeClass: "installed" },
  missing: { icon: "fas fa-times-circle", class: "inactive", badge: "NotInstalled", badgeClass: "missing" }
};

const MODULE_SECTIONS = [
  { key: "required", icon: "fas fa-exclamation-circle", titleKey: "midi-qol-setup-wizard.Modules.Required" },
  { key: "featureSupport", icon: "fas fa-cogs", titleKey: "midi-qol-setup-wizard.Modules.FeatureSupport", hintKey: "midi-qol-setup-wizard.Modules.FeatureSupportHint" },
  { key: "automationLibraries", icon: "fas fa-book-open", titleKey: "midi-qol-setup-wizard.Modules.AutomationLibraries" },
  { key: "savingThrows", icon: "fas fa-dice-d20", titleKey: "midi-qol-setup-wizard.Modules.SavingThrows" },
  { key: "cover", icon: "fas fa-shield-alt", titleKey: "midi-qol-setup-wizard.Modules.Cover" },
  { key: "optional", icon: "fas fa-puzzle-piece", titleKey: "midi-qol-setup-wizard.Modules.Optional" }
];

/** midi's settings as it uses them, its defaults filled in; the stored ones when midi isn't loaded */
const liveConfigSettings = () => globalThis.MidiQOL?.configSettings?.() ?? game.settings.get("midi-qol", "ConfigSettings");

/** Whether a module's installed version meets its minimum (no minimum: any version) */
const meetsMin = (mod, version) => !mod.minVersion || !foundry.utils.isNewerVersion(mod.minVersion, version || "0.0.0");

/** Whether midi has this setting (definitions can hide settings a branch lacks) */

/** Whether an optional rule is switched on */
function ruleIsOn(def, value) {
  if (def.type === "boolean") return !!value;
  if (def.type === "number") return Number(value) > (def.offValue ?? 0);
  return ![undefined, null, false, "none", "off", "nothing"].includes(value);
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

// Option values that need another module, by setting
const COVER_MODULE_IDS = ["simplecover5e", "levelsautocover", "tokencover"];
const SAVING_THROW_MODULES = { mtb: "monks-tokenbar", ftb: "flash-rolls-5e", rer: "epic-rolls-5e" };
const CE_OPTION_KEYS = ["ceonly", "ceflanked", "ceflankedNoconga", "itempri", "cepri", "both"];

/** The module a setting's option needs, if any */
function optionModule(settingKey, value) {
  if (["coverCalculation", "wallsBlockRange"].includes(settingKey)) return COVER_MODULE_IDS.includes(value) ? value : undefined;
  if (["playerRollSaves", "rollNPCSaves", "rollNPCLinkedSaves"].includes(settingKey)) return SAVING_THROW_MODULES[value];
  if (settingKey === "autoTarget") return value === "walledtemplates" ? value : undefined;
  if (["checkFlanking", "autoCEEffects"].includes(settingKey)) return CE_OPTION_KEYS.includes(value) ? "dfreds-convenient-effects" : undefined;
}

export class MidiSetupWizard extends HandlebarsApplicationMixin(ApplicationV2) {
  #currentStep = 0;
  #simpleChoices = {};
  #secondaryChoices = {};
  #shadowSettings = {};  // Flat shadow copy: {settingKey: value} - single source of truth for all settings
  #detailedMode = {};
  #checkboxOptions = {};
  #initialState = null;
  #initialShadowSettings = {}; // The shadow settings when opened or last applied: Apply writes only what changed since
  #requiredModulesActive = true;
  #settingsHookId = null;
  #isApplyingSettings = false; // Flag to prevent re-initialization during our own apply
  #promptedModuleChanges = null; // The pending changes the user last declined to reload for

  constructor(options = {}) {
    super(options);
    this.#requiredModulesActive = this.#checkRequiredModules();

    // If required modules aren't active, force to modules tab (index 0)
    if (!this.#requiredModulesActive) {
      this.#currentStep = 0; // Modules tab
    }

    this.#initializeState();
    if (this.#requiredModulesActive) {
      this.#initializeFromCurrentSettings();
    }
    this.#saveInitialState();

    // midi fires this on every save of its settings (its own panel, another GM, a migration):
    // pick up the new values unless the user has edits pending, which Apply writes as a diff anyway
    this.#settingsHookId = Hooks.on("midi-qol.ConfigSettingsChanged", () => {
      if (this.#isApplyingSettings || !this.#requiredModulesActive || this.#hasUnsavedChanges()) return;
      this.#readShadowSettings();
      this.#detectChoices();
      this.#saveInitialState();
      this.render();
    });
  }

  #checkRequiredModules() {
    return MODULE_DEFINITIONS.required.every(mod => {
      const moduleData = game.modules.get(mod.id);
      return !!moduleData?.active && meetsMin(mod, moduleData.version);
    });
  }

  /** The state after the next reload: what core.moduleConfiguration holds */
  #getEffectiveModuleState(moduleId) {
    return !!game.settings.get("core", "moduleConfiguration")[moduleId];
  }

  /** Modules whose saved state differs from their loaded state, by id: the state they get on reload */
  #pendingModuleChanges() {
    return Object.fromEntries(Object.values(MODULE_DEFINITIONS).flat()
      .filter(mod => game.modules.has(mod.id) && this.#getEffectiveModuleState(mod.id) !== game.modules.get(mod.id).active)
      .map(mod => [mod.id, this.#getEffectiveModuleState(mod.id)]));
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
    actions: {
      navigate: MidiSetupWizard.#onNavigate,
      choose: MidiSetupWizard.#onChoose,
      chooseSecondary: MidiSetupWizard.#onChooseSecondary,
      toggleDetailed: MidiSetupWizard.#onToggleDetailed,
      reapplyProfile: MidiSetupWizard.#onReapplyProfile,
      toggleModule: MidiSetupWizard.#onToggleModule,
      showCustomizations: MidiSetupWizard.#onShowCustomizations,
      exportSettings: MidiSetupWizard.#onExportSettings,
      loadSettings: MidiSetupWizard.#onLoadSettings,
      apply: MidiSetupWizard.#onApply
    }
  };

  static PARTS = {
    wizard: {
      template: "modules/midi-qol-setup-wizard/templates/wizard.hbs",
      // The part's root (.wizard-container) scrolls: "" keeps its position across re-renders
      scrollable: [""]
    }
  };

  static async #onExportSettings() {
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

  static async #onLoadSettings() {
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
          yes: { label: game.i18n.localize("midi-qol-setup-wizard.LoadSettingsApply") }
        });

        if (confirmed) {
          await midiAPI.importSettingsFromJSON(json);
          ui.notifications.info(game.i18n.localize("midi-qol-setup-wizard.LoadSettingsSuccess"));
          this.#readShadowSettings();
          this.#detectChoices();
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

  /** Load every setting the wizard shows into the flat shadow copy */
  #readShadowSettings() {
    const currentSettings = liveConfigSettings();
    this.#shadowSettings = {};
    for (const step of WIZARD_STEPS) {
      for (const key of this.#getStepSettingKeys(step)) {
        const def = SETTING_DEFINITIONS[key];
        if (!def || key in this.#shadowSettings) continue;
        try {
          this.#shadowSettings[key] = this.#readSettingValue(key, def, currentSettings);
        } catch (e) {
          console.warn(`midi-qol-setup-wizard: could not read ${key}`, e);
        }
      }
    }
  }

  /** Each step's choice, checkboxes and secondary choice as the current settings match them */
  #detectChoices() {
    const targetConfirmation = game.settings.get("midi-qol", "TargetConfirmation") || {};
    for (const step of WIZARD_STEPS) {
      if (step.checkboxOptions && step.getSettingsForCheckbox) {
        for (const opt of step.checkboxOptions) {
          this.#checkboxOptions[step.id][opt.id] = this.#isCheckboxEnabledFromSettings(step, opt.id);
        }
      }
      if (step.choices?.length) this.#simpleChoices[step.id] = this.#findMatchingPreset(step);
      if (step.secondaryChoices && step.getSettingsForSecondaryChoice) {
        this.#secondaryChoices[step.id] = this.#findMatchingSecondaryChoice(step, targetConfirmation);
      }
    }
    // The profile is never inferred: choosing one overwrites settings
    this.#simpleChoices.profile = "custom";
  }

  #initializeFromCurrentSettings() {
    try {
      this.#readShadowSettings();
      this.#detectChoices();

      // Try to restore saved wizard state (profile and step choices)
      // Only restore if we have valid saved choices (not empty/undefined)
      const savedState = game.settings.get(MODULE_ID, "wizardState") || {};
      const hasSavedState = savedState.simpleChoices && Object.keys(savedState.simpleChoices).length > 0;

      if (hasSavedState) {
        // Saved choices overlay the detected ones (a step added since keeps its detected choice)
        if (savedState.simpleChoices) {
          this.#simpleChoices = { ...this.#simpleChoices, ...savedState.simpleChoices };
        }
        // Secondary choices (Target Confirmation) are this browser's setting, read above: the saved state is the
        // world's, so another browser's choice would be applied here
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
      }
    } catch (e) {
      console.warn("midi-qol-setup-wizard: Could not read current settings, using defaults", e);
      // Even on error, default to "custom" to avoid overwriting settings
      this.#simpleChoices.profile = "custom";
    }
  }

  /** The wizard's editable state as a string, for the unsaved-changes check */
  #snapshot() {
    return JSON.stringify([this.#simpleChoices, this.#secondaryChoices, this.#shadowSettings, this.#checkboxOptions]);
  }

  #saveInitialState() {
    this.#initialState = this.#snapshot();
    this.#initialShadowSettings = foundry.utils.deepClone(this.#shadowSettings);
  }

  #hasUnsavedChanges() {
    return this.#initialState !== null && this.#snapshot() !== this.#initialState;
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
    if (def.type === "select" && def.options) return Object.keys(def.options)[0] ?? null;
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
    } else {
      return configSettings[settingKey] ?? this.#getDefaultForSetting(settingKey);
    }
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

  #applyProfileDefaults(profileKey) {
    const profile = AUTOMATION_PROFILES[profileKey];
    if (!profile) return;

    // Set simple choices from profile defaults
    for (const [stepId, choiceValue] of Object.entries(profile.defaults)) {
      this.#simpleChoices[stepId] = choiceValue;
    }

    // Presets overwrite only the settings they define; everything else keeps its current value
    for (const step of WIZARD_STEPS) {
      Object.assign(this.#shadowSettings, this.#presetSettings(step, this.#simpleChoices[step.id]));
      Object.assign(this.#shadowSettings, profile.settingDefaults?.[step.id] ?? {});
    }

    // settingDefaults can change which preset a step matches
    for (const step of WIZARD_STEPS) {
      if (step.choices?.length) this.#simpleChoices[step.id] = this.#findMatchingPreset(step) ?? this.#simpleChoices[step.id];
    }
  }

  /** A step choice's settings, with its checkbox options, limited to settings midi has */
  #presetSettings(step, value) {
    const settings = (value && step.getSettingsForChoice) ? { ...step.getSettingsForChoice(value) } : {};
    if (step.checkboxOptions && step.getSettingsForCheckbox) {
      for (const opt of step.checkboxOptions) {
        Object.assign(settings, step.getSettingsForCheckbox(opt.id, this.#checkboxOptions[step.id]?.[opt.id] ?? opt.defaultEnabled));
      }
    }
    return settings;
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

    const option = options.find(option => this.#comparedSettings(step, option.value)
      .every(([key, presetValue]) => settingValuesEqual(this.#shadowSettings[key], presetValue)));
    return option?.value ?? null;
  }

  /** A choice's preset settings that decide whether it is selected: not its own inline setting, which the user picks */
  #comparedSettings(step, value) {
    const inline = step.choices?.find(choice => choice.value === value)?.inlineSetting;
    return Object.entries(this.#presetSettings(step, value))
      .filter(([key]) => key !== inline && !SETTING_DEFINITIONS[key]?.excludeFromCustomCheck);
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

    const customizations = [];
    for (const [key, presetValue] of this.#comparedSettings(step, selectedChoice)) {
      const def = SETTING_DEFINITIONS[key];
      const currentValue = this.#shadowSettings[key];
      if (!settingValuesEqual(currentValue, presetValue)) {
        customizations.push({
          key,
          label: getSettingLabel(def, key),
          presetValue,
          presetLabel: this.#formatSettingValue(presetValue, def),
          currentValue,
          currentLabel: this.#formatSettingValue(currentValue, def)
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
        settingOptions = { "none": game.i18n.localize("midi-qol-setup-wizard.None") };
        for (const effect of CONFIG.statusEffects) {
          if (effect.id) {
            settingOptions[effect.id] = effect.name ?? effect.label ?? effect.id;
          }
        }
      } else if (def.isDynamicGMList) {
        // Build options from active GM users
        settingOptions = { "": game.i18n.localize("midi-qol-setup-wizard.None") };
        for (const user of game.users.filter(u => u.isGM)) {
          settingOptions[user.id] = user.name;
        }
      } else if (def.options) {
        const notActive = game.i18n.localize("midi-qol-setup-wizard.NotActive");
        settingOptions = {};
        for (const [value, optDef] of Object.entries(def.options)) {
          const moduleId = optionModule(settingKey, value);
          if (moduleId && !game.modules.get(moduleId)?.active) {
            const label = `${game.i18n.localize(getOptionLabelKey(optDef))} (${notActive})`;
            settingOptions[value] = typeof optDef === "object" ? { ...optDef, label } : label;
          } else settingOptions[value] = optDef;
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
      hint: step.secondaryChoices.hint ? game.i18n.localize(step.secondaryChoices.hint) : "",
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

    const profile = AUTOMATION_PROFILES[this.#simpleChoices.profile];

    for (const dropdown of step.profileDropdowns) {
      if (dropdown.isMultiOption) {
        const currentValue = dropdown.getCurrentValue(this.#shadowSettings);
        const isCustom = !dropdown.dropdownOptions.some(opt => opt.value === currentValue);
        // What the profile writes for the dropdown's step, read back the way the dropdown reads the settings
        const target = profile && WIZARD_STEPS.find(s => s.id === dropdown.targetStep);
        const profileSettings = target && { ...this.#presetSettings(target, profile.defaults[target.id]), ...profile.settingDefaults?.[target.id] };
        const differsFromProfile = !!target && currentValue !== dropdown.getCurrentValue({ ...this.#shadowSettings, ...profileSettings });
        const options = Object.fromEntries(dropdown.dropdownOptions.map(opt => [opt.value, opt.hint ? { label: opt.label, hint: opt.hint } : opt.label]));
        options.custom = "midi-qol-setup-wizard.ProfileDropdown.Custom";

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
        dropdowns.push({
          id: dropdown.id,
          label: game.i18n.localize(dropdown.label),
          description: dropdown.description ? game.i18n.localize(dropdown.description) : null,
          currentValue: dropdown.isNone(this.#shadowSettings) ? "none" : dropdown.isEnabled(this.#shadowSettings) ? "enabled" : "custom",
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
    const buildModuleData = (mod, isRequired) => {
      const moduleData = game.modules.get(mod.id);
      const installed = !!moduleData;
      const active = this.#getEffectiveModuleState(mod.id);
      const outdated = installed && !meetsMin(mod, moduleData.version);
      const status = MODULE_STATUS[outdated ? "outdated" : active ? "active" : installed ? "installed" : "missing"];
      const canToggle = installed && !(isRequired && active);
      return {
        id: mod.id,
        name: mod.name,
        description: game.i18n.localize(mod.description),
        active,
        installed,
        outdated,
        isRequired,
        recommended: !!mod.recommended,
        stronglyRecommended: mod.recommended === "strongly",
        statusIcon: isRequired && status.requiredIcon || status.icon,
        statusClass: status.class,
        badgeKey: `midi-qol-setup-wizard.Modules.${status.badge}`,
        badgeClass: status.badgeClass,
        canToggle,
        tooltip: canToggle ? `midi-qol-setup-wizard.Modules.ClickTo${active ? "Deactivate" : "Activate"}` : null
      };
    };
    const incompatible = INCOMPATIBLE_MODULES
      .filter(id => game.modules.get(id)?.active && this.#getEffectiveModuleState(id))
      .map(id => game.modules.get(id).title);
    return {
      sections: MODULE_SECTIONS.map(({ key, ...section }) => ({
        ...section,
        required: key === "required",
        modules: MODULE_DEFINITIONS[key].map(m => buildModuleData(m, key === "required")).sort((a, b) => a.name.localeCompare(b.name))
      })),
      allRequiredActive: this.#checkRequiredModules(),
      incompatible: incompatible.length
        ? game.i18n.format("midi-qol-setup-wizard.Modules.IncompatibleWarning", { modules: incompatible.join(", ") })
        : "",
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

    const hasCustomizations = this.#findMatchingPreset(step) === null;
    const customizations = hasCustomizations ? this.#getCustomizations(step) : [];
    const isDetailedMode = this.#detailedMode[step.id] || step.alwaysShowSections;

    // Build context data using helper methods
    // Always build detailed settings data so it's available when toggled via CSS (no re-render needed)
    const detailedSectionsData = this.#buildDetailedSections(step);
    const detailedSettingsData = this.#buildSettingsList(step.expertSettings);
    const inlineSettingsData = this.#buildSettingsList(step.inlineSettings);
    const checkboxOptionsData = this.#buildCheckboxOptions(step);
    const secondaryChoicesData = this.#buildSecondaryChoices(step);
    const dropdownOptionsData = this.#buildDropdownOptions(step, hasCustomizations);
    const profileDropdownsData = this.#buildProfileDropdowns(step);
    const modulesData = step.isModulesStep ? this.#buildModulesData() : null;

    // Check for CPR incompatibilities
    const cprIncompatibilities = getCPRIncompatibilities(this.#shadowSettings, SETTING_DEFINITIONS);
    const cprWarningsData = cprIncompatibilities.map(inc => {
      const def = SETTING_DEFINITIONS[inc.key];
      const setting = getSettingLabel(def, inc.key);
      return {
        setting,
        message: game.i18n.format("midi-qol-setup-wizard.CPRWarning.SettingIncompatible", {
          setting,
          value: this.#formatSettingValue(inc.currentValue, def)
        })
      };
    });

    const isFirstStep = this.#currentStep === 0;
    const isLastStep = this.#currentStep === totalSteps - 1;
    const prevStepNum = Math.max(currentStepNum - 1, 1);
    const nextStepNum = Math.min(currentStepNum + 1, totalSteps);
    const prevStepLabel = game.i18n.format("midi-qol-setup-wizard.ReturnToStep", { step: prevStepNum });
    const nextStepLabel = game.i18n.format("midi-qol-setup-wizard.AdvanceToStep", { step: nextStepNum });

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
            selected: this.#simpleChoices[step.id] === c.value
          };

          const setting = c.inlineSetting && SETTING_DEFINITIONS[c.inlineSetting]?.type === "select" && this.#buildSettingData(c.inlineSetting);
          if (setting) {
            const options = c.inlineOptions
              ? Object.fromEntries(c.inlineOptions.filter(v => v in setting.options).map(v => [v, setting.options[v]]))
              : setting.options;
            choiceData.inlineSettingData = { key: setting.key, label: setting.label, options, currentValue: setting.currentValue ?? Object.keys(options)[0] };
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
      isFirstStep,
      isLastStep,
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
  // Event Handlers (actions and form changes)
  // ============================================

  get #step() {
    return WIZARD_STEPS[this.#currentStep];
  }

  _onChangeForm(formConfig, event) {
    super._onChangeForm(formConfig, event);
    const el = event.target;
    if (el.classList.contains("profile-dropdown")) this.#onProfileChange(el);
    else if (el.classList.contains("wizard-profile-dropdown")) this.#onProfileDropdownChange(el);
    else if (el.classList.contains("wizard-checkbox-option")) this.#onCheckboxChange(el);
    else if (el.dataset.setting) this.#onSettingChange(el);
  }

  /** The automation profile: overwrites the preset settings, after confirming when replacing another profile */
  async #onProfileChange(dropdown) {
    const step = this.#step;
    const value = dropdown.value;
    const previousValue = this.#simpleChoices[step.id];
    if (value !== "custom" && previousValue !== "custom") {
      const confirmed = await foundry.applications.api.DialogV2.confirm({
        window: { title: game.i18n.localize("midi-qol-setup-wizard.ConfirmProfileChange.Title") },
        content: game.i18n.localize("midi-qol-setup-wizard.ConfirmProfileChange.Content"),
        yes: { label: game.i18n.localize("midi-qol-setup-wizard.ConfirmProfileChange.Yes") },
        no: { label: game.i18n.localize("midi-qol-setup-wizard.ConfirmProfileChange.No") }
      });
      if (!confirmed) {
        dropdown.value = previousValue;
        return;
      }
    }
    this.#simpleChoices[step.id] = value;
    if (value !== "custom") this.#applyProfileDefaults(value);
    this.render();
  }

  #onProfileDropdownChange(select) {
    const value = select.value;
    const dropdown = this.#step.profileDropdowns?.find(d => d.id === select.dataset.dropdown);
    if (!dropdown || value === "custom") return;
    const settings = dropdown.isMultiOption ? dropdown.getSettingsForValue(value)
      : value === "none" ? dropdown.noneSettings() : dropdown.enabledSettings();
    Object.assign(this.#shadowSettings, settings);
    // Keep the target step's choice in step with the dropdown: its value when that is one of the step's choices,
    // else whichever of them now matches
    const target = dropdown.isMultiOption && WIZARD_STEPS.find(s => s.id === dropdown.targetStep);
    if (target?.choices.some(choice => choice.value === value)) this.#simpleChoices[target.id] = value;
    else if (target) this.#selectMatchingPreset(target);
    this.render();
  }

  #onCheckboxChange(checkbox) {
    const step = this.#step;
    (this.#checkboxOptions[step.id] ??= {})[checkbox.dataset.checkbox] = checkbox.checked;
    if (step.getSettingsForCheckbox) Object.assign(this.#shadowSettings, step.getSettingsForCheckbox(checkbox.dataset.checkbox, checkbox.checked));
    this.#selectMatchingPreset(step);
    this.render();
  }

  /** A detailed, inline or choice-inline setting control */
  #onSettingChange(control) {
    const key = control.dataset.setting;
    const type = SETTING_DEFINITIONS[key]?.type;
    // A cleared number field keeps its value: 0 can mean "on" (optionalCritRule)
    if (type === "number" && control.value.trim() === "") return this.render();
    this.#shadowSettings[key] = type === "boolean" ? control.checked : type === "number" ? Number(control.value) : control.value;
    this.#selectMatchingPreset(this.#step);
    this.render();
  }

  #selectMatchingPreset(step) {
    const matching = this.#findMatchingPreset(step);
    if (matching) this.#simpleChoices[step.id] = matching;
  }

  static async #onNavigate(event, target) {
    const direction = Number(target.dataset.direction);
    // Offer the reload first: activating a required module only takes effect after one
    if (this.#step.isModulesStep && this.#hasPendingModuleChanges() && !await this.#promptModuleReload()) return;
    if (!this.#requiredModulesActive) return;
    this.#currentStep = Math.clamp(this.#currentStep + direction, 0, WIZARD_STEPS.length - 1);
    this.render();
  }

  static #onChoose(event, target) {
    if (event.target.closest(".choice-inline-setting")) return;
    const step = this.#step;
    this.#simpleChoices[step.id] = target.dataset.value;
    if (step.isProfileStep) this.#applyProfileDefaults(target.dataset.value);
    else Object.assign(this.#shadowSettings, this.#presetSettings(step, target.dataset.value));
    this.render();
  }

  static #onChooseSecondary(event, target) {
    this.#secondaryChoices[this.#step.id] = target.dataset.value;
    this.render();
  }

  // Shown or hidden without a re-render
  static #onToggleDetailed(event, target) {
    const stepId = this.#step.id;
    this.#detailedMode[stepId] = !this.#detailedMode[stepId];
    this.element.querySelector(".wizard-detailed-wrapper")?.classList.toggle("collapsed", !this.#detailedMode[stepId]);
    const text = target.querySelector(".toggle-text");
    if (text) text.textContent = this.#detailedMode[stepId] ? target.dataset.hideText : target.dataset.showText;
  }

  static async #onReapplyProfile() {
    const profile = this.#simpleChoices[this.#step.id];
    if (!profile || profile === "custom") return;
    const confirmed = await foundry.applications.api.DialogV2.confirm({
      window: { title: game.i18n.localize("midi-qol-setup-wizard.ConfirmReapplyProfile.Title") },
      content: game.i18n.localize("midi-qol-setup-wizard.ConfirmReapplyProfile.Content"),
      yes: { label: game.i18n.localize("midi-qol-setup-wizard.ConfirmReapplyProfile.Yes") },
      no: { label: game.i18n.localize("midi-qol-setup-wizard.ConfirmReapplyProfile.No") }
    });
    if (!confirmed) return;
    this.#applyProfileDefaults(profile);
    this.render();
  }

  /** Activation changes are written at once but take effect on reload */
  static async #onToggleModule(event, target) {
    const moduleId = target.closest(".module-item")?.dataset.moduleId;
    const moduleData = game.modules.get(moduleId);
    if (!moduleData) return;
    const active = this.#getEffectiveModuleState(moduleId);
    if (active && MODULE_DEFINITIONS.required.some(m => m.id === moduleId)) {
      ui.notifications.warn(game.i18n.localize("midi-qol-setup-wizard.Modules.CannotDeactivateRequired"));
      return;
    }
    const newState = !active;
    const moduleConfig = foundry.utils.deepClone(game.settings.get("core", "moduleConfiguration"));
    moduleConfig[moduleId] = newState;
    await game.settings.set("core", "moduleConfiguration", moduleConfig);
    if (newState) {
      const missing = [...moduleData.relationships.requires]
        .filter(dep => dep.type === "module" && !moduleConfig[dep.id])
        .map(dep => game.modules.get(dep.id)?.title ?? dep.id);
      if (missing.length) ui.notifications.warn(game.i18n.format("midi-qol-setup-wizard.Modules.MissingDependencies", {
        module: moduleData.title, dependencies: missing.join(", ")
      }));
    }
    ui.notifications.info(game.i18n.format("midi-qol-setup-wizard.Modules.ModuleToggled", {
      module: moduleData.title,
      action: game.i18n.localize(`midi-qol-setup-wizard.Modules.${newState ? "Activated" : "Deactivated"}`)
    }));
    this.render();
  }

  #hasPendingModuleChanges() {
    return Object.keys(this.#pendingModuleChanges()).length > 0;
  }

  /** false when reloading; `always` asks even if these changes were declined before (closing the wizard) */
  async #promptModuleReload({ always = false } = {}) {
    if (!this.#hasPendingModuleChanges()) return true;
    // Already declined for these changes: don't ask on every step change
    const pending = JSON.stringify(this.#pendingModuleChanges());
    if (!always && pending === this.#promptedModuleChanges) return true;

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

    // Not reloading: the changes stay pending (written but not yet active), so the toggles still show them
    this.#promptedModuleChanges = pending;
    return true;
  }

  static #onShowCustomizations() {
    this.#showCustomizationsDialog(this.#step);
  }

  // ============================================
  // Render
  // ============================================

  async _onFirstRender(context, options) {
    await super._onFirstRender(context, options);
    // Keyboard use of the clickable choices and module toggles
    this.element.addEventListener("keydown", event => {
      if (event.key !== "Enter" && event.key !== " ") return;
      if (!event.target.matches('[role="radio"], [role="button"]')) return;
      event.preventDefault();
      event.target.click();
    });
    this.#addHeaderButtons();
  }

  #showCustomizationsDialog(step) {
    const customizations = this.#getCustomizations(step);
    this._customizationsDialog?.close();
    this._customizationsDialog = null;
    if (!customizations.length) return this.render();

    const revertLabel = game.i18n.localize("midi-qol-setup-wizard.RevertToDefault");
    const content = `
      <p>${game.i18n.localize("midi-qol-setup-wizard.CustomizationsDialogDesc")}</p>
      <div class="customizations-dialog-content">
        ${customizations.map(c => `
          <div class="customization-item">
            <span class="customization-label">${c.label}:</span>
            <span class="customization-preset">${c.presetLabel}</span>
            <i class="fas fa-arrow-right"></i>
            <span class="customization-current">${c.currentLabel}</span>
            <button type="button" class="customization-revert" data-action="revert" data-key="${c.key}" aria-label="${revertLabel}" data-tooltip="${revertLabel}">
              <i class="fas fa-undo"></i>
            </button>
          </div>
        `).join("")}
      </div>
    `;

    const wizard = this;
    const stepTitle = game.i18n.localize(step.title);
    this._customizationsDialog = new foundry.applications.api.DialogV2({
      window: {
        title: `${stepTitle} - ${game.i18n.localize("midi-qol-setup-wizard.CustomizationsDialogTitle")}`,
        icon: "fas fa-sliders"
      },
      content,
      buttons: [{ action: "close", label: game.i18n.localize("midi-qol-setup-wizard.Close"), icon: "fas fa-times" }],
      actions: {
        revert(event, target) {
          wizard.#shadowSettings[target.dataset.key] = foundry.utils.deepClone(customizations.find(c => c.key === target.dataset.key)?.presetValue);
          target.closest(".customization-item").remove();
          if (!this.element.querySelector(".customization-item")) {
            this.close();
            wizard._customizationsDialog = null;
          }
          wizard.render();
        }
      },
      position: { width: 500 }
    });
    this._customizationsDialog.render({ force: true });
  }

  /** Export, Load and Apply sit in the window header, before the close button */
  #addHeaderButtons() {
    if (!this.#requiredModulesActive) return;
    const closeButton = this.element.querySelector('.window-header button[data-action="close"]');
    if (!closeButton) return;
    const button = (icon, action, labelKey, hintKey, extraClass = "") => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `wizard-header-btn ${extraClass}`.trim();
      btn.dataset.action = action;
      btn.dataset.tooltip = game.i18n.localize(hintKey);
      btn.innerHTML = `<i class="fas fa-${icon}"></i> ${game.i18n.localize(labelKey)}`;
      return btn;
    };
    closeButton.before(
      button("download", "exportSettings", "midi-qol-setup-wizard.ExportSettingsLabel", "midi-qol-setup-wizard.ExportSettingsHint"),
      button("upload", "loadSettings", "midi-qol-setup-wizard.LoadSettingsLabel", "midi-qol-setup-wizard.LoadSettingsHint"),
      button("check", "apply", "midi-qol-setup-wizard.Finish", "midi-qol-setup-wizard.ApplySettingsHint", "wizard-apply-btn")
    );
  }

  async close(options = {}) {
    if (this.#hasUnsavedChanges()) {
      const shouldSave = await foundry.applications.api.DialogV2.confirm({
        window: { title: game.i18n.localize("midi-qol-setup-wizard.UnsavedChanges.Title") },
        content: game.i18n.localize("midi-qol-setup-wizard.UnsavedChanges.Content"),
        yes: { label: game.i18n.localize("midi-qol-setup-wizard.UnsavedChanges.Keep"), default: true },
        no: { label: game.i18n.localize("midi-qol-setup-wizard.UnsavedChanges.Discard") }
      });
      // Keep: stay open unless the changes were applied
      if (shouldSave && !await this.#confirmAndApply()) return;
    }
    if (!await this.#promptModuleReload({ always: true })) return;
    this._customizationsDialog?.close();
    this._customizationsDialog = null;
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

  /** Show the changes, apply them if confirmed; true when applied (or nothing needed applying) */
  async #confirmAndApply() {
    const changes = this.#computeSettingsChanges();
    if (changes.length && !await this.#showApplyConfirmationDialog(changes)) return false;
    await this.#applySettings(changes);
    await game.settings.set(MODULE_ID, "hasRunWizard", true);
    this.#saveInitialState();
    ui.notifications.info(game.i18n.localize(changes.length ? "midi-qol-setup-wizard.SettingsApplied" : "midi-qol-setup-wizard.ConfirmApply.NoChanges"));
    return true;
  }

  /**
   * The settings the wizard changes: shadow settings edited since it opened (or last applied) that differ from the stored ones, the secondary choices (Target
   * Confirmation) and the optional rules switch, which midi needs for a rule read through checkRule.
   * @returns {Array<{key: string, label: string, oldValue: any, oldLabel: string, newValue: any, newLabel: string}>}
   */
  #computeSettingsChanges() {
    const changes = [];
    const currentSettings = liveConfigSettings();
    const initial = this.#initialShadowSettings;

    for (const [key, newValue] of Object.entries(this.#shadowSettings)) {
      const def = SETTING_DEFINITIONS[key];
      if (!def) continue;
      // Only what the wizard changed: a setting changed elsewhere since keeps that value
      if (key in initial && settingValuesEqual(initial[key], newValue)) continue;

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

    // Only for a rule the wizard turns on: switching the gate on also wakes rules left at midi's defaults
    const rulesNeeded = changes.some(({ key, newValue }) => SETTING_DEFINITIONS[key]?.requiresOptionalRules && ruleIsOn(SETTING_DEFINITIONS[key], newValue));
    // midi 15 has no such switch (each rule is on by its own setting): only where the stored settings have one
    if (rulesNeeded && "optionalRulesEnabled" in currentSettings && !currentSettings.optionalRulesEnabled) {
      const def = SETTING_DEFINITIONS.optionalRulesEnabled;
      changes.push({ key: "optionalRulesEnabled", label: getSettingLabel(def, "optionalRulesEnabled"), oldValue: false,
        oldLabel: this.#formatSettingValue(false, def), newValue: true, newLabel: this.#formatSettingValue(true, def) });
      // The other rules that are set on start to apply too: listed, not written
      const inactive = game.i18n.localize("midi-qol-setup-wizard.ConfirmApply.RuleInactive");
      for (const [key, ruleDef] of Object.entries(SETTING_DEFINITIONS)) {
        if (!ruleDef.requiresOptionalRules || changes.some(change => change.key === key)) continue;
        const value = this.#readSettingValue(key, ruleDef, currentSettings);
        if (!ruleIsOn(ruleDef, value)) continue;
        changes.push({ key, info: true, label: getSettingLabel(ruleDef, key), oldValue: value, oldLabel: inactive,
          newValue: value, newLabel: this.#formatSettingValue(value, ruleDef) });
      }
    }

    const storedTargetConfirmation = game.settings.get("midi-qol", "TargetConfirmation") || {};
    for (const step of WIZARD_STEPS) {
      if (!step.secondaryChoices || !step.getSettingsForSecondaryChoice) continue;
      const newValue = this.#secondaryChoices[step.id] ?? step.secondaryChoices.defaultValue;
      const oldValue = this.#findMatchingSecondaryChoice(step, storedTargetConfirmation);
      if (newValue === oldValue) continue;
      const choiceLabel = value => game.i18n.localize(step.secondaryChoices.choices.find(c => c.value === value)?.label ?? value);
      changes.push({ key: step.secondaryChoices.id, secondaryStep: step, label: game.i18n.localize(step.secondaryChoices.title),
        oldValue, oldLabel: choiceLabel(oldValue), newValue, newLabel: choiceLabel(newValue) });
    }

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
      if (arr.length === 0) return game.i18n.localize("midi-qol-setup-wizard.None");
      return arr.map(v => def.options[v] ? game.i18n.localize(getOptionLabelKey(def.options[v])) : v).join(", ");
    }
    if (def?.type === "select" && def.options) {
      const labelKey = getOptionLabelKey(def.options[value]);
      if (labelKey) return game.i18n.localize(labelKey);
    }
    if (def?.type === "boolean") return game.i18n.localize(value ? "midi-qol-setup-wizard.ValueOn" : "midi-qol-setup-wizard.ValueOff");
    return String(value);
  }

  /**
   * Show a confirmation dialog listing all settings changes before applying.
   * @returns {Promise<boolean>} True if user confirms, false otherwise
   */
  async #showApplyConfirmationDialog(changes) {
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
      <div class="confirm-apply-changes scrollable">
        <table class="changes-table">
          <thead>
            <tr>
              <th>${game.i18n.localize("midi-qol-setup-wizard.ConfirmApply.Setting")}</th>
              <th>${game.i18n.localize("midi-qol-setup-wizard.ConfirmApply.Current")}</th>
              <th></th>
              <th>${game.i18n.localize("midi-qol-setup-wizard.ConfirmApply.New")}</th>
            </tr>
          </thead>
          <tbody>
            ${tableRows}
          </tbody>
        </table>
      </div>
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

  /** Write exactly the listed changes, then the wizard's own state */
  async #applySettings(changes) {
    // Our own writes fire midi's ConfigSettingsChanged; don't re-read mid-apply
    this.#isApplyingSettings = true;
    try {
      await this.#writeSettings(changes);
    } finally {
      this.#isApplyingSettings = false;
    }
  }

  async #writeSettings(changes) {
    const configChanges = {};
    const optionalRules = {};
    for (const { key, newValue, secondaryStep, info } of changes) {
      if (info) continue;
      const def = SETTING_DEFINITIONS[key];
      if (secondaryStep) {
        const { targetConfirmation } = secondaryStep.getSettingsForSecondaryChoice(newValue);
        if (targetConfirmation) {
          const current = game.settings.get("midi-qol", "TargetConfirmation") || {};
          await game.settings.set("midi-qol", "TargetConfirmation", { ...current, ...targetConfirmation });
        }
      } else if (def?.isDnd5eSetting) {
        try {
          await game.settings.set("dnd5e", key.replace("dnd5e.", ""), newValue);
        } catch (e) {
          console.warn(`midi-qol-setup-wizard: could not set ${key}`, e);
        }
      } else if (def?.isOptionalRule) optionalRules[key] = newValue;
      else configChanges[key] = newValue;
    }

    if (Object.keys(configChanges).length || Object.keys(optionalRules).length) {
      const current = game.settings.get("midi-qol", "ConfigSettings");
      if (Object.keys(optionalRules).length) configChanges.optionalRules = { ...current.optionalRules, ...optionalRules };
      await game.settings.set("midi-qol", "ConfigSettings", foundry.utils.mergeObject(current, configChanges, { inplace: false }));
    }

    await game.settings.set(MODULE_ID, "wizardState", {
      simpleChoices: this.#simpleChoices,
      checkboxOptions: this.#checkboxOptions,
      lastStep: this.#currentStep
    });
  }

  static async #onApply() {
    await this.#confirmAndApply();
  }
}

// ============================================
// Hooks Registration
// ============================================

/** Open the wizard, or bring the open one to the front: only for users who can change world settings */
async function openWizard() {
  if (!game.user.can("SETTINGS_MODIFY")) return;
  const open = foundry.applications.instances.get(MODULE_ID);
  if (open) return open.render({ force: true });
  return new MidiSetupWizard().render({ force: true });
}

/** Settings menus need an application class; these only act when "rendered" */
class LaunchWizard extends ApplicationV2 {
  async render() {
    await openWizard();
    return this;
  }
}

class ResetWizardState extends ApplicationV2 {
  async render() {
    const confirmed = await foundry.applications.api.DialogV2.confirm({
      window: { title: game.i18n.localize("midi-qol-setup-wizard.ResetWizard.Title") },
      content: `<p>${game.i18n.localize("midi-qol-setup-wizard.ResetWizard.Content")}</p>`,
      yes: { label: game.i18n.localize("midi-qol-setup-wizard.ResetWizard.Confirm") }
    });
    if (confirmed) {
      if (typeof globalThis.MidiQOL?.resetConfigSettingsToDefaults !== "function") {
        ui.notifications.error(game.i18n.localize("midi-qol-setup-wizard.ResetWizard.NoMidi"));
        return this;
      }
      await game.settings.set(MODULE_ID, "hasRunWizard", false);
      await game.settings.set(MODULE_ID, "wizardState", {});
      await MidiQOL.resetConfigSettingsToDefaults();
      ui.notifications.info(game.i18n.localize("midi-qol-setup-wizard.ResetWizard.Success"));
    }
    return this;
  }
}

Hooks.once("init", async () => {
  // Settings first: nothing awaited before them, so they exist by the time anything reads them
  game.settings.register(MODULE_ID, "hasRunWizard", {
    name: "Has Run Wizard",
    scope: "world",
    config: false,
    type: Boolean,
    default: false
  });

  game.settings.register(MODULE_ID, "wizardState", {
    name: "Wizard State",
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
    type: LaunchWizard,
    restricted: true
  });

  game.settings.registerMenu(MODULE_ID, "resetWizard", {
    name: "midi-qol-setup-wizard.ResetWizard.Name",
    label: "midi-qol-setup-wizard.ResetWizard.Label",
    hint: "midi-qol-setup-wizard.ResetWizard.Hint",
    icon: "fas fa-undo",
    type: ResetWizardState,
    restricted: true
  });

  const partials = ["wizard-modules", "partials/wizard-header", "partials/wizard-cpr-warnings", "partials/wizard-dropdown",
    "partials/wizard-choices", "partials/wizard-checkboxes", "partials/wizard-inline-settings", "partials/wizard-secondary-choices",
    "partials/wizard-detailed", "partials/wizard-footer", "partials/form-control", "partials/radio-choice",
    "partials/module-section", "partials/module-item"];
  await Promise.all([
    foundry.applications.handlebars.loadTemplates(Object.fromEntries(partials.map(path =>
      [`${MODULE_ID}.${path.split("/").pop()}`, `modules/${MODULE_ID}/templates/${path}.hbs`]))),
    registerTour(openWizard)
  ]);
});

Hooks.once("ready", async () => {
  if (!game.user.isGM || game.settings.get(MODULE_ID, "hasRunWizard")) return;
  // Shown once, whether or not settings are applied; the reset menu shows it again
  await game.settings.set(MODULE_ID, "hasRunWizard", true);
  if (game.tours.get(`${MODULE_ID}.wizard-tour`)) startTour();
  else openWizard();
});

Hooks.on("midi-qol-setup-wizard.launch", () => openWizard());
