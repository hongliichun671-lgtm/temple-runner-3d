// ============================================================
//  TEMPLE RUNNER 3D — An endless runner in an ancient temple
//  Built with Three.js. Escape the strange chasing creatures!
//  Controls: Arrow/WASD keys + Swipe/on-screen buttons on mobile
// ============================================================

// ---------- DOM references ----------
const overlay = document.getElementById('overlay');
const gameOverEl = document.getElementById('gameOver');
const startBtn = document.getElementById('startBtn');
const restartBtn = document.getElementById('restartBtn');
const distanceEl = document.getElementById('distance');
const coinsEl = document.getElementById('coins');
const creaturesEl = document.getElementById('creatures');
const highScoreEl = document.getElementById('highScore');
const finalDistanceEl = document.getElementById('finalDistance');
const finalCoinsEl = document.getElementById('finalCoins');
const btnLeft = document.getElementById('btnLeft');
const btnRight = document.getElementById('btnRight');
const btnJump = document.getElementById('btnJump');

// ---------- Three.js setup ----------
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x1a1a2e);
scene.fog = new THREE.Fog(0x1a1a2e, 40, 120);

const camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 200);
camera.position.set(0, 8, 14);
camera.lookAt(0, 1.5, -10);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.getElementById('gameContainer').appendChild(renderer.domElement);

// Lights
const ambientLight = new THREE.AmbientLight(0x404060, 0.8);
scene.add(ambientLight);

const dirLight = new THREE.DirectionalLight(0xffeedd, 1.2);
dirLight.position.set(10, 20, 10);
dirLight.castShadow = true;
dirLight.shadow.mapSize.width = 1024;
dirLight.shadow.mapSize.height = 1024;
scene.add(dirLight);

const pointLight = new THREE.PointLight(0xffa500, 0.8, 60);
pointLight.position.set(0, 10, 0);
scene.add(pointLight);

// ---------- Helpers ----------
function makeStoneMaterial(color = 0x8a7a5a) {
    return new THREE.MeshStandardMaterial({ color, roughness: 0.9, metalness: 0.1 });
}

// ---------- Ground (temple stone floor) ----------
const groundGroup = new THREE.Group();
scene.add(groundGroup);
const GROUND_LENGTH = 60;
const GROUND_WIDTH = 24;
const groundTiles = [];
for (let i = 0; i < 6; i++) {
    const geo = new THREE.BoxGeometry(GROUND_WIDTH, 0.5, GROUND_LENGTH);
    const mat = makeStoneMaterial(0x7a6a4a);
    const tile = new THREE.Mesh(geo, mat);
    tile.position.set(0, -0.25, -i * GROUND_LENGTH + 20);
    tile.receiveShadow = true;
    groundGroup.add(tile);
    groundTiles.push(tile);
    const lineGeo = new THREE.BoxGeometry(GROUND_WIDTH, 0.02, 0.1);
    const lineMat = new THREE.MeshStandardMaterial({ color: 0x5a4a3a });
    for (let l = 0; l < 5; l++) {
        const line = new THREE.Mesh(lineGeo, lineMat);
        line.position.set(0, 0.2, -l * 15);
        tile.add(line);
    }
}

// Side walls (temple ruins)
const wallGroup = new THREE.Group();
scene.add(wallGroup);
const wallSegments = [];
function buildWallSegment(x) {
    const g = new THREE.Group();
    const wallGeo = new THREE.BoxGeometry(2, 6, 30);
    const wallMat = makeStoneMaterial(0x6a5a3a);
    const wall = new THREE.Mesh(wallGeo, wallMat);
    wall.position.set(x, 3, 0);
    wall.castShadow = true;
    g.add(wall);
    for (let c = -1; c <= 1; c++) {
        const colGeo = new THREE.CylinderGeometry(0.8, 1, 8, 8);
        const colMat = makeStoneMaterial(0x9a8a6a);
        const col = new THREE.Mesh(colGeo, colMat);
        col.position.set(x + (x > 0 ? 1.5 : -1.5), 4, c * 15);
        col.castShadow = true;
        g.add(col);
        const capGeo = new THREE.BoxGeometry(1.6, 0.6, 1.6);
        const cap = new THREE.Mesh(capGeo, colMat);
        cap.position.set(x + (x > 0 ? 1.5 : -1.5), 8.3, c * 15);
        g.add(cap);
    }
    return g;
}
wallSegments.push(buildWallSegment(-12));
wallSegments.push(buildWallSegment(12));
wallGroup.add(wallSegments[0], wallSegments[1]);

// ---------- Player (humanoid runner) ----------
const player = new THREE.Group();
const skinMat = new THREE.MeshStandardMaterial({ color: 0xd9a066, roughness: 0.7 });
const clothMat = new THREE.MeshStandardMaterial({ color: 0xff6b35, roughness: 0.8 });
const darkMat = new THREE.MeshStandardMaterial({ color: 0x2a1a1a, roughness: 0.9 });

const body = new THREE.Mesh(new THREE.BoxGeometry(1, 1.4, 0.7), clothMat);
body.position.y = 2.3;
body.castShadow = true;
player.add(body);

const head = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.7, 0.7), skinMat);
head.position.y = 3.4;
head.castShadow = true;
player.add(head);
const eyeMat = new THREE.MeshStandardMaterial({ color: 0x111111 });
const eyeGeo = new THREE.BoxGeometry(0.12, 0.12, 0.05);
const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
eyeL.position.set(-0.18, 3.45, 0.35);
const eyeR = new THREE.Mesh(eyeGeo, eyeMat);
eyeR.position.set(0.18, 3.45, 0.35);
player.add(eyeL, eyeR);

const armL = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.1, 0.3), skinMat);
armL.position.set(-0.65, 2.1, 0);
armL.castShadow = true;
const armR = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.1, 0.3), skinMat);
armR.position.set(0.65, 2.1, 0);
armR.castShadow = true;
player.add(armL, armR);

const legL = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.1, 0.4), darkMat);
legL.position.set(-0.25, 0.55, 0);
legL.castShadow = true;
const legR = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.1, 0.4), darkMat);
legR.position.set(0.25, 0.55, 0);
legR.castShadow = true;
player.add(legL, legR);

player.position.set(0, 0, 0);
scene.add(player);

// ---------- Creatures (strange chasers) ----------
const creaturesGroup = new THREE.Group();
scene.add(creaturesGroup);
const creatures = [];

function makeCreature() {
    const g = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x8b0000, roughness: 0.6, emissive: 0x330000 });
    const body = new THREE.Mesh(new THREE.SphereGeometry(1.2, 12, 12), bodyMat);
    body.scale.set(1, 0.8, 1.4);
    body.castShadow = true;
    g.add(body);
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0xffff00, emissive: 0x888800 });
    const eyeGeo = new THREE.SphereGeometry(0.25, 8, 8);
    const eL = new THREE.Mesh(eyeGeo, eyeMat);
    eL.position.set(-0.4, 0.3, 1.1);
    const eR = new THREE.Mesh(eyeGeo, eyeMat);
    eR.position.set(0.4, 0.3, 1.1);
    g.add(eL, eR);
    const hornGeo = new THREE.ConeGeometry(0.2, 0.6, 6);
    const hornL = new THREE.Mesh(hornGeo, bodyMat);
    hornL.position.set(-0.4, 0.9, 0.4);
    const hornR = new THREE.Mesh(hornGeo, bodyMat);
    hornR.position.set(0.4, 0.9, 0.4);
    g.add(hornL, hornR);
    return g;
}

let creatureSpawnTimer = 0;
function spawnCreature() {
    const c = makeCreature();
    const lane = (Math.random() - 0.5) * 6;
    c.position.set(lane, 0, 25);
    c.userData.speed = 2 + Math.random() * 1.5;
    creaturesGroup.add(c);
    creatures.push(c);
    creaturesEl.textContent = creatures.length;
}

// ---------- Obstacles ----------
const obstaclesGroup = new THREE.Group();
scene.add(obstaclesGroup);
const obstacles = [];
const LANES = [-4, 0, 4];

function makeObstacle() {
    const type = Math.floor(Math.random() * 3);
    const g = new THREE.Group();
    const stoneMat = makeStoneMaterial(0x9a8a6a);
    if (type === 0) {
        const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 1, 5, 8), stoneMat);
        pillar.position.y = 2.5;
        pillar.castShadow = true;
        g.add(pillar);
        g.userData.height = 5;
    } else if (type === 1) {
        const rock = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2), stoneMat);
        rock.position.y = 1;
        rock.castShadow = true;
        g.add(rock);
        g.userData.height = 2;
    } else {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.9, 1.5, 8), stoneMat);
        col.position.y = 0.75;
        col.rotation.z = 0.2;
        col.castShadow = true;
        g.add(col);
        g.userData.height = 1.5;
    }
    return g;
}

let obstacleSpawnTimer = 0;
function spawnObstacle() {
    const obs = makeObstacle();
    const lane = LANES[Math.floor(Math.random() * 3)];
    obs.position.set(lane, 0, -70);
    obstaclesGroup.add(obs);
    obstacles.push(obs);
}

// ---------- Coins ----------
const coinsGroup = new THREE.Group();
scene.add(coinsGroup);
const coinList = [];
const coinMat = new THREE.MeshStandardMaterial({ color: 0xffd700, emissive: 0x664400, metalness: 0.8, roughness: 0.2 });

function spawnCoins() {
    const lane = LANES[Math.floor(Math.random() * 3)];
    for (let i = 0; i < 5; i++) {
        const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.15, 16), coinMat);
        coin.rotation.x = Math.PI / 2;
        coin.position.set(lane, 1.5, -70 - i * 4);
        coinsGroup.add(coin);
        coinList.push(coin);
    }
}

// ---------- Game state ----------
let gameState = 'menu';
let score = 0;
let coinCount = 0;
let highScore = parseInt(localStorage.getItem('templeRunnerHighScore') || '0');
highScoreEl.textContent = highScore;
let speed = 12;
let playerLane = 1;
let playerY = 0;
let playerVy = 0;
let isJumping = false;
const laneTargets = [-4, 0, 4];
let clock = new THREE.Clock();
let elapsed = 0;

// ---------- Input actions ----------
function moveLeft() {
    if (gameState === 'playing' && playerLane > 0) playerLane--;
}
function moveRight() {
    if (gameState === 'playing' && playerLane < 2) playerLane++;
}
function jump() {
    if (gameState === 'playing' && !isJumping) {
        isJumping = true;
        playerVy = 9;
    }
}

// Keyboard controls
function handleKey(e) {
    if (e.key === 'ArrowLeft' || e.key === 'a') moveLeft();
    else if (e.key === 'ArrowRight' || e.key === 'd') moveRight();
    else if (e.key === 'ArrowUp' || e.key === 'w') jump();
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
        e.preventDefault();
    }
}
window.addEventListener('keydown', handleKey);

// On-screen button controls
btnLeft.addEventListener('touchstart', (e) => { e.preventDefault(); moveLeft(); });
btnLeft.addEventListener('mousedown', moveLeft);
btnRight.addEventListener('touchstart', (e) => { e.preventDefault(); moveRight(); });
btnRight.addEventListener('mousedown', moveRight);
btnJump.addEventListener('touchstart', (e) => { e.preventDefault(); jump(); });
btnJump.addEventListener('mousedown', jump);

// Swipe controls (touch)
let touchStartX = 0;
let touchStartY = 0;
let touchStartTime = 0;

window.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
    touchStartTime = Date.now();
}, { passive: true });

window.addEventListener('touchend', (e) => {
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStartX;
    const dy = t.clientY - touchStartY;
    const dt = Date.now() - touchStartTime;
    const absDx = Math.abs(dx);
    const absDy = Math.abs(dy);
    // Only register a swipe if it's fast enough and long enough
    if (dt < 500 && (absDx > 30 || absDy > 30)) {
        if (absDx > absDy) {
            // Horizontal swipe
            if (dx < 0) moveLeft();
            else moveRight();
        } else {
            // Vertical swipe
            if (dy < 0) jump();
        }
    }
}, { passive: true });

// ---------- Start / restart ----------
function startGame() {
    gameState = 'playing';
    score = 0;
    coinCount = 0;
    speed = 12;
    playerLane = 1;
    playerY = 0;
    playerVy = 0;
    isJumping = false;
    elapsed = 0;
    player.position.set(0, 0, 0);
    player.rotation.set(0, 0, 0);
    distanceEl.textContent = '0';
    coinsEl.textContent = '0';
    creaturesEl.textContent = '0';
    for (const o of obstacles) obstaclesGroup.remove(o);
    obstacles.length = 0;
    for (const c of coinList) coinsGroup.remove(c);
    coinList.length = 0;
    for (const c of creatures) creaturesGroup.remove(c);
    creatures.length = 0;
    creatureSpawnTimer = 0;
    obstacleSpawnTimer = 0;
    for (let i = 0; i < 4; i++) spawnObstacle();
    spawnCoins();
    overlay.classList.add('hidden');
    gameOverEl.classList.add('hidden');
}

function gameOver() {
    gameState = 'over';
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('templeRunnerHighScore', highScore);
        highScoreEl.textContent = highScore;
    }
    finalDistanceEl.textContent = Math.floor(score);
    finalCoinsEl.textContent = coinCount;
    gameOverEl.classList.remove('hidden');
}

startBtn.addEventListener('click', startGame);
restartBtn.addEventListener('click', startGame);
window.addEventListener('keydown', (e) => {
    if (e.key === ' ' && gameState !== 'playing') {
        e.preventDefault();
        startGame();
    }
});

// ---------- Update logic ----------
function update(dt) {
    elapsed += dt;
    speed = 12 + elapsed * 0.3;

    const targetX = laneTargets[playerLane];
    player.position.x += (targetX - player.position.x) * Math.min(1, dt * 8);

    if (isJumping) {
        playerVy -= 22 * dt;
        playerY += playerVy * dt;
        if (playerY <= 0) {
            playerY = 0;
            playerVy = 0;
            isJumping = false;
        }
    }
    player.position.y = playerY;

    const runPhase = elapsed * speed * 0.6;
    armL.rotation.x = Math.sin(runPhase) * 1.2;
    armR.rotation.x = Math.sin(runPhase + Math.PI) * 1.2;
    legL.rotation.x = Math.sin(runPhase + Math.PI) * 1.0;
    legR.rotation.x = Math.sin(runPhase) * 1.0;

    for (const tile of groundTiles) {
        tile.position.z += speed * dt;
        if (tile.position.z > 40) {
            tile.position.z -= 6 * GROUND_LENGTH;
        }
    }

    for (let i = obstacles.length - 1; i >= 0; i--) {
        const o = obstacles[i];
        o.position.z += speed * dt;
        if (o.position.z > -2 && o.position.z < 2) {
            if (Math.abs(o.position.x - player.position.x) < 1.5) {
                const obsHeight = o.userData.height || 2;
                if (playerY < obsHeight - 0.5) {
                    gameOver();
                    return;
                }
            }
        }
        if (o.position.z > 15) {
            obstaclesGroup.remove(o);
            obstacles.splice(i, 1);
        }
    }

    for (let i = coinList.length - 1; i >= 0; i--) {
        const c = coinList[i];
        c.position.z += speed * dt;
        c.rotation.z += dt * 3;
        if (c.position.z > -2 && c.position.z < 2) {
            if (Math.abs(c.position.x - player.position.x) < 1.2 && Math.abs(c.position.y - (playerY + 1.5)) < 1.5) {
                coinCount++;
                coinsEl.textContent = coinCount;
                coinsGroup.remove(c);
                coinList.splice(i, 1);
                continue;
            }
        }
        if (c.position.z > 15) {
            coinsGroup.remove(c);
            coinList.splice(i, 1);
        }
    }

    creatureSpawnTimer += dt;
    if (creatureSpawnTimer > 6 && creatures.length < 5) {
        creatureSpawnTimer = 0;
        spawnCreature();
    }
    for (let i = creatures.length - 1; i >= 0; i--) {
        const c = creatures[i];
        c.position.z -= c.userData.speed * dt;
        c.position.x += Math.sin(elapsed * 2 + i) * dt * 2;
        c.rotation.y = Math.sin(elapsed * 3 + i) * 0.3;
        if (c.position.z < 2.5) {
            gameOver();
            return;
        }
        if (c.position.z < -10) {
            creaturesGroup.remove(c);
            creatures.splice(i, 1);
            creaturesEl.textContent = creatures.length;
        }
    }

    obstacleSpawnTimer += dt;
    if (obstacleSpawnTimer > 1.2) {
        obstacleSpawnTimer = 0;
        spawnObstacle();
        if (Math.random() < 0.6) spawnCoins();
    }

    score += speed * dt;
    distanceEl.textContent = Math.floor(score);
}

// ---------- Animation loop ----------
function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    if (gameState === 'playing') {
        update(dt);
    }
    renderer.render(scene, camera);
}

// ---------- Resize ----------
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();