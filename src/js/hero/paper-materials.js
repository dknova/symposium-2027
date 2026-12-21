/* HERO: paper material */
SYM.paperMaterial = function (i) {
  return new THREE.MeshStandardMaterial({
    map: SYM.paperTex(i),
    side: THREE.DoubleSide,
    roughness: 0.88,
    metalness: 0,
    bumpMap: SYM.grain,
    bumpScale: 0.12,
  });
};
