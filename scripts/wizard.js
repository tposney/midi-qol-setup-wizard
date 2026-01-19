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

export class MidiSetupWizard extends HandlebarsApplicationMixin(ApplicationV2) {
  #currentStep = 0;
  #simpleChoices = {};
  #secondaryChoices = {};
  #detailedSettings = {};
  #detailedMode = {};
  #checkboxOptions = {};

  constructor(options = {}) {
    super(options);
    this.#initializeState();
    this.#initializeFromCurrentSettings();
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
      height: 600
    },
    form: {
      closeOnSubmit: false,
      handler: MidiSetupWizard.#onSubmit
    }
  };

  static PARTS = {
    wizard: { template: "modules/midi-qol-setup-wizard/templates/wizard.hbs" }
  };

  get title() {
    return game.i18n.localize("midi-qol-setup-wizard.Title");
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

    if (step.getSettingsForChoice && step.choices.length > 0) {
      const sampleSettings = step.getSettingsForChoice(step.choices[0].value);
      for (const key of Object.keys(sampleSettings)) keys.add(key);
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

    for (const [stepId, choiceValue] of Object.entries(profile.defaults)) {
      this.#simpleChoices[stepId] = choiceValue;
    }

    this.#detailedSettings = {};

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

      if (step.profileDropdowns) {
        for (const dropdown of step.profileDropdowns) {
          const profileSettings = this.#detailedSettings[step.id] || {};
          const isEnabled = dropdown.isEnabled(profileSettings);

          if (dropdown.targetStep) {
            const dropdownSettings = isEnabled ? dropdown.enabledSettings() : dropdown.noneSettings();
            this.#detailedSettings[dropdown.targetStep] = {
              ...this.#detailedSettings[dropdown.targetStep],
              ...dropdownSettings
            };
          }
        }
      }
    }
  }

  #isCustomSettings(step) {
    if (!step.getSettingsForChoice) return false;

    const currentSettings = this.#detailedSettings[step.id];
    if (!currentSettings) return false;

    for (const choice of step.choices) {
      const presetSettings = step.getSettingsForChoice(choice.value);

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
        if (currentSettings[key] !== presetValue) {
          matches = false;
          break;
        }
      }

      if (matches) return false;
    }

    return true;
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
        const dnd5eSettingKey = settingKey.replace("dnd5e.", "");
        const settingConfig = game.settings.settings.get(`dnd5e.${dnd5eSettingKey}`);
        if (settingConfig?.choices) {
          settingOptions = Object.entries(settingConfig.choices).map(([value, labelKey]) => ({
            value,
            label: game.i18n.localize(labelKey),
            selected: currentValue === value
          }));
        }
      } else if (def.isDynamicCondition) {
        settingOptions = [
          { value: "none", label: game.i18n.localize("None"), selected: currentValue === "none" }
        ];
        for (const effect of CONFIG.statusEffects) {
          if (effect.id) {
            settingOptions.push({
              value: effect.id,
              label: game.i18n.localize(effect.name ?? effect.label ?? effect.id),
              selected: currentValue === effect.id
            });
          }
        }
      } else if (def.options) {
        settingOptions = def.options.map(([value, labelKey]) => ({
          value,
          label: game.i18n.localize(labelKey),
          selected: currentValue === value
        }));
      }
    }

    return {
      key: settingKey,
      label: game.i18n.localize(def.label),
      type: def.type,
      value: currentValue,
      options: settingOptions,
      checked: def.type === "boolean" ? currentValue : false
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
    const options = [];
    if (!step.useDropdown) return options;

    const currentDropdownValue = this.#simpleChoices[step.id];
    const isDropdownCustom = isCustom && !step.dropdownOptions.some(opt => opt.value === currentDropdownValue);

    for (const opt of step.dropdownOptions) {
      options.push({
        value: opt.value,
        label: game.i18n.localize(opt.label),
        selected: !isDropdownCustom && currentDropdownValue === opt.value
      });
    }

    options.push({
      value: "custom",
      label: game.i18n.localize("midi-qol-setup-wizard.Custom"),
      selected: isDropdownCustom
    });

    return options;
  }

  #buildProfileDropdowns(step) {
    const dropdowns = [];
    if (!step.profileDropdowns) return dropdowns;

    const currentSettings = this.#detailedSettings[step.id] || {};
    for (const dropdown of step.profileDropdowns) {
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
        currentState,
        options: [
          { value: "none", label: game.i18n.localize("midi-qol-setup-wizard.ProfileDropdown.None"), selected: currentState === "none" },
          { value: "enabled", label: game.i18n.localize("midi-qol-setup-wizard.ProfileDropdown.Enabled"), selected: currentState === "enabled" },
          { value: "custom", label: game.i18n.localize("midi-qol-setup-wizard.ProfileDropdown.Custom"), selected: currentState === "custom" }
        ]
      });
    }
    return dropdowns;
  }

  #buildModulesData() {
    const buildModuleData = (mod) => {
      const moduleData = game.modules.get(mod.id);
      const installed = !!moduleData;
      const active = moduleData?.active || false;
      const installedVersion = moduleData?.version || "0.0.0";
      const minVersion = mod.minVersion || "0.0.0";

      let outdated = false;
      if (installed && minVersion !== "0.0" && minVersion !== "0.0.0") {
        outdated = foundry.utils.isNewerVersion(minVersion, installedVersion);
      }

      return {
        id: mod.id,
        name: mod.name,
        description: game.i18n.localize(mod.description),
        active,
        installed,
        outdated,
        installedVersion,
        minVersion
      };
    };

    return {
      required: MODULE_DEFINITIONS.required.map(buildModuleData),
      recommended: MODULE_DEFINITIONS.recommended.map(buildModuleData),
      savingThrows: MODULE_DEFINITIONS.savingThrows.map(buildModuleData),
      cover: MODULE_DEFINITIONS.cover.map(buildModuleData),
      optional: MODULE_DEFINITIONS.optional.map(buildModuleData),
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

    const isCustom = this.#isCustomSettings(step);
    const isDetailedMode = this.#detailedMode[step.id] || step.alwaysShowSections || isCustom;

    // Build context data using helper methods
    const detailedSectionsData = isDetailedMode ? this.#buildDetailedSections(step) : [];
    const detailedSettingsData = isDetailedMode ? this.#buildDetailedSettings(step) : [];
    const inlineSettingsData = this.#buildInlineSettings(step);
    const checkboxOptionsData = this.#buildCheckboxOptions(step);
    const secondaryChoicesData = this.#buildSecondaryChoices(step);
    const dropdownOptionsData = this.#buildDropdownOptions(step, isCustom);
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
        choices: step.choices.map(c => ({
          ...c,
          label: game.i18n.localize(c.label),
          description: game.i18n.localize(c.description),
          selected: !isCustom && !rulesCheckboxEnabled && this.#simpleChoices[step.id] === c.value
        }))
      },
      currentStep: currentStepNum,
      totalSteps,
      progressPercent: Math.round((currentStepNum / totalSteps) * 100),
      isFirstStep: this.#currentStep === 0,
      isLastStep: this.#currentStep === WIZARD_STEPS.length - 1,
      isProfileStep: step.isProfileStep || false,
      detailedMode: isDetailedMode,
      detailedSettings: detailedSettingsData,
      detailedSections: detailedSectionsData,
      hasSections: detailedSectionsData.length > 0,
      isCustom,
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
      cprActive: isCPRActive()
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
          const dropdownSettings = value === "none"
            ? dropdownDef.noneSettings()
            : dropdownDef.enabledSettings();

          this.#detailedSettings[step.id] = {
            ...this.#detailedSettings[step.id],
            ...dropdownSettings
          };

          if (dropdownDef.targetStep) {
            this.#detailedSettings[dropdownDef.targetStep] = {
              ...this.#detailedSettings[dropdownDef.targetStep],
              ...dropdownSettings
            };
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

            this.#detailedSettings[step.id] = newSettings;
          }
        }

        this.render();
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

        this.render();
      });
    });
  }

  #setupNavigationHandlers() {
    this.element.querySelector(".wizard-prev")?.addEventListener("click", () => {
      if (this.#currentStep > 0) {
        this.#currentStep--;
        this.render();
      }
    });

    this.element.querySelector(".wizard-next")?.addEventListener("click", () => {
      if (this.#currentStep < WIZARD_STEPS.length - 1) {
        this.#currentStep++;
        this.render();
      }
    });

    this.element.querySelector(".wizard-finish")?.addEventListener("click", async () => {
      await this.#applySettings();
      await game.settings.set(MODULE_ID, "hasRunWizard", true);
      ui.notifications.info(game.i18n.localize("midi-qol-setup-wizard.SettingsApplied"));
      this.close();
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
    this.#setupNavigationHandlers();
  }

  // ============================================
  // Settings Application
  // ============================================

  async #applySettings() {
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
  await loadTemplates({
    "midi-qol-setup-wizard.wizard-modules": "modules/midi-qol-setup-wizard/templates/wizard-modules.hbs"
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
