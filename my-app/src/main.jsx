import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

// Scene
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x222222);

// Camera
const camera = new THREE.PerspectiveCamera(75, window.innerWidth/window.innerHeight, 0.1, 1000);
camera.position.set(5, 5, 5);

// Renderer
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// Orbit Controls (camera)
const orbit = new OrbitControls(camera, renderer.domElement);
orbit.enableDamping = true;

// Grid
scene.add(new THREE.GridHelper(20, 20));

// Light
const light = new THREE.DirectionalLight(0xffffff, 1);
light.position.set(5, 10, 5);
scene.add(light);

// Cube
const cube = new THREE.Mesh(
  new THREE.BoxGeometry(),
  new THREE.MeshStandardMaterial({ color: 0x00ff00 })
);
cube.position.y = 0.5;
scene.add(cube);

// Raycaster
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();
const plane = new THREE.Plane(new THREE.Vector3(0,1,0), 0);
const intersection = new THREE.Vector3();

let isDragging = false;
let isRotating = false;

const gridSize = 1;

// Mouse down
window.addEventListener('pointerdown', (event) => {
  mouse.x = (event.clientX / window.innerWidth)*2 - 1;
  mouse.y = -(event.clientY / window.innerHeight)*2 + 1;

  raycaster.setFromCamera(mouse, camera);
  const hits = raycaster.intersectObject(cube);

  if (hits.length > 0) {
    if (event.button === 0) { // left click
      isDragging = true;
    }
    if (event.button === 2) { // right click
      isRotating = true;
    }
    orbit.enabled = false;
  }
});

// Mouse up
window.addEventListener('pointerup', () => {
  isDragging = false;
  isRotating = false;
  orbit.enabled = true;
});

// Disable context menu (right click)
window.addEventListener('contextmenu', e => e.preventDefault());

// Mouse move
window.addEventListener('pointermove', (event) => {
  mouse.x = (event.clientX / window.innerWidth)*2 - 1;
  mouse.y = -(event.clientY / window.innerHeight)*2 + 1;

  raycaster.setFromCamera(mouse, camera);

  if (isDragging) {
    if (raycaster.ray.intersectPlane(plane, intersection)) {
      cube.position.x = Math.round(intersection.x / gridSize) * gridSize;
      cube.position.z = Math.round(intersection.z / gridSize) * gridSize;
    }
  }

  if (isRotating) {
    cube.rotation.y += 0.02;
  }
});

// Resize
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth/window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Animate
function animate() {
  orbit.update();
  renderer.render(scene, camera);
}
renderer.setAnimationLoop(animate);