import * as THREE from
'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

import { OrbitControls } from
'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/controls/OrbitControls.js';

// Scene
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x000000);

// Camera
const camera = new THREE.PerspectiveCamera(
  45,
  innerWidth / innerHeight,
  0.1,
  100
);

camera.position.set(0, 1.5, 9);

// Renderer
const renderer = new THREE.WebGLRenderer({
  antialias: true
});

renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(
  Math.min(devicePixelRatio, 1.5)
);

document.getElementById('scene')
  .appendChild(renderer.domElement);

// Controls
const controls = new OrbitControls(
  camera,
  renderer.domElement
);

controls.enableDamping = true;
controls.autoRotate = true;
controls.autoRotateSpeed = 0.5;
controls.minDistance = 4;
controls.maxDistance = 16;

// Lights
scene.add(new THREE.AmbientLight(0xffffff, 1.1));

const pinkLight = new THREE.PointLight(
  0xff55b5, 100, 30
);

pinkLight.position.set(3, 4, 5);
scene.add(pinkLight);

// Flower group
const flower = new THREE.Group();
scene.add(flower);

// Make curved 3D petal geometry
function makePetal() {
  const vertices = [];
  const indices = [];
  const uSteps = 32;
  const vSteps = 32;

  for (let i = 0; i <= uSteps; i++) {
    const u = i / uSteps;

    for (let j = 0; j <= vSteps; j++) {
      const v = (j / vSteps) * 2 - 1;

      const width =
        0.65 * Math.sin(Math.PI * u) *
        Math.sqrt(1 - v * v);

      const x = u * 2.2;
      const y = width * v;
      const z = 0.65 * Math.sin(Math.PI * u)
        + 0.2 * v * v;

      vertices.push(x, y, z);
    }
  }

  for (let i = 0; i < uSteps; i++) {
    for (let j = 0; j < vSteps; j++) {
      const a = i * (vSteps + 1) + j;
      const b = a + vSteps + 1;

      indices.push(a, b, a + 1);
      indices.push(b, b + 1, a + 1);
    }
  }

  const geometry = new THREE.BufferGeometry();

  geometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(vertices, 3)
  );

  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  return geometry;
}

// Make petal text texture
function makeTextTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;

  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#f7a4ce';
  ctx.fillRect(0, 0, 1024, 512);

  const words = [
    'I LOVE YOU',
    'TE AMO',
    'JE T’AIME',
    '愛してる',
    '사랑해',
    'TI AMO',
    'ICH LIEBE DICH',
    'EU TE AMO',
    'मैं तुमसे प्यार करता हूँ'
  ];

  ctx.font = 'bold 20px Arial';
  ctx.fillStyle = '#68113e';

  for (let y = 15; y < 512; y += 27) {
    for (let x = 5; x < 1024; x += 115) {
      ctx.fillText(
        words[Math.floor(Math.random() * words.length)],
        x, y
      );
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  return texture;
}

// Build flower petals
const petalGeometry = makePetal();
const petalTexture = makeTextTexture();

for (let layer = 0; layer < 3; layer++) {
  const count = 14;

  for (let i = 0; i < count; i++) {
    const material = new THREE.MeshStandardMaterial({
      map: petalTexture,
      side: THREE.DoubleSide,
      roughness: 0.7
    });

    const petal = new THREE.Mesh(
      petalGeometry,
      material
    );

    const angle =
      (i / count) * Math.PI * 2 + layer * 0.18;

    petal.rotation.y = -angle;
    petal.rotation.z = Math.PI / 2;
    petal.rotation.x = layer * 0.12;

    petal.position.set(
      Math.cos(angle) * layer * 0.12,
      0.4 - layer * 0.1,
      Math.sin(angle) * layer * 0.12
    );

    petal.scale.setScalar(1 - layer * 0.13);

    flower.add(petal);
  }
}

// Flower centre
const centre = new THREE.Mesh(
  new THREE.SphereGeometry(0.4, 32, 32),
  new THREE.MeshStandardMaterial({
    color: 0xff70bd,
    emissive: 0x6b1241
  })
);

centre.position.y = 0.4;
flower.add(centre);

// Green stem
const stem = new THREE.Mesh(
  new THREE.CylinderGeometry(0.07, 0.11, 3.5, 24),
  new THREE.MeshStandardMaterial({
    color: 0x238b42
  })
);

stem.position.y = -1.7;
flower.add(stem);

// Leaves
for (let i = 0; i < 2; i++) {
  const leaf = new THREE.Mesh(
    new THREE.SphereGeometry(1, 32, 24),
    new THREE.MeshStandardMaterial({
      color: 0x38b95b,
      side: THREE.DoubleSide
    })
  );

  leaf.scale.set(0.8, 0.12, 0.35);
  leaf.position.set(
    i === 0 ? -0.5 : 0.5,
    -1.1,
    0
  );

  leaf.rotation.z = i === 0 ? 0.5 : -0.5;
  flower.add(leaf);
}

// Animation
function animate() {
  requestAnimationFrame(animate);

  controls.update();
  renderer.render(scene, camera);
}

animate();

// Resize
window.addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();

  renderer.setSize(innerWidth, innerHeight);
});
