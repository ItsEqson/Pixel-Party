import { readFile } from "node:fs/promises";
import { strict as assert } from "node:assert";

const source = await readFile(new URL("../tower-defense.js", import.meta.url), "utf8");
const html = await readFile(new URL("../tower-defense.html", import.meta.url), "utf8");

const dataStart = source.indexOf("  const STORAGE_KEY");
const dataEnd = source.indexOf("  const profile = loadProfile();");
assert(dataStart >= 0 && dataEnd > dataStart, "Could not locate game data");

const dataFactory = new Function(`${source.slice(dataStart, dataEnd)}
  return { TOWERS, MAPS, MODES, ENEMIES, DEFAULT_PROFILE, MAX_LOADOUT, MAX_LEVEL };
`);
const data = dataFactory();

const waveStart = source.indexOf("  function buildWave(");
const waveEnd = source.indexOf("  function waveSummary(", waveStart);
assert(waveStart >= 0 && waveEnd > waveStart, "Could not locate wave builder");
const buildWave = new Function("MODES", `${source.slice(waveStart, waveEnd)}
  return buildWave;
`)(data.MODES);

assert.equal(data.MAX_LOADOUT, 8, "Loadout must contain at most eight towers");
assert.equal(data.MAX_LEVEL, 5, "Every tower must have five battle levels");
assert.deepEqual(
  Object.fromEntries(Object.entries(data.MODES).map(([id, mode]) => [id, mode.waves])),
  { beginner: 5, easy: 15, medium: 20, hard: 25, hardcore: 40 },
  "Mode wave counts changed"
);

const rewards = Object.values(data.MODES).map((mode) => [mode.gems, mode.coins]);
for (let index = 1; index < rewards.length; index += 1) {
  assert(rewards[index][0] > rewards[index - 1][0], "Gem rewards must rise with difficulty");
  assert(rewards[index][1] > rewards[index - 1][1], "Pixel Coin rewards must rise with difficulty");
}

for (const [modeId, mode] of Object.entries(data.MODES)) {
  const normalWave = buildWave(Math.max(1, mode.waves - 1), modeId);
  const finalWave = buildWave(mode.waves, modeId);
  assert(!normalWave.some((id) => data.ENEMIES[id].boss), `${modeId} spawned a boss before the final wave`);
  assert.equal(finalWave.filter((id) => data.ENEMIES[id].boss).length, 1, `${modeId} must end with exactly one boss`);
  assert(finalWave.includes(mode.boss), `${modeId} final boss is missing`);
  [...normalWave, ...finalWave].forEach((id) => assert(data.ENEMIES[id], `${modeId} references unknown enemy ${id}`));
}

assert(data.MODES.beginner.roster.every((id) => !data.ENEMIES[id].flying && !data.ENEMIES[id].hidden), "Beginner mode must avoid detection-gated enemies");
for (const id of ["easy", "medium", "hard", "hardcore"]) {
  const enemies = data.MODES[id].roster.map((enemyId) => data.ENEMIES[enemyId]);
  assert(enemies.some((enemy) => enemy.flying || enemy.hidden), `${id} needs detection-gated enemies`);
}

assert(Object.keys(data.TOWERS).length >= 15, "Expanded roster should contain at least 15 towers");
for (const id of ["commander", "dj", "medic"]) {
  assert.equal(data.TOWERS[id].source, "armory", `${id} must be inventory-only`);
  assert(data.TOWERS[id].price > 100, `${id} must cost more than one gacha roll`);
}
assert(Object.values(data.TOWERS).some((tower) => tower.flyingLevel), "At least one tower needs flying detection");
assert(Object.values(data.TOWERS).some((tower) => tower.hiddenLevel), "At least one tower needs hidden detection");
assert(source.includes("profile.gems += 50"), "Duplicate gacha rolls must refund 50 gems");

for (const hook of [
  "data-open-battle", "data-open-inventory", "data-loadout-slots", "data-inventory-grid",
  "data-mode-grid", "data-mode-gems", "data-mode-coins", "data-max-wave", "data-victory-rewards"
]) {
  assert(html.includes(hook), `Missing interface hook: ${hook}`);
}

console.log(`Verified ${Object.keys(data.TOWERS).length} towers, ${Object.keys(data.MAPS).length} maps, 5 modes, final bosses, detections, rewards, and 8-slot loadouts.`);
