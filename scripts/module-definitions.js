import { isDnd5e6 } from "./setting-definitions.js";

/**
 * Module definitions for the modules tab
 * minVersion is the minimum version required for midi-qol compatibility (a function when it depends on the system version)
 * recommended: true, or "strongly"; available(): false hides the module
 */
export const MODULE_DEFINITIONS = {
  required: [
    { id: "midi-qol", name: "Midi QOL", description: "midi-qol-setup-wizard.Modules.midi-qol", minVersion: "14.0.0" },
    { id: "socketlib", name: "socketlib", description: "midi-qol-setup-wizard.Modules.socketlib", minVersion: "0.0" },
    { id: "lib-wrapper", name: "libWrapper", description: "midi-qol-setup-wizard.Modules.lib-wrapper", minVersion: "1.3.5" },
    { id: "dae", name: "Dynamic Active Effects", description: "midi-qol-setup-wizard.Modules.dae", minVersion: () => isDnd5e6() ? "14.6.7" : "14.0.0" }
  ],
  featureSupport: [
    { id: "chatlog-prune", name: "Chat Log Prune", description: "midi-qol-setup-wizard.Modules.chatlog-prune", minVersion: "1.0.1", recommended: true },
    { id: "ActiveAuras", name: "Active Auras", description: "midi-qol-setup-wizard.Modules.ActiveAuras", minVersion: "0.4.13", exclusive: "aura" },
    { id: "macro-autocomplete", name: "Macro Auto Complete", description: "midi-qol-setup-wizard.Modules.macro-autocomplete", minVersion: "1.0.0" },  
    { id: "auraeffects", name: "Aura Effects", description: "midi-qol-setup-wizard.Modules.auraeffects", minVersion: "1.3.4", exclusive: "aura", recommended: true },
    { id: "effectmacro", name: "Effect Macro", description: "midi-qol-setup-wizard.Modules.effectmacro", minVersion: "13.0.0" },
    { id: "hide-npc-names", name: "Hide NPC Names", description: "midi-qol-setup-wizard.Modules.hide-npc-names", minVersion: "0.0", recommended: true },
    { id: "dice-so-nice", name: "Dice So Nice!", description: "midi-qol-setup-wizard.Modules.dice-so-nice", minVersion: "4.1.1" },
    { id: "autoanimations", name: "Automated Animations", description: "midi-qol-setup-wizard.Modules.autoanimations", minVersion: "3.2.991" },
    { id: "automated-conditions-5e", name: "Automated Conditions 5e", description: "midi-qol-setup-wizard.Modules.automated-conditions-5e", minVersion: "0.0" },
    { id: "tidy5e-sheet", name: "Tidy 5e Sheet", description: "midi-qol-setup-wizard.Modules.tidy5e-sheet", minVersion: "10.0.0" }
  ],
  automationLibraries: [
    { id: "cat", name: "Coven's Automation Toolkit", description: "midi-qol-setup-wizard.Modules.cat", minVersion: "0.1.2", recommended: "strongly", available: isDnd5e6 },
    { id: "chris-premades", name: "Cauldron of Plentiful Resources", description: "midi-qol-setup-wizard.Modules.chris-premades", minVersion: "2.0.0" },
    { id: "ddb-importer", name: "D&D Beyond Importer", description: "midi-qol-setup-wizard.Modules.ddb-importer", minVersion: "0.0" },
    { id: "gambits-premades", name: "Gambit's Premades", description: "midi-qol-setup-wizard.Modules.gambits-premades", minVersion: "2.0.1" },
    { id: "midi-item-showcase-community", name: "Midi Item Showcase", description: "midi-qol-setup-wizard.Modules.midi-item-showcase-community", minVersion: "1.5" },
    { id: "dfreds-convenient-effects", name: "DFreds Convenient Effects", description: "midi-qol-setup-wizard.Modules.dfreds-convenient-effects", minVersion: "5.0.4" }
  ],
  savingThrows: [
    { id: "monks-tokenbar", name: "Monk's TokenBar", description: "midi-qol-setup-wizard.Modules.monks-tokenbar", minVersion: "1.0.55" },
    { id: "epic-rolls-5e", name: "Ripper's Epic Rolls", description: "midi-qol-setup-wizard.Modules.epic-rolls-5e", minVersion: "3.1.1" },
    { id: "flash-rolls-5e", name: "Flash Rolls", description: "midi-qol-setup-wizard.Modules.flash-rolls-5e", minVersion: "1.13.1" }
  ],
  cover: [
    { id: "simplecover5e", name: "Simple Cover 5e", description: "midi-qol-setup-wizard.Modules.simplecover5e", minVersion: "1.3.1" },
    { id: "levelsautocover", name: "AutoCover", description: "midi-qol-setup-wizard.Modules.levelsautocover", minVersion: "5.0.1" },
    { id: "tokencover", name: "Alternative Token Cover", description: "midi-qol-setup-wizard.Modules.tokencover", minVersion: "0.6.0" }
  ],
  optional: [
    { id: "levels", name: "Levels", description: "midi-qol-setup-wizard.Modules.levels", category: "3d", minVersion: "6.0.0" },
    { id: "levelsvolumetrictemplates", name: "Levels Volumetric Templates", description: "midi-qol-setup-wizard.Modules.levelsvolumetrictemplates", category: "3d", minVersion: "0.0.0" },
    { id: "walledtemplates", name: "Walled Templates", description: "midi-qol-setup-wizard.Modules.walledtemplates", category: "templates", minVersion: "0.0.0" },
    { id: "perceptive", name: "Perceptive", description: "midi-qol-setup-wizard.Modules.perceptive", category: "vision", minVersion: "3.2.1" },
    { id: "vision-5e", name: "Vision 5e", description: "midi-qol-setup-wizard.Modules.vision-5e", category: "vision", minVersion: "3.0.6" }
  ]
};

/**
 * Automation profiles that cascade to all steps
 */
export const AUTOMATION_PROFILES = {
  full: {
    label: "midi-qol-setup-wizard.Profiles.Full",
    description: "midi-qol-setup-wizard.Profiles.FullDesc",
    defaults: {
      targeting: "auto",
      checkHits: "standard",
      saves: "player",
      damage: "auto",
      concentration: "full",
      display: "full",
      rules: "standard"
    },
    // Setting defaults for inline settings
    settingDefaults: {
      checkHits: {
        autoCheckHit: "all",
        checkFlanking: "midiFlanking",
        coverCalculation: "none"
      },
      saves: {
        autoCheckSaves: "allShow"
      }
    }
  },
  semi: {
    label: "midi-qol-setup-wizard.Profiles.Semi",
    description: "midi-qol-setup-wizard.Profiles.SemiDesc",
    defaults: {
      targeting: "mixed",
      checkHits: "standard",
      saves: "player",
      damage: "card",
      concentration: "prompt",
      display: "full",
      rules: "standard"
    },
    settingDefaults: {
      checkHits: {
        autoCheckHit: "all",
        checkFlanking: "off",
        coverCalculation: "none"
      },
      saves: {
        autoCheckSaves: "allShow"
      }
    }
  },
  minimal: {
    label: "midi-qol-setup-wizard.Profiles.Minimal",
    description: "midi-qol-setup-wizard.Profiles.MinimalDesc",
    defaults: {
      targeting: "manual",
      checkHits: "standard",
      saves: "player",
      damage: "card",
      concentration: "manual",
      display: "limited",
      rules: "standard"
    },
    settingDefaults: {
      checkHits: {
        autoCheckHit: "none",
        checkFlanking: "off",
        coverCalculation: "none"
      },
      saves: {
        autoCheckSaves: "none"
      }
    }
  }
};
