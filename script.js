// ===== Scene Setup =====
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x111111);

const camera = new THREE.PerspectiveCamera(75,
  window.innerWidth / window.innerHeight,
  0.1, 1000);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  canvas: document.getElementById('gameCanvas')
});
renderer.setSize(window.innerWidth, window.innerHeight);

// ===== Lighting =====
const ambient = new THREE.AmbientLight(0xffffff, 0.6);
scene.add(ambient);
const dirLight = new THREE.DirectionalLight(0xffffff, 1);
dirLight.position.set(5, 10, 5);
scene.add(dirLight);

// ===== Floor =====
const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(50, 50),
  new THREE.MeshStandardMaterial({ color: 0x222222 })
);
floor.rotation.x = -Math.PI / 2;
scene.add(floor);

// ===== Player =====
let player;
const loader = new THREE.GLTFLoader();
loader.load(
  'assets/models/zombie.glb',
  gltf => {
    player = gltf.scene;
    player.scale.set(0.8, 0.8, 0.8);
    player.position.set(0, 0, 0);
    scene.add(player);
  }
);

// ===== Enemies =====
let enemies = [];

function spawnEnemies(count) {
  enemies.forEach(e => scene.remove(e));
  enemies = [];
  for (let i = 0; i < count; i++) {
    loader.load('assets/models/zombie.glb',
      gltf => {
        const m = gltf.scene.clone();
        m.scale.set(0.8,0.8,0.8);
        m.position.set(Math.random()*20-10, 0, Math.random()*20-10);
        scene.add(m);
        enemies.push(m);
    });
  }
}

camera.position.set(0, 10, 15);
camera.lookAt(0, 0, 0);

// ===== Game Variables =====
let level = 1;
let score = 0;
let health = 3;
let shield = false;
let jumpBoost = false;
let doublePoints = false;

const keys = {};

// ===== Controls =====
document.addEventListener('keydown', e => { keys[e.key.toLowerCase()] = true; });
document.addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });

// ===== Shop =====
document.getElementById('openShopBtn').onclick = () => {
  document.getElementById('shop').style.display = 'block';
};
document.getElementById('closeShopBtn').onclick = () => {
  document.getElementById('shop').style.display = 'none';
};

document.querySelectorAll('#shop button[data-item]').forEach(btn => {
  btn.onclick = () => {
    const item = btn.dataset.item;
    if (item === 'shield') shield = true;
    if (item === 'jump') jumpBoost = true;
    if (item === 'doublePoints') doublePoints = true;
    if (item === 'megaAttack') alert('هجوم قوي جاهز!');
  };
});

document.getElementById('playAgainBtn').onclick = () => {
  location.reload();
};

function updateUI() {
  document.getElementById('levelDisplay').innerText = `المستوى: ${level}`;
  document.getElementById('scoreDisplay').innerText = `النقاط: ${score}`;
  const hearts = '❤️'.repeat(Math.max(0, Math.ceil(health)));
  document.getElementById('healthDisplay').innerText = `حياة: ${hearts}`;
}

function endGame(won) {
  document.getElementById('playAgainBtn').style.display = 'inline';
  alert(won ? '🎉 لقد فزت باللعبة!' : '💀 لقد خسرت!');
}

// ===== Start Game =====
spawnEnemies(level + 2);
updateUI();

function gameLoop() {
  // Player movement
  if (player) {
    const speed = 0.2 * (jumpBoost ? 1.5 : 1);
    if (keys['w'] || keys['arrowup']) player.position.z -= speed;
    if (keys['s'] || keys['arrowdown']) player.position.z += speed;
    if (keys['a'] || keys['arrowleft']) player.position.x -= speed;
    if (keys['d'] || keys['arrowright']) player.position.x += speed;
  }

  // Enemies chasing
  enemies.forEach(m => {
    const dx = player.position.x - m.position.x;
    const dz = player.position.z - m.position.z;
    const dist = Math.sqrt(dx*dx + dz*dz);
    m.position.x += (dx / dist) * 0.05 * level;
    m.position.z += (dz / dist) * 0.05 * level;
    if (dist < 1.5) {
      health--;
      updateUI();
      m.position.set(Math.random()*20-10, 0, Math.random()*20-10);
      if (health <= 0) endGame(false);
    }
  });

  // Level up
  if (enemies.length === 0) {
    level++;
    if (level > 50) {
      endGame(true);
      return;
    }
    score += doublePoints ? 200 : 100;
    spawnEnemies(level + 2);
    updateUI();
  }

  renderer.render(scene, camera);
  requestAnimationFrame(gameLoop);
}

gameLoop();
