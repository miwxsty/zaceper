import { pickTrainType, buildTrain, TRAIN_LENGTH } from './trains.js';
import { STATIONS, LINES, getRoute } from './world.js';

export class Game {
  constructor(THREE, scene) {
    this.THREE = THREE;
    this.scene = scene;
    this.time = 0;
    this.score = 0;

    this.trains = [];
    this.spawnTimer = 0;
    this.spawnInterval = 5;
    this.maxTrains = 2;

    this.player = null;
    this.playerRiding = null;
    this.currentStation = STATIONS[0];

    this.jumping = false;
    this.jumpStartY = 0;
    this.jumpTargetTrain = null;
    this.jumpTimer = 0;
    this._jumpTo = null;

    this.grabPoint = 'back'; // 'back' | 'top' | 'front'
  }

  setPlayer(player) {
    this.player = player;
    this.player.position.set(STATIONS[0].x, 1.2, STATIONS[0].z + 3);
    this.player.rotation.y = Math.PI;
  }

  _spawnTrain() {
    const type = pickTrainType();
    const mesh = buildTrain(this.THREE, type);
    const line = LINES[Math.floor(Math.random() * LINES.length)];
    const route = getRoute(line);

    const train = {
      mesh, type, line, route,
      segIdx: 0, segT: 0,
      speed: type.speed,
      x: route[0].x, z: route[0].z,
    };

    const start = route[0];
    mesh.position.set(start.x, 1.6, start.z);
    mesh.rotation.y = Math.atan2(route[1].x - start.x, route[1].z - start.z);
    this.scene.add(mesh);
    this.trains.push(train);
  }

  _removeTrain(train) {
    this.scene.remove(train.mesh);
    train.mesh.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
    const idx = this.trains.indexOf(train);
    if (idx >= 0) this.trains.splice(idx, 1);
    if (this.playerRiding === train) this.playerRiding = null;
  }

  _collideTrains() {
    for (let i = 0; i < this.trains.length; i++) {
      for (let j = i + 1; j < this.trains.length; j++) {
        const a = this.trains[i];
        const b = this.trains[j];
        if (a.line.id !== b.line.id) continue;
        if (a.type.id === 'sapsan' || b.type.id === 'sapsan') continue;

        const dist = Math.hypot(a.x - b.x, a.z - b.z);
        if (dist < 3) {
          if (a.segT < b.segT) a.speed = Math.min(a.speed, b.speed * 0.5);
          else                  b.speed = Math.min(b.speed, a.speed * 0.5);
        }
      }
    }
  }

  // --- Прыжок / слезть с поезда ---
  // Прыжок / попытка зацепиться
  jump() {
    if (!this.player || this.jumping) return;

    // Если уже на поезде — пытаемся слезть на платформу
    if (this.playerRiding) {
      const tr = this.playerRiding;
      let nearestStation = null;
      let nearestDist = 999;
      for (const st of STATIONS) {
        const d = Math.hypot(st.x - tr.x, st.z - tr.z);
        if (d < nearestDist) { nearestDist = d; nearestStation = st; }
      }

      if (nearestStation && nearestDist < 15) {
        // Спрыгиваем на платформу
        this.jumping = true;
        this.jumpTimer = 0.6;
        this.jumpStartY = this.player.position.y;
        this.jumpTargetTrain = null;
        this._jumpTo = { x: nearestStation.x, z: nearestStation.z + 3, y: 1.2 };
        this.playerRiding = null;
        return;
      }

      // Иначе — отцепляемся и падаем
      this.playerRiding = null;
      this.jumping = true;
      this.jumpTimer = 0.5;
      this.jumpStartY = this.player.position.y;
      this.jumpTargetTrain = null;
      this._jumpTo = null;
      return;
    }

    // --- Мы НЕ на поезде: пытаемся зацепиться за ближайший ---
    let best = null;
    let bestDist = 999;
    for (const t of this.trains) {
      const d = Math.hypot(t.x - this.player.position.x, t.z - this.player.position.z);
      if (d < bestDist) { bestDist = d; best = t; }
    }

    if (best && bestDist < 12) {
      // Поезд рядом — цепляемся!
      this.playerRiding = best;
      this.jumping = false;
      this.grabPoint = 'back';
      this._attachPlayerToTrain();
    } else {
      // Поезда рядом нет — просто прыжок на месте
      this.jumping = true;
      this.jumpTimer = 0.4;
      this.jumpStartY = this.player.position.y;
      this.jumpTargetTrain = null;
      this._jumpTo = null;
    }
  }

  // --- Смена зацепа ---
  switchGrab() {
    const order = ['back', 'top', 'front'];
    const idx = order.indexOf(this.grabPoint);
    this.grabPoint = order[(idx + 1) % order.length];
  }

  update(dt) {
    this.time += dt;

    this.spawnTimer += dt;
    if (this.spawnTimer >= this.spawnInterval) {
      this.spawnTimer = 0;
      if (this.trains.length < this.maxTrains) this._spawnTrain();
    }

    for (const tr of this.trains) {
      const a = tr.route[tr.segIdx];
      const b = tr.route[(tr.segIdx + 1) % tr.route.length];
      const segLen = Math.hypot(b.x - a.x, b.z - a.z);

      const nextT = tr.segT + (tr.speed * dt) / segLen;
      if (nextT >= 1) {
        tr.segT = 0;
        tr.segIdx = (tr.segIdx + 1) % (tr.route.length - 1);
        this.score += 10;
      } else {
        tr.segT = nextT;
      }

      const t = tr.segT;
      tr.x = a.x + (b.x - a.x) * t;
      tr.z = a.z + (b.z - a.z) * t;
      tr.mesh.position.set(tr.x, 1.6, tr.z);
      tr.mesh.rotation.y = Math.atan2(b.x - a.x, b.z - a.z);
    }

    this._collideTrains();

    if (this.player) {
      if (this.jumping) {
        this._updateJump(dt);
      } else if (this.playerRiding) {
        this._attachPlayerToTrain();
      }
    }
  }

  _updateJump(dt) {
    this.jumpTimer -= dt;
    const progress = 1 - this.jumpTimer / 0.7;
    this.player.position.y = this.jumpStartY + Math.sin(progress * Math.PI) * 4;

    if (this._jumpTo) {
      this.player.position.x += (this._jumpTo.x - this.player.position.x) * 0.15;
      this.player.position.z += (this._jumpTo.z - this.player.position.z) * 0.15;
    } else if (this.jumpTargetTrain) {
      const tt = this.jumpTargetTrain;
      const yaw = tt.mesh.rotation.y;
      const tx = tt.x - Math.sin(yaw) * (TRAIN_LENGTH + 0.5);
      const tz = tt.z - Math.cos(yaw) * (TRAIN_LENGTH + 0.5);
      this.player.position.x += (tx - this.player.position.x) * 0.15;
      this.player.position.z += (tz - this.player.position.z) * 0.15;
      this.player.rotation.y = yaw;
    }

    if (this.jumpTimer <= 0) {
      this.jumping = false;
      if (this._jumpTo) {
        this.player.position.set(this._jumpTo.x, this._jumpTo.y, this._jumpTo.z);
        this._jumpTo = null;
      } else if (this.jumpTargetTrain) {
        this.playerRiding = this.jumpTargetTrain;
        this.jumpTargetTrain = null;
      } else {
        this.player.position.y = 1.2;
      }
    }
  }

  _attachPlayerToTrain() {
    const tr = this.playerRiding;
    const yaw = tr.mesh.rotation.y;
    let ox, oy, oz;

    switch (this.grabPoint) {
      case 'back':
        ox = -Math.sin(yaw) * (TRAIN_LENGTH + 0.5);
        oz = -Math.cos(yaw) * (TRAIN_LENGTH + 0.5);
        oy = 1.0;
        break;
      case 'front':
        ox = Math.sin(yaw) * 3;
        oz = Math.cos(yaw) * 3;
        oy = 1.0;
        break;
      case 'top':
        ox = 0; oz = 0; oy = 3.2;
        break;
      default:
        ox = oz = 0; oy = 1.0;
    }

    this.player.position.set(tr.x + ox, oy, tr.z + oz);
    this.player.rotation.y = yaw;
  }

  getHud() {
    if (!this.playerRiding) {
      return {
        station: this.currentStation.name,
        train: '—', speed: 0, score: this.score, line: '—', grab: '—',
      };
    }
    const tr = this.playerRiding;
    const nextStation = STATIONS[tr.line.stations[(tr.segIdx + 1) % tr.line.stations.length]];
    return {
      station: nextStation.name,
      train: tr.type.name,
      speed: Math.round(tr.speed * 3.6),
      score: this.score,
      line: tr.line.name,
      grab: this.grabPoint,
    };
  }
}