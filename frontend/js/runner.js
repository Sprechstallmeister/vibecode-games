(async () => {
  const user = await Auth.requireAuth();
  if (!user) return;

  const container = document.getElementById("game-container");
  const wrap = document.getElementById("canvas-wrap");
  const scoreEl = document.getElementById("score");
  const bestEl = document.getElementById("best");
  const startOverlay = document.getElementById("start-overlay");
  const gameOverOverlay = document.getElementById("gameover-overlay");
  const gameOverTitle = document.getElementById("gameover-title");
  const finalScoreEl = document.getElementById("final-score");

  let bestScore = Number(localStorage.getItem("runner_best") || 0);
  bestEl.textContent = bestScore;

  // --- Настройка Three.js ---
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x38bdf8);
  scene.fog = new THREE.Fog(0x38bdf8, 35, 95);

  const camera = new THREE.PerspectiveCamera(
    60,
    wrap.clientWidth / wrap.clientHeight,
    0.1,
    140
  );
  camera.position.set(0, 5.2, 7.2);
  camera.lookAt(0, 1.2, -10);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(wrap.clientWidth, wrap.clientHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  window.addEventListener("resize", () => {
    const w = wrap.clientWidth;
    const h = wrap.clientHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  });

  // Свет
  const hemiLight = new THREE.HemisphereLight(0xffffff, 0x1d4ed8, 0.85);
  scene.add(hemiLight);

  const dirLight = new THREE.DirectionalLight(0xffffff, 0.9);
  dirLight.position.set(10, 22, 12);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.width = 1024;
  dirLight.shadow.mapSize.height = 1024;
  dirLight.shadow.camera.near = 2;
  dirLight.shadow.camera.far = 70;
  dirLight.shadow.camera.left = -12;
  dirLight.shadow.camera.right = 12;
  dirLight.shadow.camera.top = 25;
  dirLight.shadow.camera.bottom = -15;
  scene.add(dirLight);

  // --- Константы трассы ---
  const LANES = [-2.2, 0, 2.2];
  const LANE_WIDTH = 2.15;
  const SEG_LEN = 6.5;
  const NUM_SEGMENTS = 18;

  // --- Материалы ---
  const matYellow = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    roughness: 0.35,
    metalness: 0.05,
  });
  const matBlueTile = new THREE.MeshStandardMaterial({
    color: 0x2563eb,
    roughness: 0.55,
  });
  const matBlueTileAlt = new THREE.MeshStandardMaterial({
    color: 0x1d4ed8,
    roughness: 0.55,
  });
  const matBorder = new THREE.MeshStandardMaterial({
    color: 0x60a5fa,
    roughness: 0.4,
  });
  const matRed = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    roughness: 0.35,
  });
  const matRedDark = new THREE.MeshStandardMaterial({
    color: 0xb91c1c,
    roughness: 0.4,
  });
  const matStripe = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    roughness: 0.4,
  });
  const matCoin = new THREE.MeshStandardMaterial({
    color: 0xfde047,
    emissive: 0xca8a04,
    emissiveIntensity: 0.25,
    metalness: 0.5,
    roughness: 0.2,
  });

  // --- Создание 3D жёлтого человечка ---
  function createRunnerCharacter() {
    const root = new THREE.Group();
    const bodyGroup = new THREE.Group();
    root.add(bodyGroup);

    // Голова
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 16), matYellow);
    head.position.y = 1.58;
    head.castShadow = true;
    bodyGroup.add(head);

    // Торс
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.25, 0.48, 6, 12), matYellow);
    torso.position.y = 0.98;
    torso.castShadow = true;
    bodyGroup.add(torso);

    // Руки (с точкой вращения в плече)
    const armGeo = new THREE.CapsuleGeometry(0.1, 0.42, 4, 8);
    const leftArmPivot = new THREE.Group();
    leftArmPivot.position.set(-0.34, 1.22, 0);
    const leftArm = new THREE.Mesh(armGeo, matYellow);
    leftArm.position.y = -0.22;
    leftArm.castShadow = true;
    leftArmPivot.add(leftArm);
    bodyGroup.add(leftArmPivot);

    const rightArmPivot = new THREE.Group();
    rightArmPivot.position.set(0.34, 1.22, 0);
    const rightArm = new THREE.Mesh(armGeo, matYellow);
    rightArm.position.y = -0.22;
    rightArm.castShadow = true;
    rightArmPivot.add(rightArm);
    bodyGroup.add(rightArmPivot);

    // Ноги (с точкой вращения в бедре)
    const legGeo = new THREE.CapsuleGeometry(0.11, 0.44, 4, 8);
    const leftLegPivot = new THREE.Group();
    leftLegPivot.position.set(-0.15, 0.62, 0);
    const leftLeg = new THREE.Mesh(legGeo, matYellow);
    leftLeg.position.y = -0.26;
    leftLeg.castShadow = true;
    leftLegPivot.add(leftLeg);
    bodyGroup.add(leftLegPivot);

    const rightLegPivot = new THREE.Group();
    rightLegPivot.position.set(0.15, 0.62, 0);
    const rightLeg = new THREE.Mesh(legGeo, matYellow);
    rightLeg.position.y = -0.26;
    rightLeg.castShadow = true;
    rightLegPivot.add(rightLeg);
    bodyGroup.add(rightLegPivot);

    return { root, bodyGroup, leftArmPivot, rightArmPivot, leftLegPivot, rightLegPivot };
  }

  const char = createRunnerCharacter();
  scene.add(char.root);

  // --- Игровое состояние ---
  let state = "idle"; // idle | playing | falling | gameover
  let score = 0;
  let speed = 15;
  let runAnimTime = 0;
  let lastTime = 0;
  let segmentCounter = 0;

  const player = {
    lane: 1,
    x: LANES[1],
    y: 0,
    vy: 0,
    isJumping: false,
    isSliding: false,
    slideTimer: 0,
  };

  // --- Сегменты трассы (каждый сегмент = 3 синие плиты + опционально препятствия/монеты) ---
  const segments = [];
  const tileGeo = new THREE.BoxGeometry(LANE_WIDTH, 0.6, SEG_LEN - 0.08);
  const borderGeo = new THREE.BoxGeometry(0.18, 0.72, SEG_LEN);
  const coinGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.1, 14);
  coinGeo.rotateX(Math.PI / 2);

  function createCrossbarMesh() {
    const g = new THREE.Group();
    // Стойки по бокам
    const postGeo = new THREE.BoxGeometry(0.24, 1.6, 0.24);
    const leftPost = new THREE.Mesh(postGeo, matRedDark);
    leftPost.position.set(-3.35, 0.8, 0);
    leftPost.castShadow = true;
    g.add(leftPost);

    const rightPost = new THREE.Mesh(postGeo, matRedDark);
    rightPost.position.set(3.35, 0.8, 0);
    rightPost.castShadow = true;
    g.add(rightPost);

    // Горизонтальная перекладина во всю ширину (низ на y=0.95, верх на y=1.35)
    const bar = new THREE.Mesh(new THREE.BoxGeometry(6.9, 0.4, 0.32), matRed);
    bar.position.set(0, 1.15, 0);
    bar.castShadow = true;
    g.add(bar);

    return g;
  }

  function createBarrierMesh(lane) {
    const g = new THREE.Group();
    const box = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.95, 0.55), matRed);
    box.position.set(LANES[lane], 0.475, 0);
    box.castShadow = true;
    g.add(box);

    const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.18, 0.58), matStripe);
    stripe.position.set(LANES[lane], 0.62, 0);
    g.add(stripe);
    return g;
  }

  function clearSegmentExtras(seg) {
    while (seg.extras.children.length > 0) {
      seg.extras.remove(seg.extras.children[0]);
    }
    seg.obstacles = [];
    seg.coins = [];
    seg.gaps = [false, false, false];
    seg.tiles.forEach((t) => (t.visible = true));
  }

  function populateSegment(seg, safeOnly) {
    clearSegmentExtras(seg);
    if (safeOnly) return;

    const roll = Math.random();

    if (roll < 0.28) {
      // 1. Красная перекладина во всю ширину (прыжок или скольжение)
      const mesh = createCrossbarMesh();
      seg.extras.add(mesh);
      seg.obstacles.push({ type: "crossbar" });
    } else if (roll < 0.62) {
      // 2. Барьеры на 1 или 2 полосы (прыжок или смена полосы)
      const count = Math.random() < 0.45 ? 2 : 1;
      const idx = [0, 1, 2].sort(() => Math.random() - 0.5);
      for (let i = 0; i < count; i++) {
        const lane = idx[i];
        seg.extras.add(createBarrierMesh(lane));
        seg.obstacles.push({ type: "barrier", lane });
      }
      // Монетка на свободной полосе
      const freeLane = idx[count];
      if (freeLane !== undefined && Math.random() < 0.7) {
        const c = new THREE.Mesh(coinGeo, matCoin);
        c.position.set(LANES[freeLane], 0.85, 0);
        seg.extras.add(c);
        seg.coins.push({ lane: freeLane, mesh: c, collected: false });
      }
    } else if (roll < 0.86) {
      // 3. Провалы на 1 или 2 полосы (уход на целую полосу)
      const count = Math.random() < 0.4 ? 2 : 1;
      const idx = [0, 1, 2].sort(() => Math.random() - 0.5);
      for (let i = 0; i < count; i++) {
        const lane = idx[i];
        seg.gaps[lane] = true;
        seg.tiles[lane].visible = false;
      }
      // Монетка на целой полосе
      const safeLane = idx[count];
      if (safeLane !== undefined && Math.random() < 0.65) {
        const c = new THREE.Mesh(coinGeo, matCoin);
        c.position.set(LANES[safeLane], 0.85, 0);
        seg.extras.add(c);
        seg.coins.push({ lane: safeLane, mesh: c, collected: false });
      }
    } else {
      // Спокойный сегмент с монеткой
      const lane = Math.floor(Math.random() * 3);
      const c = new THREE.Mesh(coinGeo, matCoin);
      c.position.set(LANES[lane], 0.85, 0);
      seg.extras.add(c);
      seg.coins.push({ lane, mesh: c, collected: false });
    }
  }

  function buildTrack() {
    segments.forEach((s) => scene.remove(s.group));
    segments.length = 0;
    segmentCounter = 0;

    for (let i = 0; i < NUM_SEGMENTS; i++) {
      const group = new THREE.Group();
      const tiles = [];
      const mat = i % 2 === 0 ? matBlueTile : matBlueTileAlt;

      for (let lane = 0; lane < 3; lane++) {
        const tile = new THREE.Mesh(tileGeo, mat);
        tile.position.set(LANES[lane], -0.3, 0);
        tile.receiveShadow = true;
        group.add(tile);
        tiles.push(tile);
      }

      // Бортики по краям синей платформы
      const leftBorder = new THREE.Mesh(borderGeo, matBorder);
      leftBorder.position.set(-3.4, -0.24, 0);
      group.add(leftBorder);

      const rightBorder = new THREE.Mesh(borderGeo, matBorder);
      rightBorder.position.set(3.4, -0.24, 0);
      group.add(rightBorder);

      const extras = new THREE.Group();
      group.add(extras);

      group.position.z = 6 - i * SEG_LEN;
      scene.add(group);

      const seg = { group, tiles, extras, obstacles: [], coins: [], gaps: [false, false, false] };
      // Первые 4 сегмента всегда безопасные для разгона
      populateSegment(seg, i < 4);
      segments.push(seg);
      segmentCounter++;
    }
  }

  buildTrack();

  // --- Управление ---
  function moveLeft() {
    if (state === "playing" && player.lane > 0) player.lane--;
  }
  function moveRight() {
    if (state === "playing" && player.lane < 2) player.lane++;
  }
  function jump() {
    if (state !== "playing") return;
    if (!player.isJumping) {
      player.isJumping = true;
      player.isSliding = false;
      player.slideTimer = 0;
      player.vy = 13.5;
    }
  }
  function slide() {
    if (state !== "playing") return;
    if (player.isJumping) {
      // Быстрое приземление из прыжка прямо в подкат
      player.vy = -22;
    }
    player.isSliding = true;
    player.slideTimer = 0.65;
  }

  window.addEventListener("keydown", (e) => {
    if (e.code === "ArrowLeft" || e.code === "KeyA") moveLeft();
    else if (e.code === "ArrowRight" || e.code === "KeyD") moveRight();
    else if (e.code === "ArrowUp" || e.code === "KeyW" || e.code === "Space") {
      e.preventDefault();
      if (state === "gameover") resetGame();
      else jump();
    } else if (e.code === "ArrowDown" || e.code === "KeyS") {
      e.preventDefault();
      slide();
    } else if (e.code === "Enter" && state !== "playing") {
      resetGame();
    }
  });

  // Свайпы
  let touchX = 0;
  let touchY = 0;
  wrap.addEventListener("touchstart", (e) => {
    touchX = e.touches[0].clientX;
    touchY = e.touches[0].clientY;
  });
  wrap.addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].clientX - touchX;
    const dy = e.changedTouches[0].clientY - touchY;
    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 25) {
      if (dx > 0) moveRight();
      else moveLeft();
    } else if (Math.abs(dy) > 25) {
      if (dy < 0) jump();
      else slide();
    }
  });

  document.getElementById("start-btn").addEventListener("click", resetGame);
  document.getElementById("restart-btn").addEventListener("click", resetGame);

  function resetGame() {
    score = 0;
    speed = 15;
    player.lane = 1;
    player.x = LANES[1];
    player.y = 0;
    player.vy = 0;
    player.isJumping = false;
    player.isSliding = false;
    player.slideTimer = 0;
    char.root.position.set(player.x, 0, 0);
    char.bodyGroup.rotation.set(0, 0, 0);
    char.bodyGroup.position.set(0, 0, 0);
    buildTrack();

    scoreEl.textContent = "0";
    startOverlay.classList.add("hidden");
    gameOverOverlay.classList.add("hidden");
    state = "playing";
    lastTime = performance.now();
  }

  function triggerGameOver(reasonText) {
    state = "gameover";
    const finalVal = Math.floor(score);
    if (finalVal > bestScore) {
      bestScore = finalVal;
      localStorage.setItem("runner_best", String(bestScore));
      bestEl.textContent = bestScore;
    }
    gameOverTitle.textContent = reasonText;
    finalScoreEl.textContent = `Ваш результат: ${finalVal} очков (Рекорд: ${bestScore})`;
    gameOverOverlay.classList.remove("hidden");
  }

  // --- Игровой цикл ---
  function update(dt) {
    if (state === "falling") {
      player.vy -= 38 * dt;
      player.y += player.vy * dt;
      char.root.position.y = player.y;
      char.bodyGroup.rotation.x += 5 * dt;
      if (player.y < -6) {
        triggerGameOver("Вы упали в провал!");
      }
      return;
    }

    if (state !== "playing") return;

    // Ускорение и очки
    speed = Math.min(32, speed + dt * 0.45);
    score += dt * speed * 0.9;
    scoreEl.textContent = Math.floor(score);

    // Плавная смена полосы
    const targetX = LANES[player.lane];
    player.x += (targetX - player.x) * Math.min(1, dt * 16);
    char.root.position.x = player.x;

    // Физика прыжка
    if (player.isJumping) {
      player.y += player.vy * dt;
      player.vy -= 38 * dt;
      if (player.y <= 0) {
        player.y = 0;
        player.vy = 0;
        player.isJumping = false;
      }
    }
    char.root.position.y = player.y;

    // Таймер скольжения
    if (player.isSliding) {
      player.slideTimer -= dt;
      if (player.slideTimer <= 0) {
        player.isSliding = false;
      }
    }

    // Анимация человечка
    if (player.isSliding && !player.isJumping) {
      char.bodyGroup.rotation.x = -Math.PI / 2.2;
      char.bodyGroup.position.y = 0.28;
      char.leftLegPivot.rotation.x = 0.2;
      char.rightLegPivot.rotation.x = -0.2;
      char.leftArmPivot.rotation.x = -0.8;
      char.rightArmPivot.rotation.x = -0.8;
    } else if (player.isJumping) {
      char.bodyGroup.rotation.x = 0.15;
      char.bodyGroup.position.y = 0;
      char.leftLegPivot.rotation.x = -0.6;
      char.rightLegPivot.rotation.x = 0.5;
      char.leftArmPivot.rotation.x = -2.2;
      char.rightArmPivot.rotation.x = -2.2;
    } else {
      runAnimTime += dt * speed * 0.85;
      const swing = Math.sin(runAnimTime) * 0.95;
      char.bodyGroup.rotation.x = 0.12;
      char.bodyGroup.position.y = Math.abs(Math.cos(runAnimTime)) * 0.08;
      char.leftLegPivot.rotation.x = swing;
      char.rightLegPivot.rotation.x = -swing;
      char.leftArmPivot.rotation.x = -swing * 0.85;
      char.rightArmPivot.rotation.x = swing * 0.85;
    }

    // Движение сегментов трассы
    let minZ = Infinity;
    for (const seg of segments) {
      seg.group.position.z += speed * dt;
      if (seg.group.position.z < minZ) minZ = seg.group.position.z;
    }

    for (const seg of segments) {
      // Переработка ушедшего за камеру сегмента
      if (seg.group.position.z > 10) {
        minZ -= SEG_LEN;
        seg.group.position.z = minZ;
        segmentCounter++;
        // Чередуем через один, чтобы между препятствиями всегда было окно для манёвра
        populateSegment(seg, segmentCounter % 2 === 1);
      }

      const z = seg.group.position.z;

      // Вращение монет и сбор
      for (const c of seg.coins) {
        if (!c.collected) {
          c.mesh.rotation.y += dt * 4;
          if (Math.abs(z) < 0.9 && Math.abs(player.x - LANES[c.lane]) < 0.85 && player.y < 1.8) {
            c.collected = true;
            c.mesh.visible = false;
            score += 25;
          }
        }
      }

      // Проверка провала (когда игрок над отсутствующей плитой и не в прыжке)
      if (Math.abs(z) < SEG_LEN * 0.42 && player.y <= 0.12) {
        if (seg.gaps[player.lane]) {
          state = "falling";
          player.vy = -2;
          return;
        }
      }

      // Проверка столкновений с перекладинами и барьерами
      if (Math.abs(z) < 0.55) {
        for (const ob of seg.obstacles) {
          if (ob.type === "crossbar") {
            // Перекладина занимает высоту от 0.95 до 1.35:
            // скольжение (высота ~0.65) проходит снизу, прыжок (ноги > 1.25) проходит сверху
            const passedUnder = player.isSliding && !player.isJumping;
            const passedOver = player.y > 1.2;
            if (!passedUnder && !passedOver) {
              triggerGameOver("Удар о перекладину!");
              return;
            }
          } else if (ob.type === "barrier") {
            const sameLane = Math.abs(player.x - LANES[ob.lane]) < 0.9;
            if (sameLane && player.y < 0.88) {
              triggerGameOver("Столкновение с барьером!");
              return;
            }
          }
        }
      }
    }
  }

  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, (now - lastTime) / 1000 || 0.016);
    lastTime = now;
    update(dt);
    renderer.render(scene, camera);
  }

  lastTime = performance.now();
  requestAnimationFrame(animate);
})();