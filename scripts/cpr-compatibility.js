/**
 * CPR (Cauldron of Plentiful Resources) compatibility module
 * Handles detection and warnings for CPR-incompatible settings
 */

// CPR (Cauldron of Plentiful Resources) compatibility requirements
// These settings are required for CPR to function correctly
export const CPR_REQUIRED_SETTINGS = {
  // autoCEEffects must NOT be 'cepri' or 'both' - must be 'itempri' or 'none'
  autoCEEffects: "itempri",
  // autoRollDamage must be 'always' or 'onHit', NOT 'none'
  autoRollDamage: "onHit",
  // gmAutoDamage must be 'always' or 'onHit', NOT 'none'
  gmAutoDamage: "onHit",
  // confirmAttackDamage must be 'none'
  confirmAttackDamage: "none"
};

// Settings that CPR considers incompatible
export const CPR_INCOMPATIBLE_VALUES = {
  autoCEEffects: ["cepri", "both"],
  autoRollDamage: ["none"],
  gmAutoDamage: ["none"],
  confirmAttackDamage: ["gmOnly", "GMPlayer"]
};

/**
 * Check if Cauldron of Plentiful Resources (chris-premades) is active
 * @returns {boolean}
 */
export function isCPRActive() {
  return game.modules.get("chris-premades")?.active ?? false;
}

/**
 * Apply CPR-compatible overrides to settings if CPR is active
 * @param {object} settings - The settings object to potentially modify
 * @returns {object} - The settings with CPR-compatible values if CPR is active
 */
export function applyCPRCompatibility(settings) {
  if (!isCPRActive()) return settings;

  const result = { ...settings };

  // Override incompatible settings with CPR-required values
  for (const [key, incompatibleValues] of Object.entries(CPR_INCOMPATIBLE_VALUES)) {
    if (incompatibleValues.includes(result[key])) {
      result[key] = CPR_REQUIRED_SETTINGS[key];
    }
  }

  return result;
}

/**
 * Get a list of CPR-incompatible settings and their current values
 * @param {object} settings - The settings object to check
 * @param {object} settingDefinitions - The setting definitions to get labels from
 * @returns {Array<{key: string, currentValue: string, requiredValue: string, label: string}>}
 */
export function getCPRIncompatibilities(settings, settingDefinitions) {
  if (!isCPRActive()) return [];

  const incompatibilities = [];
  for (const [key, incompatibleValues] of Object.entries(CPR_INCOMPATIBLE_VALUES)) {
    if (incompatibleValues.includes(settings[key])) {
      const def = settingDefinitions[key];
      const label = def?.label ? game.i18n.localize(def.label) : key;
      incompatibilities.push({
        key,
        currentValue: settings[key],
        requiredValue: CPR_REQUIRED_SETTINGS[key],
        label
      });
    }
  }
  return incompatibilities;
}
