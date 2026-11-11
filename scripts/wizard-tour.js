/**
 * Tour functionality for the Midi-QOL Setup Wizard
 */

const MODULE_ID = "midi-qol-setup-wizard";
const TOUR_ID = `${MODULE_ID}.wizard-tour`;
const WIZARD = "#midi-qol-setup-wizard";

/** Start the wizard tour (it opens the wizard itself) */
export function startTour() {
  game.tours.get(TOUR_ID)?.start();
}

/**
 * Register the tour and its settings menu button
 * @param {() => Promise<void>} openWizard - Opens (or focuses) the wizard
 */
export async function registerTour(openWizard) {
  // A settings menu needs an application class; this one only starts the tour
  class LaunchWizardTour extends foundry.applications.api.ApplicationV2 {
    async render() {
      game.settings.sheet.close();
      startTour();
      return this;
    }
  }

  game.settings.registerMenu(MODULE_ID, "launchTour", {
    name: "midi-qol-setup-wizard.LaunchTour.Name",
    label: "midi-qol-setup-wizard.LaunchTour.Label",
    hint: "midi-qol-setup-wizard.LaunchTour.Hint",
    icon: "fas fa-question-circle",
    type: LaunchWizardTour,
    restricted: true
  });

  // Opens the wizard at its first anchored step (not the centred welcome step, where opening an app breaks the tour)
  class WizardTour extends foundry.nue.Tour {
    /** The setting the customizations demo changed, to put back afterwards */
    #demoSetting = null;

    get hasPrevious() {
      return false;
    }

    async start() {
      await this.reset();
      return super.start();
    }

    // A step whose element isn't there (e.g. required modules inactive) is skipped, not fatal
    async _renderStep() {
      if (this.currentStep?.selector && !this.targetElement) return this.progress(this.stepIndex + 1);
      return super._renderStep();
    }

    exit() {
      this.#revertDemo();
      super.exit();
    }

    #wizard() {
      return document.querySelector(WIZARD);
    }

    async #waitForElement(selector, maxWait = 2000) {
      const start = Date.now();
      while (Date.now() - start < maxWait) {
        const element = document.querySelector(selector);
        if (element) return element;
        await new Promise(resolve => setTimeout(resolve, 50));
      }
      return null;
    }

    async #navigateWizardToStep(targetStep) {
      const currentStep = () => Number(this.#wizard()?.querySelector(".progress-text")?.dataset.step ?? 0) - 1;
      for (let i = 0; i < 20 && currentStep() !== targetStep; i++) {
        const btn = this.#wizard()?.querySelector(currentStep() < targetStep ? ".wizard-next" : ".wizard-prev");
        if (!btn) return;
        btn.click();
        await new Promise(resolve => setTimeout(resolve, 150));
      }
    }

    #setDetailedSettings(open) {
      const wizard = this.#wizard();
      const wrapper = wizard?.querySelector(".wizard-detailed-wrapper");
      if (!wrapper || open === !wrapper.classList.contains("collapsed")) return;
      wrapper.classList.toggle("collapsed", !open);
      const toggleBtn = wizard.querySelector(".wizard-detailed-toggle");
      const textSpan = toggleBtn?.querySelector(".toggle-text");
      if (textSpan) textSpan.textContent = open ? toggleBtn.dataset.hideText : toggleBtn.dataset.showText;
    }

    #revertDemo() {
      if (!this.#demoSetting) return;
      this.#wizard()?.querySelector(`.detailed-setting-control[data-setting="${this.#demoSetting}"]`)?.click();
      this.#demoSetting = null;
    }

    // Setup runs before super._preStep() so elements are ready when the step renders
    async _preStep() {
      switch (this.currentStep?.id) {
        case "wizard-window":
          if (this.#wizard()) await this.#navigateWizardToStep(0);
          else await openWizard();
          break;
        case "profile-step":
          await this.#navigateWizardToStep(1);
          break;
        case "profile-dropdowns":
          await this.#waitForElement(`${WIZARD} .wizard-profile-dropdowns`);
          break;
        case "detailed-button":
          this.#setDetailedSettings(false);
          break;
        case "detailed-settings": {
          this.#setDetailedSettings(true);
          const scroll = this.#wizard()?.querySelector(".wizard-container");
          if (scroll) scroll.scrollTop = scroll.scrollHeight;
          break;
        }
        case "customizations-demo": {
          // Change a setting to show the customizations indicator; it is put back on the next step
          this.#setDetailedSettings(true);
          const checkbox = this.#wizard()?.querySelector(".wizard-detailed input[type='checkbox'].detailed-setting-control");
          if (checkbox) {
            this.#demoSetting = checkbox.dataset.setting;
            checkbox.click();
            await new Promise(resolve => setTimeout(resolve, 150));
          }
          this.#setDetailedSettings(false);
          await this.#waitForElement(`${WIZARD} .wizard-customizations-indicator`, 1000);
          break;
        }
        case "radio-presets":
          this.#revertDemo();
          this.#setDetailedSettings(false);
          await this.#navigateWizardToStep(2);
          break;
        case "finish":
          await this.#navigateWizardToStep(0);
          break;
      }
      await super._preStep();
    }
  }

  try {
    const tourConfig = await foundry.utils.fetchJsonWithTimeout(`modules/${MODULE_ID}/tours/wizard-tour.json`);
    game.tours.register(MODULE_ID, "wizard-tour", new WizardTour(tourConfig));
  } catch (err) {
    console.warn("midi-qol-setup-wizard | Failed to register tour:", err);
  }
}
