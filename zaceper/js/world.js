// 6 станций по углам и серединам сторон прямоугольника
export const STATIONS = [
  { id: 0, name: 'Северная',  x:   0, z:    0 },
  { id: 1, name: 'Восточная', x:  40, z:  -60 },
  { id: 2, name: 'Центр',     x:  40, z: -140 },
  { id: 3, name: 'Южная',     x:   0, z: -240 },
  { id: 4, name: 'Западная',  x: -40, z: -140 },
  { id: 5, name: 'Парковая',  x: -40, z:  -60 },
];

// 2 линии — обе кольцевые (просто смещены по нормали)
export const LINES = [
  { id: 1, name: 'Линия 1', color: 0x2f6fb0, stations: [0, 1, 2, 3, 4, 5], offset: -2.5 },
  { id: 2, name: 'Линия 2', color: 0xd6332e, stations: [0, 1, 2, 3, 4, 5], offset:  2.5 },
];

function routePoints(line) {
  return line.stations.map((sid) => {
    const st = STATIONS[sid];
    return { x: st.x + line.offset, z: st.z };
  });
}

export function buildWorld(THREE, scene) {
  // --- Земля ---
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(200, 400),
    new THREE.MeshStandardMaterial({ color: 0x141a22 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, 0, -120);
  scene.add(ground);

  // --- Рельсы по периметру ---
  const railMat = new THREE.MeshStandardMaterial({
    color: 0x3a4656, metalness: 0.7, roughness: 0.4,
  });
  const sleeperMat = new THREE.MeshStandardMaterial({ color: 0x2a2f38, roughness: 0.9 });

  LINES.forEach((line) => {
    const pts = routePoints(line);
    const loop = [...pts, pts[0]];

    for (let i = 0; i < loop.length - 1; i++) {
      const a = loop[i];
      const b = loop[i + 1];
      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const len = Math.hypot(dx, dz);
      const angle = Math.atan2(dx, dz);
      const midX = (a.x + b.x) / 2;
      const midZ = (a.z + b.z) / 2;

      for (const side of [-0.7, 0.7]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, len), railMat);
        const nx = Math.cos(angle) * side;
        const nz = -Math.sin(angle) * side;
        rail.position.set(midX + nx, 0.1, midZ + nz);
        rail.rotation.y = angle;
        scene.add(rail);
      }

      const step = 2.5;
      const count = Math.floor(len / step);
      for (let s = 0; s < count; s++) {
        const t = s / count;
        const sx = a.x + dx * t;
        const sz = a.z + dz * t;
        const sleeper = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.08, 0.35), sleeperMat);
        sleeper.position.set(sx, 0.06, sz);
        sleeper.rotation.y = angle;
        scene.add(sleeper);
      }
    }
  });

  // --- Платформы ---
  STATIONS.forEach((st) => {
    const platform = new THREE.Mesh(
      new THREE.BoxGeometry(14, 0.4, 6),
      new THREE.MeshStandardMaterial({ color: 0x2a3340 })
    );
    platform.position.set(st.x, 0.2, st.z);
    scene.add(platform);

    LINES.forEach((line) => {
      const pillar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.15, 0.15, 3, 8),
        new THREE.MeshStandardMaterial({
          color: line.color, emissive: line.color, emissiveIntensity: 0.8,
        })
      );
      pillar.position.set(st.x + line.offset + 2.2, 1.5, st.z);
      scene.add(pillar);
    });
  });
}

export function getRoute(line) {
  const pts = routePoints(line);
  return [...pts, pts[0]];
}