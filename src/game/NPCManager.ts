import * as THREE from 'three';
import type { NPCData, NPCMood, NPCType, BarGenre } from '../types/game';

const MOOD_COLORS: Record<NPCMood, number> = {
  happy:   0x00FF44,
  excited: 0xFFFF00,
  neutral: 0x888888,
  sad:     0x4488FF,
  angry:   0xFF2200,
};

const WANDER_BOUNDS = { minX: -7.5, maxX: 7.5, minZ: -14, maxZ: 13 };
const NEAR_DIST = 3;
const NPC_SPEED_BASE = 1.8;

interface NPCObject {
  data: NPCData;
  group: THREE.Group;
  moodBubble: THREE.Mesh;
  moodLight: THREE.PointLight;
  body: THREE.Mesh;
  head: THREE.Mesh;
  pole: THREE.Mesh;
}

const NAMES = ['Dang', 'Som', 'Alex', 'Mike', 'Yuki', 'Lena', 'Tom', 'Priya', 'Jake', 'Mia'];
const PREFS: BarGenre[] = ['rock', 'pop', 'edm'];
const TYPES: NPCType[] = ['tourist', 'tourist', 'tourist', 'staff', 'staff', 'local', 'local', 'tourist'];

const BODY_COLORS = [0xFF6633, 0xFFCC00, 0x00CCFF, 0xFF3399, 0x33FF99, 0xFF9900, 0x9966FF, 0x00FF99];

export class NPCManager {
  private scene: THREE.Scene;
  private npcs: NPCObject[] = [];

  constructor(scene: THREE.Scene) {
    this.scene = scene;
    this.spawnNPCs();
  }

  private spawnNPCs() {
    for (let i = 0; i < 10; i++) {
      const x = (Math.random() - 0.5) * 14;
      const z = (Math.random() - 0.5) * 26;
      const type = TYPES[i % TYPES.length];
      const pref = PREFS[Math.floor(Math.random() * PREFS.length)];

      const data: NPCData = {
        id: `npc_${i}`,
        name: NAMES[i % NAMES.length],
        type,
        mood: 'neutral',
        position: { x, z },
        target: this.randomTarget(),
        bodyColor: BODY_COLORS[i % BODY_COLORS.length],
        preference: pref,
        isInMission: false,
        moodTimer: Math.random() * 8,
        speed: NPC_SPEED_BASE + Math.random() * 0.8,
      };

      this.createNPCObject(data);
    }
  }

  private createNPCObject(data: NPCData) {
    const group = new THREE.Group();

    const bodyMat = new THREE.MeshStandardMaterial({ color: data.bodyColor, roughness: 0.8 });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.35, 1.2, 8), bodyMat);
    body.position.y = 0.6;
    body.castShadow = true;
    group.add(body);

    const headColor = data.type === 'tourist' ? 0xffe0b2 : data.type === 'staff' ? 0xffccaa : 0xd4956a;
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.35, 10, 10),
      new THREE.MeshStandardMaterial({ color: headColor, roughness: 0.8 })
    );
    head.position.y = 1.55;
    head.castShadow = true;
    group.add(head);

    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.03, 0.9, 6),
      new THREE.MeshStandardMaterial({ color: 0x333333 })
    );
    pole.position.y = 2.3;
    group.add(pole);

    const bubbleMat = new THREE.MeshStandardMaterial({
      color: MOOD_COLORS[data.mood],
      emissive: new THREE.Color(MOOD_COLORS[data.mood]),
      emissiveIntensity: 2,
      roughness: 0.3,
    });
    const moodBubble = new THREE.Mesh(new THREE.SphereGeometry(0.25, 10, 10), bubbleMat);
    moodBubble.position.y = 2.9;
    group.add(moodBubble);

    const moodLight = new THREE.PointLight(MOOD_COLORS[data.mood], 0.5, 4);
    moodLight.position.y = 2.9;
    group.add(moodLight);

    group.position.set(data.position.x, 0, data.position.z);

    this.scene.add(group);
    this.npcs.push({ data, group, moodBubble, moodLight, body, head, pole });
  }

  update(delta: number, playerPos: THREE.Vector3) {
    this.npcs.forEach(npc => {
      this.moveNPC(npc, delta);
      this.updateMoodVisuals(npc, delta);
    });
  }

  private moveNPC(npc: NPCObject, delta: number) {
    if (npc.data.isInMission && npc.data.mood === 'angry') return;

    const dx = npc.data.target.x - npc.data.position.x;
    const dz = npc.data.target.z - npc.data.position.z;
    const dist = Math.sqrt(dx * dx + dz * dz);

    if (dist < 0.5) {
      npc.data.target = this.randomTarget();
      return;
    }

    const speedMult = npc.data.mood === 'excited' ? 1.8 : npc.data.mood === 'sad' ? 0.3 : 1;
    const spd = npc.data.speed * speedMult * delta;

    npc.data.position.x += (dx / dist) * spd;
    npc.data.position.z += (dz / dist) * spd;

    npc.group.position.x = npc.data.position.x;
    npc.group.position.z = npc.data.position.z;

    npc.group.rotation.y = Math.atan2(dx, dz);

    npc.group.position.y = Math.abs(Math.sin(Date.now() * 0.004 + parseFloat(npc.data.id.split('_')[1]))) * 0.04;
  }

  private updateMoodVisuals(npc: NPCObject, delta: number) {
    const color = MOOD_COLORS[npc.data.mood];
    const mat = npc.moodBubble.material as THREE.MeshStandardMaterial;

    mat.emissive.set(color);
    mat.color.set(color);
    npc.moodLight.color.set(color);

    if (npc.data.mood === 'excited') {
      const pulse = 1.5 + Math.sin(Date.now() * 0.008) * 0.8;
      mat.emissiveIntensity = pulse;
      npc.moodLight.intensity = pulse * 0.4;
      const scale = 1 + Math.sin(Date.now() * 0.008) * 0.15;
      npc.moodBubble.scale.setScalar(scale);
    } else if (npc.data.mood === 'angry') {
      const pulse = 2 + Math.sin(Date.now() * 0.015) * 1;
      mat.emissiveIntensity = pulse;
      npc.moodLight.intensity = pulse * 0.3;
      npc.moodBubble.scale.setScalar(1);
    } else {
      mat.emissiveIntensity = 1.8;
      npc.moodLight.intensity = 0.4;
      npc.moodBubble.scale.setScalar(1);
    }

    npc.data.moodTimer -= delta;
    if (npc.data.moodTimer <= 0 && !npc.data.isInMission) {
      npc.data.moodTimer = 5 + Math.random() * 10;
      if (Math.random() < 0.3) {
        const moods: NPCMood[] = ['happy', 'neutral', 'excited', 'sad'];
        npc.data.mood = moods[Math.floor(Math.random() * moods.length)];
      }
    }
  }

  getNearby(playerPos: THREE.Vector3): NPCObject | null {
    let closest: NPCObject | null = null;
    let closestDist = NEAR_DIST;

    this.npcs.forEach(npc => {
      const dx = npc.data.position.x - playerPos.x;
      const dz = npc.data.position.z - playerPos.z;
      const dist = Math.sqrt(dx * dx + dz * dz);
      if (dist < closestDist) {
        closestDist = dist;
        closest = npc;
      }
    });

    return closest;
  }

  interact(npcId: string, action: 'drink' | 'joke' | 'taxi' | 'hype'): { moodDelta: number; vibeDelta: number; pointsCost: number; message: string } {
    const npc = this.npcs.find(n => n.data.id === npcId);
    if (!npc) return { moodDelta: 0, vibeDelta: 0, pointsCost: 0, message: '' };

    const moodOrder: NPCMood[] = ['angry', 'sad', 'neutral', 'happy', 'excited'];
    const currentIdx = moodOrder.indexOf(npc.data.mood);

    let moodDelta = 0;
    let vibeDelta = 0;
    let pointsCost = 0;
    let message = '';

    switch (action) {
      case 'drink':
        moodDelta = 1;
        vibeDelta = 4;
        pointsCost = 10;
        npc.data.moodTimer = 8;
        message = `${npc.data.name} loved the drink! +4 Vibe`;
        break;
      case 'joke':
        moodDelta = Math.random() > 0.4 ? 1 : -1;
        vibeDelta = moodDelta > 0 ? 2 : -1;
        pointsCost = 0;
        message = moodDelta > 0 ? `${npc.data.name} laughed! +2 Vibe` : `${npc.data.name} didn't get it...`;
        break;
      case 'taxi':
        moodDelta = 2;
        vibeDelta = 8;
        pointsCost = 5;
        npc.data.target = { x: 0, z: 16 };
        message = `Taxi called for ${npc.data.name}! +8 Vibe`;
        break;
      case 'hype':
        moodDelta = 2;
        vibeDelta = 5;
        pointsCost = 0;
        npc.data.moodTimer = 10;
        message = `${npc.data.name} is hyped!`;
        break;
    }

    const newIdx = Math.min(moodOrder.length - 1, Math.max(0, currentIdx + moodDelta));
    npc.data.mood = moodOrder[newIdx];

    return { moodDelta, vibeDelta, pointsCost, message };
  }

  setMission(npcId: string, inMission: boolean, mood?: NPCMood) {
    const npc = this.npcs.find(n => n.data.id === npcId);
    if (!npc) return;
    npc.data.isInMission = inMission;
    if (mood) npc.data.mood = mood;
  }

  getNPCData(id: string): NPCData | undefined {
    return this.npcs.find(n => n.data.id === id)?.data;
  }

  getAllNPCsInRange(pos: THREE.Vector3, range: number): NPCObject[] {
    return this.npcs.filter(npc => {
      const dx = npc.data.position.x - pos.x;
      const dz = npc.data.position.z - pos.z;
      return Math.sqrt(dx * dx + dz * dz) < range;
    });
  }

  exciteAll(pos: THREE.Vector3, range: number) {
    this.getAllNPCsInRange(pos, range).forEach(npc => {
      npc.data.mood = 'excited';
      npc.data.moodTimer = 12;
    });
  }

  private randomTarget(): { x: number; z: number } {
    return {
      x: WANDER_BOUNDS.minX + Math.random() * (WANDER_BOUNDS.maxX - WANDER_BOUNDS.minX),
      z: WANDER_BOUNDS.minZ + Math.random() * (WANDER_BOUNDS.maxZ - WANDER_BOUNDS.minZ),
    };
  }

  get npcList() {
    return this.npcs.map(n => n.data);
  }
}
