import * as THREE from 'three';
import type { BarData, BarGenre } from '../types/game';

export const BARS: BarData[] = [
  { id: 'rock1', name: 'ROCK GARDEN', genre: 'rock', signColor: 0xFF2200, x: -9, z: -8, side: 'left' },
  { id: 'rock2', name: 'IRON FIST',   genre: 'rock', signColor: 0xFF5500, x: -9, z: -2, side: 'left' },
  { id: 'pop1',  name: 'POP PALACE',  genre: 'pop',  signColor: 0xFF44BB, x: -9, z:  4, side: 'left' },
  { id: 'pop2',  name: 'BUBBLY BAR',  genre: 'pop',  signColor: 0xFF00FF, x: -9, z: 10, side: 'left' },
  { id: 'edm1',  name: 'EDM ARENA',   genre: 'edm',  signColor: 0x00FFFF, x:  9, z: -8, side: 'right' },
  { id: 'edm2',  name: 'BASS DROP',   genre: 'edm',  signColor: 0x00FF88, x:  9, z: -2, side: 'right' },
  { id: 'pop3',  name: 'NEON NIGHTS', genre: 'pop',  signColor: 0xFF88CC, x:  9, z:  4, side: 'right' },
  { id: 'rock3', name: 'THE VIBE',    genre: 'rock',  signColor: 0xFF8800, x:  9, z: 10, side: 'right' },
];

export const GENRE_COLORS: Record<BarGenre, number> = {
  rock: 0xFF3300,
  pop:  0xFF44CC,
  edm:  0x00EEFF,
};

const MAT = {
  wall:       new THREE.MeshStandardMaterial({ color: 0x0a0a12, roughness: 0.9, metalness: 0.1 }),
  wallLight:  new THREE.MeshStandardMaterial({ color: 0x12121e, roughness: 0.8, metalness: 0.1 }),
  ground:     new THREE.MeshStandardMaterial({ color: 0x0d0d18, roughness: 1.0 }),
  balcony:    new THREE.MeshStandardMaterial({ color: 0x080810, roughness: 0.9 }),
  metal:      new THREE.MeshStandardMaterial({ color: 0x1a1a2e, roughness: 0.3, metalness: 0.8 }),
};

function box(w: number, h: number, d: number, mat: THREE.Material, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.rotation.set(rx, ry, rz);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function neonText(color: number, width: number): THREE.Mesh {
  const mat = new THREE.MeshStandardMaterial({
    color,
    emissive: new THREE.Color(color),
    emissiveIntensity: 2.5,
    roughness: 0.5,
  });
  return box(width, 0.35, 0.1, mat);
}

export class World {
  private scene: THREE.Scene;
  public barObjects: Map<string, THREE.Object3D> = new Map();
  private neonLights: THREE.PointLight[] = [];

  constructor(scene: THREE.Scene) {
    this.scene = scene;
    this.build();
  }

  private build() {
    this.addSky();
    this.addGround();
    this.addWings();
    this.addBackWall();
    this.addBalconies();
    this.addBars();
    this.addCenterDecor();
    this.addStreetLights();
    this.addAmbientLights();
  }

  private addSky() {
    this.scene.background = new THREE.Color(0x020208);
    this.scene.fog = new THREE.FogExp2(0x020210, 0.018);

    const starGeo = new THREE.BufferGeometry();
    const starCount = 800;
    const positions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      positions[i * 3]     = (Math.random() - 0.5) * 200;
      positions[i * 3 + 1] = 20 + Math.random() * 30;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 200;
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.15 }));
    this.scene.add(stars);
  }

  private addGround() {
    const ground = box(60, 0.2, 60, MAT.ground);
    ground.position.set(0, -0.1, 0);
    this.scene.add(ground);

    const courtyard = box(18, 0.05, 30, new THREE.MeshStandardMaterial({ color: 0x0f0f1a, roughness: 1 }));
    courtyard.position.set(0, 0, 0);
    this.scene.add(courtyard);

    for (let i = -4; i <= 4; i += 2) {
      const stripe = box(0.08, 0.05, 28, new THREE.MeshStandardMaterial({
        color: 0x1a1a33, emissive: new THREE.Color(0x1a1a33), emissiveIntensity: 0.5,
      }));
      stripe.position.set(i, 0.01, 0);
      this.scene.add(stripe);
    }
  }

  private addWings() {
    const wingH = 12;
    const wingD = 32;
    const wingW = 10;

    const leftWing = box(wingW, wingH, wingD, MAT.wall);
    leftWing.position.set(-14, wingH / 2, -2);
    this.scene.add(leftWing);

    const rightWing = box(wingW, wingH, wingD, MAT.wall);
    rightWing.position.set(14, wingH / 2, -2);
    this.scene.add(rightWing);

    const leftFront = box(0.3, wingH, wingD, MAT.wallLight);
    leftFront.position.set(-9, wingH / 2, -2);
    this.scene.add(leftFront);

    const rightFront = box(0.3, wingH, wingD, MAT.wallLight);
    rightFront.position.set(9, wingH / 2, -2);
    this.scene.add(rightFront);
  }

  private addBackWall() {
    const backWall = box(38, 12, 4, MAT.wall);
    backWall.position.set(0, 6, -18);
    this.scene.add(backWall);

    const backSign = box(16, 1.5, 0.3, new THREE.MeshStandardMaterial({
      color: 0xFFCC00, emissive: new THREE.Color(0xFFCC00), emissiveIntensity: 3,
    }));
    backSign.position.set(0, 10.5, -16.2);
    this.scene.add(backSign);

    const backLight = new THREE.PointLight(0xFFCC00, 1.5, 20);
    backLight.position.set(0, 10, -15);
    this.scene.add(backLight);
    this.neonLights.push(backLight);
  }

  private addBalconies() {
    const floors = [4, 8];
    const sides = [-9, 9];
    const dirs = [1, -1];

    floors.forEach(y => {
      sides.forEach((x, i) => {
        const balcony = box(0.8, 0.25, 32, MAT.balcony);
        balcony.position.set(x + dirs[i] * 0.55, y, -2);
        this.scene.add(balcony);

        const rail = box(0.08, 0.7, 32, MAT.metal);
        rail.position.set(x + dirs[i] * 0.95, y + 0.475, -2);
        this.scene.add(rail);

        for (let z = -16; z <= 14; z += 3) {
          const post = box(0.08, 0.7, 0.08, MAT.metal);
          post.position.set(x + dirs[i] * 0.95, y + 0.475, z);
          this.scene.add(post);
        }
      });
    });
  }

  private addBars() {
    BARS.forEach(bar => {
      const group = new THREE.Group();

      const doorW = 3;
      const doorH = 2.8;

      const doorFrame = box(doorW + 0.3, doorH + 0.2, 0.25, MAT.metal);
      doorFrame.position.set(0, doorH / 2 + 0.05, 0);
      group.add(doorFrame);

      const doorMat = new THREE.MeshStandardMaterial({
        color: 0x050508, roughness: 0.5, metalness: 0.6,
      });
      const door = box(doorW - 0.1, doorH, 0.15, doorMat);
      door.position.set(0, doorH / 2, 0);
      group.add(door);

      const signW = 3.2;
      const sign = neonText(bar.signColor, signW);
      sign.position.set(0, 3.9, 0.1);
      group.add(sign);

      const underGlow = neonText(bar.signColor, signW);
      underGlow.scale.set(1, 0.15, 1);
      underGlow.position.set(0, 3.55, 0.1);
      group.add(underGlow);

      const genreIndicator = box(0.8, 0.8, 0.12, new THREE.MeshStandardMaterial({
        color: GENRE_COLORS[bar.genre],
        emissive: new THREE.Color(GENRE_COLORS[bar.genre]),
        emissiveIntensity: 2,
      }));
      genreIndicator.position.set(signW / 2 + 0.7, 3.9, 0.1);
      group.add(genreIndicator);

      const barLight = new THREE.PointLight(bar.signColor, 2, 12);
      barLight.position.set(0, 4.5, 1.5);
      group.add(barLight);
      this.neonLights.push(barLight);

      const xOffset = bar.side === 'left' ? 0.2 : -0.2;
      group.position.set(bar.x + xOffset, 0, bar.z);
      if (bar.side === 'right') group.rotation.y = Math.PI;

      this.scene.add(group);
      this.barObjects.set(bar.id, group);
    });
  }

  private addCenterDecor() {
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0x0a0a1a, roughness: 0.6, metalness: 0.4 });
    const pillarPositions = [[-4, -10], [4, -10], [-4, 12], [4, 12]];
    pillarPositions.forEach(([x, z]) => {
      const pillar = box(0.6, 12, 0.6, pillarMat);
      pillar.position.set(x, 6, z);
      this.scene.add(pillar);

      const cap = box(0.9, 0.3, 0.9, MAT.metal);
      cap.position.set(x, 12.15, z);
      this.scene.add(cap);

      const glow = new THREE.PointLight(0x4444ff, 0.5, 10);
      glow.position.set(x, 11, z);
      this.scene.add(glow);
    });

    const stageMat = new THREE.MeshStandardMaterial({ color: 0x0c0c22, roughness: 0.7 });
    const stage = box(6, 0.3, 6, stageMat);
    stage.position.set(0, 0.15, 0);
    this.scene.add(stage);

    const stageEdge = box(6.3, 0.06, 6.3, new THREE.MeshStandardMaterial({
      color: 0x00FFFF, emissive: new THREE.Color(0x00FFFF), emissiveIntensity: 2,
    }));
    stageEdge.position.set(0, 0.33, 0);
    this.scene.add(stageEdge);

    const stageLight = new THREE.PointLight(0x00FFFF, 0.5, 15);
    stageLight.position.set(0, 1, 0);
    this.scene.add(stageLight);
    this.neonLights.push(stageLight);
  }

  private addStreetLights() {
    const lightPositions = [
      [-5, 8], [5, 8], [-5, -6], [5, -6], [0, 14],
    ];
    lightPositions.forEach(([x, z]) => {
      const pole = box(0.12, 6, 0.12, MAT.metal);
      pole.position.set(x, 3, z);
      this.scene.add(pole);

      const head = box(0.5, 0.2, 0.5, MAT.metal);
      head.position.set(x, 6.1, z);
      this.scene.add(head);

      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.15, 8, 8),
        new THREE.MeshStandardMaterial({ color: 0xFFEECC, emissive: new THREE.Color(0xFFEECC), emissiveIntensity: 3 })
      );
      bulb.position.set(x, 5.9, z);
      this.scene.add(bulb);

      const light = new THREE.PointLight(0xFFDDAA, 1.2, 14);
      light.position.set(x, 5.8, z);
      this.scene.add(light);
    });
  }

  private addAmbientLights() {
    const ambient = new THREE.AmbientLight(0x080818, 1.5);
    this.scene.add(ambient);

    const hemi = new THREE.HemisphereLight(0x0a0a20, 0x000005, 0.6);
    this.scene.add(hemi);
  }

  pulseNeonMode(intensity: number) {
    this.neonLights.forEach((light, i) => {
      const base = 1 + i * 0.1;
      light.intensity = base + Math.sin(Date.now() * 0.01 + i) * intensity;
    });
  }

  resetNeonMode() {
    this.neonLights.forEach((light, i) => {
      light.intensity = 1 + i * 0.1;
    });
  }

  getBarById(id: string): BarData | undefined {
    return BARS.find(b => b.id === id);
  }
}
