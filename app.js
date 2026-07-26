(function () {
  const shopStorageKey = "pixel-party-shop-v1";
  const backgroundCatalog = [
    { id: "classic", name: "Classic Arcade", price: 0, tier: "Starter", summary: "The original Pixel Party glow." },
    { id: "mint-grid", name: "Mint Grid", price: 25, tier: "Simple", summary: "Clean teal lines and soft arcade light." },
    { id: "sunset-soda", name: "Sunset Soda", price: 40, tier: "Simple", summary: "Warm pink and gold color bubbles." },
    { id: "blueprint", name: "Blueprint", price: 55, tier: "Simple", summary: "Cool blue panels with tiny grid marks." },
    { id: "city-lights", name: "City Lights", price: 110, tier: "Detailed", summary: "A glowing skyline behind the arcade." },
    { id: "rainbow-raceway", name: "Rainbow Raceway", price: 155, tier: "Detailed", summary: "Fast lanes of neon color." },
    { id: "neon-circuit", name: "Neon Circuit", price: 230, tier: "Complex", summary: "Layered circuit lines and bright nodes." },
    { id: "cosmic-candy", name: "Cosmic Candy", price: 320, tier: "Complex", summary: "Stars, candy color, and deep space shine." }
  ];
  const arcadeProfile = loadArcadeProfile();
  applySelectedBackground(arcadeProfile.selectedBackground);
  let syncShopUi = createShop(arcadeProfile);

  const cards = document.querySelectorAll("[data-game-card]");
  cards.forEach((card) => {
    const canvas = card.querySelector(".preview-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const type = card.dataset.gameCard;
    const state = createPreviewState(type, canvas.width, canvas.height);
    let raf = 0;
    let running = false;
    let last = 0;

    const drawFrame = (time) => {
      if (!running) return;
      const dt = Math.min(0.033, (time - last) / 1000 || 0.016);
      last = time;
      state.update(dt);
      state.draw(ctx);
      raf = requestAnimationFrame(drawFrame);
    };

    const start = () => {
      if (running) return;
      running = true;
      last = performance.now();
      drawFrame(last);
    };

    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
      state.reset();
      state.draw(ctx);
    };

    card.addEventListener("mouseenter", start);
    card.addEventListener("focusin", start);
    card.addEventListener("mouseleave", stop);
    card.addEventListener("focusout", stop);
    state.draw(ctx);
  });

  const gameRoot = document.querySelector("[data-game]");
  if (!gameRoot) return;

  const gameType = gameRoot.dataset.game;
  const canvas = document.querySelector(".game-canvas");
  const ctx = canvas.getContext("2d");
  const scoreEl = document.querySelector("[data-score]");
  const bestEl = document.querySelector("[data-best]");
  const statusEl = document.querySelector("[data-status]");
  const hintEl = document.querySelector("[data-hint]");
  const barFill = document.querySelector("[data-bar-fill]");
  const overlay = document.querySelector("[data-overlay]");
  const overlayTitle = document.querySelector("[data-overlay-title]");
  const overlayText = document.querySelector("[data-overlay-text]");
  const restartButtons = document.querySelectorAll("[data-restart]");
  const overlayRestart = document.querySelector(".overlay-restart");
  const upgradeArea = document.querySelector("[data-upgrades]");
  const controlButtons = document.querySelectorAll("[data-control]");
  const driftMenus = document.querySelectorAll("[data-drift-menu]");
  const driftStartButtons = document.querySelectorAll("[data-drift-start]");
  const driftCarButtons = document.querySelectorAll("[data-drift-car]");
  const dashMenus = document.querySelectorAll("[data-dash-menu]");
  const dashStartButtons = document.querySelectorAll("[data-dash-start]");
  const dashLevelButtons = document.querySelectorAll("[data-dash-level]");
  const survivalMenus = document.querySelectorAll("[data-survival-menu]");
  const survivalStartButtons = document.querySelectorAll("[data-survival-start]");
  const survivalCharacterButtons = document.querySelectorAll("[data-survival-character]");

  const input = createInput();
  const game = createGame(gameType, input);
  let last = performance.now();
  let bestScore = Number(localStorage.getItem(`pixel-party-best-${gameType}`) || 0);

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    game.resize(canvas.width, canvas.height, dpr);
  }

  function updateHud() {
    scoreEl.textContent = Math.floor(game.score).toString();
    bestEl.textContent = Math.floor(bestScore).toString();
    statusEl.textContent = game.statusLabel();
    hintEl.textContent = game.hintText();
    barFill.style.width = `${Math.max(0, Math.min(100, game.barPercent()))}%`;
  }

  function setOverlay(show, title, text) {
    overlay.classList.toggle("visible", show);
    overlayTitle.textContent = title || "";
    overlayText.textContent = text || "";
  }

  function setUpgrades(options) {
    if (!upgradeArea) return;
    upgradeArea.innerHTML = "";
    if (overlayRestart) overlayRestart.classList.toggle("hidden", options.length > 0);
    options.forEach((upgrade) => {
      const button = document.createElement("button");
      button.className = "upgrade-card";
      button.type = "button";
      button.innerHTML = `<strong>${upgrade.title}</strong><p>${upgrade.description}</p>`;
      button.addEventListener("click", () => {
        game.chooseUpgrade(upgrade.id);
        setOverlay(false);
      });
      upgradeArea.appendChild(button);
    });
  }

  function syncDriftMenu() {
    if (!driftMenus.length || typeof game.isInMenu !== "function") return;
    const isVisible = game.isInMenu();
    driftMenus.forEach((menu) => {
      menu.classList.toggle("visible", isVisible);
      menu.setAttribute("aria-hidden", isVisible ? "false" : "true");
    });
    const selectedCar = game.selectedCar();
    driftCarButtons.forEach((button) => {
      button.classList.toggle("selected", button.dataset.driftCar === selectedCar);
    });
  }

  function syncDashMenu() {
    if (!dashMenus.length || typeof game.isInMenu !== "function") return;
    const isVisible = game.isInMenu();
    dashMenus.forEach((menu) => {
      menu.classList.toggle("visible", isVisible);
      menu.setAttribute("aria-hidden", isVisible ? "false" : "true");
    });
    const selectedLevel = game.selectedLevel();
    dashLevelButtons.forEach((button) => {
      button.classList.toggle("selected", button.dataset.dashLevel === selectedLevel);
    });
  }

  function syncSurvivalMenu() {
    if (!survivalMenus.length || typeof game.isInMenu !== "function") return;
    const isVisible = game.isInMenu();
    survivalMenus.forEach((menu) => {
      menu.classList.toggle("visible", isVisible);
      menu.setAttribute("aria-hidden", isVisible ? "false" : "true");
    });
    const selectedCharacter = game.selectedCharacter();
    survivalCharacterButtons.forEach((button) => {
      button.classList.toggle("selected", button.dataset.survivalCharacter === selectedCharacter);
    });
  }

  function endGame(message, detail) {
    if (upgradeArea) upgradeArea.innerHTML = "";
    if (overlayRestart) overlayRestart.classList.remove("hidden");
    bestScore = Math.max(bestScore, Math.floor(game.score));
    localStorage.setItem(`pixel-party-best-${gameType}`, String(bestScore));
    const earnedCoins = awardCoinsForRound(gameType, game.score, message);
    const rewardDetail = [detail, `Earned ${earnedCoins} coins.`].filter(Boolean).join(" ");
    setOverlay(true, message, rewardDetail);
  }

  restartButtons.forEach((button) => {
    button.addEventListener("click", () => {
      if (upgradeArea) upgradeArea.innerHTML = "";
      game.reset();
      setOverlay(false);
      syncDriftMenu();
      syncDashMenu();
      syncSurvivalMenu();
    });
  });

  driftStartButtons.forEach((button) => {
    button.addEventListener("click", () => {
      if (typeof game.start !== "function") return;
      game.start();
      setOverlay(false);
      syncDriftMenu();
    });
  });

  driftCarButtons.forEach((button) => {
    button.addEventListener("click", () => {
      if (typeof game.setCar !== "function") return;
      game.setCar(button.dataset.driftCar);
      syncDriftMenu();
    });
  });

  dashStartButtons.forEach((button) => {
    button.addEventListener("click", () => {
      if (typeof game.start !== "function") return;
      game.start();
      setOverlay(false);
      syncDashMenu();
    });
  });

  dashLevelButtons.forEach((button) => {
    button.addEventListener("click", () => {
      if (typeof game.setLevel !== "function") return;
      game.setLevel(button.dataset.dashLevel);
      syncDashMenu();
    });
  });

  survivalStartButtons.forEach((button) => {
    button.addEventListener("click", () => {
      if (typeof game.start !== "function") return;
      game.start();
      setOverlay(false);
      syncSurvivalMenu();
    });
  });

  survivalCharacterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      if (typeof game.setCharacter !== "function") return;
      game.setCharacter(button.dataset.survivalCharacter);
      syncSurvivalMenu();
    });
  });

  controlButtons.forEach((button) => {
    const action = button.dataset.control;
    button.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      input.press(action);
      if (action === "jump" || action === "fire" || action === "boost") {
        button.classList.add("pressed");
      }
    });
    button.addEventListener("pointerup", () => {
      input.release(action);
      button.classList.remove("pressed");
    });
    button.addEventListener("pointercancel", () => {
      input.release(action);
      button.classList.remove("pressed");
    });
    button.addEventListener("pointerleave", () => {
      input.release(action);
      button.classList.remove("pressed");
    });
  });

  const keyMap = {
    ArrowLeft: "left",
    ArrowRight: "right",
    ArrowUp: "up",
    ArrowDown: "down",
    a: "left",
    d: "right",
    w: "up",
    s: "down",
    " ": "jump",
    Enter: "jump",
    Shift: "boost",
    z: "fire",
    x: "fire"
  };

  window.addEventListener("keydown", (event) => {
    const action = keyMap[event.key];
    if (!action) return;
    if (["jump", "fire", "boost"].includes(action)) event.preventDefault();
    input.press(action);
  });

  window.addEventListener("keyup", (event) => {
    const action = keyMap[event.key];
    if (!action) return;
    input.release(action);
  });

  window.addEventListener("blur", () => input.clear());
  window.addEventListener("resize", resize);

  resize();
  game.reset();
  syncDriftMenu();
  syncDashMenu();
  syncSurvivalMenu();

  function frame(now) {
    const dt = Math.min(0.033, (now - last) / 1000 || 0.016);
    last = now;
    const outcome = game.update(dt);
    game.draw(ctx);
    updateHud();
    syncDriftMenu();
    syncDashMenu();
    syncSurvivalMenu();
    if (outcome?.type === "gameover") {
      endGame(outcome.title, outcome.detail);
    } else if (outcome?.type === "upgrade") {
      setOverlay(true, "Choose an upgrade", outcome.detail);
      setUpgrades(outcome.options);
    }
    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);

  function loadArcadeProfile() {
    const fallback = {
      coins: 0,
      ownedBackgrounds: ["classic"],
      selectedBackground: "classic"
    };

    try {
      const saved = JSON.parse(localStorage.getItem(shopStorageKey) || "{}");
      const ownedBackgrounds = Array.isArray(saved.ownedBackgrounds)
        ? saved.ownedBackgrounds.filter((id) => backgroundCatalog.some((background) => background.id === id))
        : fallback.ownedBackgrounds.slice();
      if (!ownedBackgrounds.includes("classic")) ownedBackgrounds.unshift("classic");

      const selectedBackground = ownedBackgrounds.includes(saved.selectedBackground)
        ? saved.selectedBackground
        : "classic";

      return {
        coins: Math.max(0, Math.floor(Number(saved.coins) || 0)),
        ownedBackgrounds: Array.from(new Set(ownedBackgrounds)),
        selectedBackground
      };
    } catch (error) {
      return { ...fallback, ownedBackgrounds: fallback.ownedBackgrounds.slice() };
    }
  }

  function saveArcadeProfile(profile) {
    try {
      localStorage.setItem(shopStorageKey, JSON.stringify({
        coins: Math.max(0, Math.floor(profile.coins)),
        ownedBackgrounds: Array.from(new Set(profile.ownedBackgrounds)),
        selectedBackground: profile.selectedBackground
      }));
    } catch (error) {
      // Local storage can be blocked in some browsers; the in-memory profile still works.
    }
  }

  function getBackground(id) {
    return backgroundCatalog.find((background) => background.id === id) || backgroundCatalog[0];
  }

  function applySelectedBackground(id) {
    document.body.dataset.background = getBackground(id).id;
  }

  function createShop(profile) {
    const host = document.querySelector(".topbar") || document.querySelector(".site-shell") || document.body;
    const shopBar = document.createElement("div");
    shopBar.className = "shop-bar";
    shopBar.innerHTML = `
      <div class="coin-chip" aria-live="polite">
        <span class="coin-mark" aria-hidden="true">C</span>
        <span><strong data-coin-count>0</strong><small>Coins</small></span>
      </div>
      <button class="action-button shop-open-button" data-shop-open type="button">Shop</button>
    `;

    if (host.classList.contains("site-shell")) {
      shopBar.classList.add("shop-bar-lobby");
      host.prepend(shopBar);
    } else {
      shopBar.classList.add("shop-bar-topbar");
      host.appendChild(shopBar);
    }

    const modal = document.createElement("div");
    modal.className = "shop-modal";
    modal.setAttribute("data-shop-modal", "");
    modal.setAttribute("aria-hidden", "true");
    modal.innerHTML = `
      <section class="shop-dialog" role="dialog" aria-modal="true" aria-labelledby="shop-title">
        <div class="shop-head">
          <div>
            <span class="subtle-label">Background Shop</span>
            <h2 id="shop-title">Make the arcade yours</h2>
            <p>Buy looks with coins from finished rounds. Backgrounds stay behind the arcade frame.</p>
          </div>
          <button class="shop-close" data-shop-close type="button" aria-label="Close shop">X</button>
        </div>
        <div class="shop-grid" data-shop-grid></div>
      </section>
    `;
    document.body.appendChild(modal);

    const openShop = () => {
      renderShop(profile, shopBar, modal);
      modal.classList.add("visible");
      modal.setAttribute("aria-hidden", "false");
    };

    const closeShop = () => {
      modal.classList.remove("visible");
      modal.setAttribute("aria-hidden", "true");
    };

    shopBar.querySelector("[data-shop-open]").addEventListener("click", openShop);
    modal.querySelector("[data-shop-close]").addEventListener("click", closeShop);
    modal.addEventListener("click", (event) => {
      if (event.target === modal) closeShop();

      const actionButton = event.target.closest("[data-shop-action]");
      if (!actionButton) return;
      const background = getBackground(actionButton.dataset.backgroundId);
      const ownsBackground = profile.ownedBackgrounds.includes(background.id);

      if (actionButton.dataset.shopAction === "buy") {
        if (ownsBackground || profile.coins < background.price) return;
        profile.coins -= background.price;
        profile.ownedBackgrounds.push(background.id);
      }

      if (profile.ownedBackgrounds.includes(background.id)) {
        profile.selectedBackground = background.id;
        applySelectedBackground(background.id);
      }

      saveArcadeProfile(profile);
      renderShop(profile, shopBar, modal);
    });

    window.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeShop();
    });

    renderShop(profile, shopBar, modal);
    return () => renderShop(profile, shopBar, modal);
  }

  function renderShop(profile, shopBar, modal) {
    const coinCount = shopBar.querySelector("[data-coin-count]");
    if (coinCount) coinCount.textContent = Math.floor(profile.coins).toString();

    const shopGrid = modal.querySelector("[data-shop-grid]");
    if (!shopGrid) return;
    shopGrid.innerHTML = backgroundCatalog.map((background) => {
      const owned = profile.ownedBackgrounds.includes(background.id);
      const equipped = profile.selectedBackground === background.id;
      const affordable = profile.coins >= background.price;
      const action = equipped
        ? { text: "Equipped", disabled: true, kind: "equip" }
        : owned
          ? { text: "Equip", disabled: false, kind: "equip" }
          : { text: affordable ? `Buy ${background.price}` : `${background.price - profile.coins} more coins`, disabled: !affordable, kind: "buy" };

      return `
        <article class="background-card${equipped ? " equipped" : ""}">
          <div class="shop-preview" data-preview="${background.id}" aria-hidden="true"></div>
          <div class="background-card-copy">
            <div class="background-card-title">
              <h3>${background.name}</h3>
              <span>${background.tier}</span>
            </div>
            <p>${background.summary}</p>
          </div>
          <div class="background-card-foot">
            <span class="background-price">${owned ? "Owned" : `${background.price} coins`}</span>
            <button class="action-button shop-action" data-shop-action="${action.kind}" data-background-id="${background.id}" type="button"${action.disabled ? " disabled" : ""}>${action.text}</button>
          </div>
        </article>
      `;
    }).join("");
  }

  function awardCoinsForRound(type, scoreValue, title) {
    const cleanScore = Math.max(0, Math.floor(scoreValue || 0));
    const rewardRules = {
      drift: { base: 4, scale: 120, cap: 70 },
      dash: { base: 5, scale: 110, cap: 85 },
      survive: { base: 6, scale: 180, cap: 95 }
    };
    const rule = rewardRules[type] || rewardRules.drift;
    const clearBonus = title === "Level Clear!" ? 20 : 0;
    const earnedCoins = Math.max(2, Math.min(rule.cap, rule.base + Math.floor(cleanScore / rule.scale) + clearBonus));
    arcadeProfile.coins += earnedCoins;
    saveArcadeProfile(arcadeProfile);
    syncShopUi();
    return earnedCoins;
  }

  function createInput() {
    const state = new Set();
    return {
      press(action) {
        state.add(action);
      },
      release(action) {
        state.delete(action);
      },
      down(action) {
        return state.has(action);
      },
      clear() {
        state.clear();
      }
    };
  }

  function createGame(type, input) {
    if (type === "drift") return createDriftGame(input);
    if (type === "dash") return createDashGame(input);
    return createSurvivalGame(input);
  }

  function createDriftGame(input) {
    let width = 0;
    let height = 0;
    let dpr = 1;
    const roadPattern = [0.5, 0.5, 0.6, 0.62, 0.43, 0.36, 0.38, 0.55, 0.69, 0.67, 0.53, 0.42, 0.45, 0.62];
    const carSkins = {
      sunbolt: { body: "#ffcf5a", glass: "#0b1b2f", light: "#fff9c8", tail: "#ff7aa2" },
      mint: { body: "#7cf7d4", glass: "#09213f", light: "#f4fbff", tail: "#ffcf5a" },
      berry: { body: "#ff7aa2", glass: "#101b35", light: "#fff9c8", tail: "#7cf7d4" },
      blue: { body: "#8fb4ff", glass: "#07111f", light: "#f4fbff", tail: "#ffcf5a" }
    };
    let selectedCar = localStorage.getItem("pixel-party-drift-car") || "sunbolt";
    if (!carSkins[selectedCar]) selectedCar = "sunbolt";
    let state = "menu";
    let idleTime = 0;
    const car = { x: 0.5, y: 0.76, vx: 0, alive: true };
    const road = { scroll: 0, speed: 0 };
    let score = 0;

    function resetRun() {
      score = 0;
      road.scroll = 0;
      road.speed = 0;
      car.x = 0.5;
      car.vx = 0;
      car.alive = true;
      game.score = score;
    }

    function difficulty() {
      return clamp(score / 3800, 0, 1);
    }

    function roadProfile() {
      const level = difficulty();
      return {
        level,
        half: driftRoadHalf(width, dpr, level),
        turnScale: 0.68 + level * 0.42,
        stepScale: 1 - level * 0.14
      };
    }

    const game = {
      score,
      reset() {
        state = "menu";
        resetRun();
      },
      start() {
        state = "playing";
        resetRun();
      },
      setCar(id) {
        if (!carSkins[id]) return;
        selectedCar = id;
        localStorage.setItem("pixel-party-drift-car", selectedCar);
      },
      selectedCar() {
        return selectedCar;
      },
      isInMenu() {
        return state === "menu";
      },
      resize(w, h, scale) {
        width = w;
        height = h;
        dpr = scale;
      },
      update(dt) {
        idleTime += dt;
        if (state !== "playing" || !car.alive) return null;
        const steer = (input.down("left") ? -1 : 0) + (input.down("right") ? 1 : 0);
        const profile = roadProfile();
        const speedTarget = (220 + profile.level * 205) * dpr;
        road.speed += (speedTarget - road.speed) * Math.min(1, dt * 2.8);
        road.scroll += road.speed * dt;
        car.vx += steer * dt * (1.72 + profile.level * 0.5);
        car.vx *= Math.pow(0.82, dt * 60);
        car.x = clamp(car.x + car.vx * dt, 0.08, 0.92);
        score += (road.speed / Math.max(1, dpr)) * dt * 0.55;
        game.score = score;
        const carWorld = road.scroll + height * (1 - car.y);
        const center = driftRoadCenter(carWorld, dpr, roadPattern, profile.turnScale, profile.stepScale) * width;
        const carHalf = 18 * dpr;
        if (Math.abs(width * car.x - center) > profile.half - carHalf) {
          car.alive = false;
          state = "crashed";
          return { type: "gameover", title: "Crash!", detail: "You slid off the road. Restart and steer into the next bend earlier." };
        }
        return null;
      },
      draw(ctx) {
        drawBackground(ctx, width, height, "#09213f");
        const profile = roadProfile();
        const previewScroll = state === "menu" ? idleTime * 110 * dpr : road.scroll;
        drawDriftRoad(ctx, width, height, previewScroll, profile.half, dpr, roadPattern, profile.turnScale, profile.stepScale);
        const carWorld = previewScroll + height * (1 - car.y);
        const parkedX = state === "menu"
          ? driftRoadCenter(carWorld, dpr, roadPattern, profile.turnScale, profile.stepScale) * width
          : width * car.x;
        drawCar(ctx, parkedX, height * car.y, 36 * dpr, 70 * dpr, carSkins[selectedCar], car.vx * 0.75);
        drawTopHUD(ctx, width, height, state === "menu" ? "Drift Boss Garage" : `Distance ${Math.floor(score)}`);
      },
      statusLabel() {
        if (state === "menu") return "Garage";
        return car.alive ? "Drifting" : "Crashed";
      },
      hintText() {
        return state === "menu" ? "Choose a car and start the run." : "Hold left/right to follow the road.";
      },
      barPercent() {
        return state === "menu" ? 0 : Math.min(100, (score % 500) / 5);
      }
    };
    return game;
  }

  function createDashGame(input) {
    let width = 0;
    let height = 0;
    let dpr = 1;
    let score = 0;
    let time = 0;
    let alive = true;
    let state = "menu";
    const player = { x: 0.16, lift: 0, vy: 0, onGround: true };
    const obstacles = [];
    let spawnTimer = 0;
    let lastJump = false;
    const levels = {
      easySteps: {
        label: "Easy Steps",
        tag: "Easy",
        goal: 900,
        speedBase: 285,
        speedGain: 85,
        speedRamp: 0.06,
        spawnBase: 1.45,
        spawnMin: 1.05,
        spawnDrop: 0.24,
        spawnScale: 3200,
        spikeMin: 25,
        spikeMax: 32,
        doubleChance: 0,
        jump: 700,
        gravity: 1780,
        colorA: "#7cf7d4",
        colorB: "#ffcf5a"
      },
      sunsetHop: {
        label: "Sunset Hop",
        tag: "Easy",
        goal: 1250,
        speedBase: 330,
        speedGain: 120,
        speedRamp: 0.07,
        spawnBase: 1.26,
        spawnMin: 0.9,
        spawnDrop: 0.28,
        spawnScale: 3000,
        spikeMin: 28,
        spikeMax: 38,
        doubleChance: 0.08,
        jump: 715,
        gravity: 1820,
        colorA: "#ffcf5a",
        colorB: "#ff7aa2"
      },
      spikeAlley: {
        label: "Spike Alley",
        tag: "Hard",
        goal: 1700,
        speedBase: 380,
        speedGain: 190,
        speedRamp: 0.09,
        spawnBase: 1.08,
        spawnMin: 0.78,
        spawnDrop: 0.3,
        spawnScale: 2700,
        spikeMin: 31,
        spikeMax: 43,
        doubleChance: 0.18,
        jump: 725,
        gravity: 1860,
        colorA: "#ff7aa2",
        colorB: "#ffcf5a"
      },
      turboRush: {
        label: "Turbo Rush",
        tag: "Very Hard",
        goal: 2200,
        speedBase: 420,
        speedGain: 240,
        speedRamp: 0.1,
        spawnBase: 0.98,
        spawnMin: 0.7,
        spawnDrop: 0.26,
        spawnScale: 2600,
        spikeMin: 32,
        spikeMax: 45,
        doubleChance: 0.24,
        jump: 735,
        gravity: 1900,
        colorA: "#ff6a7d",
        colorB: "#8fb4ff"
      }
    };
    let selectedLevel = localStorage.getItem("pixel-party-dash-level") || "easySteps";
    if (!levels[selectedLevel]) selectedLevel = "easySteps";

    function currentLevel() {
      return levels[selectedLevel];
    }

    function resetRun() {
      score = 0;
      time = 0;
      alive = true;
      player.x = 0.16;
      player.lift = 0;
      player.vy = 0;
      player.onGround = true;
      obstacles.length = 0;
      spawnTimer = 0.75;
      lastJump = false;
      game.score = score;
    }

    function reset() {
      state = "menu";
      resetRun();
    }

    function spawnObstacle(level) {
      const size = (level.spikeMin + Math.random() * (level.spikeMax - level.spikeMin)) * dpr;
      const count = Math.random() < level.doubleChance ? 2 : 1;
      const gap = (26 + Math.random() * 12) * dpr;
      for (let i = 0; i < count; i++) {
        obstacles.push({
          x: width + 80 * dpr + i * (size + gap),
          halfWidth: size * 0.52,
          height: size,
          color: (obstacles.length + i) % 2 ? level.colorA : level.colorB
        });
      }
    }

    const game = {
      score,
      reset,
      start() {
        state = "playing";
        resetRun();
      },
      setLevel(id) {
        if (!levels[id]) return;
        selectedLevel = id;
        localStorage.setItem("pixel-party-dash-level", selectedLevel);
        if (state === "menu") resetRun();
      },
      selectedLevel() {
        return selectedLevel;
      },
      isInMenu() {
        return state === "menu";
      },
      resize(w, h, scale) {
        width = w;
        height = h;
        dpr = scale;
      },
      update(dt) {
        time += dt;
        if (state !== "playing" || !alive) return null;
        const level = currentLevel();
        score += dt * (level.speedBase * 0.34);
        game.score = score;
        const jumpPressed = input.down("jump");
        if (jumpPressed && !lastJump && player.onGround) {
          player.vy = level.jump * dpr;
          player.onGround = false;
        }
        lastJump = jumpPressed;
        player.lift += player.vy * dt;
        player.vy -= level.gravity * dpr * dt;
        if (player.lift <= 0) {
          player.lift = 0;
          player.vy = 0;
          player.onGround = true;
        }
        spawnTimer -= dt;
        if (spawnTimer <= 0) {
          spawnObstacle(level);
          spawnTimer = Math.max(level.spawnMin, level.spawnBase - Math.min(level.spawnDrop, score / level.spawnScale));
        }
        const speed = (level.speedBase + Math.min(level.speedGain, score * level.speedRamp)) * dpr;
        for (const obstacle of obstacles) {
          obstacle.x -= dt * speed;
        }
        while (obstacles.length && obstacles[0].x + obstacles[0].halfWidth < -40 * dpr) {
          obstacles.shift();
        }
        const groundY = height * 0.78;
        const cubeSize = 32 * dpr;
        const playerBottom = groundY - player.lift;
        const playerBox = {
          x: width * player.x - cubeSize / 2 + 3 * dpr,
          y: playerBottom - cubeSize + 3 * dpr,
          w: cubeSize - 6 * dpr,
          h: cubeSize - 6 * dpr
        };
        for (const obstacle of obstacles) {
          if (rectTriangleOverlap(playerBox, spikeTriangle(obstacle, groundY))) {
            alive = false;
            state = "crashed";
            return { type: "gameover", title: "Boom!", detail: "The cube touched the spike itself. Try jumping a little earlier." };
          }
        }
        if (score >= level.goal) {
          score = level.goal;
          game.score = score;
          alive = false;
          state = "complete";
          return { type: "gameover", title: "Level Clear!", detail: `You finished ${level.label}. Pick another level or replay this one.` };
        }
        return null;
      },
      draw(ctx) {
        const level = currentLevel();
        drawDashBackground(ctx, width, height, dpr, time);
        const groundY = height * 0.78;
        ctx.fillStyle = "#112345";
        ctx.fillRect(0, groundY, width, height - groundY);
        ctx.fillStyle = "#7cf7d4";
        ctx.fillRect(0, groundY - 8 * dpr, width, 8 * dpr);
        for (const obstacle of obstacles) {
          drawSpike(ctx, obstacle.x, groundY, obstacle.halfWidth, obstacle.height, obstacle.color);
        }
        const cubeSize = 32 * dpr;
        const playerBottom = groundY - player.lift;
        drawDashCube(ctx, width * player.x, playerBottom - cubeSize / 2, cubeSize, alive ? "#7cf7d4" : "#ff7a7a", time);
        drawTopHUD(ctx, width, height, state === "menu" ? "Choose a Dash Level" : `${level.label} ${Math.floor(score)}/${level.goal}`);
      },
      statusLabel() {
        if (state === "menu") return "Choose level";
        if (state === "complete") return "Level clear";
        return alive ? currentLevel().label : "Crashed";
      },
      hintText() {
        return state === "menu" ? "Choose a level, then start." : "Tap or press space to jump over spikes.";
      },
      barPercent() {
        return state === "menu" ? 0 : Math.min(100, (score / currentLevel().goal) * 100);
      }
    };
    return game;
  }

  function createSurvivalGame(input) {
    let width = 0;
    let height = 0;
    let dpr = 1;
    let score = 0;
    let alive = true;
    let state = "menu";
    let wave = 1;
    let xp = 0;
    let xpMax = 100;
    let pausedForUpgrade = false;
    let fireCooldown = 0;
    let spawnTimer = 0;
    let hitCooldown = 0;
    let boomerangCooldown = 0;
    let mineCooldown = 0;
    let droneCooldown = 0;
    let novaCooldown = 0;
    let repairTimer = 0;
    let time = 0;
    const camera = { x: 0, y: 0 };
    const characters = {
      ranger: { name: "Ranger", color: "#f4fbff", speed: 245, health: 6, damage: 1, fireRate: 0.34, magnet: 0, tech: { splitShot: 1 } },
      engineer: { name: "Engineer", color: "#7cf7d4", speed: 220, health: 6, damage: 1, fireRate: 0.38, magnet: 0, tech: { drone: 1, recycler: 1 } },
      guardian: { name: "Guardian", color: "#ffcf5a", speed: 205, health: 9, damage: 1, fireRate: 0.42, magnet: 0, tech: { forceField: 1, phaseShield: 1 } },
      runner: { name: "Runner", color: "#ff7aa2", speed: 285, health: 5, damage: 0.9, fireRate: 0.29, magnet: 0, tech: { rocketBoots: 1 } }
    };
    let selectedCharacter = localStorage.getItem("pixel-party-survival-character") || "ranger";
    if (!characters[selectedCharacter]) selectedCharacter = "ranger";
    const player = {
      x: 0,
      y: 0,
      speed: 220,
      health: 6,
      maxHealth: 6,
      damage: 1,
      fireRate: 0.35,
      magnet: 0,
      aimX: 1,
      aimY: 0,
      color: "#f4fbff"
    };
    const tech = {
      boomerang: 0,
      forceField: 0,
      splitShot: 0,
      orbitBlade: 0,
      iceMines: 0,
      shockNova: 0,
      rocketBoots: 0,
      nanoRepair: 0,
      gravityMagnet: 0,
      phaseShield: 0,
      plasmaCore: 0,
      drone: 0,
      recycler: 0
    };
    const zombies = [];
    const orbs = [];
    const bullets = [];
    const gadgets = [];

    function resetTech() {
      Object.keys(tech).forEach((key) => {
        tech[key] = 0;
      });
      const starterTech = characters[selectedCharacter].tech;
      Object.keys(starterTech).forEach((key) => {
        tech[key] = starterTech[key];
      });
    }

    function resetRun() {
      const character = characters[selectedCharacter];
      score = 0;
      alive = true;
      wave = 1;
      xp = 0;
      xpMax = 100;
      pausedForUpgrade = false;
      fireCooldown = 0;
      spawnTimer = 0;
      hitCooldown = 0;
      boomerangCooldown = 0;
      mineCooldown = 0;
      droneCooldown = 0;
      novaCooldown = 2.5;
      repairTimer = 0;
      time = 0;
      player.x = 0;
      player.y = 0;
      player.speed = character.speed;
      player.health = character.health;
      player.maxHealth = character.health;
      player.damage = character.damage;
      player.fireRate = character.fireRate;
      player.magnet = character.magnet;
      player.aimX = 1;
      player.aimY = 0;
      player.color = character.color;
      camera.x = -width / 2;
      camera.y = -height / 2;
      resetTech();
      zombies.length = 0;
      orbs.length = 0;
      bullets.length = 0;
      gadgets.length = 0;
      game.score = score;
    }

    function reset() {
      state = "menu";
      resetRun();
    }

    function spawnZombie() {
      const side = Math.floor(Math.random() * 4);
      const margin = 130 * dpr;
      const x = side === 0 ? camera.x - margin : side === 1 ? camera.x + width + margin : camera.x + Math.random() * width;
      const y = side === 2 ? camera.y - margin : side === 3 ? camera.y + height + margin : camera.y + Math.random() * height;
      const hp = 1 + Math.floor(wave / 3);
      zombies.push({
        x,
        y,
        r: (12 + Math.random() * 8) * dpr,
        speed: (60 + wave * 12 + Math.random() * 40) * dpr,
        hp,
        maxHp: hp,
        slow: 0
      });
    }

    function spawnOrb(x, y) {
      orbs.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 50 * dpr,
        vy: (Math.random() - 0.5) * 50 * dpr,
        value: 24
      });
    }

    function fireShot(dx, dy, spread = 0) {
      const cos = Math.cos(spread);
      const sin = Math.sin(spread);
      const aimX = dx * cos - dy * sin;
      const aimY = dx * sin + dy * cos;
      bullets.push({
        x: player.x,
        y: player.y,
        vx: aimX * (560 + tech.plasmaCore * 55) * dpr,
        vy: aimY * (560 + tech.plasmaCore * 55) * dpr,
        life: 1.15 + tech.plasmaCore * 0.18,
        damage: player.damage + tech.plasmaCore * 0.35,
        pierce: tech.plasmaCore,
        type: "shot"
      });
    }

    function fireBoomerang(dx, dy) {
      bullets.push({
        x: player.x,
        y: player.y,
        vx: dx * 440 * dpr,
        vy: dy * 440 * dpr,
        life: 1.6 + tech.boomerang * 0.16,
        age: 0,
        damage: player.damage * (1.3 + tech.boomerang * 0.18),
        pierce: 99,
        type: "boomerang",
        hit: new Set()
      });
      boomerangCooldown = Math.max(0.55, 1.25 - tech.boomerang * 0.12);
    }

    function damageZombie(zombie, amount) {
      zombie.hp -= amount;
      if (zombie.hp > 0) return false;
      spawnOrb(zombie.x, zombie.y);
      score += 28 + tech.recycler * 8;
      xp += tech.recycler * 4;
      return true;
    }

    function buildUpgrades() {
      const pool = [
        { id: "boomerang", title: "Boomerang Rig", description: "Launches a returning blade in your aim direction." },
        { id: "forceField", title: "Force Field", description: "Adds an energy ring that burns and pushes nearby zombies." },
        { id: "splitShot", title: "Split Shot", description: "Fires extra side shots in the direction you are aiming." },
        { id: "orbitBlade", title: "Orbit Blade", description: "Adds a spinning blade that cuts enemies around you." },
        { id: "iceMines", title: "Ice Mines", description: "Drops slowing mines while you move." },
        { id: "shockNova", title: "Shock Nova", description: "Periodically blasts nearby zombies away from you." },
        { id: "rocketBoots", title: "Rocket Boots", description: "Boosts movement speed for exploring the open world." },
        { id: "nanoRepair", title: "Nano Repair", description: "Slowly repairs your health during the run." },
        { id: "gravityMagnet", title: "Gravity Magnet", description: "Pulls XP orbs in from much farther away." },
        { id: "phaseShield", title: "Phase Shield", description: "Reduces contact damage and gives safer recovery time." },
        { id: "plasmaCore", title: "Plasma Core", description: "Ammo hits harder, flies longer, and can pierce enemies." },
        { id: "drone", title: "Helper Drone", description: "Adds a tech drone that fires support sparks." },
        { id: "recycler", title: "Orb Recycler", description: "Zombies drop richer tech scrap and XP." }
      ];
      const shuffled = pool.slice().sort(() => Math.random() - 0.5);
      return shuffled.slice(0, 4);
    }

    function chooseUpgrade(id) {
      if (id === "rocketBoots") player.speed += 34;
      else if (id === "nanoRepair") {
        tech.nanoRepair += 1;
        player.maxHealth += 1;
        player.health = Math.min(player.maxHealth, player.health + 2);
      } else if (id === "gravityMagnet") {
        tech.gravityMagnet += 1;
        player.magnet += 1;
      } else if (Object.prototype.hasOwnProperty.call(tech, id)) {
        tech[id] += 1;
      }
      pausedForUpgrade = false;
      xp = 0;
      xpMax = Math.round(xpMax * 1.2 + 24);
      wave += 1;
      spawnTimer = 0.35;
    }

    const game = {
      score,
      reset,
      start() {
        state = "playing";
        resetRun();
      },
      setCharacter(id) {
        if (!characters[id]) return;
        selectedCharacter = id;
        localStorage.setItem("pixel-party-survival-character", selectedCharacter);
        if (state === "menu") resetRun();
      },
      selectedCharacter() {
        return selectedCharacter;
      },
      isInMenu() {
        return state === "menu";
      },
      resize(w, h, scale) {
        width = w;
        height = h;
        dpr = scale;
      },
      chooseUpgrade,
      update(dt) {
        time += dt;
        if (state !== "playing" || !alive) return null;
        if (pausedForUpgrade) {
          return null;
        }
        score += dt * 100 + wave * dt * 10;
        game.score = score;
        hitCooldown = Math.max(0, hitCooldown - dt);
        boomerangCooldown = Math.max(0, boomerangCooldown - dt);
        mineCooldown = Math.max(0, mineCooldown - dt);
        droneCooldown = Math.max(0, droneCooldown - dt);
        novaCooldown = Math.max(0, novaCooldown - dt);
        const moveX = (input.down("left") ? -1 : 0) + (input.down("right") ? 1 : 0);
        const moveY = (input.down("up") ? -1 : 0) + (input.down("down") ? 1 : 0);
        const moveLen = Math.hypot(moveX, moveY) || 1;
        if (moveX || moveY) {
          player.aimX = moveX / moveLen;
          player.aimY = moveY / moveLen;
          player.x += player.aimX * player.speed * dpr * dt;
          player.y += player.aimY * player.speed * dpr * dt;
          if (tech.iceMines > 0 && mineCooldown <= 0) {
            gadgets.push({ type: "mine", x: player.x - player.aimX * 34 * dpr, y: player.y - player.aimY * 34 * dpr, r: (24 + tech.iceMines * 4) * dpr, life: 7, arm: 0.35 });
            mineCooldown = Math.max(0.75, 1.55 - tech.iceMines * 0.15);
          }
        }
        camera.x += (player.x - width / 2 - camera.x) * Math.min(1, dt * 7);
        camera.y += (player.y - height / 2 - camera.y) * Math.min(1, dt * 7);

        spawnTimer -= dt;
        if (spawnTimer <= 0) {
          const batch = 1 + Math.floor(wave / 2);
          for (let i = 0; i < batch; i++) spawnZombie();
          spawnTimer = Math.max(0.55, 1.4 - wave * 0.08);
        }

        fireCooldown -= dt;
        if (fireCooldown <= 0) {
          fireShot(player.aimX, player.aimY);
          if (tech.splitShot > 0) {
            fireShot(player.aimX, player.aimY, 0.34);
            fireShot(player.aimX, player.aimY, -0.34);
          }
          if (tech.boomerang > 0 && boomerangCooldown <= 0) fireBoomerang(player.aimX, player.aimY);
          fireCooldown = player.fireRate;
        }

        if (tech.drone > 0 && droneCooldown <= 0) {
          const nearest = findNearest(zombies, player.x, player.y);
          if (nearest) {
            const dx = nearest.x - player.x;
            const dy = nearest.y - player.y;
            const len = Math.hypot(dx, dy) || 1;
            bullets.push({
              x: player.x,
              y: player.y,
              vx: (dx / len) * 470 * dpr,
              vy: (dy / len) * 470 * dpr,
              life: 0.9,
              damage: 0.6 + tech.drone * 0.25,
              pierce: 0,
              type: "drone"
            });
          }
          droneCooldown = Math.max(0.36, 0.95 - tech.drone * 0.09);
        }

        for (const zombie of zombies) {
          const dx = player.x - zombie.x;
          const dy = player.y - zombie.y;
          const len = Math.hypot(dx, dy) || 1;
          const slow = zombie.slow > 0 ? 0.48 : 1;
          zombie.x += (dx / len) * zombie.speed * slow * dt;
          zombie.y += (dy / len) * zombie.speed * slow * dt;
          zombie.slow = Math.max(0, zombie.slow - dt);
        }

        for (const bullet of bullets) {
          bullet.age = (bullet.age || 0) + dt;
          if (bullet.type === "boomerang" && bullet.age > 0.62) {
            const dx = player.x - bullet.x;
            const dy = player.y - bullet.y;
            const len = Math.hypot(dx, dy) || 1;
            bullet.vx += (dx / len) * 820 * dpr * dt;
            bullet.vy += (dy / len) * 820 * dpr * dt;
          }
          bullet.x += bullet.vx * dt;
          bullet.y += bullet.vy * dt;
          bullet.life -= dt;
        }

        for (const gadget of gadgets) {
          gadget.life -= dt;
          gadget.arm = Math.max(0, gadget.arm - dt);
        }

        for (const orb of orbs) {
          orb.x += orb.vx * dt;
          orb.y += orb.vy * dt;
          const dx = player.x - orb.x;
          const dy = player.y - orb.y;
          const len = Math.hypot(dx, dy) || 1;
          const magnetRange = (170 + tech.gravityMagnet * 90 + player.magnet * 35) * dpr;
          if ((player.magnet > 0 || tech.gravityMagnet > 0) && len < magnetRange) {
            orb.x += (dx / len) * (115 + tech.gravityMagnet * 45 + player.magnet * 35) * dpr * dt;
            orb.y += (dy / len) * (115 + tech.gravityMagnet * 45 + player.magnet * 35) * dpr * dt;
          }
        }

        for (let i = zombies.length - 1; i >= 0; i--) {
          const zombie = zombies[i];
          let removed = false;
          for (let j = bullets.length - 1; j >= 0; j--) {
            const bullet = bullets[j];
            if (Math.hypot(bullet.x - zombie.x, bullet.y - zombie.y) < zombie.r + 6 * dpr) {
              if (bullet.hit?.has(zombie)) continue;
              if (bullet.hit) bullet.hit.add(zombie);
              zombie.hp -= bullet.damage;
              if (bullet.type !== "boomerang") {
                bullet.pierce -= 1;
                if (bullet.pierce < 0) bullet.life = 0;
              }
              if (damageZombie(zombie, 0)) {
                zombies.splice(i, 1);
                removed = true;
              }
              break;
            }
          }
          if (removed) continue;
        }

        const fieldRadius = tech.forceField > 0 ? (58 + tech.forceField * 16) * dpr : 0;
        const orbitCount = Math.min(4, tech.orbitBlade);
        for (let i = zombies.length - 1; i >= 0; i--) {
          const zombie = zombies[i];
          const dx = zombie.x - player.x;
          const dy = zombie.y - player.y;
          const dist = Math.hypot(dx, dy) || 1;
          if (fieldRadius && dist < fieldRadius + zombie.r) {
            zombie.x += (dx / dist) * 68 * dpr * dt;
            zombie.y += (dy / dist) * 68 * dpr * dt;
            if (damageZombie(zombie, (0.8 + tech.forceField * 0.32) * dt)) {
              zombies.splice(i, 1);
              continue;
            }
          }
          if (orbitCount) {
            for (let blade = 0; blade < orbitCount; blade++) {
              const angle = time * (2.8 + tech.orbitBlade * 0.18) + blade * (Math.PI * 2 / orbitCount);
              const bx = player.x + Math.cos(angle) * (46 + tech.orbitBlade * 6) * dpr;
              const by = player.y + Math.sin(angle) * (46 + tech.orbitBlade * 6) * dpr;
              if (Math.hypot(zombie.x - bx, zombie.y - by) < zombie.r + 10 * dpr) {
                if (damageZombie(zombie, (2.2 + tech.orbitBlade * 0.4) * dt)) {
                  zombies.splice(i, 1);
                }
                break;
              }
            }
          }
        }

        for (let i = gadgets.length - 1; i >= 0; i--) {
          const gadget = gadgets[i];
          if (gadget.life <= 0) {
            gadgets.splice(i, 1);
            continue;
          }
          if (gadget.type !== "mine" || gadget.arm > 0) continue;
          for (let j = zombies.length - 1; j >= 0; j--) {
            const zombie = zombies[j];
            if (Math.hypot(zombie.x - gadget.x, zombie.y - gadget.y) < gadget.r + zombie.r) {
              zombie.slow = 2.4 + tech.iceMines * 0.35;
              if (damageZombie(zombie, 1.2 + tech.iceMines * 0.55)) zombies.splice(j, 1);
              gadget.life = 0;
            }
          }
        }

        if (tech.shockNova > 0 && novaCooldown <= 0) {
          const radius = (120 + tech.shockNova * 28) * dpr;
          for (let i = zombies.length - 1; i >= 0; i--) {
            const zombie = zombies[i];
            const dx = zombie.x - player.x;
            const dy = zombie.y - player.y;
            const dist = Math.hypot(dx, dy) || 1;
            if (dist < radius) {
              zombie.x += (dx / dist) * 52 * dpr;
              zombie.y += (dy / dist) * 52 * dpr;
              if (damageZombie(zombie, 1.4 + tech.shockNova * 0.45)) zombies.splice(i, 1);
            }
          }
          novaCooldown = Math.max(3.5, 6.5 - tech.shockNova * 0.5);
        }

        if (tech.nanoRepair > 0 && player.health < player.maxHealth) {
          repairTimer += dt;
          if (repairTimer >= Math.max(1.2, 3.4 - tech.nanoRepair * 0.35)) {
            player.health = Math.min(player.maxHealth, player.health + 1);
            repairTimer = 0;
          }
        }

        for (let i = orbs.length - 1; i >= 0; i--) {
          const orb = orbs[i];
          const dx = player.x - orb.x;
          const dy = player.y - orb.y;
          if (Math.hypot(dx, dy) < 26 * dpr) {
            orbs.splice(i, 1);
            xp += orb.value;
          }
        }

        zombies.forEach((zombie) => {
          const dx = zombie.x - player.x;
          const dy = zombie.y - player.y;
          const dist = Math.hypot(dx, dy) || 1;
          if (dist < zombie.r + 16 * dpr && hitCooldown <= 0) {
            const shieldReduction = (tech.forceField ? 0.5 : 1) * (tech.phaseShield ? 0.65 : 1);
            player.health -= shieldReduction;
            hitCooldown = tech.phaseShield ? 0.72 : 0.48;
            zombie.x += (dx / dist) * 26 * dpr;
            zombie.y += (dy / dist) * 26 * dpr;
          }
        });

        for (let i = bullets.length - 1; i >= 0; i--) {
          if (bullets[i].life <= 0) bullets.splice(i, 1);
        }
        while (orbs.length > 120) orbs.shift();
        while (zombies.length > 80) zombies.shift();

        if (xp >= xpMax) {
          pausedForUpgrade = true;
          return {
            type: "upgrade",
            detail: "Choose one new tech upgrade for the next wave.",
            options: buildUpgrades()
          };
        }

        if (player.health <= 0) {
          alive = false;
          state = "defeated";
          return { type: "gameover", title: "The zombies got you", detail: "Try a different upgrade path and keep moving." };
        }

        return null;
      },
      draw(ctx) {
        drawBackground(ctx, width, height, "#061624");
        drawArenaGrid(ctx, width, height, dpr, camera.x, camera.y);
        const toScreen = (item) => ({ x: item.x - camera.x, y: item.y - camera.y });
        for (const orb of orbs) {
          const p = toScreen(orb);
          drawOrb(ctx, p.x, p.y, 8 * dpr, "#ffcf5a");
        }
        for (const gadget of gadgets) {
          const p = toScreen(gadget);
          drawMine(ctx, p.x, p.y, gadget.r, gadget.arm > 0);
        }
        for (const zombie of zombies) {
          const p = toScreen(zombie);
          drawZombie(ctx, p.x, p.y, zombie.r, zombie.slow > 0 ? "#8fb4ff" : "#7cf7d4");
        }
        for (const bullet of bullets) {
          const p = toScreen(bullet);
          drawBullet(ctx, p.x, p.y, bullet.type === "boomerang" ? 8 * dpr : 5 * dpr, bullet.type === "drone" ? "#8fb4ff" : bullet.type === "boomerang" ? "#ffcf5a" : "#ff7aa2");
        }
        const px = player.x - camera.x;
        const py = player.y - camera.y;
        if (tech.forceField > 0) drawForceField(ctx, px, py, (58 + tech.forceField * 16) * dpr);
        if (tech.orbitBlade > 0) drawOrbitBlades(ctx, px, py, dpr, time, tech.orbitBlade);
        if (tech.drone > 0) drawDrone(ctx, px, py, dpr, time);
        drawPlayer(ctx, px, py, 18 * dpr, timeToSpin(score), hitCooldown > 0, player.color);
        drawAimLine(ctx, px, py, player.aimX, player.aimY, dpr);
        drawTopHUD(ctx, width, height, state === "menu" ? "Choose a Survivor" : `Wave ${wave}`);
        drawSurvivalStatus(ctx, width, height, player.health, player.maxHealth, xp, xpMax);
      },
      statusLabel() {
        if (state === "menu") return "Choose character";
        return alive ? (pausedForUpgrade ? "Choosing tech" : `Wave ${wave}`) : "Defeated";
      },
      hintText() {
        return state === "menu" ? "Choose a character, then start." : "Move anywhere. Ammo fires toward the last arrow or WASD direction you pressed.";
      },
      barPercent() {
        return (xp / xpMax) * 100;
      }
    };
    return game;
  }

  function createPreviewState(type, w, h) {
    if (type === "tower") {
      let t = 0;
      return {
        reset() { t = 0; },
        update(dt) { t += dt; },
        draw(ctx) {
          ctx.clearRect(0, 0, w, h);
          ctx.fillStyle = "#234f3e";
          ctx.fillRect(0, 0, w, h);
          ctx.strokeStyle = "rgba(255,255,255,0.05)";
          ctx.lineWidth = 1;
          for (let x = 0; x < w; x += 28) {
            ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
          }
          for (let y = 0; y < h; y += 28) {
            ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
          }
          ctx.beginPath();
          ctx.moveTo(-20, h * 0.72);
          ctx.lineTo(w * 0.3, h * 0.72);
          ctx.lineTo(w * 0.3, h * 0.3);
          ctx.lineTo(w * 0.72, h * 0.3);
          ctx.lineTo(w * 0.72, h * 0.78);
          ctx.lineTo(w + 20, h * 0.78);
          ctx.lineJoin = "round";
          ctx.lineCap = "round";
          ctx.strokeStyle = "#5f6870";
          ctx.lineWidth = 34;
          ctx.stroke();
          ctx.setLineDash([10, 11]);
          ctx.strokeStyle = "rgba(255,255,255,0.42)";
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.setLineDash([]);

          const enemies = [
            { phase: 0, color: "#ff7aa2" },
            { phase: 0.22, color: "#ffcf5a" },
            { phase: 0.44, color: "#b69cff" }
          ];
          enemies.forEach((enemy) => {
            const loop = (t * 0.12 + enemy.phase) % 1;
            const pathPoints = [
              [-20, h * 0.72], [w * 0.3, h * 0.72], [w * 0.3, h * 0.3],
              [w * 0.72, h * 0.3], [w * 0.72, h * 0.78], [w + 20, h * 0.78]
            ];
            const segmentFloat = loop * (pathPoints.length - 1);
            const index = Math.min(pathPoints.length - 2, Math.floor(segmentFloat));
            const local = segmentFloat - index;
            const a = pathPoints[index];
            const b = pathPoints[index + 1];
            const x = a[0] + (b[0] - a[0]) * local;
            const y = a[1] + (b[1] - a[1]) * local;
            ctx.fillStyle = enemy.color;
            ctx.strokeStyle = "rgba(255,255,255,0.7)";
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          });

          [[w * 0.16, h * 0.5, "#7cf7d4"], [w * 0.55, h * 0.56, "#ffcf5a"], [w * 0.86, h * 0.48, "#8fb4ff"]]
            .forEach(([x, y, color], index) => {
              ctx.fillStyle = "#102a34";
              ctx.strokeStyle = color;
              ctx.lineWidth = 3;
              ctx.beginPath(); ctx.arc(x, y, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
              ctx.save();
              ctx.translate(x, y);
              ctx.rotate(-0.45 + Math.sin(t * 2 + index) * 0.15);
              ctx.fillStyle = color;
              ctx.fillRect(0, -3, 24 + index * 3, 6);
              ctx.restore();
            });
        }
      };
    }
    if (type === "drift") {
      let t = 0;
      return {
        reset() { t = 0; },
        update(dt) { t += dt; },
        draw(ctx) {
          drawBackground(ctx, w, h, "#08223d");
          const scroll = t * 185;
          drawDriftRoad(ctx, w, h, scroll, driftRoadHalf(w, 1), 1);
          const center = driftRoadCenter(scroll + h * 0.26, 1);
          drawCar(ctx, w * center, h * 0.74, 30, 58, "#ffcf5a");
        }
      };
    }
    if (type === "dash") {
      let t = 0;
      let x = w * 0.18;
      let y = h * 0.72;
      let vy = 0;
      return {
        reset() {
          t = 0; x = w * 0.18; y = h * 0.72; vy = 0;
        },
        update(dt) {
          t += dt;
          x += dt * 120;
          if (x > w + 50) x = -30;
          vy += 1200 * dt;
          y += vy * dt;
          if (y > h * 0.72) {
            y = h * 0.72;
            vy = -420 - Math.random() * 120;
          }
        },
        draw(ctx) {
          drawDashBackground(ctx, w, h, 1, t);
          ctx.fillStyle = "#14315c";
          ctx.fillRect(0, h * 0.78, w, h * 0.22);
          ctx.fillStyle = "#7cf7d4";
          ctx.fillRect(0, h * 0.78 - 5, w, 5);
          drawSpike(ctx, w * 0.58, h * 0.78, 30, 34, "#ff7aa2");
          drawSpike(ctx, w * 0.8, h * 0.78, 30, 34, "#ffcf5a");
          drawDashCube(ctx, x, y, 30, "#7cf7d4", t);
        }
      };
    }
    let t = 0;
    const parts = [];
    return {
      reset() {
        t = 0;
        parts.length = 0;
      },
      update(dt) {
        t += dt;
        if (parts.length < 18 && Math.random() < 0.25) {
          parts.push({
            x: Math.random() * w,
            y: h + 10,
            vy: 40 + Math.random() * 60,
            r: 3 + Math.random() * 4
          });
        }
        parts.forEach((part) => {
          part.y -= part.vy * dt;
          part.x += Math.sin(t + part.y * 0.03) * dt * 18;
        });
      },
      draw(ctx) {
        drawBackground(ctx, w, h, "#07192d");
        drawArenaGrid(ctx, w, h, 1);
        parts.forEach((part, index) => {
          drawOrb(ctx, part.x, part.y, part.r, index % 2 ? "#ffcf5a" : "#7cf7d4");
        });
        drawZombie(ctx, w * 0.26, h * 0.62 + Math.sin(t * 2.3) * 12, 16, "#ff7aa2");
        drawPlayer(ctx, w * 0.72, h * 0.38, 16, t * 2);
      }
    };
  }

  function drawBackground(ctx, width, height, color) {
    ctx.clearRect(0, 0, width, height);
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, "#03070d");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
    ctx.save();
    ctx.globalAlpha = 0.18;
    for (let i = 0; i < 42; i++) {
      const x = (i * 71) % width;
      const y = (i * 37) % height;
      ctx.fillStyle = i % 3 === 0 ? "#7cf7d4" : i % 3 === 1 ? "#ffcf5a" : "#ff7aa2";
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.restore();
  }

  function drawTopHUD(ctx, width, height, label) {
    ctx.save();
    ctx.fillStyle = "rgba(0,0,0,0.24)";
    ctx.fillRect(14, 14, width - 28, 42);
    ctx.fillStyle = "#f4fbff";
    ctx.font = `${Math.max(14, Math.min(20, width / 22))}px Arial Rounded MT Bold`;
    ctx.fillText(label, 28, 41);
    ctx.restore();
  }

  function driftRoadHalf(width, dpr, difficulty = 0) {
    const trackWidth = width * (0.23 - difficulty * 0.035);
    const cap = (160 - difficulty * 28) * dpr;
    return Math.max(78 * dpr, Math.min(trackWidth, cap));
  }

  function driftRoadCenter(distance, dpr, pattern, turnScale = 1, stepScale = 1) {
    const centers = pattern || [0.5, 0.5, 0.62, 0.44, 0.36, 0.58, 0.7, 0.54, 0.42, 0.64];
    const step = 390 * Math.max(1, dpr) * stepScale;
    const raw = distance / step;
    const index = Math.floor(raw);
    const local = raw - index;
    const smooth = local * local * (3 - 2 * local);
    const a = centers[((index % centers.length) + centers.length) % centers.length];
    const b = centers[(((index + 1) % centers.length) + centers.length) % centers.length];
    const center = a + (b - a) * smooth;
    return clamp(0.5 + (center - 0.5) * turnScale, 0.27, 0.73);
  }

  function drawDriftRoad(ctx, width, height, scroll, roadHalf, dpr, pattern, turnScale = 1, stepScale = 1) {
    ctx.save();
    const steps = 28;
    const left = [];
    const right = [];
    const center = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const y = -36 * dpr + t * (height + 72 * dpr);
      const distance = scroll + height - y;
      const centerX = driftRoadCenter(distance, dpr, pattern, turnScale, stepScale) * width;
      left.push({ x: centerX - roadHalf, y });
      right.push({ x: centerX + roadHalf, y });
      center.push({ x: centerX, y });
    }
    ctx.beginPath();
    ctx.moveTo(left[0].x, left[0].y);
    left.forEach((point) => ctx.lineTo(point.x, point.y));
    right.slice().reverse().forEach((point) => ctx.lineTo(point.x, point.y));
    ctx.closePath();
    ctx.fillStyle = "#263f61";
    ctx.fill();
    ctx.lineWidth = 5 * dpr;
    ctx.strokeStyle = "rgba(9, 17, 31, 0.95)";
    ctx.stroke();
    ctx.lineWidth = 2 * dpr;
    ctx.strokeStyle = "#7cf7d4";
    [left, right].forEach((edge) => {
      ctx.beginPath();
      edge.forEach((point, index) => {
        if (index === 0) ctx.moveTo(point.x, point.y);
        else ctx.lineTo(point.x, point.y);
      });
      ctx.stroke();
    });
    ctx.beginPath();
    center.forEach((point, index) => {
      if (index === 0) ctx.moveTo(point.x, point.y);
      else ctx.lineTo(point.x, point.y);
    });
    ctx.strokeStyle = "rgba(255,255,255,0.65)";
    ctx.lineWidth = 2 * dpr;
    ctx.setLineDash([18 * dpr, 18 * dpr]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  function drawCar(ctx, x, y, w, h, color, angle = 0) {
    const skin = typeof color === "string"
      ? { body: color, glass: "#0b1b2f", light: "#fff9c8", tail: "#ff7aa2" }
      : color;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = "rgba(0,0,0,0.28)";
    roundRect(ctx, -w * 0.44, -h * 0.44 + 4, w * 0.88, h * 0.88, Math.max(8, w * 0.28));
    ctx.fill();
    ctx.fillStyle = skin.body;
    roundRect(ctx, -w / 2, -h / 2, w, h, Math.max(8, h * 0.28));
    ctx.fill();
    ctx.fillStyle = skin.glass;
    roundRect(ctx, -w * 0.32, -h * 0.2, w * 0.64, h * 0.34, 7);
    ctx.fill();
    ctx.fillStyle = skin.light;
    ctx.fillRect(-w * 0.34, -h * 0.43, w * 0.22, h * 0.08);
    ctx.fillRect(w * 0.12, -h * 0.43, w * 0.22, h * 0.08);
    ctx.fillStyle = skin.tail;
    ctx.fillRect(-w * 0.34, h * 0.35, w * 0.18, h * 0.07);
    ctx.fillRect(w * 0.16, h * 0.35, w * 0.18, h * 0.07);
    ctx.restore();
  }

  function drawDashBackground(ctx, width, height, dpr, time) {
    drawBackground(ctx, width, height, "#09152a");
    ctx.save();
    ctx.globalAlpha = 0.18;
    const spacing = 94 * dpr;
    const slide = (time * 88 * dpr) % spacing;
    for (let i = -1; i < width / spacing + 3; i++) {
      const x = i * spacing - slide;
      const y = height * (0.18 + (i % 4) * 0.07);
      ctx.fillStyle = i % 2 ? "#7cf7d4" : "#ffcf5a";
      roundRect(ctx, x, y, 44 * dpr, 18 * dpr, 5 * dpr);
      ctx.fill();
    }
    ctx.globalAlpha = 0.12;
    for (let i = 0; i < 7; i++) {
      const x = ((i * 151 * dpr) - time * 42 * dpr) % (width + 160 * dpr);
      const y = height * (0.22 + (i % 3) * 0.13);
      ctx.beginPath();
      ctx.arc(x, y, (12 + (i % 3) * 5) * dpr, 0, Math.PI * 2);
      ctx.fillStyle = "#ff7aa2";
      ctx.fill();
    }
    ctx.restore();
  }

  function drawDashCube(ctx, x, y, size, color, time) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(time * 6) * 0.15);
    ctx.fillStyle = color;
    roundRect(ctx, -size / 2, -size / 2, size, size, 8);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.25)";
    ctx.fillRect(-size / 4, -size / 2 + 4, size / 2, 4);
    ctx.restore();
  }

  function drawSpike(ctx, x, baseY, halfWidth, height, color) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x - halfWidth, baseY);
    ctx.lineTo(x, baseY - height);
    ctx.lineTo(x + halfWidth, baseY);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawArenaGrid(ctx, width, height, dpr, cameraX = 0, cameraY = 0) {
    ctx.save();
    ctx.globalAlpha = 0.22;
    ctx.strokeStyle = "#21466d";
    ctx.lineWidth = 1 * dpr;
    const spacing = 40 * dpr;
    const startX = -(((cameraX % spacing) + spacing) % spacing);
    const startY = -(((cameraY % spacing) + spacing) % spacing);
    for (let x = startX; x < width; x += spacing) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = startY; y < height; y += spacing) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawZombie(ctx, x, y, r, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#07111f";
    ctx.fillRect(-r * 0.45, -r * 0.15, r * 0.25, r * 0.18);
    ctx.fillRect(r * 0.1, -r * 0.15, r * 0.25, r * 0.18);
    ctx.fillStyle = "#f4fbff";
    ctx.fillRect(-r * 0.15, r * 0.15, r * 0.3, r * 0.12);
    ctx.restore();
  }

  function drawOrb(ctx, x, y, r, color) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.3;
    ctx.beginPath();
    ctx.arc(x, y, r * 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawBullet(ctx, x, y, r, color) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawMine(ctx, x, y, r, arming) {
    ctx.save();
    ctx.globalAlpha = arming ? 0.45 : 0.9;
    ctx.fillStyle = arming ? "#8fb4ff" : "#ffcf5a";
    ctx.beginPath();
    ctx.arc(x, y, r * 0.38, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.38)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawForceField(ctx, x, y, r) {
    ctx.save();
    ctx.globalAlpha = 0.26;
    ctx.fillStyle = "#7cf7d4";
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.7;
    ctx.strokeStyle = "#7cf7d4";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawOrbitBlades(ctx, x, y, dpr, time, level) {
    ctx.save();
    const count = Math.min(4, level);
    for (let i = 0; i < count; i++) {
      const angle = time * (2.8 + level * 0.18) + i * (Math.PI * 2 / count);
      const bx = x + Math.cos(angle) * (46 + level * 6) * dpr;
      const by = y + Math.sin(angle) * (46 + level * 6) * dpr;
      ctx.fillStyle = "#ffcf5a";
      roundRect(ctx, bx - 10 * dpr, by - 4 * dpr, 20 * dpr, 8 * dpr, 4 * dpr);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawDrone(ctx, x, y, dpr, time) {
    const angle = time * 2.2;
    const dx = x + Math.cos(angle) * 42 * dpr;
    const dy = y + Math.sin(angle) * 42 * dpr;
    ctx.save();
    ctx.fillStyle = "#8fb4ff";
    roundRect(ctx, dx - 9 * dpr, dy - 7 * dpr, 18 * dpr, 14 * dpr, 5 * dpr);
    ctx.fill();
    ctx.fillStyle = "#f4fbff";
    ctx.fillRect(dx - 3 * dpr, dy - 2 * dpr, 6 * dpr, 4 * dpr);
    ctx.restore();
  }

  function drawAimLine(ctx, x, y, aimX, aimY, dpr) {
    ctx.save();
    ctx.globalAlpha = 0.42;
    ctx.strokeStyle = "#ff7aa2";
    ctx.lineWidth = 3 * dpr;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + aimX * 38 * dpr, y + aimY * 38 * dpr);
    ctx.stroke();
    ctx.restore();
  }

  function drawPlayer(ctx, x, y, r, angle, hurt = false, color = "#f4fbff") {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = hurt ? "#ffcf5a" : color;
    roundRect(ctx, -r, -r, r * 2, r * 2, 8);
    ctx.fill();
    ctx.fillStyle = "#0b1b2f";
    ctx.fillRect(-r * 0.35, -r * 0.3, r * 0.25, r * 0.14);
    ctx.fillRect(r * 0.05, -r * 0.3, r * 0.25, r * 0.14);
    ctx.restore();
  }

  function drawSurvivalStatus(ctx, width, height, health, maxHealth, xp, xpMax) {
    ctx.save();
    const w = Math.min(width * 0.38, 280);
    const x = width - w - 18;
    const y = height - 62;
    ctx.fillStyle = "rgba(0,0,0,0.26)";
    ctx.fillRect(x, y, w, 42);
    ctx.font = `${Math.max(12, Math.min(16, width / 40))}px Arial Rounded MT Bold`;
    ctx.fillStyle = "#f4fbff";
    ctx.fillText(`HP ${Math.max(0, Math.ceil(health))}/${maxHealth}`, x + 14, y + 27);
    ctx.fillStyle = "rgba(255,255,255,0.14)";
    ctx.fillRect(x + 104, y + 12, w - 116, 10);
    ctx.fillStyle = "#ff7aa2";
    ctx.fillRect(x + 104, y + 12, (w - 116) * Math.max(0, Math.min(1, health / maxHealth)), 10);
    ctx.fillStyle = "rgba(255,255,255,0.14)";
    ctx.fillRect(x + 104, y + 27, w - 116, 7);
    ctx.fillStyle = "#ffcf5a";
    ctx.fillRect(x + 104, y + 27, (w - 116) * Math.min(1, xp / xpMax), 7);
    ctx.restore();
  }

  function spikeTriangle(obstacle, groundY) {
    return [
      { x: obstacle.x - obstacle.halfWidth, y: groundY },
      { x: obstacle.x, y: groundY - obstacle.height },
      { x: obstacle.x + obstacle.halfWidth, y: groundY }
    ];
  }

  function rectTriangleOverlap(rect, triangle) {
    const rectPoints = [
      { x: rect.x, y: rect.y },
      { x: rect.x + rect.w, y: rect.y },
      { x: rect.x + rect.w, y: rect.y + rect.h },
      { x: rect.x, y: rect.y + rect.h }
    ];
    if (rectPoints.some((point) => pointInTriangle(point, triangle))) return true;
    if (triangle.some((point) => pointInRect(point, rect))) return true;
    const rectEdges = [
      [rectPoints[0], rectPoints[1]],
      [rectPoints[1], rectPoints[2]],
      [rectPoints[2], rectPoints[3]],
      [rectPoints[3], rectPoints[0]]
    ];
    const triangleEdges = [
      [triangle[0], triangle[1]],
      [triangle[1], triangle[2]],
      [triangle[2], triangle[0]]
    ];
    return rectEdges.some((rectEdge) => triangleEdges.some((triangleEdge) => segmentsIntersect(rectEdge[0], rectEdge[1], triangleEdge[0], triangleEdge[1])));
  }

  function pointInRect(point, rect) {
    return point.x >= rect.x && point.x <= rect.x + rect.w &&
      point.y >= rect.y && point.y <= rect.y + rect.h;
  }

  function pointInTriangle(point, triangle) {
    const [a, b, c] = triangle;
    const area = cross(a, b, c);
    const s = cross(point, a, b);
    const t = cross(point, b, c);
    const u = cross(point, c, a);
    if (area < 0) return s <= 0 && t <= 0 && u <= 0;
    return s >= 0 && t >= 0 && u >= 0;
  }

  function segmentsIntersect(a, b, c, d) {
    const ab1 = cross(a, b, c);
    const ab2 = cross(a, b, d);
    const cd1 = cross(c, d, a);
    const cd2 = cross(c, d, b);
    if (ab1 === 0 && pointOnSegment(c, a, b)) return true;
    if (ab2 === 0 && pointOnSegment(d, a, b)) return true;
    if (cd1 === 0 && pointOnSegment(a, c, d)) return true;
    if (cd2 === 0 && pointOnSegment(b, c, d)) return true;
    return (ab1 > 0) !== (ab2 > 0) && (cd1 > 0) !== (cd2 > 0);
  }

  function pointOnSegment(point, a, b) {
    return point.x >= Math.min(a.x, b.x) && point.x <= Math.max(a.x, b.x) &&
      point.y >= Math.min(a.y, b.y) && point.y <= Math.max(a.y, b.y);
  }

  function cross(a, b, c) {
    return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function findNearest(list, x, y) {
    let best = null;
    let bestDist = Infinity;
    for (const item of list) {
      const dist = Math.hypot(item.x - x, item.y - y);
      if (dist < bestDist) {
        bestDist = dist;
        best = item;
      }
    }
    return best;
  }

  function timeToSpin(scoreValue) {
    return scoreValue * 0.01;
  }

  function roundRect(ctx, x, y, w, h, radius) {
    const r = Math.min(radius, Math.abs(w) / 2, Math.abs(h) / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
})();
