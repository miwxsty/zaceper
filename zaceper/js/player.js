export function buildPlayer(THREE) {
  const group = new THREE.Group();

  const skin  = new THREE.MeshStandardMaterial({ color: 0xd9a37a, roughness: 0.8 });
  const cloth = new THREE.MeshStandardMaterial({ color: 0x2a3a55, roughness: 0.9 });
  const pants = new THREE.MeshStandardMaterial({ color: 0x1a2230, roughness: 0.9 });
  const shoe  = new THREE.MeshStandardMaterial({ color: 0x101010, roughness: 1.0 });

  // Торс
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.75, 0.32), cloth);
  torso.position.y = 0.95;
  group.add(torso);

  // Голова
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.32), skin);
  head.position.y = 1.5;
  group.add(head);

  // Шапка
  const hat = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.14, 0.36),
    new THREE.MeshStandardMaterial({ color: 0x111111 })
  );
  hat.position.y = 1.68;
  group.add(hat);

  // Руки (подняты вверх — держится за поручень)
  const armGeo = new THREE.BoxGeometry(0.16, 0.6, 0.16);
  const armL = new THREE.Mesh(armGeo, cloth);
  armL.position.set(-0.35, 1.25, 0);
  armL.rotation.z = 0.15;
  group.add(armL);

  const armR = new THREE.Mesh(armGeo, cloth);
  armR.position.set(0.35, 1.25, 0);
  armR.rotation.z = -0.15;
  group.add(armR);

  // Ноги
  const legGeo = new THREE.BoxGeometry(0.2, 0.7, 0.2);
  const legL = new THREE.Mesh(legGeo, pants);
  legL.position.set(-0.15, 0.35, 0);
  group.add(legL);

  const legR = new THREE.Mesh(legGeo, pants);
  legR.position.set(0.15, 0.35, 0);
  group.add(legR);

  // Ботинки
  const shoeGeo = new THREE.BoxGeometry(0.22, 0.14, 0.32);
  const shoeL = new THREE.Mesh(shoeGeo, shoe);
  shoeL.position.set(-0.15, 0.07, 0.05);
  group.add(shoeL);

  const shoeR = new THREE.Mesh(shoeGeo, shoe);
  shoeR.position.set(0.15, 0.07, 0.05);
  group.add(shoeR);

  return group;
}