/* CORE: Three.js renderer */
SYM.createRenderer = function (canvas) {
  var rd;
  try {
    rd = new THREE.WebGLRenderer({
      canvas: canvas,
      antialias: true,
      alpha: true,
    });
  } catch (e) {
    return null;
  }
  rd.setPixelRatio(Math.min(devicePixelRatio, 2));
  rd.outputEncoding = THREE.sRGBEncoding;
  rd.toneMapping = THREE.ACESFilmicToneMapping;
  rd.toneMappingExposure = 1.05;
  rd.shadowMap.enabled = true;
  rd.shadowMap.type = THREE.PCFSoftShadowMap;
  return rd;
};
