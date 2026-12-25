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
2. The first time a GM loads the world with it enabled, the wizard opens. It is shown once, whether or not you apply
   anything.
3. Open it again with the "Launch Setup Wizard" button in the Midi QOL Setup Wizard module settings, or from a macro or
   module with `Hooks.call("midi-qol-setup-wizard.launch")`

The wizard has four steps, listed across its top; any of them can be opened at any time. Its footer always shows how
many choices are waiting and has the Apply button: nothing is changed until you apply, and applying lists what will
change first.

### 1. How automated
Pick one of midi-qol's profiles, each with a sentence on what the table is like with it (full automation, players
roll, everything by hand), or set each part yourself: the GM's rolls, the players' rolls, hits, saves, damage,
effects. This step alone is enough to start playing.

### 2. Table features
The features a table may want, each with what it does and its levels: what players see, concentration, reactions, the
action economy, Multiattack, legendary actions, undo, movement, opportunity attacks, generic actions, click to attack,
flanking, active defence. Each row's Details button opens that feature's settings in midi-qol's Table settings, beside the wizard when there is room.

### 3. Modules
What needs attention comes first: a required module missing, inactive or too old, an active module midi-qol doesn't
work with. Below it, each kind of module is a group that opens: the modules midi-qol needs (socketlib, libWrapper,
DAE), its companion modules (Midi QOL Content, Editor, World, DAS HUD and others) and the modules it works with (Chat
Log Prune, CAT, cover and vision modules, and so on), with the minimum versions midi-qol works with. Installed ones can
be turned on or off here; the wizard can't install a module. If a required module isn't active the wizard opens on
this step, and the other steps open once it is.

### 4. What next
Things worth doing once midi-qol is set up: trying an attack, midi-qol's Player settings and Table settings, and the
companion modules.

## Notes

- The rows, their levels, their words and their descriptions are midi-qol's own (the Overview tab of its Table settings): the wizard has no list of settings of its own, so a feature added to midi-qol appears here too
- A row whose settings match none of its levels shows "Your own settings" and is left as it is unless you pick a level
- The detail of every feature is edited in midi-qol's Table settings

More on midi-next and its companion modules: the
[midi-qol wiki](https://github.com/tposney/midi-qol/wiki/midi-next-Companion-Modules).

## License

MIT License - see [LICENSE](LICENSE) for details.
