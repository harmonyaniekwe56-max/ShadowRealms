
import * as THREE from "three";

export const fighterRoster = [
  "Syria", "Alu", "Dravien", "Sakara",
  "Kade", "Ava", "Telarus", "Buggy",
  "Dragonus", "Dragona", "Bimus", "Sujunak",
  "Sapient", "Aquafin", "Aquafina", "Lucas"
];

const fighterColors = {
  Syria: 0x75caff,
  Alu: 0x3977a8,
  Dravien: 0x9b172e,
  Sakara: 0xb82c35,
  Kade: 0x62536c,
  Ava: 0xd6a2e8,
  Telarus: 0x49305f,
  Buggy: 0x8c3e54,
  Dragonus: 0x9b351e,
  Dragona: 0xc45a38,
  Bimus: 0x77705c,
  Sujunak: 0x5c168c,
  Sapient: 0x318c68,
  Aquafin: 0x2687c7,
  Aquafina: 0x52b9dc,
  Lucas: 0x8b785c
};

export class FighterManager {
  constructor(scene) {
    this.scene = scene;
    this.fighters = [];
  }

  createFighter(name, position, direction) {
    const group = new THREE.Group();
    const color = fighterColors[name] || 0xaaaaaa;

    const armour = new THREE.MeshStandardMaterial({
      color,
      roughness: 0.45,
      metalness: 0.55
    });

    const darkMaterial = new THREE.MeshStandardMaterial({
      color: 0x171522,
      roughness: 0.7
    });

    // Temporary body model
    const body = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.55, 1.15, 6, 12),
      armour
    );
    body.position.y = 1.55;
    group.add(body);

    // Head
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.4, 24, 24),
      darkMaterial
    );
    head.position.y = 2.65;
    group.add(head);

    // Shoulder armour
    for (const side of [-1, 1]) {
      const shoulder = new THREE.Mesh(
        new THREE.SphereGeometry(0.38, 16, 16),
        armour
      );
      shoulder.position.set(side * 0.62, 2.15, 0);
      group.add(shoulder);
    }

    // Arms
    for (const side of [-1, 1]) {
      const arm = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.16, 0.8, 4, 8),
        darkMaterial
      );
      arm.position.set(side * 0.68, 1.5, 0);
      arm.rotation.z = side * -0.12;
      group.add(arm);
    }

    // Legs
    for (const side of [-1, 1]) {
      const leg = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.2, 0.75, 4, 8),
        darkMaterial
      );
      leg.position.set(side * 0.24, 0.55, 0);
      group.add(leg);
    }

    // Glowing energy marker
    const aura = new THREE.Mesh(
      new THREE.TorusGeometry(0.8, 0.035, 8, 48),
      new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.75
      })
    );

    aura.rotation.x = Math.PI / 2;
    aura.position.y = 0.08;
    group.add(aura);

    group.position.set(position.x, 0, position.z);
    group.rotation.y = direction;

    group.userData = {
      name,
      aura,
      direction
    };

    this.scene.add(group);
    this.fighters.push(group);

    return group;
  }

  clearFighters() {
    this.fighters.forEach(fighter => {
      this.scene.remove(fighter);
      fighter.traverse(object => {
        if (object.geometry) object.geometry.dispose();
        if (object.material) {
          if (Array.isArray(object.material)) {
            object.material.forEach(material => material.dispose());
          } else {
            object.material.dispose();
          }
        }
      });
    });

    this.fighters = [];
  }

  loadMatch(firstName, secondName) {
    this.clearFighters();

    const first = this.createFighter(
      firstName,
      { x: -4, z: 0 },
      Math.PI / 2
    );

    const second = this.createFighter(
      secondName,
      { x: 4, z: 0 },
      -Math.PI / 2
    );

    return { first, second };
  }
}
