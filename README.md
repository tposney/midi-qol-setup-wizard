# Midi QOL Setup Wizard

![](https://img.shields.io/badge/Foundry-v14-informational)
![](https://img.shields.io/badge/Dnd5e-v6.1+-informational)
![Forge Installs](https://img.shields.io/badge/dynamic/json?label=Forge%20Installs&query=package.installs&suffix=%25&url=https%3A%2F%2Fforge-vtt.com%2Fapi%2Fbazaar%2Fpackage%2Fmidi-qol-setup-wizard&colorB=4aa94a)

[![ko-fi](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/tposney)

### Join our Discord community
<a href="https://discord.gg/Xd4NEvw5d7"><img src="https://img.shields.io/discord/915186263609454632?logo=discord" alt="chat on Discord"></a>

A step-by-step configuration wizard for [midi-qol](https://github.com/tposney/midi-qol), guiding a new table through midi-qol's first set-up: the modules to install, how automated the table is, and which features are on.

This is the midi-next line of the wizard, version 14.20.0 and later, for midi-qol 14.20.0 and later. Version 14.20.0 is
its first release, on its own release line (`latest-midi-next`). Version 1.x is for earlier midi-qol 14.x.

## Requirements

- Foundry VTT v14
- dnd5e 6.1.0 or later
- midi-qol 14.20.0 or later (for earlier midi-qol 14.x use version 1.x of this module)

## Installation

Install via the Foundry VTT module installer using the midi-next line's manifest URL:
```
https://github.com/tposney/midi-qol-setup-wizard/releases/download/latest-midi-next/module.json
```

## Usage

1. Enable the module in your world
2. The first time a GM loads the world with it enabled, a short tour starts and opens the wizard. It is shown once,
   whether or not you apply anything.
3. Open it again with the "Launch Setup Wizard" button in the Midi QOL Setup Wizard module settings (the tour has its
   own button there), or from a macro or module with `Hooks.call("midi-qol-setup-wizard.launch")`

The wizard walks through four steps:

### Step 1: Installed Modules
The status of the modules midi-qol needs (socketlib, libWrapper, DAE), its companion modules (Midi QOL Content, Editor, World, DAS HUD and others) and the modules it works with (Chat Log Prune, CAT, cover and vision modules, and so on), with the minimum versions midi-qol works with; installed ones can be turned on or off here. The other steps need the required modules active.

### Step 2: How Automated
Pick one of midi-qol's profiles (full automation, players roll, everything by hand), or set each row yourself: the GM's rolls, the players' rolls, hits, saves, damage, effects. This step is enough to start playing.

### Step 3: Table Features
The features a table may want, each with its levels: what players see, concentration, reactions, the action economy, Multiattack, legendary actions, undo, movement, opportunity attacks, generic actions, click to attack, flanking, active defence. Each row's button opens its settings in midi-qol's Table settings.

### Step 4: Apply
Lists what will change. Nothing is changed until you apply. From here you can open midi-qol's Table settings and Player settings.

## Notes

- The rows, their levels and their words are midi-qol's own (the Overview tab of its Table settings): the wizard has no list of settings of its own, so a feature added to midi-qol appears here too
- A row whose settings match none of its levels shows "Custom" and is left as it is unless you pick a level
- The detail of every feature is edited in midi-qol's Table settings

More on midi-next and its companion modules: the
[midi-qol wiki](https://github.com/tposney/midi-qol/wiki/midi-next-Companion-Modules).

## License

MIT License - see [LICENSE](LICENSE) for details.
