(async () => {
  const user = await Auth.requireAuth();
  if (!user) return;

  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  const scoreEl = document.getElementById("score");
  const bestEl = document.getElementById("best");
  const startOverlay = document.getElementById("start-overlay");
  const gameOverOverlay = document.getElementById("gameover-overlay");
  const finalScoreEl = document.getElementById("final-score");

  const W = canvas.width;
  const H = canvas.height;
  const LANES = [W * 0.22, W * 0.5, W * 0.78];

  let bestScore = Number(localStorage.getItem("runner_best") || 0);
  bestEl.textContent = bestScore;

  let state = "idle"; // idle | playing | gameover
  let score = 0;
  let speed = 340;
  let spawnTimer = 0;
  let stripeOffset = 0;
  let lastTime = 0;

  const player = {
    lane: 1,
    x: LANES[1],
    y: H - 105,
    w: 44,
    h: 52,
    z: 0,      // высота прыжка
    vz: 0,
    isJumping: false,
  };

  let obstacles = [];
  let coins = [];

  function resetGame() {
    score = 0;
    speed = 340;
    spawnTimer = 0.6;
    obstacles = [];
    coins = [];
    player.lane = 1;
    player.x = LANES[1];
    player.z = 0;
    player.vz = 0;
    player.isJumping = false;
    scoreEl.textContent = "0";
    startOverlay.classList.add("hidden");
    gameOverOverlay.classList.add("hidden");
    state = "playing";
    lastTime = performance.now();
    requestAnimationFrame(loop);
  }

  function moveLeft() {
    if (state === "playing" && player.lane > 0) player.lane--;
  }

  function moveRight() {
    if (state === "playing" && player.lane < 2) player.lane++;
  }

  function jump() {
    if (state === "playing" && !player.isJumping) {
      player.isJumping = true;
      player.vz = 560;
    }
  }

  window.addEventListener("keydown", (e) => {
    if (e.code === "ArrowLeft" || e.code === "KeyA") moveLeft();
    else if (e.code === "ArrowRight" || e.code === "KeyD") moveRight();
    else if (e.code === "ArrowUp" || e.code === "KeyW" || e.code === "Space") {
      e.preventDefault();
      if (state === "gameover") resetGame();
      else jump();
    } else if (e.code === "Enter" && state !== "playing") {
      resetGame();
    }
  });

  // Свайпы для мобильных устройств
  let touchStartX = 0;
  let touchStartY = 0;
  canvas.addEventListener("touchstart", (e) => {
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
  });
  canvas.addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;
    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 25) {
      if (dx > 0) moveRight();
      else moveLeft();
    } else if (dy < -25) {
      jump();
    }
  });

  document.getElementById("start-btn").addEventListener("click", resetGame);
  document.getElementById("restart-btn").addEventListener("click", resetGame);

  function spawnWave() {
    // Выбираем 1 или 2 полосы для препятствий, всегда оставляя хотя бы 1 свободный путь
    const blockedCount = Math.random() < 0.45 ? 2 : 1;
    const lanesIdx = [0, 1, 2].sort(() => Math.random() - 0.5);
    const chosen = lanesIdx.slice(0, blockedCount);

    for (const lane of chosen) {
      const isBarrier = Math.random() < 0.45;
      obstacles.push({
        lane,
        x: LANES[lane],
        y: -120,
        w: isBarrier ? 72 : 68,
        h: isBarrier ? 28 : 115,
        type: isBarrier ? "barrier" : "train",
      });
    }

    // Спавним монетку на свободной полосе
    const freeLane = lanesIdx[blockedCount];
    if (freeLane !== undefined && Math.random() < 0.7) {
      coins.push({
        lane: freeLane,
        x: LANES[freeLane],
        y: -70,
        r: 13,
      });
    }
  }

  function update(dt) {
    // Постепенное ускорение
    speed = Math.min(780, speed + dt * 14);
    score += dt * (speed / 25);
    scoreEl.textContent = Math.floor(score);

    stripeOffset = (stripeOffset + speed * dt) % 60;

    // Плавный переход между полосами
    const targetX = LANES[player.lane];
    player.x += (targetX - player.x) * Math.min(1, dt * 18);

    // Физика прыжка
    if (player.isJumping) {
      player.z += player.vz * dt;
      player.vz -= 1550 * dt;
      if (player.z <= 0) {
        player.z = 0;
        player.vz = 0;
        player.isJumping = false;
      }
    }

    // Спавн препятствий
    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      spawnWave();
      spawnTimer = Math.max(0.55, 1.25 - (speed - 340) / 700);
    }

    // Обновление препятствий и проверка столкновений
    for (let i = obstacles.length - 1; i >= 0; i--) {
      const ob = obstacles[i];
      ob.y += speed * dt;

      const hitX = Math.abs(player.x - ob.x) < (player.w * 0.42 + ob.w * 0.42);
      const hitY = Math.abs(player.y - ob.y) < (player.h * 0.42 + ob.h * 0.42);

      if (hitX && hitY) {
        // Барьер можно перепрыгнуть, если высота прыжка достаточна
        if (!(ob.type === "barrier" && player.z > 28)) {
          endGame();
          return;
        }
      }

      if (ob.y > H + 150) obstacles.splice(i, 1);
    }

    // Монетки
    for (let i = coins.length - 1; i >= 0; i--) {
      const c = coins[i];
      c.y += speed * dt;
      const dx = player.x - c.x;
      const dy = player.y - c.y;
      if (Math.hypot(dx, dy) < 34) {
        score += 25;
        coins.splice(i, 1);
      } else if (c.y > H + 50) {
        coins.splice(i, 1);
      }
    }
  }

  function endGame() {
    state = "gameover";
    const finalVal = Math.floor(score);
    if (finalVal > bestScore) {
      bestScore = finalVal;
      localStorage.setItem("runner_best", String(bestScore));
      bestEl.textContent = bestScore;
    }
    finalScoreEl.textContent = `Ваш результат: ${finalVal} очков (Рекорд: ${bestScore})`;
    gameOverOverlay.classList.remove("hidden");
  }

  function draw() {
    // Дорога (рельсы метро)
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(0, 0, W, H);

    // Разделители полос
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 4;
    for (const x of [W * 0.36, W * 0.64]) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }

    // Шпалы для ощущения скорости
    ctx.fillStyle = "#273449";
    for (let y = -60 + stripeOffset; y < H; y += 60) {
      for (const lx of LANES) {
        ctx.fillRect(lx - 26, y, 52, 8);
      }
    }

    // Монетки
    for (const c of coins) {
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
      ctx.fillStyle = "#facc15";
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = "#ca8a04";
      ctx.stroke();
    }

    // Препятствия
    for (const ob of obstacles) {
      if (ob.type === "train") {
        ctx.fillStyle = "#ef4444";
        ctx.fillRect(ob.x - ob.w / 2, ob.y - ob.h / 2, ob.w, ob.h);
        ctx.fillStyle = "#fca5a5";
        ctx.fillRect(ob.x - ob.w / 2 + 8, ob.y + ob.h / 2 - 22, ob.w - 16, 12);
      } else {
        ctx.fillStyle = "#f59e0b";
        ctx.fillRect(ob.x - ob.w / 2, ob.y - ob.h / 2, ob.w, ob.h);
        ctx.fillStyle = "#1e293b";
        ctx.fillRect(ob.x - ob.w / 2 + 10, ob.y - 4, ob.w - 20, 8);
      }
    }

    // Тень игрока
    const shadowScale = Math.max(0.55, 1 - player.z / 180);
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.beginPath();
    ctx.ellipse(player.x, player.y + 18, 22 * shadowScale, 10 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Игрок (поднимается и чуть увеличивается в прыжке)
    const scale = 1 + player.z / 260;
    const pw = player.w * scale;
    const ph = player.h * scale;
    const py = player.y - player.z * 0.65;

    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(player.x - pw / 2, py - ph / 2, pw, ph);
    // «Кепка» персонажа для направления движения
    ctx.fillStyle = "#0284c7";
    ctx.fillRect(player.x - pw / 2 + 6, py - ph / 2 + 6, pw - 12, 14);
  }

  function loop(now) {
    if (state !== "playing") return;
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    update(dt);
    draw();
    if (state === "playing") requestAnimationFrame(loop);
  }

  // Начальная отрисовка фона
  draw();
})();
