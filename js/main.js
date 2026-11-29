import * as THREE from "three";
import { FighterManager } from "./js/fighters.js";
import { CombatSystem } from "./js/combat.js";
import { Controls } from "./js/controls.js";
import { AnimationManager } from "./js/animations.js";
import { HUDManager } from "./js/hud.js";
import { StoryManager } from "./story.js";
// =====================================
// SHADOWREALMS - CONNECTED GAME SYSTEM
// =====================================

const arena = document.getElementById("arena");
const mainMenu = document.getElementById("main-menu");
const selection = document.getElementById("selection");
const fightScreen = document.getElementById("fight-screen");

const fighterOne = document.getElementById("fighter-one");
const fighterTwo = document.getElementById("fighter-two");
const modeLabel = document.getElementById("mode-label");

const dialogueText = document.getElementById("dialogue-text");
const speaker = document.getElementById("speaker");
const dialogueNext = document.getElementById("dialogue-next");
const fightMessage = document.getElementById("fight-message");

const combat = new CombatSystem();
const animationManager = new AnimationManager();

let scene;
let camera;
let renderer;
let fighterManager;
let hud;
let controls;

let currentMode = "Story";
let firstModel = null;
let secondModel = null;

let dialogueLines = [];
let dialogueIndex = 0;
let battleStarted = false;
let endShown = false;

const roster = [
  "Syria", "Alu", "Dravien", "Sakara",
  "Kade", "Ava", "Telarus", "Buggy",
  "Dragonus", "Dragona", "Bimus", "Sujunak",
  "Sapient", "Aquafin", "Aquafina", "Lucas"
];

// =====================================
// CHARACTER SELECTION
// =====================================

fighterOne.innerHTML = "";
fighterTwo.innerHTML = "";

roster.forEach(name => {
  fighterOne.add(new Option(name, name));
  fighterTwo.add(new Option(name, name));
});

fighterOne.value = "Syria";
fighterTwo.value = "Dravien";

// =====================================
// GAME MODE SELECTION
// =====================================

document.querySelectorAll("#main-menu button").forEach(button => {
  button.addEventListener("click", () => {
    const mode = button.dataset.mode;

    const modes = {
      story: "Story",
      versus: "Versus",
      arcade: "Arcade",
      practice: "Practice"
    };

    if (modes[mode]) {
      currentMode = modes[mode];
      modeLabel.textContent = currentMode;
      showScreen(selection);
    }
  });
});


// =====================================
// 3D ARENA
// =====================================

function createArena() {
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x080610);
  scene.fog = new THREE.Fog(0x080610, 18, 65);

  camera = new THREE.PerspectiveCamera(
    55,
    window.innerWidth / window.innerHeight,
    0.1,
    100
  );

  camera.position.set(0, 8, 19);
  camera.lookAt(0, 2, 0);

  renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true
  });

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;

  renderer.domElement.style.position = "absolute";
  renderer.domElement.style.inset = "0";
  renderer.domElement.style.zIndex = "0";
  renderer.domElement.style.pointerEvents = "none";

  arena.appendChild(renderer.domElement);

  scene.add(new THREE.AmbientLight(0x9c8bbd, 1.5));

  const moonLight = new THREE.DirectionalLight(0x9bbcff, 3);
  moonLight.position.set(-8, 14, 8);
  moonLight.castShadow = true;
  scene.add(moonLight);

  const redLight = new THREE.PointLight(0xff1744, 35, 30);
  redLight.position.set(5, 5, -4);
  scene.add(redLight);

  const blueLight = new THREE.PointLight(0x267bff, 35, 30);
  blueLight.position.set(-5, 5, -4);
  scene.add(blueLight);

  const floor = new THREE.Mesh(
    new THREE.CylinderGeometry(12, 12, 1, 12),
    new THREE.MeshStandardMaterial({
      color: 0x171323,
      roughness: 0.65,
      metalness: 0.65
    })
  );

  floor.position.y = -0.5;
  floor.receiveShadow = true;
  scene.add(floor);

  for (const radius of [4, 7, 10]) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(radius, 0.045, 8, 100),
      new THREE.MeshBasicMaterial({
        color: 0x583b9b
      })
    );

    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.04;
    scene.add(ring);
  }

  const pillarMaterial = new THREE.MeshStandardMaterial({
    color: 0x292438,
    roughness: 0.7,
    metalness: 0.4
  });

  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;

    const pillar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.65, 0.9, 8, 8),
      pillarMaterial
    );

    pillar.position.set(
      Math.cos(angle) * 10,
      3.5,
      Math.sin(angle) * 10
    );

    scene.add(pillar);
  }

  const portal = new THREE.Mesh(
    new THREE.TorusGeometry(3, 0.16, 16, 100),
    new THREE.MeshStandardMaterial({
      color: 0x9b39ff,
      emissive: 0x5a13bb,
      emissiveIntensity: 3
    })
  );

  portal.position.set(0, 4, -12);
  scene.add(portal);

  fighterManager = new FighterManager(scene);
}

// =====================================
// ARENA ANIMATION
// =====================================

let lastFrame = 0;

function animateArena(timestamp = 0) {
  requestAnimationFrame(animateArena);

  const delta = lastFrame
    ? Math.min((timestamp - lastFrame) / 1000, 0.05)
    : 0;

  lastFrame = timestamp;

  animationManager.update(delta);

  if (renderer && scene && camera) {
    renderer.render(scene, camera);
  }
}

// =====================================
// SCREEN MANAGEMENT
// =====================================

function showScreen(screen) {
  [mainMenu, selection, fightScreen].forEach(element => {
    if (element) {
      element.classList.add("hidden");
      element.style.display = "";
    }
  });

  if (screen) {
    screen.classList.remove("hidden");
    screen.style.display = "block";
  }
}

// =====================================
// CHARACTER DIALOGUE
// =====================================

const introductions = {
  Syria: "The cold has already chosen its side.",
  Alu: "I have faced stronger enemies than you.",
  Dravien: "Kneel before the power of darkness.",
  Sakara: "My strength comes from more than magic.",
  Kade: "You should have stayed away.",
  Ava: "Let's see what you can really do.",
  Telarus: "The underworld welcomes another challenger.",
  Buggy: "This is going to be fun!",
  Dragonus: "The dragon blood will prevail.",
  Dragona: "I will not surrender.",
  Bimus: "Two heads. Twice the trouble.",
  Sujunak: "All realms will fall before me.",
  Sapient: "You cannot escape destiny.",
  Aquafin: "The tides are turning.",
  Aquafina: "Water always finds a way.",
  Lucas: "You have entered my territory."
};

function createDialogue(first, second, mode) {
  const lines = [
    `${first}: ${introductions[first]}`,
    `${second}: You speak as though victory is guaranteed.`,
    `${first}: Then let the battle decide.`,
    `${second}: So be it.`
  ];

  if (mode === "Story") {
    lines.push(
      `${first}: This battle means more than you understand.`,
      `${second}: Then show me the truth.`
    );
  }

  if (mode === "Arcade") {
    lines.push(
      `${second}: Another challenger stands before me.`,
      `${first}: I intend to be the last one standing.`
    );
  }

  if (mode === "Practice") {
    lines.push(
      `${second}: Let's see what you have learned.`,
      `${first}: I'm ready.`
    );
  }

  return lines;
}

function displayDialogue() {
  if (dialogueIndex >= dialogueLines.length) return;

  const line = dialogueLines[dialogueIndex];
  const separator = line.indexOf(":");

  speaker.textContent = line.substring(0, separator);
  dialogueText.textContent = line.substring(separator + 1).trim();

  dialogueIndex++;

  dialogueNext.textContent =
    dialogueIndex >= dialogueLines.length
      ? "Begin Fight"
      : "Next";
}

// =====================================
// PREPARE THE FIGHTERS
// =====================================
async function prepareFighters(first, second) {
  fighterManager.clearFighters();
  animationManager.clear();

  const models = await fighterManager.loadMatch(first, second);

  firstModel = models.first;
  secondModel = models.second;

  animationManager.register(firstModel);
  animationManager.register(secondModel);

  combat.start(currentMode);

  combat.players.one.x = -4;
  combat.players.two.x = 4;

  hud = new HUDManager(combat);
  hud.update();
}
// =====================================
// START A MATCH
// =====================================

document.getElementById("start-button").addEventListener("click", async () => {
  const first = fighterOne.value;
  const second = fighterTwo.value;

  if (first === second) {
    alert("Choose two different fighters.");
    return;
  }

  if (controls) {
    controls.destroy();
    controls = null;
  }

const startButton = document.getElementById("start-button");

startButton.disabled = true;

try {
  await prepareFighters(first, second);
} catch (error) {
  console.error("Could not prepare fighters:", error);
  alert("The fighters could not load. Please try again.");
  return;
} finally {
  startButton.disabled = false;
}

  dialogueLines = createDialogue(first, second, currentMode);
  dialogueIndex = 0;
  battleStarted = false;
  endShown = false;

  document.getElementById("name-one").textContent = first;
  document.getElementById("name-two").textContent = second;

  fightMessage.textContent = "";
  dialogueNext.textContent = "Next";

  showScreen(fightScreen);
  displayDialogue();
});

// =====================================
// CONNECT COMBAT TO 3D MODELS AND HUD
// =====================================

function updateGame(state) {
  if (!state) return;

  if (firstModel) {
    firstModel.position.x = state.playerOne.x;
    firstModel.position.y = state.playerOne.y;
    firstModel.scale.y = state.playerOne.crouching ? 0.7 : 1;
  }

  if (secondModel) {
    secondModel.position.x = state.playerTwo.x;
    secondModel.position.y = state.playerTwo.y;
    secondModel.scale.y = state.playerTwo.crouching ? 0.7 : 1;
  }

  setFighterAnimation(firstModel, state.playerOne);
  setFighterAnimation(secondModel, state.playerTwo);

  hud.update();

  if (state.matchOver && !endShown) {
    endShown = true;

    const winner =
      state.playerOne.health > 0
        ? document.getElementById("name-one").textContent
        : document.getElementById("name-two").textContent;

    fightMessage.textContent = `${winner.toUpperCase()} WINS!`;
    speaker.textContent = "SHADOWREALMS";
    dialogueText.textContent = `${winner} has won the battle!`;
    dialogueNext.textContent = "Main Menu";
  } else if (fightMessage.textContent === "ROUND COMPLETE") {
    fightMessage.textContent = "";
  } else if (state.round > 1 && !state.matchOver) {
    fightMessage.textContent = `ROUND ${state.round}`;
  }
}

function setFighterAnimation(model, player) {
  if (!model) return;

  let state = "idle";

  if (player.jumping) state = "jump";
  else if (player.attacking) state = "attack";
  else if (player.blocking) state = "block";
  else if (player.crouching) state = "crouch";

  animationManager.setAnimation(model, state);
}

// =====================================
// BEGIN ACTUAL COMBAT
// =====================================

function beginBattle() {
  battleStarted = true;

  fightMessage.textContent = "FIGHT!";
  dialogueText.textContent = "The battle begins!";
  dialogueNext.textContent = "In Battle";

  controls = new Controls(combat, updateGame);

  updateGame(combat.getState());
}

dialogueNext.addEventListener("click", () => {
  if (endShown) {
    returnToMenu();
    return;
  }

  if (!battleStarted) {
    if (dialogueIndex < dialogueLines.length) {
      displayDialogue();
    } else {
      beginBattle();
    }
  }
});

// =====================================
// RETURN TO MENU
// =====================================

function returnToMenu() {
  if (controls) {
    controls.destroy();
    controls = null;
  }

  fighterManager.clearFighters();
  animationManager.clear();

  firstModel = null;
  secondModel = null;

  battleStarted = false;
  endShown = false;

  fightMessage.textContent = "";

  showScreen(mainMenu);
}

document.getElementById("back-button").addEventListener("click", () => {
  returnToMenu();
});

document.getElementById("exit-fight").addEventListener("click", () => {
  returnToMenu();
});

// =====================================
// WINDOW RESIZE
// =====================================

window.addEventListener("resize", () => {
  if (!camera || !renderer) return;

  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();

  renderer.setSize(window.innerWidth, window.innerHeight);
});

// =====================================
// LAUNCH
// =====================================

createArena();
showScreen(mainMenu);
animateArena();

console.log("SHADOWREALMS: Game systems connected.");
