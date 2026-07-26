(function () {
  "use strict";

  const STORAGE_KEY = "pixel-party-garrison-v2";
  const LEGACY_KEY = "pixel-party-garrison-v1";
  const WIDTH = 1000;
  const HEIGHT = 620;
  const MAX_LOADOUT = 8;
  const MAX_LEVEL = 5;

  const TOWERS = {
    scout: { name: "Scout", symbol: "S", rarity: "Common", source: "gacha", color: "#f2bf62", cost: 180, range: 145, damage: 15, fireRate: 0.72, role: "Starter rifle", description: "Reliable early defense. Unlocks hidden detection at level 4.", hiddenLevel: 4 },
    shotgunner: { name: "Shotgunner", symbol: "G", rarity: "Common", source: "gacha", color: "#ff9b70", cost: 250, range: 125, damage: 20, fireRate: 1.12, role: "Close spread", description: "Blasts three nearby targets. Unlocks flying detection at level 5.", flyingLevel: 5, multi: 3 },
    farm: { name: "Pixel Farm", symbol: "F", rarity: "Common", source: "gacha", color: "#f6d877", cost: 300, range: 0, damage: 0, fireRate: 0, income: 105, role: "Economy", description: "Generates battle cash after every cleared wave." },
    minigunner: { name: "Minigunner", symbol: "M", rarity: "Rare", source: "gacha", color: "#70baf0", cost: 440, range: 174, damage: 9, fireRate: 0.18, role: "Rapid damage", description: "High fire rate. Gains flying detection at level 3 and hidden at level 5.", flyingLevel: 3, hiddenLevel: 5 },
    cryo: { name: "Cryo Tech", symbol: "C", rarity: "Rare", source: "gacha", color: "#8ee9ff", cost: 460, range: 165, damage: 11, fireRate: 0.84, role: "Slow control", description: "Slows clustered enemies and detects flying units at level 4.", flyingLevel: 4, slow: true },
    pyro: { name: "Pyromancer", symbol: "P", rarity: "Rare", source: "gacha", color: "#ff805f", cost: 500, range: 150, damage: 24, fireRate: 0.58, role: "Burn damage", description: "Rapid flames strike groups. Hidden detection unlocks at level 3.", hiddenLevel: 3, splash: 48 },
    artillery: { name: "Artillery", symbol: "A", rarity: "Epic", source: "gacha", color: "#ff6f68", cost: 650, range: 240, damage: 64, fireRate: 2.6, role: "Area damage", description: "Heavy shells splash groups and gain flying detection at level 5.", flyingLevel: 5, splash: 74 },
    sniper: { name: "Sniper", symbol: "N", rarity: "Epic", source: "gacha", color: "#b69cff", cost: 570, range: 330, damage: 108, fireRate: 2.25, role: "Extreme range", description: "Massive single-target damage. Hidden detection unlocks at level 2.", hiddenLevel: 2 },
    tesla: { name: "Tesla Coil", symbol: "T", rarity: "Epic", source: "gacha", color: "#5ce0d5", cost: 720, range: 190, damage: 34, fireRate: 0.72, role: "Chain lightning", description: "Chains through four enemies and detects flying units immediately.", flyingLevel: 1, multi: 4 },
    ace: { name: "Sky Ace", symbol: "✦", rarity: "Legendary", source: "gacha", color: "#ffd45e", cost: 900, range: 285, damage: 72, fireRate: 0.48, role: "Air supremacy", description: "A rare all-target aircraft with permanent flying detection.", flyingLevel: 1 },
    railgun: { name: "Railgunner", symbol: "R", rarity: "Legendary", source: "gacha", color: "#f47cff", cost: 1150, range: 355, damage: 225, fireRate: 1.8, role: "Boss breaker", description: "Piercing shots with hidden detection at level 3.", hiddenLevel: 3, pierce: 3 },
    commander: { name: "Commander", symbol: "★", rarity: "Armory", source: "armory", price: 1250, color: "#82e6c2", cost: 520, range: 175, damage: 0, fireRate: 0, role: "Attack-speed support", description: "Boosts the attack speed of every tower in range. Armory exclusive.", support: "speed" },
    dj: { name: "DJ Booth", symbol: "♫", rarity: "Armory", source: "armory", price: 1450, color: "#d98cff", cost: 600, range: 185, damage: 0, fireRate: 0, role: "Discount support", description: "Towers placed or upgraded in range cost less. Armory exclusive.", support: "discount" },
    medic: { name: "Field Medic", symbol: "+", rarity: "Armory", source: "armory", price: 1100, color: "#7cf0a5", cost: 480, range: 185, damage: 0, fireRate: 1.6, role: "Stun recovery", description: "Heals stunned towers in range so they return to battle early. Armory exclusive.", support: "medic" },
    sentry: { name: "Sentry Drone", symbol: "D", rarity: "Armory", source: "armory", price: 1650, color: "#79d8ff", cost: 760, range: 220, damage: 42, fireRate: 0.45, role: "Detection specialist", description: "Detects flying and hidden enemies from level 1. Armory exclusive.", flyingLevel: 1, hiddenLevel: 1 }
  };

  const MAPS = {
    meadow: { name: "Emerald Loop", colors: ["#244f3e", "#1b4237", "#6b7471", "#a1aaa0"], path: [[-35, 92], [170, 92], [170, 290], [398, 290], [398, 120], [646, 120], [646, 465], [1035, 465]] },
    desert: { name: "Dustline Pass", colors: ["#79543d", "#694633", "#686560", "#c2a278"], path: [[-35, 500], [145, 500], [145, 335], [370, 335], [370, 505], [605, 505], [605, 190], [825, 190], [825, 70], [1035, 70]] },
    frost: { name: "Frostbyte Ridge", colors: ["#315b6a", "#274d5e", "#687781", "#b3d5da"], path: [[-35, 120], [220, 120], [220, 480], [470, 480], [470, 210], [735, 210], [735, 420], [1035, 420]] },
    neon: { name: "Neon Divide", colors: ["#30294f", "#24203d", "#635d75", "#da73ff"], path: [[-35, 520], [150, 520], [150, 130], [345, 130], [345, 420], [540, 420], [540, 100], [730, 100], [730, 360], [1035, 360]] }
  };

  const MODES = {
    beginner: { name: "Beginner Drill", tag: "LEARN", waves: 5, cash: 900, health: 30, spawnRate: 0.82, hpScale: 0.72, growth: 0.10, gems: 90, coins: 45, color: "#82e6c2", description: "5 simple waves · normal and fast enemies", roster: ["grunt", "runner"], boss: "trainingTitan" },
    easy: { name: "Easy Patrol", tag: "EASY", waves: 15, cash: 800, health: 25, spawnRate: 0.70, hpScale: 0.90, growth: 0.12, gems: 190, coins: 110, color: "#8ee9ff", description: "15 waves · flying enemies arrive", roster: ["grunt", "runner", "brute", "drone"], boss: "meadowKing" },
    medium: { name: "Medium Assault", tag: "MEDIUM", waves: 20, cash: 850, health: 20, spawnRate: 0.61, hpScale: 1.08, growth: 0.14, gems: 300, coins: 190, color: "#f2bf62", description: "20 waves · flying, hidden and disruptors", roster: ["runner", "brute", "drone", "shade", "disruptor"], boss: "ironWarden" },
    hard: { name: "Hard Siege", tag: "HARD", waves: 25, cash: 900, health: 15, spawnRate: 0.53, hpScale: 1.28, growth: 0.17, gems: 475, coins: 325, color: "#ff8f72", description: "25 waves · armored elite forces", roster: ["runner", "brute", "drone", "shade", "plated", "disruptor"], boss: "siegeCommander" },
    hardcore: { name: "Hardcore Protocol", tag: "EXTREME", waves: 40, cash: 950, health: 10, spawnRate: 0.44, hpScale: 1.55, growth: 0.20, gems: 900, coins: 700, color: "#ff5277", description: "40 brutal waves · all threats empowered", roster: ["runner", "drone", "shade", "plated", "disruptor", "voidling"], boss: "voidEmperor" }
  };

  const ENEMIES = {
    grunt: { name: "Grunt", hp: 46, speed: 58, reward: 11, color: "#ffcb66", size: 14 },
    runner: { name: "Rushling", hp: 34, speed: 112, reward: 12, color: "#ff9f55", size: 12, fast: true },
    brute: { name: "Bloater", hp: 155, speed: 36, reward: 28, color: "#9bcf78", size: 22 },
    drone: { name: "Sky Drone", hp: 92, speed: 72, reward: 25, color: "#79d8ff", size: 16, flying: true },
    shade: { name: "Shade", hp: 108, speed: 74, reward: 31, color: "#b69cff", size: 16, hidden: true },
    plated: { name: "Plated", hp: 260, speed: 43, reward: 48, color: "#9baab1", size: 21, armor: 0.24 },
    disruptor: { name: "Disruptor", hp: 195, speed: 51, reward: 46, color: "#e06a8b", size: 19, stuns: true },
    voidling: { name: "Voidling", hp: 330, speed: 68, reward: 65, color: "#7b67e8", size: 20, hidden: true, flying: true, armor: 0.12 },
    trainingTitan: { name: "Training Titan", hp: 1500, speed: 25, reward: 250, color: "#f5d171", size: 32, boss: true },
    meadowKing: { name: "Meadow King", hp: 4200, speed: 25, reward: 520, color: "#a8e36f", size: 34, boss: true, flying: true },
    ironWarden: { name: "Iron Warden", hp: 8200, speed: 23, reward: 760, color: "#c3ccd2", size: 36, boss: true, armor: 0.18, stuns: true },
    siegeCommander: { name: "Siege Commander", hp: 14500, speed: 22, reward: 1100, color: "#ff665f", size: 38, boss: true, hidden: true, armor: 0.2, stuns: true },
    voidEmperor: { name: "Void Emperor", hp: 36000, speed: 25, reward: 2200, color: "#b662ff", size: 43, boss: true, flying: true, hidden: true, armor: 0.22, stuns: true }
  };

  const QUESTS = [
    { id: "waves", icon: "W", title: "Hold the line", description: "Clear 5 waves in any operation.", goal: 5, reward: 150 },
    { id: "summons", icon: "R", title: "Requisition order", description: "Roll the gacha 2 times.", goal: 2, reward: 120 },
    { id: "upgrades", icon: "U", title: "Field engineering", description: "Upgrade towers 5 times in battle.", goal: 5, reward: 160 }
  ];

  const DEFAULT_PROFILE = {
    gems: 700,
    coins: 0,
    owned: { scout: 1, shotgunner: 1 },
    loadout: ["scout", "shotgunner"],
    selectedMap: "meadow",
    selectedMode: "beginner",
    quests: { waves: 0, summons: 0, upgrades: 0 },
    claimedQuests: {},
    daily: { lastClaim: "", streak: 0 },
    victories: {}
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
  let activePanel = "home";
  let inventoryFilter = "all";
  let toastTimer = 0;

  const run = {
    active: false, ended: false, mapId: "meadow", modeId: "beginner",
    cash: 0, health: 0, wave: 0, waveActive: false, spawning: [], spawnClock: 0,
    towers: [], enemies: [], projectiles: [], selectedType: "", selectedTowerId: 0,
    pointer: { x: 0, y: 0, inside: false }, speed: 1, nextId: 1, path: [], pathLength: 0
  };

  bindUI();
  renderMeta();
  updateSetup();
  requestAnimationFrame(frame);

  function loadProfile() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (saved) return normalizeProfile(saved);
      const legacy = JSON.parse(localStorage.getItem(LEGACY_KEY) || "null");
      if (legacy) {
        return normalizeProfile({
          ...legacy,
          coins: 0,
          owned: { scout: 1, shotgunner: 1, ...(legacy.owned || {}) },
          loadout: Object.keys(legacy.owned || {}).filter((id) => TOWERS[id]).slice(0, MAX_LOADOUT)
        });
      }
    } catch (error) {
      // Start with a fresh local profile if storage is unavailable or malformed.
    }
    return normalizeProfile(DEFAULT_PROFILE);
  }

  function normalizeProfile(value) {
    const owned = { ...DEFAULT_PROFILE.owned };
    Object.entries(value.owned || {}).forEach(([id, count]) => {
      if (TOWERS[id] && count > 0) owned[id] = 1;
    });
    const loadout = [...new Set(value.loadout || DEFAULT_PROFILE.loadout)]
      .filter((id) => owned[id] && TOWERS[id])
      .slice(0, MAX_LOADOUT);
    return {
      ...DEFAULT_PROFILE,
      ...value,
      gems: Math.max(0, Number(value.gems ?? DEFAULT_PROFILE.gems)),
      coins: Math.max(0, Number(value.coins ?? 0)),
      owned,
      loadout: loadout.length ? loadout : [...DEFAULT_PROFILE.loadout],
      quests: { ...DEFAULT_PROFILE.quests, ...(value.quests || {}) },
      claimedQuests: { ...(value.claimedQuests || {}) },
      daily: { ...DEFAULT_PROFILE.daily, ...(value.daily || {}) },
      victories: { ...(value.victories || {}) }
    };
  }

  function saveProfile() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(profile)); } catch (error) { /* local-only save can fail */ }
    renderMeta();
  }

  function bindUI() {
    document.querySelectorAll("[data-panel-target]").forEach((button) => button.addEventListener("click", () => showPanel(button.dataset.panelTarget)));
    document.querySelectorAll("[data-go-home]").forEach((button) => button.addEventListener("click", () => showPanel("home")));
    document.querySelectorAll("[data-open-inventory]").forEach((button) => button.addEventListener("click", () => showPanel("inventory")));
    document.querySelector("[data-open-battle]").addEventListener("click", () => showPanel("battle"));

    document.querySelector("[data-map-grid]").addEventListener("click", (event) => {
      const card = event.target.closest("[data-map]");
      if (!card) return;
      profile.selectedMap = card.dataset.map;
      saveProfile();
      updateSetup();
    });
    document.querySelector("[data-mode-grid]").addEventListener("click", (event) => {
      const card = event.target.closest("[data-mode]");
      if (!card) return;
      profile.selectedMode = card.dataset.mode;
      saveProfile();
      updateSetup();
    });
    document.querySelector("[data-start-game]").addEventListener("click", startGame);

    document.querySelector("[data-inventory-grid]").addEventListener("click", (event) => {
      const equip = event.target.closest("[data-equip-tower]");
      const buy = event.target.closest("[data-buy-tower]");
      if (equip) toggleLoadout(equip.dataset.equipTower);
      if (buy) buyArmoryTower(buy.dataset.buyTower);
    });
    document.querySelector("[data-loadout-slots]").addEventListener("click", (event) => {
      const remove = event.target.closest("[data-remove-tower]");
      if (remove) toggleLoadout(remove.dataset.removeTower);
    });
    document.querySelectorAll("[data-inventory-filter]").forEach((button) => button.addEventListener("click", () => {
      inventoryFilter = button.dataset.inventoryFilter;
      document.querySelectorAll("[data-inventory-filter]").forEach((item) => item.classList.toggle("active", item === button));
      renderInventory();
    }));

    document.querySelector("[data-summon]").addEventListener("click", summonTower);
    document.querySelector("[data-close-reveal]").addEventListener("click", () => { revealModal.hidden = true; });
    document.querySelector("[data-quest-grid]").addEventListener("click", (event) => {
      const button = event.target.closest("[data-claim-quest]");
      if (button) claimQuest(button.dataset.claimQuest);
    });
    document.querySelector("[data-claim-daily]").addEventListener("click", claimDaily);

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
      run.selectedType = button.dataset.towerType;
      run.selectedTowerId = 0;
      renderTray();
      renderInspector();
      document.querySelector("[data-cancel-place]").hidden = false;
      document.querySelector("[data-field-tip]").textContent = `Place ${TOWERS[run.selectedType].name} on open ground. DJ discounts are applied near a booth.`;
    });
    inspectorEl.addEventListener("click", (event) => {
      if (event.target.closest("[data-upgrade-tower]")) upgradeSelectedTower();
      if (event.target.closest("[data-sell-tower]")) sellSelectedTower();
    });
    canvas.addEventListener("pointermove", (event) => { run.pointer = { ...canvasPoint(event), inside: true }; });
    canvas.addEventListener("pointerleave", () => { run.pointer.inside = false; });
    canvas.addEventListener("pointerdown", handleFieldClick);
    canvas.addEventListener("contextmenu", (event) => { event.preventDefault(); cancelPlacement(); });
    window.addEventListener("keydown", (event) => {
      if (event.key === "Escape") cancelPlacement();
      if (event.key === " " && activePanel === "battle" && run.active && !run.waveActive) { event.preventDefault(); startWave(); }
    });
  }

  function showPanel(name) {
    if (run.active && name !== "battle") return;
    activePanel = name;
    document.querySelectorAll("[data-panel-target]").forEach((button) => button.classList.toggle("active", button.dataset.panelTarget === name));
    document.querySelectorAll("[data-panel]").forEach((panel) => panel.classList.toggle("active", panel.dataset.panel === name));
    if (name === "inventory") renderInventory();
    if (name === "summon") renderGacha();
    if (name === "quests") renderQuests();
    if (name === "daily") renderDaily();
    if (name === "battle") updateSetup();
  }

  function renderMeta() {
    document.querySelectorAll("[data-gems]").forEach((el) => { el.textContent = Math.floor(profile.gems).toLocaleString(); });
    document.querySelectorAll("[data-coins]").forEach((el) => { el.textContent = Math.floor(profile.coins).toLocaleString(); });
    document.querySelectorAll("[data-loadout-count]").forEach((el) => { el.textContent = profile.loadout.length; });
    document.querySelector("[data-owned-count]").textContent = Object.keys(profile.owned).filter((id) => profile.owned[id]).length;
    renderInventory();
    renderGacha();
    renderQuests();
    renderDaily();
    updateNotificationDots();
    updateSetup();
  }

  function renderInventory() {
    const slots = document.querySelector("[data-loadout-slots]");
    slots.innerHTML = Array.from({ length: MAX_LOADOUT }, (_, index) => {
      const id = profile.loadout[index];
      if (!id) return `<div class="loadout-slot empty"><span>${index + 1}</span><b>EMPTY SLOT</b><small>Select a tower below</small></div>`;
      const tower = TOWERS[id];
      return `<button class="loadout-slot filled" type="button" data-remove-tower="${id}" style="--tower-color:${tower.color}"><span>${tower.symbol}</span><b>${tower.name}</b><small>Click to remove</small></button>`;
    }).join("");

    const ids = Object.keys(TOWERS).filter((id) => {
      if (inventoryFilter === "owned") return profile.owned[id];
      if (inventoryFilter === "armory") return TOWERS[id].source === "armory";
      return true;
    });
    document.querySelector("[data-inventory-grid]").innerHTML = ids.map((id) => inventoryCard(id)).join("");
  }

  function inventoryCard(id) {
    const tower = TOWERS[id];
    const owned = Boolean(profile.owned[id]);
    const equipped = profile.loadout.includes(id);
    const detection = detectionText(tower, owned ? 5 : 1);
    let action = "";
    if (owned) {
      action = `<button class="collection-action ${equipped ? "equipped" : ""}" type="button" data-equip-tower="${id}">${equipped ? "REMOVE" : profile.loadout.length >= MAX_LOADOUT ? "LOADOUT FULL" : "EQUIP"}</button>`;
    } else if (tower.source === "armory") {
      action = `<button class="collection-action buy-action" type="button" data-buy-tower="${id}" ${profile.gems < tower.price ? "disabled" : ""}>BUY ◆ ${tower.price}</button>`;
    } else {
      action = `<span class="locked-source">UNLOCK IN GACHA</span>`;
    }
    return `<article class="collection-card inventory-card ${owned ? "" : "locked"}" style="--tower-color:${tower.color}">
      <div class="collection-card-top"><span class="collection-symbol">${owned || tower.source === "armory" ? tower.symbol : "?"}</span><span class="source-tag ${tower.source}">${tower.source === "armory" ? "ARMORY ONLY" : tower.rarity.toUpperCase()}</span></div>
      <h3>${owned || tower.source === "armory" ? tower.name : "Locked tower"}</h3>
      <p>${owned || tower.source === "armory" ? tower.description : "Roll the gacha to reveal this specialist."}</p>
      <div class="detection-row"><span>${detection}</span><span>5 upgrades</span></div>${action}</article>`;
  }

  function toggleLoadout(id) {
    if (!profile.owned[id]) return;
    const index = profile.loadout.indexOf(id);
    if (index >= 0) {
      if (profile.loadout.length <= 1) { showToast("Keep at least one tower in your battle loadout."); return; }
      profile.loadout.splice(index, 1);
      showToast(`${TOWERS[id].name} removed from the loadout.`);
    } else {
      if (profile.loadout.length >= MAX_LOADOUT) { showToast("Your loadout is full. Remove a tower first."); return; }
      profile.loadout.push(id);
      showToast(`${TOWERS[id].name} equipped in slot ${profile.loadout.length}.`);
    }
    saveProfile();
  }

  function buyArmoryTower(id) {
    const tower = TOWERS[id];
    if (!tower || tower.source !== "armory" || profile.owned[id]) return;
    if (profile.gems < tower.price) { showToast(`You need ${tower.price - profile.gems} more gems.`); return; }
    profile.gems -= tower.price;
    profile.owned[id] = 1;
    if (profile.loadout.length < MAX_LOADOUT) profile.loadout.push(id);
    saveProfile();
    showReveal(id, true, "ARMORY PURCHASE");
  }

  function renderGacha() {
    const ids = Object.keys(TOWERS).filter((id) => TOWERS[id].source === "gacha");
    const owned = ids.filter((id) => profile.owned[id]).length;
    document.querySelector("[data-gacha-count]").textContent = `${owned} / ${ids.length}`;
    document.querySelector("[data-gacha-grid]").innerHTML = ids.map((id) => {
      const tower = TOWERS[id];
      const unlocked = Boolean(profile.owned[id]);
      return `<article class="collection-card ${unlocked ? "" : "locked"}" style="--tower-color:${tower.color}">
        <span class="collection-symbol">${unlocked ? tower.symbol : "?"}</span><small>${tower.rarity}</small>
        <h3>${unlocked ? tower.name : "Unknown signal"}</h3><p>${unlocked ? tower.description : `${tower.rarity} tower · roll to reveal`}</p>
        <span class="mastery">${unlocked ? "UNLOCKED" : "NOT OWNED"}</span></article>`;
    }).join("");
    const button = document.querySelector("[data-summon]");
    button.disabled = profile.gems < 100;
  }

  function summonTower() {
    if (profile.gems < 100) { showToast("You need 100 gems to roll."); return; }
    profile.gems -= 100;
    profile.quests.summons += 1;
    const id = weightedTowerChoice();
    const duplicate = Boolean(profile.owned[id]);
    if (duplicate) profile.gems += 50;
    else {
      profile.owned[id] = 1;
      if (profile.loadout.length < MAX_LOADOUT) profile.loadout.push(id);
    }
    saveProfile();
    showReveal(id, !duplicate, duplicate ? "DUPLICATE · +50 GEMS" : "NEW TOWER");
  }

  function weightedTowerChoice() {
    const rarityWeights = { Common: 52, Rare: 32, Epic: 13, Legendary: 3 };
    let rarityRoll = Math.random() * 100;
    let rarity = "Common";
    for (const name of ["Common", "Rare", "Epic", "Legendary"]) {
      rarityRoll -= rarityWeights[name];
      if (rarityRoll <= 0) { rarity = name; break; }
    }
    const pool = Object.keys(TOWERS).filter((id) => TOWERS[id].source === "gacha" && TOWERS[id].rarity === rarity);
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function showReveal(id, isNew, label) {
    const tower = TOWERS[id];
    revealModal.style.setProperty("--reveal-color", tower.color);
    revealModal.querySelector("[data-reveal-rarity]").textContent = `${tower.rarity.toUpperCase()} · ${label}`;
    revealModal.querySelector("[data-reveal-unit]").textContent = tower.symbol;
    revealModal.querySelector("[data-reveal-name]").textContent = tower.name;
    revealModal.querySelector("[data-reveal-copy]").textContent = isNew ? tower.description : `You already own ${tower.name}, so 50 gems were returned.`;
    revealModal.querySelector("[data-close-reveal]").textContent = isNew ? "VIEW IN INVENTORY" : "CONTINUE";
    revealModal.hidden = false;
  }

  function renderQuests() {
    document.querySelector("[data-quest-grid]").innerHTML = QUESTS.map((quest) => {
      const value = Math.min(quest.goal, profile.quests[quest.id] || 0);
      const complete = value >= quest.goal;
      const claimed = Boolean(profile.claimedQuests[quest.id]);
      return `<article class="quest-card"><div class="quest-top"><span class="quest-icon">${quest.icon}</span><span class="quest-reward">◆ ${quest.reward}</span></div><div><h2>${quest.title}</h2><p>${quest.description}</p></div><div class="progress-track"><div class="progress-fill" style="width:${value / quest.goal * 100}%"></div></div><div class="quest-foot"><span>${value} / ${quest.goal}</span><button class="claim-button" type="button" data-claim-quest="${quest.id}" ${!complete || claimed ? "disabled" : ""}>${claimed ? "CLAIMED" : complete ? "CLAIM" : "IN PROGRESS"}</button></div></article>`;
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

  function localDateString(offset = 0) {
    const date = new Date();
    date.setHours(12, 0, 0, 0);
    date.setDate(date.getDate() + offset);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  }

  function dailyReady() { return profile.daily.lastClaim !== localDateString(); }
  function nextStreak() { return profile.daily.lastClaim === localDateString(-1) ? Math.min(7, profile.daily.streak + 1) : 1; }

  function renderDaily() {
    const ready = dailyReady();
    const streak = ready ? nextStreak() : Math.max(1, profile.daily.streak);
    const reward = 100 + streak * 25;
    document.querySelector("[data-streak]").textContent = profile.daily.streak;
    document.querySelector("[data-daily-reward]").textContent = `◆ ${reward}`;
    const button = document.querySelector("[data-claim-daily]");
    button.disabled = !ready;
    button.querySelector("span").textContent = ready ? "CLAIM TODAY" : "CLAIMED";
    document.querySelector("[data-daily-status]").textContent = ready ? "Supply drop ready." : "Today's drop is secured. Come back tomorrow.";
    document.querySelector("[data-week-track]").innerHTML = Array.from({ length: 7 }, (_, index) => {
      const day = index + 1;
      return `<div class="day-card ${day === streak ? "current" : ""} ${!ready && day <= streak ? "claimed" : ""}"><span>${!ready && day <= streak ? "✓" : day}</span><strong>DAY ${day}</strong><small>◆ ${100 + day * 25}</small></div>`;
    }).join("");
  }

  function claimDaily() {
    if (!dailyReady()) return;
    profile.daily.streak = nextStreak();
    profile.daily.lastClaim = localDateString();
    const reward = 100 + profile.daily.streak * 25;
    profile.gems += reward;
    saveProfile();
    showToast(`Daily supply secured: +${reward} gems.`);
  }

  function updateNotificationDots() {
    document.querySelector("[data-quest-dot]").hidden = !QUESTS.some((quest) => !profile.claimedQuests[quest.id] && (profile.quests[quest.id] || 0) >= quest.goal);
    document.querySelector("[data-daily-dot]").hidden = !dailyReady();
  }

  function updateSetup() {
    if (!MAPS[profile.selectedMap]) profile.selectedMap = "meadow";
    if (!MODES[profile.selectedMode]) profile.selectedMode = "beginner";
    document.querySelectorAll("[data-map]").forEach((card) => card.classList.toggle("selected", card.dataset.map === profile.selectedMap));
    const modeGrid = document.querySelector("[data-mode-grid]");
    modeGrid.innerHTML = Object.entries(MODES).map(([id, mode]) => `<button class="mode-card ${profile.selectedMode === id ? "selected" : ""}" type="button" data-mode="${id}" style="--mode-color:${mode.color}"><span class="mode-icon">${mode.waves}</span><span><strong>${mode.name}</strong><small>${mode.description}</small></span><span class="mode-tag">${mode.tag}</span></button>`).join("");
    const map = MAPS[profile.selectedMap];
    const mode = MODES[profile.selectedMode];
    const deploy = document.querySelector("[data-start-game]");
    deploy.querySelector("span").textContent = `DEPLOY TO ${map.name.toUpperCase()}`;
    deploy.querySelector("small").textContent = `${mode.name} · ${mode.waves} waves · $${mode.cash} starting cash`;
    document.querySelector("[data-mode-gems]").textContent = mode.gems;
    document.querySelector("[data-mode-coins]").textContent = mode.coins;
    const finalDetections = profile.loadout.map((id) => detectionFor(TOWERS[id], 5));
    const hasFlying = finalDetections.some((d) => d.flying);
    const hasHidden = finalDetections.some((d) => d.hidden);
    document.querySelector("[data-detection-summary]").textContent = `Max-level detection: ${hasFlying ? "Flying ready" : "No flying"} · ${hasHidden ? "Hidden ready" : "No hidden"}`;
  }

  function startGame() {
    if (!profile.loadout.length) { showToast("Equip at least one tower before battle."); return; }
    const map = MAPS[profile.selectedMap];
    const mode = MODES[profile.selectedMode];
    const path = buildPath(map.path);
    Object.assign(run, {
      active: true, ended: false, mapId: profile.selectedMap, modeId: profile.selectedMode,
      cash: mode.cash, health: mode.health, wave: 0, waveActive: false, spawning: [], spawnClock: 0,
      towers: [], enemies: [], projectiles: [], selectedType: "", selectedTowerId: 0,
      pointer: { x: 0, y: 0, inside: false }, speed: 1, nextId: 1, path: path.segments, pathLength: path.length
    });
    setupEl.hidden = true;
    battleEl.hidden = false;
    document.querySelector("[data-game-over]").hidden = true;
    document.querySelector("[data-victory-rewards]").hidden = true;
    document.querySelector("[data-speed]").textContent = "1×";
    document.querySelector("[data-game-map]").textContent = map.name.toUpperCase();
    document.querySelector("[data-game-mode]").textContent = mode.name.toUpperCase();
    document.querySelector("[data-max-wave]").textContent = mode.waves;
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
    showPanel("battle");
  }

  function renderTray() {
    trayEl.innerHTML = profile.loadout.map((id) => {
      const tower = TOWERS[id];
      return `<button class="tower-card ${run.selectedType === id ? "selected" : ""} ${run.cash < tower.cost ? "cannot-afford" : ""}" type="button" data-tower-type="${id}" style="--tower-color:${tower.color}"><span class="tower-symbol">${tower.symbol}</span><strong>${tower.name}</strong><small>$${tower.cost}</small></button>`;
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
      if (!validPlacement(point.x, point.y)) { showToast("Build on open ground, away from the road and other towers."); return; }
      const def = TOWERS[run.selectedType];
      const cost = placementCost(run.selectedType, point.x, point.y);
      if (run.cash < cost) { showToast(`You need $${cost - run.cash} more for ${def.name}.`); return; }
      run.cash -= cost;
      const tower = { id: run.nextId++, type: run.selectedType, x: point.x, y: point.y, level: 1, cooldown: Math.random() * Math.max(0.2, def.fireRate || 1), spent: cost, angle: -Math.PI / 2, stunnedUntil: 0 };
      run.towers.push(tower);
      run.selectedTowerId = tower.id;
      renderTray();
      renderInspector();
      updateBattleHud();
      showToast(cost < def.cost ? `${def.name} deployed for $${cost} with a DJ discount.` : `${def.name} deployed.`);
      return;
    }
    const clicked = [...run.towers].reverse().find((tower) => distance(point, tower) <= 28);
    run.selectedTowerId = clicked ? clicked.id : 0;
    renderInspector();
  }

  function validPlacement(x, y) {
    return x >= 35 && x <= WIDTH - 35 && y >= 35 && y <= HEIGHT - 35 && distanceToPath(x, y) >= 62 && !run.towers.some((tower) => distance({ x, y }, tower) < 58);
  }

  function placementCost(type, x, y) {
    const base = TOWERS[type].cost;
    const dj = run.towers.find((tower) => tower.type === "dj" && distance({ x, y }, tower) <= towerRange(tower));
    return dj ? Math.floor(base * (1 - discountBoost(dj)) / 10) * 10 : base;
  }

  function renderInspector() {
    const tower = run.towers.find((item) => item.id === run.selectedTowerId);
    if (!tower) {
      inspectorEl.innerHTML = `<div class="empty-inspector"><span class="inspector-crosshair">＋</span><strong>${run.selectedType ? `Placing ${TOWERS[run.selectedType].name}` : "Select a placed tower"}</strong><p>${run.selectedType ? "Click open ground on the battlefield." : "Inspect its range, detections, upgrades, or sell value."}</p></div>`;
      return;
    }
    const def = TOWERS[tower.type];
    const upgrade = upgradeCost(tower);
    const maxed = tower.level >= MAX_LEVEL;
    const detections = detectionText(def, tower.level);
    const supportText = def.support === "speed" ? `${Math.round((speedBoost(tower) - 1) * 100)}% speed aura` : def.support === "discount" ? `${Math.round(discountBoost(tower) * 100)}% cost discount` : def.support === "medic" ? "Clears nearby stuns" : "";
    inspectorEl.innerHTML = `<div class="tower-inspector" style="--tower-color:${def.color}">
      <div class="inspector-head"><span class="inspector-symbol">${def.symbol}</span><div><h3>${def.name}</h3><small>LEVEL ${tower.level} / ${MAX_LEVEL} · ${def.role.toUpperCase()}</small></div></div>
      <div class="level-pips">${Array.from({ length: MAX_LEVEL }, (_, i) => `<i class="${i < tower.level ? "on" : ""}"></i>`).join("")}</div>
      <div class="stat-lines">
        ${def.damage ? `<div class="stat-line"><span>Damage</span><strong>${Math.round(def.damage * levelPower(tower.level))}</strong></div>` : ""}
        ${def.range ? `<div class="stat-line"><span>Range</span><strong>${Math.round(towerRange(tower))}</strong></div>` : ""}
        ${def.fireRate && !def.support ? `<div class="stat-line"><span>Attack delay</span><strong>${towerFireRate(tower).toFixed(2)}s</strong></div>` : ""}
        ${def.income ? `<div class="stat-line"><span>Wave income</span><strong>$${farmIncome(tower)}</strong></div>` : ""}
        ${supportText ? `<div class="stat-line"><span>Support</span><strong>${supportText}</strong></div>` : ""}
        <div class="stat-line"><span>Detection</span><strong>${detections}</strong></div>
        <div class="stat-line"><span>Status</span><strong class="${performance.now() < tower.stunnedUntil ? "status-stunned" : ""}">${performance.now() < tower.stunnedUntil ? "STUNNED" : "READY"}</strong></div>
      </div>
      <p class="upgrade-preview">${maxed ? "Maximum field upgrade reached." : upgradePreview(def, tower.level + 1)}</p>
      <div class="inspector-actions"><button class="upgrade-button" type="button" data-upgrade-tower ${maxed || run.cash < upgrade ? "disabled" : ""}><span>${maxed ? "MAX LEVEL" : `UPGRADE TO ${tower.level + 1}`}</span><strong>${maxed ? "✓" : `$${upgrade}`}</strong></button><button class="sell-button" type="button" data-sell-tower><span>SELL TOWER</span><strong>+$${Math.floor(tower.spent * 0.7)}</strong></button></div>
    </div>`;
  }

  function upgradePreview(def, nextLevel) {
    const unlocks = [];
    if (def.flyingLevel === nextLevel) unlocks.push("FLYING DETECTION");
    if (def.hiddenLevel === nextLevel) unlocks.push("HIDDEN DETECTION");
    return unlocks.length ? `Next: ${unlocks.join(" + ")} plus a major stat boost.` : "Next: major damage, range, and attack-speed boost.";
  }

  function upgradeCost(tower) {
    let value = TOWERS[tower.type].cost * [0, 0.58, 0.85, 1.2, 1.65][tower.level];
    const dj = run.towers.find((item) => item.type === "dj" && item.id !== tower.id && distance(tower, item) <= towerRange(item));
    if (dj) value *= 1 - discountBoost(dj);
    return Math.floor(value / 10) * 10;
  }

  function upgradeSelectedTower() {
    const tower = run.towers.find((item) => item.id === run.selectedTowerId);
    if (!tower || tower.level >= MAX_LEVEL) return;
    const cost = upgradeCost(tower);
    if (run.cash < cost) { showToast(`You need $${cost - run.cash} more.`); return; }
    run.cash -= cost;
    tower.spent += cost;
    tower.level += 1;
    profile.quests.upgrades += 1;
    saveProfile();
    renderInspector();
    renderTray();
    updateBattleHud();
    showToast(`${TOWERS[tower.type].name} reached level ${tower.level}. ${upgradePreview(TOWERS[tower.type], tower.level)}`);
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
    const mode = MODES[run.modeId];
    if (run.wave >= mode.waves) return;
    run.wave += 1;
    run.waveActive = true;
    run.spawning = buildWave(run.wave, run.modeId);
    run.spawnClock = 0;
    document.querySelector("[data-field-tip]").textContent = run.wave === mode.waves ? "FINAL BOSS WAVE — hold the line!" : "Wave in progress — select towers to upgrade them.";
    updateBattleHud();
    updateWavePreview();
  }

  function buildWave(wave, modeId) {
    const mode = MODES[modeId];
    const progress = wave / mode.waves;
    const rosterCount = Math.max(1, Math.ceil(progress * mode.roster.length));
    const available = mode.roster.slice(0, rosterCount);
    const count = Math.min(54, 4 + Math.ceil(wave * (modeId === "beginner" ? 1.3 : modeId === "hardcore" ? 1.65 : 1.5)));
    const list = [];
    for (let i = 0; i < count; i += 1) {
      const weightedIndex = (i * 7 + wave * 3) % (available.length * 2);
      list.push(available[Math.min(available.length - 1, Math.floor(weightedIndex / 2))]);
    }
    if (wave === mode.waves) list.push(mode.boss);
    return list;
  }

  function waveSummary(wave, modeId) {
    const list = buildWave(Math.min(wave, MODES[modeId].waves), modeId);
    const counts = {};
    list.forEach((id) => { counts[id] = (counts[id] || 0) + 1; });
    return Object.entries(counts).slice(-3).map(([id, count]) => `${count} ${ENEMIES[id].name}${count === 1 ? "" : "s"}`).join(" · ");
  }

  function updateWavePreview() {
    const mode = MODES[run.modeId];
    const next = Math.min(mode.waves, run.waveActive ? run.wave : run.wave + 1);
    document.querySelector("[data-next-wave-title]").textContent = run.waveActive ? `Wave ${run.wave} active` : run.wave === mode.waves ? "Operation complete" : `Wave ${next} of ${mode.waves}`;
    document.querySelector("[data-next-wave-copy]").textContent = run.waveActive ? `${run.spawning.length + run.enemies.length} enemies remaining` : run.wave === mode.waves ? "The final boss has been defeated." : waveSummary(next, run.modeId);
    const button = document.querySelector("[data-start-wave]");
    button.disabled = run.waveActive || run.ended || run.wave >= mode.waves;
    button.textContent = run.waveActive ? "WAVE IN PROGRESS" : next === mode.waves ? "START FINAL WAVE" : run.wave === 0 ? "START WAVE" : "SEND NEXT WAVE";
  }

  function spawnEnemy(type) {
    const def = ENEMIES[type];
    const mode = MODES[run.modeId];
    const bossScaling = def.boss ? 1 : 1 + (run.wave - 1) * mode.growth;
    const scale = mode.hpScale * bossScaling;
    const maxHp = Math.round(def.hp * scale);
    run.enemies.push({
      id: run.nextId++, type, progress: 0, hp: maxHp, maxHp,
      speed: def.speed * (1 + Math.min(0.28, run.wave * 0.006)),
      reward: Math.round(def.reward * (1 + run.wave * 0.035)),
      slowUntil: 0, slowFactor: 1, wobble: Math.random() * Math.PI * 2,
      stunClock: def.stuns ? 2.5 + Math.random() * 2 : Infinity
    });
  }

  function updateGame(dt) {
    if (!run.active || run.ended || activePanel !== "battle") return;
    const scaled = dt * run.speed;
    if (run.waveActive && run.spawning.length) {
      run.spawnClock -= scaled;
      if (run.spawnClock <= 0) {
        spawnEnemy(run.spawning.shift());
        run.spawnClock = MODES[run.modeId].spawnRate * Math.max(0.5, 1 - run.wave * 0.008);
      }
    }
    updateEnemies(scaled);
    updateTowers(scaled);
    updateProjectiles(scaled);
    if (run.waveActive && !run.spawning.length && !run.enemies.length) finishWave();
  }

  function updateEnemies(dt) {
    const now = performance.now();
    for (let i = run.enemies.length - 1; i >= 0; i -= 1) {
      const enemy = run.enemies[i];
      const def = ENEMIES[enemy.type];
      enemy.progress += enemy.speed * (now < enemy.slowUntil ? enemy.slowFactor : 1) * dt;
      enemy.wobble += dt * 4;
      if (def.stuns) {
        enemy.stunClock -= dt;
        if (enemy.stunClock <= 0) {
          stunTower(enemy);
          enemy.stunClock = def.boss ? 3.2 : 6;
        }
      }
      if (enemy.progress >= run.pathLength) {
        run.health = Math.max(0, run.health - (def.boss ? 10 : def.size >= 21 ? 2 : 1));
        run.enemies.splice(i, 1);
        updateBattleHud();
        if (run.health <= 0) { endRun(false); return; }
      }
    }
  }

  function stunTower(enemy) {
    const point = pointAt(enemy.progress);
    const targets = run.towers.filter((tower) => tower.type !== "medic" && distance(tower, point) <= 190);
    if (!targets.length) return;
    const tower = targets[Math.floor(Math.random() * targets.length)];
    tower.stunnedUntil = performance.now() + (ENEMIES[enemy.type].boss ? 5200 : 3600);
    run.projectiles.push({ x1: point.x, y1: point.y, x2: tower.x, y2: tower.y, life: 0.35, maxLife: 0.35, color: "#e06a8b", width: 5, blast: false });
    if (tower.id === run.selectedTowerId) renderInspector();
  }

  function updateTowers(dt) {
    const now = performance.now();
    run.towers.forEach((tower) => {
      const def = TOWERS[tower.type];
      if (now < tower.stunnedUntil) return;
      if (def.support === "medic") { updateMedic(tower, dt); return; }
      if (def.support || def.income) return;
      tower.cooldown -= dt;
      if (tower.cooldown > 0) return;
      const detection = detectionFor(def, tower.level);
      const targets = run.enemies.map((enemy) => ({ enemy, point: pointAt(enemy.progress) }))
        .filter((entry) => distance(tower, entry.point) <= towerRange(tower) && canDetect(entry.enemy, detection))
        .sort((a, b) => b.enemy.progress - a.enemy.progress);
      if (!targets.length) return;
      const primary = targets[0];
      tower.angle = Math.atan2(primary.point.y - tower.y, primary.point.x - tower.x);
      const damage = def.damage * levelPower(tower.level);
      if (def.splash) {
        run.enemies.forEach((enemy) => {
          const point = pointAt(enemy.progress);
          if (canDetect(enemy, detection) && distance(point, primary.point) <= def.splash) damageEnemy(enemy, damage);
        });
        addBlast(primary.point, def.color, def.splash);
      } else {
        const targetCount = def.pierce || def.multi || 1;
        targets.slice(0, targetCount).forEach((entry) => { damageEnemy(entry.enemy, damage); addProjectile(tower, entry.point, def.color, def.pierce ? 5 : 2); });
      }
      if (def.slow) {
        targets.slice(0, 3).forEach((entry) => { entry.enemy.slowUntil = now + 1800; entry.enemy.slowFactor = Math.max(0.38, 0.66 - tower.level * 0.05); });
      }
      tower.cooldown = towerFireRate(tower);
    });
    removeDefeatedEnemies();
  }

  function updateMedic(tower, dt) {
    tower.cooldown -= dt;
    if (tower.cooldown > 0) return;
    const target = run.towers.find((item) => item.id !== tower.id && performance.now() < item.stunnedUntil && distance(tower, item) <= towerRange(tower));
    if (!target) return;
    target.stunnedUntil = 0;
    addProjectile(tower, target, TOWERS.medic.color, 5);
    tower.cooldown = Math.max(0.55, TOWERS.medic.fireRate * (1 - (tower.level - 1) * 0.18));
    showToast(`${TOWERS[target.type].name} recovered by Field Medic.`);
    if (target.id === run.selectedTowerId) renderInspector();
  }

  function canDetect(enemy, detection) {
    const def = ENEMIES[enemy.type];
    return (!def.flying || detection.flying) && (!def.hidden || detection.hidden);
  }

  function detectionFor(def, level) {
    return { flying: Boolean(def.flyingLevel && level >= def.flyingLevel), hidden: Boolean(def.hiddenLevel && level >= def.hiddenLevel) };
  }

  function detectionText(def, level) {
    const detection = detectionFor(def, level);
    const parts = ["Ground"];
    if (detection.flying) parts.push("Flying");
    if (detection.hidden) parts.push("Hidden");
    return parts.join(" + ");
  }

  function levelPower(level) { return [0, 1, 1.42, 2.05, 3.05, 4.7][level]; }
  function towerRange(tower) { return TOWERS[tower.type].range * (1 + (tower.level - 1) * 0.075); }
  function speedBoost(tower) { return 1.18 + (tower.level - 1) * 0.07; }
  function discountBoost(tower) { return Math.min(0.4, 0.12 + (tower.level - 1) * 0.06); }

  function towerFireRate(tower) {
    const def = TOWERS[tower.type];
    let delay = def.fireRate * [0, 1, 0.84, 0.68, 0.52, 0.38][tower.level];
    const commanders = run.towers.filter((item) => item.type === "commander" && distance(tower, item) <= towerRange(item));
    if (commanders.length) delay /= Math.max(...commanders.map(speedBoost));
    return Math.max(0.055, delay);
  }

  function farmIncome(tower) { return Math.round(TOWERS.farm.income * levelPower(tower.level)); }
  function addProjectile(from, to, color, width) { run.projectiles.push({ x1: from.x, y1: from.y, x2: to.x, y2: to.y, life: 0.13, maxLife: 0.13, color, width, blast: false }); }
  function addBlast(point, color, width) { run.projectiles.push({ x1: point.x, y1: point.y, x2: point.x, y2: point.y, life: 0.3, maxLife: 0.3, color, width, blast: true }); }

  function updateProjectiles(dt) {
    for (let i = run.projectiles.length - 1; i >= 0; i -= 1) {
      run.projectiles[i].life -= dt;
      if (run.projectiles[i].life <= 0) run.projectiles.splice(i, 1);
    }
  }

  function damageEnemy(enemy, rawDamage) { enemy.hp -= rawDamage * (1 - (ENEMIES[enemy.type].armor || 0)); }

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
    const mode = MODES[run.modeId];
    const baseReward = Math.round((90 + run.wave * 22) * mode.hpScale);
    const farms = run.towers.filter((tower) => tower.type === "farm").reduce((sum, tower) => sum + farmIncome(tower), 0);
    const reward = baseReward + farms;
    run.cash += reward;
    profile.quests.waves += 1;
    saveProfile();
    updateBattleHud();
    renderTray();
    renderInspector();
    if (run.wave >= mode.waves) { endRun(true); return; }
    updateWavePreview();
    document.querySelector("[data-field-tip]").textContent = "Wave clear. Upgrade defenses or send the next wave.";
    const banner = document.querySelector("[data-wave-banner]");
    banner.querySelector("[data-wave-reward]").textContent = `+$${reward}${farms ? ` · Farms $${farms}` : ""}`;
    banner.hidden = false;
    window.setTimeout(() => { banner.hidden = true; }, 1800);
  }

  function endRun(victory) {
    run.ended = true;
    run.waveActive = false;
    const mode = MODES[run.modeId];
    const panel = document.querySelector("[data-game-over]");
    panel.hidden = false;
    panel.querySelector("[data-game-over-title]").textContent = victory ? "Boss defeated!" : "Base overrun";
    if (victory) {
      profile.gems += mode.gems;
      profile.coins += mode.coins;
      profile.victories[run.modeId] = (profile.victories[run.modeId] || 0) + 1;
      saveProfile();
      panel.querySelector("[data-game-over-copy]").textContent = `${ENEMIES[mode.boss].name} has fallen. ${MAPS[run.mapId].name} is secure.`;
      const rewards = panel.querySelector("[data-victory-rewards]");
      rewards.innerHTML = `<span><b>+${mode.gems} ◆</b><small>GEMS</small></span><span><b>+${mode.coins} ●</b><small>PIXEL COINS</small></span>`;
      rewards.hidden = false;
    } else {
      panel.querySelector("[data-game-over-copy]").textContent = `You reached wave ${run.wave} of ${mode.waves} on ${MAPS[run.mapId].name}. Upgrade your loadout and try again.`;
      panel.querySelector("[data-victory-rewards]").hidden = true;
    }
    updateWavePreview();
  }

  function updateBattleHud() {
    document.querySelector("[data-health]").textContent = run.health;
    document.querySelector("[data-cash]").textContent = Math.floor(run.cash);
    document.querySelector("[data-wave]").textContent = run.wave;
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
    return { x: segment.a.x + (segment.b.x - segment.a.x) * t, y: segment.a.y + (segment.b.y - segment.a.y) * t };
  }

  function distanceToPath(x, y) {
    let nearest = Infinity;
    run.path.forEach((segment) => {
      const vx = segment.b.x - segment.a.x;
      const vy = segment.b.y - segment.a.y;
      const wx = x - segment.a.x;
      const wy = y - segment.a.y;
      const t = Math.max(0, Math.min(1, (wx * vx + wy * vy) / (vx * vx + vy * vy)));
      nearest = Math.min(nearest, Math.hypot(x - (segment.a.x + vx * t), y - (segment.a.y + vy * t)));
    });
    return nearest;
  }

  function distance(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
  function canvasPoint(event) { const rect = canvas.getBoundingClientRect(); return { x: (event.clientX - rect.left) * WIDTH / rect.width, y: (event.clientY - rect.top) * HEIGHT / rect.height }; }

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
    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    drawTerrain(map);
    drawPath(map);
    drawTowers();
    drawEnemies();
    drawProjectiles();
    drawPlacementPreview();
  }

  function drawTerrain(map) {
    ctx.fillStyle = map.colors[0];
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.strokeStyle = "rgba(255,255,255,0.035)";
    ctx.lineWidth = 1;
    for (let x = 0; x <= WIDTH; x += 42) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, HEIGHT); ctx.stroke(); }
    for (let y = 0; y <= HEIGHT; y += 42) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(WIDTH, y); ctx.stroke(); }
    const decorations = [[80, 410, 38], [300, 180, 27], [530, 390, 44], [860, 250, 32]];
    decorations.forEach(([x, y, size]) => { ctx.fillStyle = map.colors[1]; ctx.beginPath(); ctx.arc(x, y, size, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "rgba(255,255,255,0.05)"; ctx.beginPath(); ctx.arc(x - size * 0.25, y - size * 0.25, size * 0.35, 0, Math.PI * 2); ctx.fill(); });
  }

  function drawPath(map) {
    ctx.lineJoin = "round"; ctx.lineCap = "round"; ctx.beginPath();
    map.path.forEach((point, index) => index ? ctx.lineTo(point[0], point[1]) : ctx.moveTo(point[0], point[1]));
    ctx.strokeStyle = "rgba(0,0,0,0.26)"; ctx.lineWidth = 82; ctx.stroke();
    ctx.strokeStyle = map.colors[2]; ctx.lineWidth = 70; ctx.stroke();
    ctx.setLineDash([16, 18]); ctx.strokeStyle = map.colors[3]; ctx.lineWidth = 3; ctx.stroke(); ctx.setLineDash([]);
    const base = pointAt(run.pathLength - 4);
    ctx.save(); ctx.translate(base.x - 30, base.y); ctx.fillStyle = "#102b35"; ctx.strokeStyle = "#82e6c2"; ctx.lineWidth = 4; ctx.fillRect(-25, -38, 52, 76); ctx.strokeRect(-25, -38, 52, 76); ctx.fillStyle = "#82e6c2"; ctx.fillRect(-7, -18, 14, 36); ctx.restore();
  }

  function drawTowers() {
    const selected = run.towers.find((tower) => tower.id === run.selectedTowerId);
    if (selected && towerRange(selected)) {
      ctx.beginPath(); ctx.arc(selected.x, selected.y, towerRange(selected), 0, Math.PI * 2);
      ctx.fillStyle = hexToRgba(TOWERS[selected.type].color, 0.08); ctx.fill();
      ctx.strokeStyle = hexToRgba(TOWERS[selected.type].color, 0.55); ctx.lineWidth = 2; ctx.stroke();
    }
    const now = performance.now();
    run.towers.forEach((tower) => {
      const def = TOWERS[tower.type];
      ctx.save(); ctx.translate(tower.x, tower.y);
      ctx.fillStyle = "rgba(0,0,0,0.28)"; ctx.beginPath(); ctx.ellipse(0, 18, 26, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#17333d"; ctx.strokeStyle = def.color; ctx.lineWidth = 4;
      if (def.support || def.income) { ctx.fillRect(-23, -21, 46, 42); ctx.strokeRect(-23, -21, 46, 42); }
      else { ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.rotate(tower.angle); ctx.fillStyle = def.color; ctx.fillRect(0, -4, def.range > 300 ? 38 : 27, 8); ctx.rotate(-tower.angle); }
      ctx.fillStyle = def.color; ctx.font = "900 17px system-ui"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(def.symbol, 0, 0);
      if (now < tower.stunnedUntil) { ctx.strokeStyle = "#ff5277"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 29, 0, Math.PI * 2); ctx.stroke(); ctx.fillStyle = "#ff5277"; ctx.font = "900 12px system-ui"; ctx.fillText("STUN", 0, -34); }
      ctx.fillStyle = "#07141c"; ctx.beginPath(); ctx.arc(18, -18, 9, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#f4f0df"; ctx.font = "700 10px system-ui"; ctx.fillText(String(tower.level), 18, -18); ctx.restore();
    });
  }

  function drawEnemies() {
    run.enemies.forEach((enemy) => {
      const def = ENEMIES[enemy.type];
      const point = pointAt(enemy.progress);
      ctx.save(); ctx.translate(point.x, point.y + (def.flying ? -13 : Math.sin(enemy.wobble) * 2));
      if (def.hidden) ctx.globalAlpha = 0.62;
      ctx.fillStyle = "rgba(0,0,0,0.28)"; ctx.beginPath(); ctx.ellipse(0, def.size * 0.75 + (def.flying ? 14 : 0), def.size * 1.05, def.size * 0.4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = def.color; ctx.strokeStyle = def.boss ? "#fff2b8" : "rgba(244,240,223,0.7)"; ctx.lineWidth = def.boss ? 4 : 2; ctx.beginPath();
      if (def.flying) { ctx.moveTo(0, -def.size); ctx.lineTo(def.size, def.size * 0.7); ctx.lineTo(-def.size, def.size * 0.7); ctx.closePath(); } else ctx.arc(0, 0, def.size, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      if (def.fast) { ctx.fillStyle = "#07141c"; ctx.font = "900 13px system-ui"; ctx.textAlign = "center"; ctx.fillText("»", 0, 5); }
      if (def.boss) { ctx.fillStyle = "#fff2b8"; ctx.font = "900 18px system-ui"; ctx.textAlign = "center"; ctx.fillText("♛", 0, -def.size - 10); }
      if (def.armor) { ctx.strokeStyle = "#e5eef0"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, def.size - 5, -0.8, 0.8); ctx.stroke(); }
      ctx.globalAlpha = 1;
      const bar = def.boss ? 76 : 40; ctx.fillStyle = "rgba(4,15,18,0.8)"; ctx.fillRect(-bar / 2, -def.size - 8, bar, 5); ctx.fillStyle = enemy.hp / enemy.maxHp > 0.4 ? "#82e6c2" : "#ff7f6e"; ctx.fillRect(-bar / 2, -def.size - 8, bar * Math.max(0, enemy.hp / enemy.maxHp), 5); ctx.restore();
    });
  }

  function drawProjectiles() {
    run.projectiles.forEach((shot) => {
      const alpha = Math.max(0, shot.life / shot.maxLife);
      if (shot.blast) { ctx.beginPath(); ctx.arc(shot.x1, shot.y1, shot.width * (1 - alpha * 0.35), 0, Math.PI * 2); ctx.fillStyle = hexToRgba(shot.color, alpha * 0.18); ctx.fill(); ctx.strokeStyle = hexToRgba(shot.color, alpha * 0.7); ctx.lineWidth = 4; ctx.stroke(); }
      else { ctx.beginPath(); ctx.moveTo(shot.x1, shot.y1); ctx.lineTo(shot.x2, shot.y2); ctx.strokeStyle = hexToRgba(shot.color, alpha); ctx.lineWidth = shot.width; ctx.stroke(); }
    });
  }

  function drawPlacementPreview() {
    if (!run.selectedType || !run.pointer.inside) return;
    const def = TOWERS[run.selectedType];
    const valid = validPlacement(run.pointer.x, run.pointer.y);
    if (def.range) { ctx.beginPath(); ctx.arc(run.pointer.x, run.pointer.y, def.range, 0, Math.PI * 2); ctx.fillStyle = valid ? hexToRgba(def.color, 0.09) : "rgba(255,70,70,0.09)"; ctx.fill(); ctx.strokeStyle = valid ? hexToRgba(def.color, 0.6) : "rgba(255,90,90,0.8)"; ctx.lineWidth = 2; ctx.stroke(); }
    ctx.globalAlpha = 0.78; ctx.fillStyle = valid ? def.color : "#ff665f"; ctx.beginPath(); ctx.arc(run.pointer.x, run.pointer.y, 22, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#07141c"; ctx.font = "900 16px system-ui"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(def.symbol, run.pointer.x, run.pointer.y); ctx.globalAlpha = 1;
  }

  function hexToRgba(hex, alpha) {
    const value = hex.replace("#", "");
    const number = parseInt(value, 16);
    return `rgba(${number >> 16 & 255},${number >> 8 & 255},${number & 255},${alpha})`;
  }

  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toastEl.classList.remove("show"), 2500);
  }
}());
