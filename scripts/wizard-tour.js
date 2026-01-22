/**
 * Tour functionality for the Midi-QOL Setup Wizard
 */

const MODULE_ID = "midi-qol-setup-wizard";

/**
 * Register the tour and settings menu button
 * @param {typeof import('./wizard.js').MidiSetupWizard} MidiSetupWizard - The wizard class
 */
export async function registerTour(MidiSetupWizard) {
  // Launcher class for the tour settings button
  class LaunchWizardTour extends FormApplication {
    async render() {
      // Close the settings sheet like Tours Management minimizes itself
      game.settings.sheet.close();
      // Start the tour - it will handle opening the wizard in _preStep()
      const tour = game.tours.get("midi-qol-setup-wizard.wizard-tour");
      if (tour) tour.start();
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

  // Register the setup wizard tour
  try {
    // Custom tour that opens wizard in _preStep() like SetupTour does
    // Key: Open the wizard at step 1 (wizard-window), NOT step 0 (welcome center step)
    // This pattern is required - opening apps at step 0 causes the tour to fail
    class WizardTour extends foundry.nue.Tour {
      // Store reference to the wizard app
      focusedApp;

      get hasPrevious() {
        return false;
      }

      // Override start to always reset first - prevents resuming from previous step
      async start() {
        console.log(`WizardTour.start | Resetting tour before starting`);
        await this.reset();
        return super.start();
      }

      // Override to add logging
      async _renderStep() {
        const step = this.currentStep;
        console.log(`WizardTour._renderStep | Step ${this.stepIndex}: ${step?.id}`);
        if (step?.selector) {
          const element = document.querySelector(step.selector);
          console.log(`WizardTour._renderStep | Selector "${step.selector}" found: ${!!element}`);
        }
        try {
          await super._renderStep();
          console.log(`WizardTour._renderStep | Step rendered successfully`);
        } catch (err) {
          console.error(`WizardTour._renderStep | Error rendering step:`, err);
          throw err;
        }
      }

      // Override to log when tour exits
      exit() {
        console.log(`WizardTour.exit | Tour exiting at step ${this.stepIndex}: ${this.currentStep?.id}`);
        console.trace("WizardTour.exit stack trace");
        super.exit();
      }

      // Wait for an element to appear in the DOM
      async #waitForElement(selector, maxWait = 2000) {
        console.log(`WizardTour.#waitForElement | Waiting for "${selector}"`);
        const startTime = Date.now();
        while (Date.now() - startTime < maxWait) {
          const element = document.querySelector(selector);
          if (element) {
            console.log(`WizardTour.#waitForElement | Found "${selector}" after ${Date.now() - startTime}ms`);
            return element;
          }
          await new Promise(resolve => setTimeout(resolve, 50));
        }
        console.warn(`WizardTour.#waitForElement | Timeout waiting for "${selector}"`);
        return null;
      }

      // Navigate wizard to a specific step by clicking next/prev buttons
      async #navigateWizardToStep(targetStep) {
        console.log(`WizardTour.#navigateWizardToStep | Navigating to wizard step ${targetStep}`);
        const wizardElement = document.getElementById("midi-qol-setup-wizard");
        if (!wizardElement) {
          console.log(`WizardTour.#navigateWizardToStep | Wizard element not found`);
          return;
        }

        // Get current wizard step from progress text (format: "Step X / Y")
        const getCurrentStep = () => {
          const progressText = wizardElement.querySelector(".progress-text");
          if (!progressText) return -1;
          const match = progressText.textContent.match(/(\d+)\s*\/\s*\d+/);
          if (match) {
            return parseInt(match[1], 10) - 1; // Convert to 0-indexed
          }
          return -1;
        };

        let currentStep = getCurrentStep();
        let iterations = 0;
        const maxIterations = 20; // Safety limit
        console.log(`WizardTour.#navigateWizardToStep | Current step: ${currentStep}, target: ${targetStep}`);

        while (currentStep !== targetStep && iterations < maxIterations) {
          iterations++;
          const btn = currentStep < targetStep
            ? wizardElement.querySelector(".wizard-next")
            : wizardElement.querySelector(".wizard-prev");
          if (!btn) {
            console.log(`WizardTour.#navigateWizardToStep | Navigation button not found`);
            break;
          }
          console.log(`WizardTour.#navigateWizardToStep | Clicking ${currentStep < targetStep ? 'next' : 'prev'}, iteration ${iterations}`);
          btn.click();
          await new Promise(resolve => setTimeout(resolve, 150));
          currentStep = getCurrentStep();
          console.log(`WizardTour.#navigateWizardToStep | Now at step ${currentStep}`);
        }

        if (iterations >= maxIterations) {
          console.error(`WizardTour.#navigateWizardToStep | Max iterations reached, possible infinite loop`);
        }
      }

      // Set detailed settings panel to a specific state (open or closed)
      // Uses collapsed class on .wizard-detailed-wrapper (no re-render needed)
      #setDetailedSettings(shouldBeOpen) {
        console.log(`WizardTour.#setDetailedSettings | shouldBeOpen=${shouldBeOpen}`);
        const wizardElement = document.getElementById("midi-qol-setup-wizard");
        if (!wizardElement) {
          console.log(`WizardTour.#setDetailedSettings | Wizard element not found`);
          return;
        }

        const wrapper = wizardElement.querySelector(".wizard-detailed-wrapper");
        if (!wrapper) {
          console.log(`WizardTour.#setDetailedSettings | .wizard-detailed-wrapper not found`);
          return;
        }

        const isCurrentlyOpen = !wrapper.classList.contains("collapsed");
        console.log(`WizardTour.#setDetailedSettings | isCurrentlyOpen: ${isCurrentlyOpen}`);

        if (shouldBeOpen !== isCurrentlyOpen) {
          // Toggle the collapsed class
          wrapper.classList.toggle("collapsed", !shouldBeOpen);

          // Update the button text
          const toggleBtn = wizardElement.querySelector(".wizard-detailed-toggle");
          const textSpan = toggleBtn?.querySelector(".toggle-text");
          if (textSpan && toggleBtn) {
            textSpan.textContent = shouldBeOpen ? toggleBtn.dataset.hideText : toggleBtn.dataset.showText;
          }
          console.log(`WizardTour.#setDetailedSettings | Toggled to ${shouldBeOpen ? 'open' : 'closed'}`);
        } else {
          console.log(`WizardTour.#setDetailedSettings | Already in desired state`);
        }
      }

      // Open the wizard and navigate at appropriate tour steps
      // Setup happens BEFORE super._preStep() so elements are ready when the step renders
      async _preStep() {
        console.log(`WizardTour._preStep | Step ${this.stepIndex}: ${this.currentStep?.id}`);

        const stepId = this.currentStep?.id;

        // Open wizard at wizard-window step (tour step 1), or navigate to step 1 if already open
        if (stepId === "wizard-window") {
          let wizardElement = document.getElementById("midi-qol-setup-wizard");
          if (!wizardElement) {
            this.focusedApp = new MidiSetupWizard();
            await this.focusedApp.render({force: true});
          } else {
            // Wizard already open - navigate to modules step (wizard step 0)
            await this.#navigateWizardToStep(0);
          }
        }

        // Navigate to wizard step 2 (Profile) before profile-step tour step
        if (stepId === "profile-step") {
          await this.#navigateWizardToStep(1); // 0-indexed, so step 2 is index 1
        }

        // Wait for profile dropdowns to be rendered
        if (stepId === "profile-dropdowns") {
          await this.#waitForElement("#midi-qol-setup-wizard .wizard-profile-dropdowns");
        }

        // Ensure detailed settings are closed for the detailed-button step
        if (stepId === "detailed-button") {
          this.#setDetailedSettings(false);
          console.log(`WizardTour._preStep | detailed-button - detailed settings should now be closed`);
        }

        // Open detailed settings for the detailed-settings step
        if (stepId === "detailed-settings") {
          // Open the detailed settings panel (instant, no re-render)
          this.#setDetailedSettings(true);
          console.log(`WizardTour._preStep | detailed-settings - detailed settings should now be open`);

          // Scroll the wizard window to the bottom so detailed settings are visible
          const wizardElement = document.getElementById("midi-qol-setup-wizard");
          const scrollContainer = wizardElement?.querySelector(".window-content");
          if (scrollContainer) {
            scrollContainer.scrollTop = scrollContainer.scrollHeight;
            console.log(`WizardTour._preStep | detailed-settings - scrolled to bottom`);
          }
        }

        // Demonstrate customizations: change a setting, close detailed, show indicator
        if (stepId === "customizations-demo") {
          // First, close detailed settings (from the previous step)
          this.#setDetailedSettings(false);
          console.log(`WizardTour._preStep | customizations-demo - detailed settings closed from previous step`);

          // Now open detailed settings to make a change
          this.#setDetailedSettings(true);

          // Find a checkbox in detailed settings and toggle it to create a customization
          const wizardElement = document.getElementById("midi-qol-setup-wizard");
          const checkbox = wizardElement?.querySelector(".wizard-detailed input[type='checkbox']");
          if (checkbox) {
            console.log(`WizardTour | Toggling checkbox to demonstrate customizations`);
            checkbox.click();
            await new Promise(resolve => setTimeout(resolve, 150));
          } else {
            console.warn(`WizardTour | No checkbox found in detailed settings`);
          }

          // Close detailed settings to show the customizations indicator
          this.#setDetailedSettings(false);

          // Wait for customizations indicator - it may not appear if no customization was made
          const indicator = await this.#waitForElement("#midi-qol-setup-wizard .wizard-customizations-indicator", 1000);
          if (!indicator) {
            console.warn(`WizardTour | Customizations indicator not found - customization may not have been created`);
          }
        }

        // Close detailed settings and navigate to wizard step 3 before radio-presets tour step
        if (stepId === "radio-presets") {
          this.#setDetailedSettings(false);
          await this.#navigateWizardToStep(2); // 0-indexed, so step 3 is index 2
        }

        // Navigate back to wizard step 1 for the finish step
        if (stepId === "finish") {
          await this.#navigateWizardToStep(0); // Back to modules step
        }

        // Call super._preStep() AFTER our setup is complete
        await super._preStep();
      }
    }

    const tourConfig = await foundry.utils.fetchJsonWithTimeout("modules/midi-qol-setup-wizard/tours/wizard-tour.json");
    const tour = new WizardTour(tourConfig);
    game.tours.register(MODULE_ID, "wizard-tour", tour);
  } catch (err) {
    console.warn("midi-qol-setup-wizard | Failed to register tour:", err);
  }
}
