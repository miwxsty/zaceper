// Типы поездов: скорость (ед/сек), редкость (вес), цвет, название
export const TRAIN_TYPES = [
  { id: 'sapsan',    name: 'Сапсан',   speed: 32, weight: 5,  color: 0xdfe9f5, accent: 0x1f5fbf },
  { id: 'lastochka', name: 'Ласточка', speed: 24, weight: 15, color: 0xc9ccd1, accent: 0xd6332e },
  { id: 'ed2t',      name: 'ЭД2Т',     speed: 17, weight: 30, color: 0x2f6fb0, accent: 0x9fb6cc },
  { id: 'pass',      name: 'Пасс.',    speed: 11, weight: 30, color: 0x3f8a4a, accent: 0xd9c66b },
  { id: 'cargo',     name: 'Товарный', speed: 7,  weight: 20, color: 0x6b4a2f, accent: 0x8a7a5a },
];

export function pickTrainType() {
  const total = TRAIN_TYPES.reduce((s, t) => s + t.weight, 0);
  let r = Math.random() * total;
  for (const t of TRAIN_TYPES) {
    r -= t.weight;
    if (r <= 0) return t;
  }
  return TRAIN_TYPES[TRAIN_TYPES.length - 1];
}

// Модель поезда из коробок
export function buildTrain(THREE, type) {
  const group = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: type.color, roughness: 0.6, metalness: 0.3 });
  const accentMat = new THREE.MeshStandardMaterial({ color: type.accent, roughness: 0.5 });

  const carCount = 4;
  const carLen = 6, carW = 2.4, carH = 2.6, gap = 0.4;

  for (let i = 0; i < carCount; i++) {
    const car = new THREE.Mesh(new THREE.BoxGeometry(carW, carH, carLen), bodyMat);
    car.position.z = -i * (carLen + gap);
    group.add(car);

    // Полоса-акцент
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(carW + 0.02, 0.35, carLen * 0.9), accentMat);
    stripe.position.set(0, -0.4, car.position.z);
    group.add(stripe);

    // Окна
    const winMat = new THREE.MeshStandardMaterial({
      color: 0x111820, emissive: 0x223344, emissiveIntensity: 0.6,
    });
    for (let w = -1; w <= 1; w++) {
      const win = new THREE.Mesh(new THREE.BoxGeometry(carW + 0.03, 0.6, 0.9), winMat);
      win.position.set(0, 0.4, car.position.z + w * 1.6);
      group.add(win);
    }
  }

  return group;
}

// Длина поезда (для позиционирования игрока сзади)
export const TRAIN_LENGTH = 4 * (6 + 0.4); // 4 вагона + зазоры = 25.6