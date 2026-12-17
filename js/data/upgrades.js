/* Master upgrade catalog and synergy weighted shop roller */

import { CORE_UPGRADES } from './upgrades/core.js';
import { COMBO_UPGRADES } from './upgrades/combo.js';
import { BOOSTER_UPGRADES } from './upgrades/boosters.js';
import { PIERCE_UPGRADES } from './upgrades/pierce.js';
import { PHYSICS_UPGRADES } from './upgrades/physics.js';
import { ALCHEMY_UPGRADES } from './upgrades/alchemy.js';
import { SYNERGY_PAIRS, CONFLICT_PAIRS, buildRelationMap } from './upgrades/synergies.js';

export const ALL_UPGRADES = [
  ...CORE_UPGRADES,
  ...COMBO_UPGRADES,
  ...BOOSTER_UPGRADES,
  ...PIERCE_UPGRADES,
  ...PHYSICS_UPGRADES,
  ...ALCHEMY_UPGRADES
];

export const UPGRADE_BY_ID = Object.fromEntries(ALL_UPGRADES.map((u) => [u.id, u]));
export const STARTER_UPGRADES = ALL_UPGRADES.filter((u) => u.starter);

const SYN_MAP = buildRelationMap(SYNERGY_PAIRS);
const CON_MAP = buildRelationMap(CONFLICT_PAIRS);

export function getSynergies(id) {
  return SYN_MAP.get(id) || [];
}

export function getConflicts(id) {
  return CON_MAP.get(id) || [];
}

export function getUpgradeCap(upgrade, perks) {
  const bonus = perks.limitless || 0;
  return upgrade.max + bonus;
}

export function createEmptyPerks() {
  const map = {};
  for (const u of ALL_UPGRADES) map[u.id] = 0;
  return map;
}

export function rollShopUpgrades(perks, excludedIds, count) {
  const excluded = new Set(excludedIds || []);
  const ownedIds = Object.keys(perks).filter((k) => perks[k] > 0);
  const candidates = [];

  for (const u of ALL_UPGRADES) {
    if (excluded.has(u.id)) continue;
    const cap = getUpgradeCap(u, perks);
    if ((perks[u.id] || 0) >= cap) continue;

    let weight = 10;
    const syns = getSynergies(u.id);
    const cons = getConflicts(u.id);
    let synCount = 0;

    for (const own of ownedIds) {
      if (syns.includes(own)) {
        weight += 8;
        synCount++;
      }
      if (cons.includes(own)) {
        weight *= 0.25;
      }
    }

    if ((perks[u.id] || 0) > 0) weight += 4;
    if (u.id === 'chill' && ownedIds.length < 3) weight *= 0.2;

    candidates.push({ upgrade: u, weight: Math.max(1, weight), synCount });
  }

  const picked = [];
  const pool = [...candidates];
  while (picked.length < count && pool.length > 0) {
    let total = 0;
    for (const item of pool) total += item.weight;
    let r = Math.random() * total;
    let chosenIdx = pool.length - 1;
    for (let i = 0; i < pool.length; i++) {
      r -= pool[i].weight;
      if (r <= 0) {
        chosenIdx = i;
        break;
      }
    }
    picked.push(pool[chosenIdx]);
    pool.splice(chosenIdx, 1);
  }

  picked.sort((a, b) => b.synCount - a.synCount);
  return picked;
}
