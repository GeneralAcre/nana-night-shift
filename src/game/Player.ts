import * as THREE from 'three';

const SPEED = 7;
const ROTATE_SPEED = 2.2;
const BOUNDS = { minX: -8, maxX: 8, minZ: -16, maxZ: 14 };

export class Player {
  mesh: THREE.Group;
  private body: THREE.Mesh;
  private head: THREE.Mesh;
  private glow: THREE.PointLight;
  private bobTime = 0;

  constructor(scene: THREE.Scene) {
    this.mesh = new THREE.Group();

    this.body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.38, 0.42, 1.4, 10),
      new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: new THREE.Color(0x8888ff), emissiveIntensity: 0.3, roughness: 0.6 })
    );
    this.body.position.y = 0.7;
    this.body.castShadow = true;
    this.mesh.add(this.body);

    this.head = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 12, 12),
      new THREE.MeshStandardMaterial({ color: 0xffe0b2, roughness: 0.8 })
    );
    this.head.position.y = 1.82;
    this.head.castShadow = true;
    this.mesh.add(this.head);

    const hairMat = new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.9 });
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.44, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.5), hairMat);
    hair.position.y = 2.1;
    this.mesh.add(hair);

    const arm1 = new THREE.Mesh(
      new THREE.CylinderGeometry(0.1, 0.1, 0.9, 8),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7 })
    );
    arm1.position.set(0.52, 1.0, 0);
    arm1.rotation.z = 0.3;
    this.mesh.add(arm1);

    const arm2 = arm1.clone();
    arm2.position.set(-0.52, 1.0, 0);
    arm2.rotation.z = -0.3;
    this.mesh.add(arm2);

    this.glow = new THREE.PointLight(0x8888ff, 0.8, 6);
    this.glow.position.y = 1;
    this.mesh.add(this.glow);

    this.mesh.position.set(0, 0, 5);
    scene.add(this.mesh);
  }

  update(keys: Set<string>, delta: number, camera: THREE.Camera) {
    const forward = new THREE.Vector3(-Math.sin(this.mesh.rotation.y), 0, -Math.cos(this.mesh.rotation.y));
    let moved = false;

    if (keys.has('KeyW') || keys.has('ArrowUp')) {
      this.mesh.position.addScaledVector(forward, SPEED * delta);
      moved = true;
    }
    if (keys.has('KeyS') || keys.has('ArrowDown')) {
      this.mesh.position.addScaledVector(forward, -SPEED * 0.6 * delta);
      moved = true;
    }
    if (keys.has('KeyA') || keys.has('ArrowLeft')) {
      this.mesh.rotation.y += ROTATE_SPEED * delta;
    }
    if (keys.has('KeyD') || keys.has('ArrowRight')) {
      this.mesh.rotation.y -= ROTATE_SPEED * delta;
    }

    this.mesh.position.x = THREE.MathUtils.clamp(this.mesh.position.x, BOUNDS.minX, BOUNDS.maxX);
    this.mesh.position.z = THREE.MathUtils.clamp(this.mesh.position.z, BOUNDS.minZ, BOUNDS.maxZ);

    if (moved) {
      this.bobTime += delta * 8;
      this.mesh.position.y = Math.abs(Math.sin(this.bobTime)) * 0.08;
    } else {
      this.bobTime = 0;
      this.mesh.position.y = THREE.MathUtils.lerp(this.mesh.position.y, 0, delta * 10);
    }

    this.updateCamera(camera, delta);
  }

  private updateCamera(camera: THREE.Camera, delta: number) {
    const dist = 13;
    const height = 9;
    const angle = this.mesh.rotation.y;

    const idealPos = new THREE.Vector3(
      this.mesh.position.x + Math.sin(angle) * dist,
      this.mesh.position.y + height,
      this.mesh.position.z + Math.cos(angle) * dist,
    );

    camera.position.lerp(idealPos, delta * 5);

    const lookTarget = new THREE.Vector3(
      this.mesh.position.x,
      this.mesh.position.y + 1.5,
      this.mesh.position.z,
    );
    (camera as THREE.PerspectiveCamera).lookAt(lookTarget);
  }

  setNeonMode(active: boolean) {
    (this.body.material as THREE.MeshStandardMaterial).emissive.set(active ? 0x00FFFF : 0x8888ff);
    (this.body.material as THREE.MeshStandardMaterial).emissiveIntensity = active ? 1.5 : 0.3;
    this.glow.color.set(active ? 0x00FFFF : 0x8888ff);
    this.glow.intensity = active ? 3 : 0.8;
    this.glow.distance = active ? 14 : 6;
  }

  get position() {
    return this.mesh.position;
  }

  isNearCenter() {
    const dist = Math.sqrt(this.mesh.position.x ** 2 + this.mesh.position.z ** 2);
    return dist < 4;
  }
}
