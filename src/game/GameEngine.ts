import * as THREE from 'three';
import type { GameStateData } from '../types/game';
import { World } from './World';
import { Player } from './Player';
import { NPCManager } from './NPCManager';
import { MissionSystem } from './MissionSystem';

const VIBE_DECAY = 0.8;
const NEON_DURATION = 10;
const NEON_COOLDOWN_MAX = 25;
const SOCIAL_REGEN = 1.5;
const SOCIAL_MAX = 100;

export class GameEngine {
  private mount: HTMLElement;
  private onStateUpdate: (state: GameStateData) => void;

  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private clock!: THREE.Clock;

  private world!: World;
  private player!: Player;
  private npcManager!: NPCManager;
  private missions!: MissionSystem;

  private keys = new Set<string>();
  private animId = 0;

  private state: GameStateData = {
    vibe: 50,
    socialPoints: 40,
    score: 0,
    currentMission: null,
    completedMissions: [],
    neonMode: false,
    neonModeCooldown: 0,
    nearbyNPCId: null,
    nearbyNPCName: null,
    nearbyNPCMood: null,
    nearbyNPCType: null,
    interactionOpen: false,
    message: null,
    messageTimer: 0,
    gameTime: 0,
  };

  private neonTimer = 0;

  constructor(mount: HTMLElement, onStateUpdate: (state: GameStateData) => void) {
    this.mount = mount;
    this.onStateUpdate = onStateUpdate;
    this.init();
  }

  private init() {
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(this.mount.clientWidth, this.mount.clientHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.0;
    this.mount.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(60, this.mount.clientWidth / this.mount.clientHeight, 0.1, 300);
    this.camera.position.set(0, 10, 20);
    this.clock = new THREE.Clock();

    this.world = new World(this.scene);
    this.player = new Player(this.scene);
    this.npcManager = new NPCManager(this.scene);
    this.missions = new MissionSystem(this.npcManager);

    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('resize', this.onResize);
  }

  start() {
    this.loop();
  }

  private loop = () => {
    this.animId = requestAnimationFrame(this.loop);
    const delta = Math.min(this.clock.getDelta(), 0.05);

    this.state.gameTime += delta;
    this.updateVibe(delta);
    this.updateSocial(delta);
    this.updateNeonMode(delta);
    this.updateMessage(delta);

    this.player.update(this.keys, delta, this.camera);
    this.npcManager.update(delta, this.player.position);

    const nearby = this.npcManager.getNearby(this.player.position);
    this.state.nearbyNPCId = nearby?.data.id ?? null;
    this.state.nearbyNPCName = nearby?.data.name ?? null;
    this.state.nearbyNPCMood = nearby?.data.mood ?? null;
    this.state.nearbyNPCType = nearby?.data.type ?? null;

    if (!nearby) this.state.interactionOpen = false;

    const onStage = this.player.isNearCenter();
    const { mission, failed, message: mMsg } = this.missions.update(delta, !!nearby, onStage, this.state.neonMode);
    this.state.currentMission = mission;

    if (failed) {
      this.state.vibe = Math.max(0, this.state.vibe - 10);
      this.showMessage(mMsg);
    }

    if (this.state.neonMode) {
      this.world.pulseNeonMode(1.5);
    }

    this.renderer.render(this.scene, this.camera);
    this.onStateUpdate({ ...this.state });
  };

  private updateVibe(delta: number) {
    this.state.vibe = Math.max(0, this.state.vibe - VIBE_DECAY * delta);
    this.state.vibe = Math.min(100, this.state.vibe);
  }

  private updateSocial(delta: number) {
    if (this.state.socialPoints < SOCIAL_MAX) {
      this.state.socialPoints = Math.min(SOCIAL_MAX, this.state.socialPoints + SOCIAL_REGEN * delta);
    }
  }

  private updateNeonMode(delta: number) {
    if (this.state.neonMode) {
      this.neonTimer -= delta;
      if (this.neonTimer <= 0) {
        this.state.neonMode = false;
        this.player.setNeonMode(false);
        this.world.resetNeonMode();
        this.state.neonModeCooldown = NEON_COOLDOWN_MAX;
      }
    } else if (this.state.neonModeCooldown > 0) {
      this.state.neonModeCooldown = Math.max(0, this.state.neonModeCooldown - delta);
    }
  }

  private updateMessage(delta: number) {
    if (this.state.messageTimer > 0) {
      this.state.messageTimer -= delta;
      if (this.state.messageTimer <= 0) {
        this.state.message = null;
      }
    }
  }

  private onKeyDown = (e: KeyboardEvent) => {
    this.keys.add(e.code);

    if (e.code === 'KeyE' || e.code === 'Space') {
      if (this.state.interactionOpen) {
        this.state.interactionOpen = false;
        return;
      }
      if (this.state.nearbyNPCId) {
        this.state.interactionOpen = true;
        this.onStateUpdate({ ...this.state });
        return;
      }
      if (this.player.isNearCenter() && !this.state.neonMode && this.state.neonModeCooldown === 0) {
        this.activateNeonMode();
      }
    }

    if (e.code === 'Escape') {
      this.state.interactionOpen = false;
    }
  };

  private onKeyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.code);
  };

  private onResize = () => {
    const w = this.mount.clientWidth;
    const h = this.mount.clientHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  activateNeonMode() {
    if (this.state.neonMode || this.state.neonModeCooldown > 0) return;
    this.state.neonMode = true;
    this.neonTimer = NEON_DURATION;
    this.player.setNeonMode(true);
    this.npcManager.exciteAll(this.player.position, 20);
    this.addVibe(20);
    this.addScore(15);
    this.showMessage('NEON MODE ACTIVATED! The plaza is lit!');

    const missionResult = this.missions.checkNeonModeOnStage(this.player.isNearCenter());
    if (missionResult.completes) {
      this.addVibe(missionResult.reward);
      this.addScore(missionResult.reward * 2);
      this.showMessage(missionResult.message);
    }
  }

  handleInteraction(action: 'drink' | 'joke' | 'taxi' | 'hype') {
    const npcId = this.state.nearbyNPCId;
    if (!npcId) return;

    const result = this.npcManager.interact(npcId, action);

    if (result.pointsCost > this.state.socialPoints && result.pointsCost > 0) {
      this.showMessage("Not enough Social Points!");
      return;
    }

    this.state.socialPoints = Math.max(0, this.state.socialPoints - result.pointsCost);
    this.addVibe(result.vibeDelta);
    this.addScore(result.vibeDelta * 2);
    this.showMessage(result.message);

    const missionResult = this.missions.checkInteraction(npcId);
    if (missionResult.completes) {
      this.addVibe(missionResult.reward);
      this.addScore(missionResult.reward * 3);
      this.showMessage(missionResult.message);
    }

    this.state.interactionOpen = false;
    this.onStateUpdate({ ...this.state });
  }

  private addVibe(amount: number) {
    this.state.vibe = Math.min(100, Math.max(0, this.state.vibe + amount));
  }

  private addScore(amount: number) {
    this.state.score += Math.round(amount);
  }

  private showMessage(msg: string) {
    this.state.message = msg;
    this.state.messageTimer = 3.5;
  }

  dispose() {
    cancelAnimationFrame(this.animId);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('resize', this.onResize);
    this.renderer.dispose();
    if (this.mount.contains(this.renderer.domElement)) {
      this.mount.removeChild(this.renderer.domElement);
    }
  }
}
