/**
 * Midi-QOL Setup Wizard (midi-qol 14.20 and later)
 * midi's own Overview rows (MidiQOL.settings.overview): how automated the table is and which table features are on;
 * then the modules midi works with (problems first), and what to do next. The wizard has no list of settings of its
 * own: a row's levels, words, hints and the settings behind them are midi's, and each row opens its section of midi's
 * Table settings for the detail. Choices are applied from the footer, on any step.
 */

const { ApplicationV2, HandlebarsApplicationMixin, DialogV2 } = foundry.applications.api;

import { MODULE_DEFINITIONS, INCOMPATIBLE_MODULES } from "./module-definitions.js";

const MODULE_ID = "midi-qol-setup-wizard";
const L = key => game.i18n.localize(`${MODULE_ID}.${key}`);

const MODULE_STATUS = {
  outdated: { icon: "fas fa-exclamation-triangle", class: "outdated", badge: "OutOfDate", badgeClass: "outdated" },
  active: { icon: "fas fa-check-circle", class: "active", badge: "Active", badgeClass: "active" },
  installed: { icon: "far fa-circle", requiredIcon: "fas fa-times-circle", class: "inactive", badge: "Installed", badgeClass: "installed" },
  missing: { icon: "fas fa-times-circle", class: "inactive", badge: "NotInstalled", badgeClass: "missing" }
};

const MODULE_SECTIONS = [
  { key: "required", icon: "fas fa-exclamation-circle", titleKey: "midi-qol-setup-wizard.Modules.Required" },
  { key: "companions", icon: "fas fa-cubes", titleKey: "midi-qol-setup-wizard.Modules.Companions", hintKey: "midi-qol-setup-wizard.Modules.CompanionsHint" },
  { key: "featureSupport", icon: "fas fa-cogs", titleKey: "midi-qol-setup-wizard.Modules.FeatureSupport" },
  { key: "automationLibraries", icon: "fas fa-book-open", titleKey: "midi-qol-setup-wizard.Modules.AutomationLibraries" },
  { key: "savingThrows", icon: "fas fa-dice-d20", titleKey: "midi-qol-setup-wizard.Modules.SavingThrows" },
  { key: "cover", icon: "fas fa-shield-alt", titleKey: "midi-qol-setup-wizard.Modules.Cover" },
  { key: "optional", icon: "fas fa-puzzle-piece", titleKey: "midi-qol-setup-wizard.Modules.Optional" }
];

const STEPS = ["automation", "features", "modules", "finish"];
const STEP_KEY = { modules: "Modules", automation: "Automation", features: "Features", finish: "Finish" };
const MODULES_STEP = STEPS.indexOf("modules");
/** A lang key's text, or nothing when no lang file has it (a hint on a midi that has none) */
const optional = key => key && game.i18n.has(key) ? game.i18n.localize(key) : "";

/** Whether a module's installed version meets its minimum (no minimum: any version) */
const meetsMin = (mod, version) => !mod.minVersion || !foundry.utils.isNewerVersion(mod.minVersion, version || "0.0.0");

/** midi's Overview (features, profiles, apply, open); undefined on a midi without it */
const overview = () => globalThis.MidiQOL?.settings?.overview;

export class MidiSetupWizard extends HandlebarsApplicationMixin(ApplicationV2) {
  #currentStep = 0;
  /** The level chosen for each feature that has one; a feature at no level (custom) has none until one is picked */
  #levels = {};
  #requiredModulesActive = true;
  /** The module sections opened or closed by hand, by key (others: open when they hold a problem) */
  #sectionsOpen = {};
  #settingsHookId = null;
  #promptedModuleChanges = null; // The pending changes the user last declined to reload for

  constructor(options = {}) {
    super(options);
    this.#requiredModulesActive = this.#checkRequiredModules();
    // Nothing can be set until the required modules are active: start where they are listed
    if (!this.#requiredModulesActive) this.#currentStep = MODULES_STEP;
    this.#readLevels();
    // midi fires this when its settings are replaced (import, reset): start again from them unless choices are pending
    this.#settingsHookId = Hooks.on("midi-qol.ConfigSettingsChanged", () => {
      if (this.#changes().length) return;
      this.#readLevels();
      this.render();
    });
  }

  static DEFAULT_OPTIONS = {
    id: "midi-qol-setup-wizard",
    tag: "form",
    window: {
      title: "midi-qol-setup-wizard.Title",
      contentClasses: ["midi-setup-wizard"],
      resizable: true
    },
    position: {
      width: 680,
      height: 760
    },
    actions: {
      navigate: MidiSetupWizard.#onNavigate,
      goto: MidiSetupWizard.#onGoto,
      closeWizard: MidiSetupWizard.#onClose,
      toggleModule: MidiSetupWizard.#onToggleModule,
      openSection: MidiSetupWizard.#onOpenSection,
      openPlayerSettings: MidiSetupWizard.#onOpenPlayerSettings,
      apply: MidiSetupWizard.#onApply
    }
  };

  static PARTS = {
    wizard: {
      template: "modules/midi-qol-setup-wizard/templates/wizard.hbs",
      scrollable: [".wizard-body"]
    }
  };

  // ============================================
  // Modules
  // ============================================

  #checkRequiredModules() {
    return !!overview() && MODULE_DEFINITIONS.required.every(mod => {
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
        minVersion: mod.minVersion,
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
    const sections = MODULE_SECTIONS.map(({ key, ...section }) => {
      const modules = MODULE_DEFINITIONS[key].map(m => buildModuleData(m, key === "required"))
        // Installed ones first: they are the ones that can be turned on here
        .sort((a, b) => Number(b.installed) - Number(a.installed) || a.name.localeCompare(b.name));
      const problems = modules.filter(m => key === "required" ? !m.active || m.outdated : m.active && m.outdated);
      return {
        ...section, key, modules, problems, required: key === "required",
        open: this.#sectionsOpen[key] ?? problems.length > 0,
        count: game.i18n.format("midi-qol-setup-wizard.Modules.Count", { active: modules.filter(m => m.active).length, total: modules.length })
      };
    });
    const problems = sections.flatMap(section => section.problems.map(m => game.i18n.format(
      `midi-qol-setup-wizard.Modules.Problem.${m.outdated ? "Outdated" : m.installed ? "Inactive" : "Missing"}`, { module: m.name, version: m.minVersion ?? "" })));
    if (!overview()) problems.unshift(L("Modules.Problem.NoOverview"));
    if (incompatible.length) problems.push(game.i18n.format("midi-qol-setup-wizard.Modules.IncompatibleWarning", { modules: incompatible.join(", ") }));
    return { sections, problems };
  }

  static async #onToggleModule(event, target) {
    const moduleId = target.closest(".module-item")?.dataset.moduleId;
    const moduleData = game.modules.get(moduleId);
    if (!moduleData) return;
    const active = this.#getEffectiveModuleState(moduleId);
    if (active && MODULE_DEFINITIONS.required.some(m => m.id === moduleId)) {
      ui.notifications.warn(L("Modules.CannotDeactivateRequired"));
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
      action: L(`Modules.${newState ? "Activated" : "Deactivated"}`)
    }));
    this.render();
  }

  /** false when reloading; `always` asks even if these changes were declined before (closing the wizard) */
  async #promptModuleReload({ always = false } = {}) {
    const changes = this.#pendingModuleChanges();
    if (!Object.keys(changes).length) return true;
    // Already declined for these changes: don't ask on every step change
    const pending = JSON.stringify(changes);
    if (!always && pending === this.#promptedModuleChanges) return true;

    const reload = await DialogV2.confirm({
      id: "reload-world-confirm",
      modal: true,
      window: { title: L("Modules.ReloadRequired.Title") },
      position: { width: 400 },
      content: `<p>${L("Modules.ReloadRequired.Content")}</p>`
    });

    if (reload) {
      if (game.user.can("SETTINGS_MODIFY")) game.socket.emit("reload");
      foundry.utils.debouncedReload();
      return false;
    }

    // Not reloading: the changes stay pending (written but not yet active), so the toggles still show them
    this.#promptedModuleChanges = pending;
    return true;
  }

  // ============================================
  // midi's Overview rows
  // ============================================

  #features() {
    return overview()?.features() ?? [];
  }

  /** Each feature's level as midi's settings stand */
  #readLevels() {
    this.#levels = Object.fromEntries(this.#features().filter(f => f.level).map(f => [f.id, f.level]));
  }

  /** The features whose chosen level differs from the settings: { feature, from, to } with the levels' labels */
  #changes() {
    const label = (feature, levelId) => game.i18n.localize(feature.levels.find(l => l.id === levelId)?.label ?? "midi-qol-setup-wizard.Custom");
    return this.#features()
      .filter(f => this.#levels[f.id] && this.#levels[f.id] !== f.level)
      .map(f => ({ id: f.id, label: game.i18n.localize(f.label), from: label(f, f.level), to: label(f, this.#levels[f.id]), level: this.#levels[f.id] }));
  }

  /** A feature as a row: its levels as choices, the chosen one marked; "custom" while its settings match no level */
  #row(feature) {
    const chosen = this.#levels[feature.id];
    return {
      id: feature.id,
      label: game.i18n.localize(feature.label),
      hint: optional(feature.hint),
      section: feature.section,
      custom: !chosen,
      changed: !!chosen && chosen !== feature.level,
      levels: feature.levels.map(l => ({ id: l.id, label: game.i18n.localize(l.label), chosen: l.id === chosen }))
    };
  }

  /** midi's profiles: a level for each core row; the one the chosen levels match is selected */
  #profiles() {
    return (overview()?.profiles() ?? []).map(p => ({
      id: p.id, label: game.i18n.localize(p.label), hint: optional(p.hint),
      selected: Object.entries(p.levels).every(([featureId, levelId]) => this.#levels[featureId] === levelId)
    }));
  }

  // ============================================
  // Context
  // ============================================

  get #step() {
    return STEPS[this.#currentStep];
  }

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const step = this.#step;
    const features = this.#features();
    const profiles = this.#profiles();
    const modules = this.#buildModulesData();
    const changes = this.#changes();
    const last = this.#currentStep === STEPS.length - 1;
    return {
      ...context,
      steps: STEPS.map((id, index) => ({
        index, number: index + 1, title: L(`Steps.${STEP_KEY[id]}.Title`), current: index === this.#currentStep,
        disabled: !this.#requiredModulesActive && id !== "modules",
        badge: id === "modules" && modules.problems.length ? modules.problems.length : ""
      })),
      step: { id: step, title: L(`Steps.${STEP_KEY[step]}.Title`), description: L(`Steps.${STEP_KEY[step]}.Description`) },
      isFirstStep: this.#currentStep === 0,
      isLastStep: last,
      canGoOn: !last && this.#requiredModulesActive,
      isModulesStep: step === "modules",
      isAutomationStep: step === "automation",
      isFeaturesStep: step === "features",
      isFinishStep: step === "finish",
      hasRows: step === "automation" || step === "features",
      requiredModulesActive: this.#requiredModulesActive,
      modules,
      modulesStep: MODULES_STEP,
      profiles,
      noProfile: !profiles.some(p => p.selected),
      coreRows: features.filter(f => f.core).map(f => this.#row(f)),
      featureRows: features.filter(f => !f.core).map(f => this.#row(f)),
      changes,
      changeCount: changes.length ? game.i18n.format("midi-qol-setup-wizard.Changes", { n: changes.length }) : ""
    };
  }

  _onRender(context, options) {
    super._onRender(context, options);
    // A section opened or closed by hand stays so across re-renders
    for (const details of this.element.querySelectorAll("details[data-section-key]"))
      details.addEventListener("toggle", () => { this.#sectionsOpen[details.dataset.sectionKey] = details.open; });
  }

  // ============================================
  // Events
  // ============================================

  _onChangeForm(formConfig, event) {
    const target = event.target;
    if (target.name === "profile") {
      const profile = overview()?.profiles().find(p => p.id === target.value);
      if (profile) Object.assign(this.#levels, profile.levels);
    } else if (target.name?.startsWith("level.")) {
      this.#levels[target.name.slice("level.".length)] = target.value;
    } else return;
    this.render();
  }

  static #onNavigate(event, target) {
    return this.#goto(this.#currentStep + Number(target.dataset.direction));
  }

  static #onGoto(event, target) {
    return this.#goto(Number(target.dataset.step));
  }

  static #onClose() {
    return this.close();
  }

  async #goto(next) {
    if (!(next >= 0 && next < STEPS.length) || next === this.#currentStep) return;
    if (!this.#requiredModulesActive && STEPS[next] !== "modules") return;
    if (this.#step === "modules" && !await this.#promptModuleReload()) return;
    this.#currentStep = next;
    this.render();
  }

  /** midi's Table settings at the section, beside the wizard when there is room (else where it opens) */
  static async #onOpenSection(event, target) {
    await overview()?.open(target.dataset.section);
    const panel = [...foundry.applications.instances.values()].filter(app => app.constructor.name === "ConfigPanel" && app.rendered).at(-1);
    const left = this.position.left + this.position.width + 8;
    if (panel && left + panel.position.width <= window.innerWidth) panel.setPosition({ left });
  }

  static #onOpenPlayerSettings() {
    const menu = game.settings.menus.get("midi-qol.playerSettings");
    if (menu) new menu.type().render({ force: true });
  }

  static async #onApply() {
    if (await this.#apply()) this.render();
  }

  /** The chosen levels saved through midi; true when nothing is left to apply */
  async #apply() {
    const changes = this.#changes();
    if (!changes.length) {
      ui.notifications.info(L("ConfirmApply.NoChanges"));
      return true;
    }
    const rows = changes.map(c => `<tr><td>${foundry.utils.escapeHTML(c.label)}</td><td>${foundry.utils.escapeHTML(c.from)}</td><td>${foundry.utils.escapeHTML(c.to)}</td></tr>`).join("");
    const confirmed = await DialogV2.confirm({
      window: { title: L("ConfirmApply.Title") },
      position: { width: 480 },
      content: `<p>${L("ConfirmApply.Content")}</p><table class="wizard-apply-changes"><thead><tr><th>${L("ConfirmApply.Setting")}</th><th>${L("ConfirmApply.Current")}</th><th>${L("ConfirmApply.New")}</th></tr></thead><tbody>${rows}</tbody></table>`,
      yes: { label: L("ConfirmApply.Apply") },
      no: { label: L("ConfirmApply.Cancel") }
    });
    if (!confirmed) return false;
    await overview().apply(Object.fromEntries(changes.map(c => [c.id, c.level])));
    this.#readLevels();
    ui.notifications.info(L("SettingsApplied"));
    return true;
  }

  async close(options = {}) {
    if (this.#changes().length) {
      const keep = await DialogV2.confirm({
        window: { title: L("UnsavedChanges.Title") },
        content: L("UnsavedChanges.Content"),
        yes: { label: L("UnsavedChanges.Keep"), default: true },
        no: { label: L("UnsavedChanges.Discard") }
      });
      // Keep: stay open unless the changes were applied
      if (keep && !await this.#apply()) return;
    }
    if (!await this.#promptModuleReload({ always: true })) return;
    if (this.#settingsHookId !== null) {
      Hooks.off("midi-qol.ConfigSettingsChanged", this.#settingsHookId);
      this.#settingsHookId = null;
    }
    return super.close(options);
  }
}

/** Open the wizard, or bring the open one to the front: only for users who can change world settings */
async function openWizard() {
  if (!game.user.can("SETTINGS_MODIFY")) return;
  const open = foundry.applications.instances.get(MODULE_ID);
  if (open) return open.render({ force: true });
  return new MidiSetupWizard().render({ force: true });
}

/** A settings menu needs an application class; this one only acts when "rendered" */
class LaunchWizard extends ApplicationV2 {
  async render() {
    await openWizard();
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

  game.settings.registerMenu(MODULE_ID, "launchWizard", {
    name: "midi-qol-setup-wizard.LaunchWizard.Name",
    label: "midi-qol-setup-wizard.LaunchWizard.Label",
    hint: "midi-qol-setup-wizard.LaunchWizard.Hint",
    icon: "fas fa-magic",
    type: LaunchWizard,
    restricted: true
  });

  const partials = ["wizard-modules", "partials/wizard-row", "partials/module-item"];
  await foundry.applications.handlebars.loadTemplates(Object.fromEntries(partials.map(path =>
    [`${MODULE_ID}.${path.split("/").pop()}`, `modules/${MODULE_ID}/templates/${path}.hbs`])));
});

Hooks.once("ready", async () => {
  if (!game.user.isGM || game.settings.get(MODULE_ID, "hasRunWizard")) return;
  // Shown once, whether or not settings are applied
  await game.settings.set(MODULE_ID, "hasRunWizard", true);
  openWizard();
});

Hooks.on("midi-qol-setup-wizard.launch", () => openWizard());
