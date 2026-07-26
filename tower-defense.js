(function () {
  "use strict";

  const STORAGE_KEY = "pixel-party-garrison-v1";
  const LOGICAL_WIDTH = 1000;
  const LOGICAL_HEIGHT = 620;

  const TOWERS = {
    farm: {
      name: "Farm",
      symbol: "F",
      rarity: "Common",
      color: "#f2bf62",
      cost: 300,
      range: 0,
      damage: 0,
      fireRate: 0,
      income: 115,
      role: "Economy",
      description: "Pays cash after every cleared wave."
    },
    shotgunner: {
      name: "Shotgunner",
      symbol: "S",
      rarity: "Common",
      color: "#ff9b70",
      cost: 250,
      range: 128,
      damage: 22,
      fireRate: 1.25,
      role: "Close-range spread",
      description: "Blasts up to three enemies at close range."
    },
    minigunner: {
      name: "Minigunner",
      symbol: "M",
      rarity: "Rare",
      color: "#70baf0",
      cost: 410,
      range: 174,
      damage: 10,
      fireRate: 0.18,
      role: "Rapid damage",
      description: "Sustained fire shreds a steady stream of targets."
    },
    sniper: {
      name: "Sniper",
      symbol: "N",
      rarity: "Epic",
      color: "#b69cff",
      cost: 540,
      range: 325,
      damage: 96,
      fireRate: 2.3,
      role: "Extreme range",
      description: "Devastating single-target damage from across the map."
    },
    military: {
      name: "Military Base",
      symbol: "B",
      rarity: "Epic",
      color: "#82e6c2",
      cost: 650,
      range: 0,
      damage: 78,
      fireRate: 6.4,
      role: "Vehicle spawner",
      description: "Deploys armored cars that drive against the enemy convoy."
    },
    cryo: {
      name: "Cryo Tech",
      symbol: "C",
      rarity: "Rare",
      color: "#8ee9ff",
      cost: 460,
      range: 165,
      damage: 11,
      fireRate: 0.85,
      role: "Crowd control",
      description: "Freezes targets, slowing whole groups in place."
    },
    artillery: {
      name: "Artillery",
      symbol: "A",
      rarity: "Epic",
      color: "#ff7f6e",
      cost: 610,
      range: 235,
      damage: 58,
      fireRate: 2.65,
      role: "Area damage",
      description: "Lobs shells that damage enemies in a wide blast."
    }
  };

  const MAPS = {
    meadow: {
      name: "Emerald Loop",
      colors: ["#244f3e", "#1b4237", "#6b7471", "#a1aaa0"],
      path: [
        [-35, 92], [170, 92], [170, 290], [398, 290],
        [398, 120], [646, 120], [646, 465], [1035, 465]
      ]
    },
    desert: {
      name: "Dustline Pass",
      colors: ["#79543d", "#694633", "#686560", "#c2a278"],
      path: [
        [-35, 500], [145, 500], [145, 335], [370, 335],
        [370, 505], [605, 505], [605, 190], [825, 190], [825, 70], [1035, 70]
      ]
    },
    frost: {
      name: "Frostbyte Ridge",
      colors: ["#315b6a", "#274d5e", "#687781", "#b3d5da"],
      path: [
        [-35, 120], [220, 120], [220, 480], [470, 480],
        [470, 210], [735, 210], [735, 420], [1035, 420]
      ]
    }
  };

  const MODES = {
    easy: {
      name: "Easy Patrol",
      cash: 700,
      health: 20,
      spawnRate: 0.72,
      waveBonus: 1,
      roster: ["rushling", "cluster", "bloater", "meadowKing"]
    },
    hard: {
      name: "Hard Siege",
      cash: 800,
      health: 15,
      spawnRate: 0.55,
      waveBonus: 1.35,
      roster: ["plated", "wraith", "siphon", "commander"]
    }
  };

  const ENEMIES = {
    rushling: { name: "Rushling", hp: 42, speed: 80, reward: 13, color: "#ffcb66", size: 14 },
    cluster: { name: "Cluster", hp: 70, speed: 55, reward: 17, color: "#ff8f72", size: 17 },
    bloater: { name: "Bloater", hp: 185, speed: 31, reward: 32, color: "#9bcf78", size: 22 },
    meadowKing: { name: "Meadow King", hp: 860, speed: 25, reward: 170, color: "#f5d171", size: 31, boss: true },
    plated: { name: "Plated", hp: 145, speed: 42, reward: 29, color: "#8ca2ad", size: 20, armor: 0.28 },
    wraith: { name: "Wraith", hp: 92, speed: 88, reward: 30, color: "#b69cff", size: 16, ghost: true },
    siphon: { name: "Siphon", hp: 250, speed: 39, reward: 45, color: "#e06a8b", size: 22, shield: 90 },
    commander: { name: "Siege Commander", hp: 1450, speed: 24, reward: 260, color: "#ff665f", size: 33, boss: true, armor: 0.18, shield: 240 }
  };

  const QUESTS = [
    { id: "waves", icon: "W", title: "Hold the line", description: "Clear 3 waves in any operation.", goal: 3, reward: 150 },
    { id: "summons", icon: "R", title: "Requisition order", description: "Requisition 2 towers from the summon banner.", goal: 2, reward: 120 },
    { id: "upgrades", icon: "U", title: "Field engineering", description: "Upgrade placed towers 3 times.", goal: 3, reward: 130 }
  ];

  const DEFAULT_PROFILE = {
    gems: 600,
    owned: { farm: 1, shotgunner: 1 },
    selectedMap: "meadow",
    selectedMode: "easy",
    quests: { waves: 0, summons: 0, upgrades: 0 },
    claimedQuests: {},
    daily: { lastClaim: "", streak: 0 }
  };

  const profile = loadProfile();
  const canvas = document.getElementById("battlefield");
  const ctx = canvas.getContext("2d");
  const setupEl = document.querySelector("[data-battle-setup]");
  const battleEl = document.querySelector("[data-battle-game]");
  const inspectorEl = document.querySelector("[data-inspector]");
  const trayEl = document.querySelector("[data-tower-tray]");
  const revealModal = document.querySelector("[data-reveal-modal]");
  const toastEl = document.querySelector("[data-toast]");
  let toastTimer = 0;
  let activePanel = "battle";

  const run = {
    active: false,
    ended: false,
    mapId: profile.selectedMap,
    modeId: profile.selectedMode,
    cash: 0,
    health: 0,
    wave: 0,
    waveActive: false,
    spawning: [],
    spawnClock: 0,
    towers: [],
    enemies: [],
    projectiles: [],
    cars: [],
    selectedType: "",
    selectedTowerId: 0,
    pointer: { x: 0, y: 0, inside: false },
    speed: 1,
    nextId: 1,
    path: [],
    pathLength: 0
  };

  bindNavigation();
  bindSetup();
  bindBattleControls();
  bindMetaControls();
  renderAllMeta();
  updateSetupSelection();
  requestAnimationFrame(frame);

  function loadProfile() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      return {
        ...DEFAULT_PROFILE,
        ...parsed,
        owned: { ...DEFAULT_PROFILE.owned, ...(parsed.owned || {}) },
        quests: { ...DEFAULT_PROFILE.quests, ...(parsed.quests || {}) },
        claimedQuests: { ...(parsed.claimedQuests || {}) },
        daily: { ...DEFAULT_PROFILE.daily, ...(parsed.daily || {}) }
      };
    } catch (error) {
      return JSON.parse(JSON.stringify(DEFAULT_PROFILE));
    }
  }

  function saveProfile() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    } catch (error) {
      // Gameplay stays available even when storage is disabled.
    }
    renderAllMeta();
  }

  function bindNavigation() {
    document.querySelectorAll("[data-panel-target]").forEach((button) => {
      button.addEventListener("click", () => showPanel(button.dataset.panelTarget));
    });
  }

  function showPanel(panelName) {
    activePanel = panelName;
    document.querySelectorAll("[data-panel-target]").forEach((button) => {
      button.classList.toggle("active", button.dataset.panelTarget === panelName);
    });
    document.querySelectorAll("[data-panel]").forEach((panel) => {
      panel.classList.toggle("active", panel.dataset.panel === panelName);
    });
    if (panelName === "quests") renderQuests();
    if (panelName === "daily") renderDaily();
    if (panelName === "summon") renderCollection();
  }

  function bindSetup() {
    document.querySelector("[data-map-grid]").addEventListener("click", (event) => {
      const card = event.target.closest("[data-map]");
      if (!card) return;
      profile.selectedMap = card.dataset.map;
      saveProfile();
      updateSetupSelection();
    });

    document.querySelectorAll("[data-mode]").forEach((card) => {
      card.addEventListener("click", () => {
        profile.selectedMode = card.dataset.mode;
        saveProfile();
        updateSetupSelection();
      });
    });

    document.querySelector("[data-start-game]").addEventListener("click", startGame);
  }

  function updateSetupSelection() {
    if (!MAPS[profile.selectedMap]) profile.selectedMap = "meadow";
    if (!MODES[profile.selectedMode]) profile.selectedMode = "easy";
    document.querySelectorAll("[data-map]").forEach((card) => {
      card.classList.toggle("selected", card.dataset.map === profile.selectedMap);
    });
    document.querySelectorAll("[data-mode]").forEach((card) => {
      card.classList.toggle("selected", card.dataset.mode === profile.selectedMode);
    });
    const map = MAPS[profile.selectedMap];
    const mode = MODES[profile.selectedMode];
    const deploy = document.querySelector("[data-start-game]");
    deploy.querySelector("span").textContent = `DEPLOY TO ${map.name.toUpperCase()}`;
    deploy.querySelector("small").textContent = `${mode.name} · $${mode.cash} starting cash`;
  }

  function bindBattleControls() {
    document.querySelector("[data-start-wave]").addEventListener("click", startWave);
    document.querySelector("[data-speed]").addEventListener("click", () => {
      run.speed = run.speed === 1 ? 2 : run.speed === 2 ? 3 : 1;
      document.querySelector("[data-speed]").textContent = `${run.speed}×`;
    });
    document.querySelector("[data-leave-game]").addEventListener("click", returnToSetup);
    document.querySelector("[data-return-setup]").addEventListener("click", returnToSetup);
    document.querySelector("[data-retry]").addEventListener("click", startGame);
    document.querySelector("[data-cancel-place]").addEventListener("click", cancelPlacement);

    trayEl.addEventListener("click", (event) => {
      const button = event.target.closest("[data-tower-type]");
      if (!button) return;
      const type = button.dataset.towerType;
      if (run.cash < TOWERS[type].cost) {
        showToast(`You need $${TOWERS[type].cost - run.cash} more for ${TOWERS[type].name}.`);
        return;
      }
      run.selectedType = type;
      run.selectedTowerId = 0;
      renderTray();
      renderInspector();
      document.querySelector("[data-cancel-place]").hidden = false;
      document.querySelector("[data-field-tip]").textContent = `Place ${TOWERS[type].name} on open ground.`;
    });

    inspectorEl.addEventListener("click", (event) => {
      const upgrade = event.target.closest("[data-upgrade-tower]");
      const sell = event.target.closest("[data-sell-tower]");
      if (upgrade) upgradeSelectedTower();
      if (sell) sellSelectedTower();
    });

    canvas.addEventListener("pointermove", (event) => {
      const point = canvasPoint(event);
      run.pointer = { ...point, inside: true };
    });
    canvas.addEventListener("pointerleave", () => {
      run.pointer.inside = false;
    });
    canvas.addEventListener("pointerdown", handleFieldClick);
    canvas.addEventListener("contextmenu", (event) => {
      event.preventDefault();
      cancelPlacement();
    });
    window.addEventListener("keydown", (event) => {
      if (event.key === "Escape") cancelPlacement();
      if (event.key === " " && activePanel === "battle" && run.active && !run.waveActive) {
        event.preventDefault();
        startWave();
      }
    });
  }

  function bindMetaControls() {
    document.querySelector("[data-summon]").addEventListener("click", summonTower);
    document.querySelector("[data-close-reveal]").addEventListener("click", () => {
      revealModal.hidden = true;
    });
    document.querySelector("[data-quest-grid]").addEventListener("click", (event) => {
      const button = event.target.closest("[data-claim-quest]");
      if (button) claimQuest(button.dataset.claimQuest);
    });
    document.querySelector("[data-claim-daily]").addEventListener("click", claimDaily);
  }

  function renderAllMeta() {
    document.querySelectorAll("[data-gems]").forEach((el) => {
      el.textContent = Math.floor(profile.gems).toLocaleString();
    });
    renderCollection();
    renderQuests();
    renderDaily();
    updateNotificationDots();
  }

  function renderCollection() {
    const grid = document.querySelector("[data-collection-grid]");
    const ids = Object.keys(TOWERS);
    const unlocked = ids.filter((id) => (profile.owned[id] || 0) > 0);
    document.querySelector("[data-collection-count]").textContent = `${unlocked.length} / ${ids.length}`;
    grid.innerHTML = ids.map((id) => {
      const tower = TOWERS[id];
      const copies = profile.owned[id] || 0;
      const locked = copies < 1;
      return `
        <article class="collection-card ${locked ? "locked" : ""}" style="--tower-color:${tower.color}">
          <span class="collection-symbol" aria-hidden="true">${locked ? "?" : tower.symbol}</span>
          <small>${locked ? "Unknown signal" : tower.rarity}</small>
          <h3>${locked ? "Locked Tower" : tower.name}</h3>
          <p>${locked ? "Requisition this specialist to reveal its role." : tower.description}</p>
          <span class="mastery">${locked ? "NOT OWNED" : `MASTERY ${copies} · +${Math.max(0, copies - 1) * 3}% POWER`}</span>
        </article>
      `;
    }).join("");

    const summonButton = document.querySelector("[data-summon]");
    summonButton.disabled = profile.gems < 100;
    summonButton.title = profile.gems < 100 ? "Complete quests or claim your daily reward for more gems." : "";
  }

  function summonTower() {
    if (profile.gems < 100) {
      showToast("Not enough gems. Quests and daily drops award more.");
      return;
    }

    profile.gems -= 100;
    const ids = Object.keys(TOWERS);
    const locked = ids.filter((id) => !(profile.owned[id] > 0));
    let id;
    if (locked.length) {
      id = weightedTowerChoice(locked);
    } else {
      id = weightedTowerChoice(ids);
    }

    const isNew = !(profile.owned[id] > 0);
    profile.owned[id] = (profile.owned[id] || 0) + 1;
    profile.quests.summons += 1;
    saveProfile();

    const tower = TOWERS[id];
    revealModal.style.setProperty("--reveal-color", tower.color);
    revealModal.querySelector("[data-reveal-rarity]").textContent = `${tower.rarity.toUpperCase()} · ${isNew ? "NEW TOWER" : "MASTERY UP"}`;
    revealModal.querySelector("[data-reveal-unit]").textContent = tower.symbol;
    revealModal.querySelector("[data-reveal-name]").textContent = tower.name;
    revealModal.querySelector("[data-reveal-copy]").textContent = isNew
      ? tower.description
      : `${tower.name} mastery is now ${profile.owned[id]}. All damage and income increased by 3%.`;
    revealModal.querySelector("[data-close-reveal]").textContent = isNew ? "ADD TO LOADOUT" : "CONTINUE";
    revealModal.hidden = false;
  }

  function weightedTowerChoice(pool) {
    const weights = { Common: 34, Rare: 46, Epic: 20 };
    const candidates = pool.map((id) => ({ id, weight: weights[TOWERS[id].rarity] }));
    const total = candidates.reduce((sum, item) => sum + item.weight, 0);
    let roll = Math.random() * total;
    for (const item of candidates) {
      roll -= item.weight;
      if (roll <= 0) return item.id;
    }
    return candidates[candidates.length - 1].id;
  }

  function renderQuests() {
    const grid = document.querySelector("[data-quest-grid]");
    grid.innerHTML = QUESTS.map((quest) => {
      const value = Math.min(quest.goal, profile.quests[quest.id] || 0);
      const complete = value >= quest.goal;
      const claimed = Boolean(profile.claimedQuests[quest.id]);
      const buttonText = claimed ? "CLAIMED" : complete ? "CLAIM" : "IN PROGRESS";
      return `
        <article class="quest-card">
          <div class="quest-top">
            <span class="quest-icon" aria-hidden="true">${quest.icon}</span>
            <span class="quest-reward">◆ ${quest.reward}</span>
          </div>
          <div>
            <h2>${quest.title}</h2>
            <p>${quest.description}</p>
          </div>
          <div class="progress-track" aria-label="${value} of ${quest.goal}">
            <div class="progress-fill" style="width:${(value / quest.goal) * 100}%"></div>
          </div>
          <div class="quest-foot">
            <span>${value} / ${quest.goal}</span>
            <button class="claim-button" type="button" data-claim-quest="${quest.id}" ${!complete || claimed ? "disabled" : ""}>${buttonText}</button>
          </div>
        </article>
      `;
    }).join("");
  }

  function claimQuest(id) {
    const quest = QUESTS.find((item) => item.id === id);
    if (!quest || profile.claimedQuests[id] || (profile.quests[id] || 0) < quest.goal) return;
    profile.claimedQuests[id] = true;
    profile.gems += quest.reward;
    saveProfile();
    showToast(`Quest claimed: +${quest.reward} gems.`);
  }

  function localDateString(offsetDays = 0) {
    const date = new Date();
    date.setHours(12, 0, 0, 0);
    date.setDate(date.getDate() + offsetDays);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  }

  function dailyReady() {
    return profile.daily.lastClaim !== localDateString();
  }

  function nextDailyReward() {
    const streak = profile.daily.lastClaim === localDateString(-1) ? profile.daily.streak + 1 : 1;
    return 100 + Math.min(7, streak) * 25;
  }

  function renderDaily() {
    const ready = dailyReady();
    const upcomingStreak = profile.daily.lastClaim === localDateString(-1) ? profile.daily.streak + 1 : 1;
    const reward = ready ? 100 + Math.min(7, upcomingStreak) * 25 : 100 + Math.min(7, profile.daily.streak) * 25;
    document.querySelector("[data-streak]").textContent = profile.daily.streak;
    document.querySelector("[data-daily-reward]").textContent = `◆ ${reward}`;
    const button = document.querySelector("[data-claim-daily]");
    button.disabled = !ready;
    button.querySelector("span").textContent = ready ? "CLAIM TODAY" : "CLAIMED";
    document.querySelector("[data-daily-status]").textContent = ready
      ? "Supply drop ready."
      : "Today's drop is secured. Come back tomorrow.";

    const track = document.querySelector("[data-week-track]");
    const current = Math.max(1, Math.min(7, ready ? upcomingStreak : profile.daily.streak));
    track.innerHTML = Array.from({ length: 7 }, (_, index) => {
      const day = index + 1;
      const value = 100 + day * 25;
      const claimed = !ready && day <= current;
      return `
        <div class="day-card ${day === current ? "current" : ""} ${claimed ? "claimed" : ""}">
          <span>${claimed ? "✓" : day}</span>
          <strong>DAY ${day}</strong>
          <small>◆ ${value}</small>
        </div>
      `;
    }).join("");
  }

  function claimDaily() {
    if (!dailyReady()) return;
    const continued = profile.daily.lastClaim === localDateString(-1);
    profile.daily.streak = continued ? Math.min(7, profile.daily.streak + 1) : 1;
    profile.daily.lastClaim = localDateString();
    const reward = 100 + profile.daily.streak * 25;
    profile.gems += reward;
    saveProfile();
    showToast(`Daily supply secured: +${reward} gems.`);
  }

  function updateNotificationDots() {
    const questReady = QUESTS.some((quest) =>
      !profile.claimedQuests[quest.id] && (profile.quests[quest.id] || 0) >= quest.goal
    );
    document.querySelector("[data-quest-dot]").hidden = !questReady;
    document.querySelector("[data-daily-dot]").hidden = !dailyReady();
  }

  function startGame() {
    const mapId = profile.selectedMap;
    const modeId = profile.selectedMode;
    const map = MAPS[mapId];
    const mode = MODES[modeId];
    const pathInfo = buildPath(map.path);

    Object.assign(run, {
      active: true,
      ended: false,
      mapId,
      modeId,
      cash: mode.cash,
      health: mode.health,
      wave: 0,
      waveActive: false,
      spawning: [],
      spawnClock: 0,
      towers: [],
      enemies: [],
      projectiles: [],
      cars: [],
      selectedType: "",
      selectedTowerId: 0,
      speed: 1,
      nextId: 1,
      path: pathInfo.segments,
      pathLength: pathInfo.length
    });

    setupEl.hidden = true;
    battleEl.hidden = false;
    document.querySelector("[data-game-over]").hidden = true;
    document.querySelector("[data-speed]").textContent = "1×";
    document.querySelector("[data-game-map]").textContent = map.name.toUpperCase();
    document.querySelector("[data-game-mode]").textContent = mode.name.toUpperCase();
    document.querySelector("[data-field-tip]").textContent = "Choose a tower below, then click open ground to place it.";
    renderTray();
    renderInspector();
    updateBattleHud();
    updateWavePreview();
    drawField();
  }

  function returnToSetup() {
    run.active = false;
    setupEl.hidden = false;
    battleEl.hidden = true;
    cancelPlacement();
  }

  function renderTray() {
    const unlocked = Object.keys(TOWERS).filter((id) => (profile.owned[id] || 0) > 0);
    trayEl.innerHTML = unlocked.map((id) => {
      const tower = TOWERS[id];
      const selected = run.selectedType === id;
      const cannotAfford = run.cash < tower.cost;
      return `
        <button class="tower-card ${selected ? "selected" : ""} ${cannotAfford ? "cannot-afford" : ""}"
          type="button" data-tower-type="${id}" style="--tower-color:${tower.color}" aria-label="Place ${tower.name} for $${tower.cost}">
          <span class="tower-symbol" aria-hidden="true">${tower.symbol}</span>
          <strong>${tower.name}</strong>
          <small>$${tower.cost}</small>
        </button>
      `;
    }).join("");
  }

  function cancelPlacement() {
    run.selectedType = "";
    document.querySelector("[data-cancel-place]").hidden = true;
    if (run.active) document.querySelector("[data-field-tip]").textContent = "Choose a tower below, then click open ground to place it.";
    renderTray();
  }

  function handleFieldClick(event) {
    if (!run.active || run.ended) return;
    const point = canvasPoint(event);

    if (run.selectedType) {
      const type = run.selectedType;
      const def = TOWERS[type];
      if (run.cash < def.cost) {
        showToast(`Not enough cash for ${def.name}.`);
        cancelPlacement();
        return;
      }
      if (!validPlacement(point.x, point.y)) {
        showToast("Build on open ground, away from the road and other towers.");
        return;
      }
      run.cash -= def.cost;
      const tower = {
        id: run.nextId++,
        type,
        x: point.x,
        y: point.y,
        level: 1,
        cooldown: type === "military" ? 2.5 : Math.random() * Math.max(0.1, def.fireRate),
        spent: def.cost,
        angle: -Math.PI / 2
      };
      run.towers.push(tower);
      run.selectedTowerId = tower.id;
      if (run.cash < def.cost) cancelPlacement();
      renderTray();
      renderInspector();
      updateBattleHud();
      return;
    }

    const clicked = [...run.towers].reverse().find((tower) => distance(point, tower) <= 28);
    run.selectedTowerId = clicked ? clicked.id : 0;
    renderInspector();
  }

  function validPlacement(x, y) {
    if (x < 35 || x > LOGICAL_WIDTH - 35 || y < 35 || y > LOGICAL_HEIGHT - 35) return false;
    if (distanceToPath(x, y) < 62) return false;
    if (run.towers.some((tower) => distance({ x, y }, tower) < 58)) return false;
    return true;
  }

  function renderInspector() {
    const tower = run.towers.find((item) => item.id === run.selectedTowerId);
    if (!tower) {
      inspectorEl.innerHTML = `
        <div class="empty-inspector">
          <span class="inspector-crosshair" aria-hidden="true">＋</span>
          <strong>${run.selectedType ? `Placing ${TOWERS[run.selectedType].name}` : "Select a placed tower"}</strong>
          <p>${run.selectedType ? "Click open ground on the battlefield." : "Inspect its range, stats, upgrade path, or sell value."}</p>
        </div>
      `;
      return;
    }

    const def = TOWERS[tower.type];
    const upgradeCost = towerUpgradeCost(tower);
    const maxed = tower.level >= 4;
    const mastery = masteryMultiplier(tower.type);
    const damage = Math.round(def.damage * levelPower(tower.level) * mastery);
    const range = Math.round(def.range * (1 + (tower.level - 1) * 0.08));
    const sell = Math.floor(tower.spent * 0.7);
    const specialStat = tower.type === "farm"
      ? `<div class="stat-line"><span>Wave income</span><strong>$${farmIncome(tower)}</strong></div>`
      : tower.type === "military"
        ? `<div class="stat-line"><span>Car damage</span><strong>${damage}</strong></div>`
        : `<div class="stat-line"><span>Damage</span><strong>${damage}</strong></div>`;

    inspectorEl.innerHTML = `
      <div class="tower-inspector" style="--tower-color:${def.color}">
        <div class="inspector-head">
          <span class="inspector-symbol" aria-hidden="true">${def.symbol}</span>
          <div>
            <h3>${def.name}</h3>
            <small>LEVEL ${tower.level} · ${def.role.toUpperCase()}</small>
          </div>
        </div>
        <div class="stat-lines">
          ${specialStat}
          ${range ? `<div class="stat-line"><span>Range</span><strong>${range}</strong></div>` : ""}
          ${def.fireRate ? `<div class="stat-line"><span>Attack delay</span><strong>${towerFireRate(tower).toFixed(2)}s</strong></div>` : ""}
          <div class="stat-line"><span>Mastery bonus</span><strong>+${Math.round((mastery - 1) * 100)}%</strong></div>
        </div>
        <div class="inspector-actions">
          <button class="upgrade-button" type="button" data-upgrade-tower ${maxed || run.cash < upgradeCost ? "disabled" : ""}>
            <span>${maxed ? "MAX LEVEL" : "UPGRADE"}</span>
            <strong>${maxed ? "✓" : `$${upgradeCost}`}</strong>
          </button>
          <button class="sell-button" type="button" data-sell-tower>
            <span>SELL TOWER</span><strong>+$${sell}</strong>
          </button>
        </div>
      </div>
    `;
  }

  function towerUpgradeCost(tower) {
    return Math.floor(TOWERS[tower.type].cost * (0.55 + tower.level * 0.25) / 10) * 10;
  }

  function upgradeSelectedTower() {
    const tower = run.towers.find((item) => item.id === run.selectedTowerId);
    if (!tower || tower.level >= 4) return;
    const cost = towerUpgradeCost(tower);
    if (run.cash < cost) return;
    run.cash -= cost;
    tower.spent += cost;
    tower.level += 1;
    profile.quests.upgrades += 1;
    saveProfile();
    renderInspector();
    renderTray();
    updateBattleHud();
    showToast(`${TOWERS[tower.type].name} upgraded to level ${tower.level}.`);
  }

  function sellSelectedTower() {
    const index = run.towers.findIndex((item) => item.id === run.selectedTowerId);
    if (index < 0) return;
    const tower = run.towers[index];
    const refund = Math.floor(tower.spent * 0.7);
    run.cash += refund;
    run.towers.splice(index, 1);
    run.selectedTowerId = 0;
    renderInspector();
    renderTray();
    updateBattleHud();
    showToast(`${TOWERS[tower.type].name} sold for $${refund}.`);
  }

  function startWave() {
    if (!run.active || run.ended || run.waveActive) return;
    run.wave += 1;
    run.waveActive = true;
    run.spawning = buildWave(run.wave, run.modeId);
    run.spawnClock = 0;
    document.querySelector("[data-start-wave]").disabled = true;
    document.querySelector("[data-field-tip]").textContent = "Wave in progress — select towers to upgrade them.";
    updateBattleHud();
    updateWavePreview();
  }

  function buildWave(wave, modeId) {
    const mode = MODES[modeId];
    const count = Math.min(44, (modeId === "easy" ? 5 : 7) + wave * (modeId === "easy" ? 2 : 3));
    const available = mode.roster.slice(0, wave >= 7 ? 3 : wave >= 3 ? 2 : 1);
    const list = [];
    for (let i = 0; i < count; i += 1) {
      let pick = available[Math.min(available.length - 1, Math.floor(Math.random() * available.length))];
      if (wave >= 4 && i % 7 === 5) pick = available[available.length - 1];
      list.push(pick);
    }
    if (wave % 5 === 0) list.push(mode.roster[3]);
    return list;
  }

  function waveSummary(wave, modeId) {
    const list = buildWave(Math.max(1, wave), modeId);
    const counts = {};
    list.forEach((id) => { counts[id] = (counts[id] || 0) + 1; });
    return Object.entries(counts)
      .map(([id, count]) => `${count} ${ENEMIES[id].name}${count === 1 ? "" : "s"}`)
      .slice(0, 3)
      .join(" · ");
  }

  function updateWavePreview() {
    const next = run.waveActive ? run.wave : run.wave + 1;
    document.querySelector("[data-next-wave-title]").textContent = run.waveActive ? `Wave ${run.wave} active` : `Wave ${next}`;
    document.querySelector("[data-next-wave-copy]").textContent = run.waveActive
      ? `${run.spawning.length + run.enemies.length} enemies remaining`
      : waveSummary(next, run.modeId);
    const button = document.querySelector("[data-start-wave]");
    button.disabled = run.waveActive || run.ended;
    button.textContent = run.waveActive ? "WAVE IN PROGRESS" : run.wave === 0 ? "START WAVE" : "SEND NEXT WAVE";
  }

  function spawnEnemy(type) {
    const def = ENEMIES[type];
    const difficulty = run.modeId === "hard" ? 1.18 : 1;
    const scale = (1 + (run.wave - 1) * (run.modeId === "hard" ? 0.25 : 0.19)) * difficulty;
    const maxHp = Math.round(def.hp * scale);
    run.enemies.push({
      id: run.nextId++,
      type,
      progress: 0,
      hp: maxHp,
      maxHp,
      speed: def.speed * (1 + Math.min(0.35, run.wave * 0.012)),
      reward: Math.round(def.reward * (1 + run.wave * 0.07)),
      shield: Math.round((def.shield || 0) * scale),
      maxShield: Math.round((def.shield || 0) * scale),
      slowUntil: 0,
      slowFactor: 1,
      wobble: Math.random() * Math.PI * 2
    });
  }

  function updateGame(dt) {
    if (!run.active || run.ended || activePanel !== "battle") return;
    const scaled = dt * run.speed;

    if (run.waveActive && run.spawning.length) {
      run.spawnClock -= scaled;
      if (run.spawnClock <= 0) {
        spawnEnemy(run.spawning.shift());
        run.spawnClock = MODES[run.modeId].spawnRate * Math.max(0.48, 1 - run.wave * 0.015);
      }
    }

    updateEnemies(scaled);
    updateTowers(scaled);
    updateCars(scaled);
    updateProjectiles(scaled);

    if (run.waveActive && run.spawning.length === 0 && run.enemies.length === 0) {
      finishWave();
    }
  }

  function updateEnemies(dt) {
    const now = performance.now();
    for (let i = run.enemies.length - 1; i >= 0; i -= 1) {
      const enemy = run.enemies[i];
      const slow = now < enemy.slowUntil ? enemy.slowFactor : 1;
      enemy.progress += enemy.speed * slow * dt;
      enemy.wobble += dt * 4;
      if (enemy.progress >= run.pathLength) {
        const damage = ENEMIES[enemy.type].boss ? 5 : 1;
        run.health = Math.max(0, run.health - damage);
        run.enemies.splice(i, 1);
        updateBattleHud();
        if (run.health <= 0) {
          endRun(false);
          return;
        }
      }
    }
  }

  function updateTowers(dt) {
    run.towers.forEach((tower) => {
      const def = TOWERS[tower.type];
      if (tower.type === "farm") return;
      tower.cooldown -= dt;

      if (tower.type === "military") {
        if (!run.waveActive) return;
        if (tower.cooldown <= 0) {
          run.cars.push({
            id: run.nextId++,
            progress: run.pathLength - 24,
            damage: Math.round(def.damage * levelPower(tower.level) * masteryMultiplier(tower.type)),
            color: def.color
          });
          tower.cooldown = towerFireRate(tower);
        }
        return;
      }

      if (tower.cooldown > 0) return;
      const range = def.range * (1 + (tower.level - 1) * 0.08);
      const targets = run.enemies
        .map((enemy) => ({ enemy, point: pointAt(enemy.progress) }))
        .filter((entry) => distance(tower, entry.point) <= range)
        .sort((a, b) => b.enemy.progress - a.enemy.progress);
      if (!targets.length) return;

      const primary = targets[0];
      tower.angle = Math.atan2(primary.point.y - tower.y, primary.point.x - tower.x);
      const damage = def.damage * levelPower(tower.level) * masteryMultiplier(tower.type);

      if (tower.type === "shotgunner") {
        targets.slice(0, 3).forEach((entry) => {
          damageEnemy(entry.enemy, damage);
          addProjectile(tower, entry.point, def.color, 3);
        });
      } else if (tower.type === "artillery") {
        run.enemies.forEach((enemy) => {
          const point = pointAt(enemy.progress);
          if (distance(point, primary.point) <= 72) damageEnemy(enemy, damage);
        });
        addProjectile(tower, primary.point, def.color, 8);
        run.projectiles.push({ x1: primary.point.x, y1: primary.point.y, x2: primary.point.x, y2: primary.point.y, life: 0.32, maxLife: 0.32, color: def.color, width: 70, blast: true });
      } else {
        damageEnemy(primary.enemy, damage);
        if (tower.type === "cryo") {
          primary.enemy.slowUntil = performance.now() + 1900;
          primary.enemy.slowFactor = Math.max(0.38, 0.62 - (tower.level - 1) * 0.06);
          targets.slice(1, 3).forEach((entry) => {
            if (distance(entry.point, primary.point) < 65) {
              entry.enemy.slowUntil = performance.now() + 1250;
              entry.enemy.slowFactor = 0.72;
            }
          });
        }
        addProjectile(tower, primary.point, def.color, tower.type === "sniper" ? 4 : 2);
      }
      tower.cooldown = towerFireRate(tower);
    });
    removeDefeatedEnemies();
  }

  function updateCars(dt) {
    for (let i = run.cars.length - 1; i >= 0; i -= 1) {
      const car = run.cars[i];
      car.progress -= (175 + run.wave * 2) * dt;
      const target = run.enemies.find((enemy) => Math.abs(enemy.progress - car.progress) < 23);
      if (target) {
        damageEnemy(target, car.damage);
        const point = pointAt(car.progress);
        run.projectiles.push({ x1: point.x, y1: point.y, x2: point.x, y2: point.y, life: 0.24, maxLife: 0.24, color: "#f2bf62", width: 48, blast: true });
        run.cars.splice(i, 1);
      } else if (car.progress <= 0) {
        run.cars.splice(i, 1);
      }
    }
    removeDefeatedEnemies();
  }

  function addProjectile(from, to, color, width) {
    run.projectiles.push({
      x1: from.x, y1: from.y, x2: to.x, y2: to.y,
      life: 0.13, maxLife: 0.13, color, width, blast: false
    });
  }

  function updateProjectiles(dt) {
    for (let i = run.projectiles.length - 1; i >= 0; i -= 1) {
      run.projectiles[i].life -= dt;
      if (run.projectiles[i].life <= 0) run.projectiles.splice(i, 1);
    }
  }

  function damageEnemy(enemy, rawDamage) {
    const def = ENEMIES[enemy.type];
    let damage = rawDamage * (1 - (def.armor || 0));
    if (enemy.shield > 0) {
      const absorbed = Math.min(enemy.shield, damage);
      enemy.shield -= absorbed;
      damage -= absorbed;
    }
    enemy.hp -= damage;
  }

  function removeDefeatedEnemies() {
    for (let i = run.enemies.length - 1; i >= 0; i -= 1) {
      if (run.enemies[i].hp > 0) continue;
      run.cash += run.enemies[i].reward;
      run.enemies.splice(i, 1);
      updateBattleHud();
      renderTray();
    }
  }

  function finishWave() {
    run.waveActive = false;
    run.cars.length = 0;
    const baseReward = Math.round((85 + run.wave * 24) * MODES[run.modeId].waveBonus);
    const farmReward = run.towers
      .filter((tower) => tower.type === "farm")
      .reduce((sum, tower) => sum + farmIncome(tower), 0);
    const reward = baseReward + farmReward;
    run.cash += reward;
    profile.quests.waves += 1;
    saveProfile();
    updateBattleHud();
    updateWavePreview();
    renderTray();
    renderInspector();
    document.querySelector("[data-field-tip]").textContent = "Wave clear. Upgrade defenses or send the next wave.";
    const banner = document.querySelector("[data-wave-banner]");
    banner.querySelector("[data-wave-reward]").textContent = `+$${reward}${farmReward ? ` · Farms $${farmReward}` : ""}`;
    banner.hidden = false;
    window.setTimeout(() => { banner.hidden = true; }, 1800);
  }

  function endRun(victory) {
    run.ended = true;
    run.waveActive = false;
    const panel = document.querySelector("[data-game-over]");
    panel.hidden = false;
    panel.querySelector("[data-game-over-title]").textContent = victory ? "Operation secured" : "Base overrun";
    panel.querySelector("[data-game-over-copy]").textContent =
      `You reached wave ${run.wave} on ${MAPS[run.mapId].name} with $${run.cash} remaining.`;
    updateWavePreview();
  }

  function updateBattleHud() {
    document.querySelector("[data-health]").textContent = run.health;
    document.querySelector("[data-cash]").textContent = Math.floor(run.cash);
    document.querySelector("[data-wave]").textContent = run.wave;
  }

  function masteryMultiplier(type) {
    return 1 + Math.max(0, (profile.owned[type] || 1) - 1) * 0.03;
  }

  function levelPower(level) {
    return 1 + (level - 1) * 0.32;
  }

  function towerFireRate(tower) {
    const def = TOWERS[tower.type];
    return def.fireRate * Math.max(0.55, 1 - (tower.level - 1) * 0.11);
  }

  function farmIncome(tower) {
    return Math.round(TOWERS.farm.income * levelPower(tower.level) * masteryMultiplier("farm"));
  }

  function buildPath(points) {
    const segments = [];
    let total = 0;
    for (let i = 1; i < points.length; i += 1) {
      const a = { x: points[i - 1][0], y: points[i - 1][1] };
      const b = { x: points[i][0], y: points[i][1] };
      const length = distance(a, b);
      segments.push({ a, b, length, start: total });
      total += length;
    }
    return { segments, length: total };
  }

  function pointAt(progress) {
    const clamped = Math.max(0, Math.min(run.pathLength, progress));
    const segment = run.path.find((item) => clamped <= item.start + item.length) || run.path[run.path.length - 1];
    const t = segment.length ? (clamped - segment.start) / segment.length : 0;
    return {
      x: segment.a.x + (segment.b.x - segment.a.x) * t,
      y: segment.a.y + (segment.b.y - segment.a.y) * t
    };
  }

  function distanceToPath(x, y) {
    let nearest = Infinity;
    run.path.forEach((segment) => {
      const vx = segment.b.x - segment.a.x;
      const vy = segment.b.y - segment.a.y;
      const wx = x - segment.a.x;
      const wy = y - segment.a.y;
      const t = Math.max(0, Math.min(1, (wx * vx + wy * vy) / (vx * vx + vy * vy)));
      const px = segment.a.x + vx * t;
      const py = segment.a.y + vy * t;
      nearest = Math.min(nearest, Math.hypot(x - px, y - py));
    });
    return nearest;
  }

  function distance(a, b) {
    return Math.hypot(a.x - b.x, a.y - b.y);
  }

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (LOGICAL_WIDTH / rect.width),
      y: (event.clientY - rect.top) * (LOGICAL_HEIGHT / rect.height)
    };
  }

  function frame(now) {
    if (!frame.last) frame.last = now;
    const dt = Math.min(0.04, Math.max(0, (now - frame.last) / 1000));
    frame.last = now;
    updateGame(dt);
    if (run.active && activePanel === "battle") drawField();
    requestAnimationFrame(frame);
  }

  function drawField() {
    const map = MAPS[run.mapId];
    ctx.clearRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
    drawTerrain(map);
    drawPath(map);
    drawCars();
    drawTowers();
    drawEnemies();
    drawProjectiles();
    drawPlacementPreview();
  }

  function drawTerrain(map) {
    ctx.fillStyle = map.colors[0];
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    ctx.strokeStyle = "rgba(255,255,255,0.035)";
    ctx.lineWidth = 1;
    for (let x = 0; x <= LOGICAL_WIDTH; x += 42) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, LOGICAL_HEIGHT);
      ctx.stroke();
    }
    for (let y = 0; y <= LOGICAL_HEIGHT; y += 42) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(LOGICAL_WIDTH, y);
      ctx.stroke();
    }

    ctx.fillStyle = map.colors[1];
    const decorations = run.mapId === "desert"
      ? [[80, 90, 32], [280, 520, 25], [720, 330, 42], [910, 280, 28]]
      : run.mapId === "frost"
        ? [[90, 310, 42], [360, 90, 30], [650, 530, 38], [900, 120, 44]]
        : [[80, 410, 38], [300, 180, 27], [530, 390, 44], [860, 250, 32]];
    decorations.forEach(([x, y, size]) => {
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.06)";
      ctx.beginPath();
      ctx.arc(x - size * 0.25, y - size * 0.25, size * 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = map.colors[1];
    });
  }

  function drawPath(map) {
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.beginPath();
    MAPS[run.mapId].path.forEach((point, index) => {
      if (index === 0) ctx.moveTo(point[0], point[1]);
      else ctx.lineTo(point[0], point[1]);
    });
    ctx.strokeStyle = "rgba(0,0,0,0.26)";
    ctx.lineWidth = 82;
    ctx.stroke();
    ctx.strokeStyle = map.colors[2];
    ctx.lineWidth = 70;
    ctx.stroke();
    ctx.setLineDash([16, 18]);
    ctx.strokeStyle = map.colors[3];
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.setLineDash([]);

    const basePoint = pointAt(run.pathLength - 4);
    ctx.save();
    ctx.translate(basePoint.x - 30, basePoint.y);
    ctx.fillStyle = "#102b35";
    ctx.strokeStyle = "#82e6c2";
    ctx.lineWidth = 4;
    ctx.fillRect(-25, -38, 52, 76);
    ctx.strokeRect(-25, -38, 52, 76);
    ctx.fillStyle = "#82e6c2";
    ctx.fillRect(-7, -18, 14, 36);
    ctx.restore();
  }

  function drawTowers() {
    const selected = run.towers.find((tower) => tower.id === run.selectedTowerId);
    if (selected) {
      const def = TOWERS[selected.type];
      const range = def.range * (1 + (selected.level - 1) * 0.08);
      if (range > 0) {
        ctx.beginPath();
        ctx.arc(selected.x, selected.y, range, 0, Math.PI * 2);
        ctx.fillStyle = hexToRgba(def.color, 0.08);
        ctx.fill();
        ctx.strokeStyle = hexToRgba(def.color, 0.55);
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }

    run.towers.forEach((tower) => {
      const def = TOWERS[tower.type];
      ctx.save();
      ctx.translate(tower.x, tower.y);
      ctx.fillStyle = "rgba(0,0,0,0.28)";
      ctx.beginPath();
      ctx.ellipse(0, 18, 26, 10, 0, 0, Math.PI * 2);
      ctx.fill();

      const hasTurretRotation = !["farm", "military"].includes(tower.type);
      if (tower.type === "farm") {
        ctx.fillStyle = "#795a31";
        ctx.fillRect(-24, -19, 48, 38);
        ctx.strokeStyle = def.color;
        ctx.lineWidth = 4;
        [-13, 0, 13].forEach((x) => {
          ctx.beginPath();
          ctx.moveTo(x, -15);
          ctx.lineTo(x, 15);
          ctx.stroke();
        });
        ctx.fillStyle = "#f6d877";
        ctx.beginPath();
        ctx.arc(0, -3, 8, 0, Math.PI * 2);
        ctx.fill();
      } else if (tower.type === "military") {
        ctx.fillStyle = "#173b39";
        ctx.strokeStyle = def.color;
        ctx.lineWidth = 3;
        ctx.fillRect(-26, -22, 52, 44);
        ctx.strokeRect(-26, -22, 52, 44);
        ctx.fillStyle = def.color;
        ctx.fillRect(-13, -7, 26, 14);
        ctx.fillStyle = "#07191d";
        ctx.fillRect(-5, -7, 10, 14);
      } else {
        ctx.fillStyle = "#17333d";
        ctx.strokeStyle = def.color;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(0, 0, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.rotate(tower.angle);
        ctx.fillStyle = def.color;
        const barrelLength = tower.type === "sniper" ? 38 : tower.type === "artillery" ? 29 : 26;
        const barrelWidth = tower.type === "artillery" ? 12 : 7;
        ctx.fillRect(0, -barrelWidth / 2, barrelLength, barrelWidth);
        if (tower.type === "minigunner") {
          ctx.fillRect(4, -11, 22, 4);
          ctx.fillRect(4, 7, 22, 4);
        }
      }

      if (hasTurretRotation) ctx.rotate(-tower.angle);
      ctx.fillStyle = "#07141c";
      ctx.beginPath();
      ctx.arc(17, -17, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#f4f0df";
      ctx.font = "700 10px system-ui";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(tower.level), 17, -17);
      ctx.restore();
    });
  }

  function drawEnemies() {
    run.enemies.forEach((enemy) => {
      const def = ENEMIES[enemy.type];
      const point = pointAt(enemy.progress);
      ctx.save();
      ctx.translate(point.x, point.y + Math.sin(enemy.wobble) * 2);
      if (def.ghost) ctx.globalAlpha = 0.68;
      ctx.fillStyle = "rgba(0,0,0,0.28)";
      ctx.beginPath();
      ctx.ellipse(0, def.size * 0.68, def.size * 1.05, def.size * 0.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = def.color;
      ctx.strokeStyle = def.boss ? "#f4f0df" : "rgba(244,240,223,0.62)";
      ctx.lineWidth = def.boss ? 4 : 2;
      ctx.beginPath();
      ctx.arc(0, 0, def.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      if (def.armor) {
        ctx.strokeStyle = "#d9e1df";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(0, 0, def.size - 5, -0.8, 0.8);
        ctx.stroke();
      }
      if (enemy.shield > 0) {
        ctx.strokeStyle = "#79d8ff";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, def.size + 6, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      const barWidth = def.boss ? 65 : 38;
      ctx.fillStyle = "rgba(4,15,18,0.75)";
      ctx.fillRect(-barWidth / 2, -def.size - 13, barWidth, 5);
      ctx.fillStyle = enemy.hp / enemy.maxHp > 0.4 ? "#82e6c2" : "#ff7f6e";
      ctx.fillRect(-barWidth / 2, -def.size - 13, barWidth * Math.max(0, enemy.hp / enemy.maxHp), 5);
      ctx.restore();
    });
  }

  function drawCars() {
    run.cars.forEach((car) => {
      const point = pointAt(car.progress);
      const ahead = pointAt(Math.max(0, car.progress - 5));
      const angle = Math.atan2(ahead.y - point.y, ahead.x - point.x);
      ctx.save();
      ctx.translate(point.x, point.y);
      ctx.rotate(angle);
      ctx.fillStyle = car.color;
      ctx.strokeStyle = "#f4f0df";
      ctx.lineWidth = 2;
      ctx.fillRect(-17, -10, 34, 20);
      ctx.strokeRect(-17, -10, 34, 20);
      ctx.fillStyle = "#10242a";
      ctx.fillRect(-8, -7, 12, 14);
      ctx.restore();
    });
  }

  function drawProjectiles() {
    run.projectiles.forEach((shot) => {
      const alpha = Math.max(0, shot.life / shot.maxLife);
      if (shot.blast) {
        ctx.beginPath();
        ctx.arc(shot.x1, shot.y1, shot.width * (1 - alpha * 0.35), 0, Math.PI * 2);
        ctx.fillStyle = hexToRgba(shot.color, alpha * 0.2);
        ctx.fill();
        ctx.strokeStyle = hexToRgba(shot.color, alpha * 0.7);
        ctx.lineWidth = 4;
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.moveTo(shot.x1, shot.y1);
        ctx.lineTo(shot.x2, shot.y2);
        ctx.strokeStyle = hexToRgba(shot.color, alpha);
        ctx.lineWidth = shot.width;
        ctx.stroke();
      }
    });
  }

  function drawPlacementPreview() {
    if (!run.selectedType || !run.pointer.inside) return;
    const def = TOWERS[run.selectedType];
    const valid = validPlacement(run.pointer.x, run.pointer.y);
    if (def.range) {
      ctx.beginPath();
      ctx.arc(run.pointer.x, run.pointer.y, def.range, 0, Math.PI * 2);
      ctx.fillStyle = valid ? hexToRgba(def.color, 0.09) : "rgba(255,70,70,0.09)";
      ctx.fill();
      ctx.strokeStyle = valid ? hexToRgba(def.color, 0.6) : "rgba(255,90,90,0.8)";
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.globalAlpha = 0.78;
    ctx.fillStyle = valid ? def.color : "#ff665f";
    ctx.beginPath();
    ctx.arc(run.pointer.x, run.pointer.y, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#07141c";
    ctx.font = "900 16px Georgia";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(def.symbol, run.pointer.x, run.pointer.y);
    ctx.globalAlpha = 1;
  }

  function hexToRgba(hex, alpha) {
    const value = hex.replace("#", "");
    const number = parseInt(value, 16);
    const r = (number >> 16) & 255;
    const g = (number >> 8) & 255;
    const b = number & 255;
    return `rgba(${r},${g},${b},${alpha})`;
  }

  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toastEl.classList.remove("show"), 2400);
  }
}());
