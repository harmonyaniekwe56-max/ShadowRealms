
export const chapter1 = {
  title: "THE MISSING HEART",
  scenes: [
    {
      title: "The Ancient Sanctuary",
      location: "Ancient Sanctuary",
      dialogue: [
        { speaker: "Guardian One", text: "The Heart has been restless tonight." },
        { speaker: "Guardian Two", text: "It has sensed something beyond our realm." },
        { speaker: "Guardian One", text: "The Heart is gone!" }
      ],
      battle: null
    },
    {
      title: "The Frozen Kingdom",
      location: "The Eternal Frost",
      dialogue: [
        { speaker: "Messenger", text: "Princess Syria, strange storms are spreading across the northern villages." },
        { speaker: "Syria", text: "Send messages to the neighbouring kingdoms. We need answers." },
        { speaker: "Syria", text: "If one realm is threatened, all the realms are threatened." }
      ],
      battle: null
    },
    {
      title: "The Serpent Warrior",
      location: "The Northern Gate",
      dialogue: [
        { speaker: "Syria", text: "I will not let an unknown warrior threaten my people." },
        { speaker: "Sapient", text: "Then show me what the Frozen Kingdom's princess can do." }
      ],
      battle: {
        fighter1: "Syria",
        fighter2: "Sapient"
      },
      afterBattle: [
        { speaker: "Sapient", text: "I did not come to destroy your kingdom. I came to warn you." },
        { speaker: "Syria", text: "Then tell us what you know." }
      ]
    },
    {
      title: "The Ocean Delegation",
      location: "The Eternal Frost",
      dialogue: [
        { speaker: "Aquafin", text: "Your kingdom is colder than I expected." },
        { speaker: "Aquafina", text: "Please behave. We are here for an important reason." },
        { speaker: "Syria", text: "Welcome to the Frozen Kingdom." },
        { speaker: "Aquafina", text: "The ocean currents are changing without warning." }
      ],
      battle: null
    },
    {
      title: "The Arrival of Ava",
      location: "The Royal Courtyard",
      dialogue: [
        { speaker: "Ava", text: "My name is Ava. I received your invitation." },
        { speaker: "Alu", text: "Ava? It's been a while!" },
        { speaker: "Ava", text: "Well, look who it is. Alu!" },
        { speaker: "Syria", text: "We need everyone we can trust." },
        { speaker: "Ava", text: "Then count me in." }
      ],
      battle: null
    }
  ]
};

export class StoryManager {
  constructor() {
    this.chapter = chapter1;
    this.sceneIndex = 0;
    this.dialogueIndex = 0;
    this.phase = "dialogue";
  }

  getCurrentScene() {
    return this.chapter.scenes[this.sceneIndex];
  }

  getCurrentDialogue() {
    const scene = this.getCurrentScene();
    const lines = this.phase === "afterBattle"
      ? scene.afterBattle || []
      : scene.dialogue || [];

    return lines[this.dialogueIndex] || null;
  }

  next() {
    const scene = this.getCurrentScene();
    const lines = this.phase === "afterBattle"
      ? scene.afterBattle || []
      : scene.dialogue || [];

    if (this.dialogueIndex < lines.length - 1) {
      this.dialogueIndex++;
      return "dialogue";
    }

    if (this.phase === "dialogue" && scene.battle) {
      this.phase = "battle";
      return "battle";
    }

    if (this.phase === "battle" && scene.afterBattle?.length) {
      this.phase = "afterBattle";
      this.dialogueIndex = 0;
      return "dialogue";
    }

    if (this.sceneIndex < this.chapter.scenes.length - 1) {
      this.sceneIndex++;
      this.dialogueIndex = 0;
      this.phase = "dialogue";
      return "scene";
    }

    return "chapterComplete";
  }
}
