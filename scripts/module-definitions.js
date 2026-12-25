
/**
 * Module definitions for the modules tab
 * minVersion: the minimum version midi-qol works with (none: any); recommended: true, or "strongly"
 */
export const MODULE_DEFINITIONS = {
  required: [
    { id: "midi-qol", name: "Midi QOL", description: "midi-qol-setup-wizard.Modules.midi-qol", minVersion: "14.20.0" },
    { id: "socketlib", name: "socketlib", description: "midi-qol-setup-wizard.Modules.socketlib" },
    { id: "lib-wrapper", name: "libWrapper", description: "midi-qol-setup-wizard.Modules.lib-wrapper", minVersion: "1.3.5" },
    { id: "dae", name: "Dynamic Active Effects", description: "midi-qol-setup-wizard.Modules.dae", minVersion: "14.6.12" }
  ],
  companions: [
    { id: "midi-qol-content", name: "Midi QOL Content", description: "midi-qol-setup-wizard.Modules.midi-qol-content", minVersion: "14.20.0", recommended: true },
    { id: "midi-qol-editor", name: "Midi QOL Editor", description: "midi-qol-setup-wizard.Modules.midi-qol-editor", minVersion: "14.20.0" },
    { id: "midi-qol-world", name: "Midi QOL World", description: "midi-qol-setup-wizard.Modules.midi-qol-world", minVersion: "14.20.0" },
    { id: "midi-das-hud", name: "Midi QOL DAS HUD", description: "midi-qol-setup-wizard.Modules.midi-das-hud", minVersion: "14.20.0" },
    { id: "midi-roll-stats", name: "Midi QOL Roll Statistics", description: "midi-qol-setup-wizard.Modules.midi-roll-stats", minVersion: "14.20.0" },
    { id: "encounter-chronicle", name: "Encounter Chronicle", description: "midi-qol-setup-wizard.Modules.encounter-chronicle" },
    { id: "readied-actions", name: "Readied Actions", description: "midi-qol-setup-wizard.Modules.readied-actions" }
  ],
  featureSupport: [
    { id: "chatlog-prune", name: "Chat Log Prune", description: "midi-qol-setup-wizard.Modules.chatlog-prune", minVersion: "1.0.1", recommended: true },
    { id: "macro-autocomplete", name: "Macro Auto Complete", description: "midi-qol-setup-wizard.Modules.macro-autocomplete", minVersion: "1.0.0" },
    { id: "auraeffects", name: "Aura Effects", description: "midi-qol-setup-wizard.Modules.auraeffects", minVersion: "1.3.4", recommended: true },
    { id: "effectmacro", name: "Effect Macro", description: "midi-qol-setup-wizard.Modules.effectmacro", minVersion: "13.0.0" },
    { id: "hide-npc-names", name: "Hide NPC Names", description: "midi-qol-setup-wizard.Modules.hide-npc-names", recommended: true },
    { id: "dice-so-nice", name: "Dice So Nice!", description: "midi-qol-setup-wizard.Modules.dice-so-nice", minVersion: "4.1.1" },
    { id: "autoanimations", name: "Automated Animations", description: "midi-qol-setup-wizard.Modules.autoanimations", minVersion: "3.2.991" },
    { id: "sequencer", name: "Sequencer", description: "midi-qol-setup-wizard.Modules.sequencer" },
    { id: "automated-conditions-5e", name: "Automated Conditions 5e", description: "midi-qol-setup-wizard.Modules.automated-conditions-5e" },
    { id: "tidy5e-sheet", name: "Tidy 5e Sheet", description: "midi-qol-setup-wizard.Modules.tidy5e-sheet", minVersion: "10.0.0" }
  ],
  automationLibraries: [
    { id: "cat", name: "Coven's Automation Toolkit", description: "midi-qol-setup-wizard.Modules.cat", minVersion: "0.1.11", recommended: "strongly" },
    { id: "chris-premades", name: "Cauldron of Plentiful Resources", description: "midi-qol-setup-wizard.Modules.chris-premades", minVersion: "2.1.11" },
    { id: "ddb-importer", name: "D&D Beyond Importer", description: "midi-qol-setup-wizard.Modules.ddb-importer" },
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
    { id: "levels", name: "Levels", description: "midi-qol-setup-wizard.Modules.levels", minVersion: "6.0.0" },
    { id: "levelsvolumetrictemplates", name: "Levels Volumetric Templates", description: "midi-qol-setup-wizard.Modules.levelsvolumetrictemplates" },
    { id: "walledtemplates", name: "Walled Templates", description: "midi-qol-setup-wizard.Modules.walledtemplates" },
    { id: "perceptive", name: "Perceptive", description: "midi-qol-setup-wizard.Modules.perceptive", minVersion: "3.2.1" },
    { id: "vision-5e", name: "Vision 5e", description: "midi-qol-setup-wizard.Modules.vision-5e", minVersion: "3.0.6" }
  ]
};

/** Modules midi's TroubleShooter reports as incompatible */
export const INCOMPATIBLE_MODULES = [
  "advancedspelleffects", "attack-roll-check-5e", "betterrolls5e", "dice-rng-protector", "effective-transferral", "fast-rolls",
  "faster-rolling-by-default-5e", "gm-paranoia-taragnor", "max-crit", "mre-dnd5e", "multiattack-5e", "obsidian", "quick-rolls",
  "roll-tooltips-5e", "retroactive-advantage-5e", "rollgroups", "wire"
];
