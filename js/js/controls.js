
export class Controls {
  constructor(combat, onUpdate = () => {}) {
    this.combat = combat;
    this.onUpdate = onUpdate;
    this.pressed = new Set();

    this.keyDown = this.handleKeyDown.bind(this);
    this.keyUp = this.handleKeyUp.bind(this);

    window.addEventListener("keydown", this.keyDown);
    window.addEventListener("keyup", this.keyUp);
  }

  handleKeyDown(event) {
    const key = event.key.toLowerCase();

    if ([
      "arrowup", "arrowdown", "arrowleft", "arrowright",
      " ", "enter"
    ].includes(key)) {
      event.preventDefault();
    }

    if (this.pressed.has(key)) return;
    this.pressed.add(key);

    // PLAYER ONE
    if (key === "a") this.combat.move("one", "left");
    if (key === "d") this.combat.move("one", "right");
    if (key === "w" || key === " ") this.combat.jump("one");
    if (key === "f") this.combat.attack("one", "two", 8);
    if (key === "g") this.combat.block("one", true);
    if (key === "s") this.combat.crouch("one", true);

    // PLAYER TWO
    if (key === "arrowleft") this.combat.move("two", "left");
    if (key === "arrowright") this.combat.move("two", "right");
    if (key === "arrowup" || key === "enter") {
      this.combat.jump("two");
    }
    if (key === "k") this.combat.attack("two", "one", 8);
    if (key === "l") this.combat.block("two", true);
    if (key === "arrowdown") this.combat.crouch("two", true);

    this.onUpdate(this.combat.getState());
  }

  handleKeyUp(event) {
    const key = event.key.toLowerCase();
    this.pressed.delete(key);

    if (key === "g") this.combat.block("one", false);
    if (key === "s") this.combat.crouch("one", false);

    if (key === "l") this.combat.block("two", false);
    if (key === "arrowdown") this.combat.crouch("two", false);

    this.onUpdate(this.combat.getState());
  }

  destroy() {
    window.removeEventListener("keydown", this.keyDown);
    window.removeEventListener("keyup", this.keyUp);
    this.pressed.clear();
  }
}
