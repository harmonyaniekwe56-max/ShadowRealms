
import * as THREE from "three";

// =====================================
// SHADOWREALMS - MAIN GAME SYSTEM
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

let currentMode = "Story";
let dialogueLines = [];
let dialogueIndex = 0;

// =====================================
// CHARACTER ROSTER
// =====================================

const fighters = [
  "Syria",
  "Alu",
  "Dravien",
  "Sakara",
  "Kade",
  "Ava",
  "Telarus",
  "Buggy",
  "Dragonus",
  "Dragona",
  "Bimus",
  "Sujunak",
  "Sapient",
  "Aquafin",
  "Aquafina",
  "Lucas"
];

fighters.forEach(name => {
  fighterOne.add(new Option(name, name));
  fighterTwo.add(new Option(name, name));
});

fighterOne.value = "Syria";
fighterTwo.value = "Dravien";

// =====================================
// 3D ARENA SETUP
// =====================================

let scene;
let camera;
let renderer;
let crystalObjects = [];

function createArena() {
  if (!arena) {
    console.error("Arena element was not found.");
    return;
  }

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
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  renderer.domElement.style.position = "absolute";
  renderer.domElement.style.inset = "0";
  renderer.domElement.style.width = "100%";
  renderer.domElement.style.height = "100%";
  renderer.domElement.style.zIndex = "0";
  renderer.domElement.style.pointerEvents = "none";

  arena.appendChild(renderer.domElement);

  // Lighting
  const ambient = new THREE.AmbientLight(0x9c8bbd, 1.5);
  scene.add(ambient);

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

  // Arena floor
  const floorGeometry = new THREE.CylinderGeometry(
    12, 12, 1, 12
  );

  const floorMaterial = new THREE.MeshStandardMaterial({
    color: 0x171323,
    roughness: 0.65,
    metalness: 0.65
  });

  const floor = new THREE.Mesh(floorGeometry, floorMaterial);
  floor.position.y = -0.5;
  floor.receiveShadow = true;
  scene.add(floor);

  // Circular arena markings
  const ringMaterial = new THREE.MeshBasicMaterial({
    color: 0x583b9b,
    transparent: true,
    opacity: 0.8
  });

  for (let radius of [4, 7, 10]) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(radius, 0.045, 8, 100),
      ringMaterial
    );

    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.04;
    scene.add(ring);
  }

  // Ancient pillars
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

    pillar.castShadow = true;
    scene.add(pillar);
  }

  // Floating crystals
  const crystalMaterial = new THREE.MeshStandardMaterial({
    color: 0x8c6cff,
    emissive: 0x351b8c,
    emissiveIntensity: 1.8,
    metalness: 0.5,
    roughness: 0.25
  });

  for (let i = 0; i < 14; i++) {
    const crystal = new THREE.Mesh(
      new THREE.OctahedronGeometry(
        0.25 + Math.random() * 0.4
      ),
      crystalMaterial
    );

    crystal.position.set(
      (Math.random() - 0.5) * 23,
      2 + Math.random() * 7,
      (Math.random() - 0.5) * 23
    );

    scene.add(crystal);
    crystalObjects.push(crystal);
  }

  // Dark portal in the background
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

  animateArena();
}

// =====================================
// ANIMATION
// =====================================

function animateArena() {
  requestAnimationFrame(animateArena);

  if (!renderer || !scene || !camera) return;

  const time = performance.now() * 0.001;

  crystalObjects.forEach((crystal, index) => {
    crystal.rotation.x += 0.003;
    crystal.rotation.y += 0.006;
    crystal.position.y += Math.sin(time + index) * 0.002;
  });

  camera.position.x = Math.sin(time * 0.12) * 0.35;
  camera.lookAt(0, 2, 0);

  renderer.render(scene, camera);
}

// =====================================
// SCREEN MANAGEMENT
// =====================================

function showScreen(screen) {
  [mainMenu, selection, fightScreen].forEach(element => {
    if (element) element.style.display = "none";
  });

  if (screen) screen.style.display = "block";
}

function selectMode(mode) {
  currentMode = mode;
  modeLabel.textContent = mode.toUpperCase();
  showScreen(selection);
}

// Connect the menu buttons
document.querySelectorAll("#main-menu button").forEach(button => {
  button.addEventListener("click", () => {
    const text = button.textContent.trim().toLowerCase();

    const modes = {
      story: "Story",
      versus: "Versus",
      arcade: "Arcade",
      practice: "Practice"
    };

    if (modes[text]) {
      selectMode(modes[text]);
    }
  });
});

// =====================================
// PRE-FIGHT DIALOGUE
// =====================================

function createDialogue(first, second, mode) {
  const introductions = {
    Syria: `${first}: The cold has already chosen its side.`,
    Alu: `${first}: I have faced stronger enemies than you.`,
    Dravien: `${first}: Kneel before the power of darkness.`,
    Sakara: `${first}: My strength comes from more than magic.`,
    Kade: `${first}: You should have stayed away.`,
    Ava: `${first}: Let's see what you can really do.`,
    Telarus: `${first}: The underworld welcomes another challenger.`,
    Buggy: `${first}: This is going to be fun!`,
    Dragonus: `${first}: The dragon blood will prevail.`,
    Dragona: `${first}: I will not surrender.`,
    Bimus: `${first}: Two heads. Twice the trouble.`,
    Sujunak: `${first}: All realms will fall before me.`,
    Sapient: `${first}: You cannot escape destiny.`,
    Aquafin: `${first}: The tides are turning.`,
    Aquafina: `${first}: Water always finds a way.`,
    Lucas: `${first}: You have entered my territory.`
  };

  const lines = [
    introductions[first] || `${first}: Face me!`,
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
  if (dialogueIndex < dialogueLines.length) {
    const line = dialogueLines[dialogueIndex];

    const separator = line.indexOf(":");
    speaker.textContent = line.substring(0, separator);
    dialogueText.textContent = line.substring(separator + 1).trim();

    dialogueIndex++;
  } else {
    speaker.textContent = "SHADOWREALMS";
    dialogueText.textContent = "THE BATTLE BEGINS!";
    fightMessage.textContent = "FIGHT!";
    dialogueNext.textContent = "Continue";
  }
}

// =====================================
// START MATCH
// =====================================

document.getElementById("start-button").addEventListener("click", () => {
  const first = fighterOne.value;
  const second = fighterTwo.value;

  if (first === second) {
    alert("Choose two different fighters.");
    return;
  }

  dialogueLines = createDialogue(first, second, currentMode);
  dialogueIndex = 0;

  document.getElementById("name-one").textContent = first;
  document.getElementById("name-two").textContent = second;

  fightMessage.textContent = "";
  dialogueNext.textContent = "Next";

  showScreen(fightScreen);
  displayDialogue();
});

dialogueNext.addEventListener("click", () => {
  if (dialogueIndex <= dialogueLines.length) {
    displayDialogue();
  } else {
    dialogueText.textContent = "Combat system coming in the next stage.";
  }
});

// =====================================
// BACK AND EXIT BUTTONS
// =====================================

document.getElementById("back-button").addEventListener("click", () => {
  showScreen(mainMenu);
});

document.getElementById("exit-fight").addEventListener("click", () => {
  showScreen(mainMenu);
});

// =====================================
// RESIZE
// =====================================

window.addEventListener("resize", () => {
  if (!camera || !renderer) return;

  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();

  renderer.setSize(window.innerWidth, window.innerHeight);
});

// =====================================
// START THE GAME
// =====================================

createArena();
showScreen(mainMenu);

console.log("SHADOWREALMS: 3D arena and menu loaded.");
