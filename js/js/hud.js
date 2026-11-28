
export class HUDManager {
  constructor(combat) {
    this.combat = combat;

    this.healthOne = document.getElementById("health-one");
    this.healthTwo = document.getElementById("health-two");

    this.energyOne = this.createEnergyBar(
      this.healthOne,
      "energy-one"
    );

    this.energyTwo = this.createEnergyBar(
      this.healthTwo,
      "energy-two"
    );

    this.roundDisplay = this.createRoundDisplay();
  }

  createEnergyBar(healthElement, id) {
    if (!healthElement) return null;

    let bar = document.getElementById(id);
    if (bar) return bar;

    const container = document.createElement("div");
    container.style.width = "100%";
    container.style.height = "8px";
    container.style.marginTop = "7px";
    container.style.background = "#292333";
    container.style.borderRadius = "8px";
    container.style.overflow = "hidden";

    bar = document.createElement("div");
    bar.id = id;
    bar.style.width = "0%";
    bar.style.height = "100%";
    bar.style.background = "linear-gradient(90deg, #287bff, #a66cff)";
    bar.style.transition = "width 0.2s ease";

    container.appendChild(bar);

    const parent = healthElement.parentElement;
    if (parent) parent.appendChild(container);

    return bar;
  }

  createRoundDisplay() {
    let display = document.getElementById("round-display");

    if (!display) {
      display = document.createElement("div");
      display.id = "round-display";

      display.style.position = "absolute";
      display.style.top = "90px";
      display.style.left = "50%";
      display.style.transform = "translateX(-50%)";
      display.style.color = "#ffffff";
      display.style.fontFamily = "Cinzel, serif";
      display.style.fontSize = "18px";
      display.style.zIndex = "5";

      const screen = document.getElementById("fight-screen");
      if (screen) screen.appendChild(display);
    }

    return display;
  }

  update() {
    const state = this.combat.getState();

    this.updateHealth(this.healthOne, state.playerOne.health);
    this.updateHealth(this.healthTwo, state.playerTwo.health);

    this.updateEnergy(this.energyOne, state.playerOne.energy);
    this.updateEnergy(this.energyTwo, state.playerTwo.energy);

    if (this.roundDisplay) {
      this.roundDisplay.textContent =
        state.mode === "Story"
          ? "STORY BATTLE"
          : `ROUND ${state.round} / ${state.maxRounds}`;
    }
  }

  updateHealth(element, health) {
    if (!element) return;

    element.style.width = `${health}%`;

    if (health > 60) {
      element.style.background = "#27c96f";
    } else if (health > 30) {
      element.style.background = "#f3c744";
    } else {
      element.style.background = "#e84141";
    }
  }

  updateEnergy(element, energy) {
    if (!element) return;
    element.style.width = `${energy}%`;
  }

  showMessage(message) {
    const element = document.getElementById("fight-message");
    if (element) element.textContent = message;
  }
}
