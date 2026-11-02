# Midi QOL Setup Wizard

![](https://img.shields.io/badge/Foundry-v14-informational)
![](https://img.shields.io/badge/Dnd5e-v5.2.4+-informational)
![Forge Installs](https://img.shields.io/badge/dynamic/json?label=Forge%20Installs&query=package.installs&suffix=%25&url=https%3A%2F%2Fforge-vtt.com%2Fapi%2Fbazaar%2Fpackage%2Fmidi-qol-setup-wizard&colorB=4aa94a)

[![ko-fi](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/tposney)

### Join our Discord community
<a href="https://discord.gg/Xd4NEvw5d7"><img src="https://img.shields.io/discord/915186263609454632?logo=discord" alt="chat on Discord"></a>

A step-by-step configuration wizard for [midi-qol](https://github.com/tposney/midi-qol), guiding users through many of the settings available in midi-qol with presets.

## Requirements

- Foundry VTT v14+ (midi-qol 14.x)
- midi-qol module installed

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

The wizard walks through the following steps:

### Step 1: Installed Modules
Displays the status of recommended companion modules for midi-qol (DAE, Chat Log Prune, etc.).

### Step 2: Automation Profile
Choose your overall automation level:
- **Full Automation** - Everything automated: attacks, damage, saves, effects
- **Semi Automation** - Automated rolls with GM confirmation points
- **Minimal Automation** - Manual control with midi-qol enhancements

### Step 3: Attack & Damage Display
Controls what information players see:
- **Full Display** - Players see all roll details and results
- **Limited Display** - Some information hidden (AC, exact damage)
- **Minimal Display** - Maximum information hidden from players

### Step 4: Targeting
Configure how targets are selected:
- **Auto Targeting** - Templates and ranges auto-select targets
- **Mixed Targeting** - Auto-targeting with manual overrides allowed
- **Manual Targeting** - Players manually select all targets

### Step 5: Check Hits, Flanking & Cover
Configure hit checking, flanking rules, and cover calculations.

### Step 6: Saving Throws
Control who rolls saves:
- **Auto Roll Saves** - System rolls all saves automatically
- **GM Rolls Saves** - GM rolls saves for all tokens
- **Players Roll Saves** - Players roll their own saves

### Step 7: Damage Application
How damage is applied to tokens:
- **Auto Apply** - Damage applied automatically to all tokens
- **Auto NPCs, Manual PCs** - Auto for NPCs, players confirm their own
- **Show Card Only** - Display damage card, manual application
- **No Damage Application** - No automatic damage handling

### Step 8: Concentration
Configure concentration check automation:
- **Full Automation** - Auto concentration checks and effect removal
- **Prompt** - Prompts for concentration checks
- **Manual** - No automatic concentration handling

### Step 9: Other Settings
Additional settings for range checking, visibility, house rules, summons, and workflow timing.

## Notes

- Changes made in the wizard are not applied until you click the "Apply Settings" button
- The wizard shows customizations when your settings differ from the selected preset
- You can revert individual customizations or switch presets at any time
- Settings are organized into groups that hopefully work well together

## Documentation

For detailed information about what settings each choice configures, see [settings.md](settings.md).

## License

MIT License - see [LICENSE](LICENSE) for details.
