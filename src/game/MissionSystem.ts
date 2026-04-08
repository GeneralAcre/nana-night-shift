import type { MissionData, MissionType, MissionStatus } from '../types/game';
import type { NPCManager } from './NPCManager';
import { BARS } from './World';

const MISSION_INTERVAL = 20;
const MISSION_TIMEOUT = 45;

export class MissionSystem {
  private npcManager: NPCManager;
  private currentMission: MissionData | null = null;
  private cooldown = 8;
  private completedTypes: Set<MissionType> = new Set();
  private missionQueue: MissionType[] = ['matchmaker', 'peacekeeper', 'hypeman'];
  private queueIdx = 0;
  private peacekeeperHelped = false;

  constructor(npcManager: NPCManager) {
    this.npcManager = npcManager;
  }

  update(delta: number, playerNear: boolean, playerOnStage: boolean, neonActive: boolean): {
    mission: MissionData | null;
    completed: boolean;
    failed: boolean;
    reward: number;
    message: string;
  } {
    let completed = false;
    let failed = false;
    let reward = 0;
    let message = '';

    if (this.currentMission) {
      this.currentMission.timeRemaining -= delta;

      if (this.currentMission.timeRemaining <= 0 && this.currentMission.status === 'active') {
        failed = true;
        message = `Mission failed: ${this.currentMission.title}`;
        this.cleanupMission();
        this.currentMission = null;
        this.cooldown = 10;
      }
    } else {
      this.cooldown -= delta;
      if (this.cooldown <= 0) {
        this.spawnNextMission();
        this.cooldown = MISSION_INTERVAL;
      }
    }

    return { mission: this.currentMission, completed, failed, reward, message };
  }

  private spawnNextMission() {
    if (this.queueIdx >= this.missionQueue.length) {
      this.queueIdx = 0;
    }

    const type = this.missionQueue[this.queueIdx];
    this.queueIdx++;

    switch (type) {
      case 'matchmaker': this.spawnMatchmaker(); break;
      case 'peacekeeper': this.spawnPeacekeeper(); break;
      case 'hypeman': this.spawnHypeman(); break;
    }
  }

  private spawnMatchmaker() {
    const npcs = this.npcManager.npcList.filter(n => n.type === 'tourist' && !n.isInMission);
    if (npcs.length === 0) return;

    const target = npcs[Math.floor(Math.random() * npcs.length)];
    this.npcManager.setMission(target.id, true, 'sad');

    this.currentMission = {
      type: 'matchmaker',
      status: 'active',
      title: 'The Matchmaker',
      description: `${target.name} is lost! Check their vibe and guide them to the right bar.`,
      hint: target.preference ? `They look like a ${target.preference.toUpperCase()} fan...` : '',
      targetId: target.id,
      timeRemaining: MISSION_TIMEOUT,
      reward: 20,
    };
  }

  private spawnPeacekeeper() {
    const npcs = this.npcManager.npcList.filter(n => !n.isInMission);
    if (npcs.length < 2) return;

    const n1 = npcs[Math.floor(Math.random() * npcs.length)];
    let n2 = npcs[Math.floor(Math.random() * npcs.length)];
    while (n2.id === n1.id) {
      n2 = npcs[Math.floor(Math.random() * npcs.length)];
    }

    this.npcManager.setMission(n1.id, true, 'angry');
    this.npcManager.setMission(n2.id, true, 'angry');
    this.peacekeeperHelped = false;

    this.currentMission = {
      type: 'peacekeeper',
      status: 'active',
      title: 'The Peacekeeper',
      description: `${n1.name} and ${n2.name} are arguing! Talk to both to calm things down.`,
      hint: 'Approach and interact with each angry person.',
      targetId: n1.id,
      targetId2: n2.id,
      timeRemaining: MISSION_TIMEOUT,
      reward: 25,
    };
  }

  private spawnHypeman() {
    this.currentMission = {
      type: 'hypeman',
      status: 'active',
      title: 'The Hype-Man',
      description: 'Get to the glowing stage in the center and activate NEON MODE!',
      hint: 'Walk to the center stage and press [E] to unleash the vibe!',
      timeRemaining: MISSION_TIMEOUT + 15,
      reward: 30,
    };
  }

  checkInteraction(npcId: string): { completes: boolean; reward: number; message: string } {
    if (!this.currentMission || this.currentMission.status !== 'active') {
      return { completes: false, reward: 0, message: '' };
    }

    const npc = this.npcManager.getNPCData(npcId);
    if (!npc) return { completes: false, reward: 0, message: '' };

    if (this.currentMission.type === 'matchmaker' && npcId === this.currentMission.targetId) {
      this.npcManager.setMission(npcId, false, 'happy');
      const bar = BARS.find(b => b.genre === npc.preference);
      const reward = this.currentMission.reward;
      this.cleanupMission();
      this.currentMission = null;
      this.cooldown = MISSION_INTERVAL;
      return {
        completes: true,
        reward,
        message: `Matched ${npc.name} to ${bar?.name || 'a bar'}! +${reward} Vibe`,
      };
    }

    if (this.currentMission.type === 'peacekeeper') {
      const isT1 = npcId === this.currentMission.targetId;
      const isT2 = npcId === this.currentMission.targetId2;
      if (!isT1 && !isT2) return { completes: false, reward: 0, message: '' };

      this.npcManager.setMission(npcId, false, 'neutral');

      if (this.peacekeeperHelped) {
        const reward = this.currentMission.reward;
        this.cleanupMission();
        this.currentMission = null;
        this.cooldown = MISSION_INTERVAL;
        return { completes: true, reward, message: `Peace restored! Both are calm now. +${reward} Vibe` };
      } else {
        this.peacekeeperHelped = true;
        return { completes: false, reward: 0, message: `${npc.name} calmed down. Now talk to the other one!` };
      }
    }

    return { completes: false, reward: 0, message: '' };
  }

  checkNeonModeOnStage(onStage: boolean): { completes: boolean; reward: number; message: string } {
    if (!this.currentMission || this.currentMission.type !== 'hypeman' || !onStage) {
      return { completes: false, reward: 0, message: '' };
    }
    const reward = this.currentMission.reward;
    this.cleanupMission();
    this.currentMission = null;
    this.cooldown = MISSION_INTERVAL;
    return { completes: true, reward, message: `NEON MODE activated! The plaza is ALIVE! +${reward} Vibe` };
  }

  private cleanupMission() {
    if (!this.currentMission) return;
    if (this.currentMission.targetId) {
      this.npcManager.setMission(this.currentMission.targetId, false);
    }
    if (this.currentMission.targetId2) {
      this.npcManager.setMission(this.currentMission.targetId2, false);
    }
  }

  get mission() {
    return this.currentMission;
  }
}
