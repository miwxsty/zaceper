import * as THREE from './lib/three.module.js';
import { buildWorld, STATIONS } from './world.js';
import { buildPlayer } from './player.js';
import { initInput, input } from './input.js';
import { Game } from './game.js';

const canvas = document.getElementById('game');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b0f1a);
scene.fog = new THREE.Fog(0x0b0f1a, 40, 160);

scene.add(new THREE.HemisphereLight(0x88aaff, 0x222244, 0.8));
const dir = new THREE.DirectionalLight(0xffffff, 1.0);
dir.position.set(20, 40, 10);
scene.add(dir);

const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 500);
camera.position.set(0, 9, 14);

buildWorld(THREE, scene);

const player = buildPlayer(THREE);
player.position.set(STATIONS[0].x, 1.2, STATIONS[0].z + 3);
scene.add(player);

const game = new Game(THREE, scene);
game.setPlayer(player);
game._spawnTrain();
game._spawnTrain();

initInput();

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

function updateCamera(dt) {
  const p = player.position;
  const yaw = player.rotation.y;
  const dist = 10;
  const height = 6;
  const targetX = p.x - Math.sin(yaw) * dist;
  const targetZ = p.z - Math.cos(yaw) * dist;
  const targetY = p.y + height;

  camera.position.x += (targetX - camera.position.x) * 0.1;
  camera.position.y += (targetY - camera.position.y) * 0.1;
  camera.position.z += (targetZ - camera.position.z) * 0.1;

  camera.lookAt(
    p.x + Math.sin(yaw) * 2,
    p.y + 1.2,
    p.z + Math.cos(yaw) * 2
  );
}

let last = performance.now();
function loop(now) {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;

  // Прыжок / слезть
  if (input.jumpPressed) {
    input.jumpPressed = false;
    game.jump();
  }

  // Смена зацепа
  if (input.grabCycle) {
    input.grabCycle = false;
    game.switchGrab();
  }

  // Ходьба (только на платформе / в воздухе, не на поезде)
  if (!game.playerRiding && !game.jumping) {
    let dx = 0, dz = 0;
    if (input.left)  dx -= 1;
    if (input.right) dx += 1;
    if (input.up)    dz -= 1;
    if (input.down)  dz += 1;

    if (dx !== 0 && dz !== 0) {
      const len = Math.hypot(dx, dz);
      dx /= len; dz /= len;
    }

    const SPEED = 6;
    player.position.x += dx * SPEED * dt;
    player.position.z += dz * SPEED * dt;

    if (dx !== 0 || dz !== 0) {
      const targetAngle = Math.atan2(dx, dz);
      let diff = targetAngle - player.rotation.y;
      while (diff > Math.PI)  diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      player.rotation.y += diff * Math.min(1, dt * 12);
    }
  }

  game.update(dt);
  updateCamera(dt);

  renderer.render(scene, camera);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);