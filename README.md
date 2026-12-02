# Midi QOL Setup Wizard

![](https://img.shields.io/badge/Foundry-v14-informational)
![](https://img.shields.io/badge/Dnd5e-v5.2.4+-informational)
![Forge Installs](https://img.shields.io/badge/dynamic/json?label=Forge%20Installs&query=package.installs&suffix=%25&url=https%3A%2F%2Fforge-vtt.com%2Fapi%2Fbazaar%2Fpackage%2Fmidi-qol-setup-wizard&colorB=4aa94a)

[![ko-fi](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/tposney)

### Join our Discord community
<a href="https://discord.gg/Xd4NEvw5d7"><img src="https://img.shields.io/discord/915186263609454632?logo=discord" alt="chat on Discord"></a>

A step-by-step configuration wizard for [midi-qol](https://github.com/tposney/midi-qol), guiding a new table through midi-qol's first set-up: the modules to install, how automated the table is, and which features are on.

## Requirements

- Foundry VTT v14, dnd5e 6.1
- midi-qol 15 (for midi-qol 14.x use version 1.x of this module)

## Installation

Install via the Foundry VTT module installer using the manifest URL:
```
https://gitlab.com/tposney/midi-qol-setup-wizard/-/releases/permalink/latest/downloads/module.json
```

Or search for "Midi QOL Setup Wizard" in the Foundry module browser.

## Usage

1. Enable the module in your world
2. The wizard will automatically open when foundry loads after installation.
3. You can also manually open it via the "Launch Setup Wizard" button in the Midi QOL Setup Wizard module settings

The wizard walks through four steps:

### Step 1: Installed Modules
The status of the modules midi-qol needs and works with (DAE, Chat Log Prune, and so on); installed ones can be turned on or off here.

### Step 2: How Automated
Pick one of midi-qol's profiles (full automation, players roll, everything by hand), or set each row yourself: the GM's rolls, the players' rolls, hits, saves, damage, effects. This step is enough to start playing.

### Step 3: Table Features
The features a table may want, each with its levels: secrecy, concentration, reactions, the action economy, Multiattack, legendary actions, undo, movement, opportunity attacks, interactions, click to attack, flanking, active defence. Each row's button opens its settings in midi-qol's Table settings.

### Step 4: Apply
Lists what will change. Nothing is changed until you apply. From here you can open midi-qol's Table settings and Player settings.

## Notes

- The rows, their levels and their words are midi-qol's own (the Overview tab of its Table settings): the wizard has no list of settings of its own, so a feature added to midi-qol appears here too
- A row whose settings match none of its levels shows "Custom" and is left as it is unless you pick a level
- The detail of every feature is edited in midi-qol's Table settings

## License

MIT License - see [LICENSE](LICENSE) for details.
