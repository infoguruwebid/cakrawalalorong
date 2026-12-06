import { ENEMIES, ITEMS, MAP_NODES } from './lore-data';
import type {
  CombatActionId,
  CombatEnemy,
  CombatLogEntry,
  CombatState,
  CombatTurnSlot,
  Difficulty,
  SaveState,
  StatusEffect,
  WaskitaTier,
} from './types';

export function getWaskitaTier(waskita: number, maxWaskita: number): WaskitaTier {
  const pct = maxWaskita > 0 ? (waskita / maxWaskita) * 100 : 0;
  if (pct >= 70) return 'tinggi';
  if (pct >= 35) return 'menengah';
  return 'kritis';
}

export function getWaskitaTierLabel(tier: WaskitaTier): string {
  if (tier === 'tinggi') return 'Waskita Tinggi (Jernih)';
  if (tier === 'menengah') return 'Waskita Menengah (Stabil)';
  return 'Waskita Kritis (Tertekan)';
}

function difficultyScale(difficulty: Difficulty): number {
  if (difficulty === 'tulah') return 1.25;
  if (difficulty === 'satria') return 1.1;
  return 1.0;
}

export function createCombatEncounter(nodeId: string, save: SaveState): CombatState {
  const node = MAP_NODES.find((n) => n.id === nodeId) ?? MAP_NODES[2];
  const enemyIds = node.encounterEnemyIds ?? ['kadal_air'];
  const mult = difficultyScale(save.difficulty);

  const enemies: CombatEnemy[] = enemyIds.map((eid, idx) => {
    const tpl = ENEMIES[eid];
    const scaledHp = Math.round(tpl.maxHp * mult);
    return {
      ...tpl,
      instanceId: `${eid}_${idx + 1}`,
      maxHp: scaledHp,
      hp: scaledHp,
      phase: 1,
      statuses: eid === 'prajurit_lumut'
        ? [
            {
              type: 'moss_armor',
              label: 'Lumut Tebal',
              turns: 3,
              potency: 4,
              description: 'Mengurangi +4 damage serangan fisik sebelum dipecah Rajah.',
            },
          ]
        : [],
      intentIndex: 0,
    };
  });

  const turnOrder: CombatTurnSlot[] = [
    {
      actorId: 'raka',
      name: 'Raka',
      isPlayer: true,
      initiative: 15 + save.rajahLevel,
      alive: true,
    },
    ...enemies.map((e) => ({
      actorId: e.instanceId,
      name: e.name,
      isPlayer: false,
      initiative: e.initiative,
      alive: true,
    })),
  ].sort((a, b) => b.initiative - a.initiative);

  // Ensure player opens or acts seamlessly if enemies are faster
  const initialLogs: CombatLogEntry[] = [
    {
      id: `log_${Date.now()}_0`,
      turn: 1,
      actor: 'Sistem',
      tone: 'system',
      message: `Memasuki ${node.name}. ${node.environmentEffect}`,
    },
  ];

  const firstIdx = turnOrder.findIndex((s) => s.isPlayer);

  return {
    nodeId: node.id,
    nodeName: node.name,
    environmentTag: node.hazard || node.environmentEffect,
    turn: 1,
    phase: 'player_input',
    enemies,
    turnOrder,
    activeActorIndex: firstIdx >= 0 ? firstIdx : 0,
    rakaStatuses: [],
    cooldowns: { rajah_lorong: 0, buka_lorong: 0 },
    comboCount: 0,
    overdriveUsed: 0,
    logs: initialLogs,
  };
}

function addStatus(list: StatusEffect[], incoming: StatusEffect): StatusEffect[] {
  const existing = list.find((s) => s.type === incoming.type);
  if (existing) {
    return list.map((s) =>
      s.type === incoming.type
        ? { ...s, turns: Math.max(s.turns, incoming.turns), potency: Math.max(s.potency, incoming.potency) }
        : s
    );
  }
  return [...list, incoming];
}

function computeEnemyDamageReduction(enemy: CombatEnemy): number {
  const moss = enemy.statuses.find((s) => s.type === 'moss_armor');
  return enemy.armor + (moss ? moss.potency : 0);
}

function randRange(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export interface CombatStepResult {
  combat: CombatState;
  save: SaveState;
  floatingEvents: { targetId: string; text: string; tone: 'damage' | 'heal' | 'waskita' | 'status' }[];
}

export function executePlayerAction(
  combat: CombatState,
  save: SaveState,
  action: CombatActionId,
  targetInstanceId?: string,
  itemId?: string
): CombatStepResult {
  const nextCombat: CombatState = structuredClone(combat);
  const nextSave: SaveState = structuredClone(save);
  const floatingEvents: CombatStepResult['floatingEvents'] = [];

  const log = (actor: string, tone: CombatLogEntry['tone'], message: string) => {
    nextCombat.logs = [
      ...nextCombat.logs.slice(-36),
      { id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, turn: nextCombat.turn, actor, tone, message },
    ];
  };

  // Start-of-turn status ticks on Raka
  let startHpLoss = 0;
  let startWaskitaLoss = 0;
  const ward = nextCombat.rakaStatuses.find((s) => s.type === 'rajah_ward');

  nextCombat.rakaStatuses.forEach((st) => {
    if (st.type === 'bleed') {
      startHpLoss += st.potency;
    } else if (st.type === 'poison_blind') {
      startHpLoss += st.potency;
    } else if (st.type === 'tulah') {
      const mitigated = ward ? Math.max(1, Math.round(st.potency * 0.65)) : st.potency;
      startWaskitaLoss += mitigated;
    } else if (st.type === 'lotus_curse') {
      startHpLoss += st.potency;
      startWaskitaLoss += ward ? Math.max(2, Math.round(st.potency * 0.65)) : st.potency;
    }
  });

  if (startHpLoss > 0 || startWaskitaLoss > 0) {
    nextSave.rakaHp = Math.max(0, nextSave.rakaHp - startHpLoss);
    nextSave.rakaWaskita = Math.max(0, nextSave.rakaWaskita - startWaskitaLoss);
    if (startHpLoss > 0) floatingEvents.push({ targetId: 'raka', text: `-${startHpLoss} HP (Status)`, tone: 'damage' });
    if (startWaskitaLoss > 0) floatingEvents.push({ targetId: 'raka', text: `-${startWaskitaLoss} Waskita`, tone: 'waskita' });
    log('Tulah & Luka', 'tulah', `Efek status mengikis ${startHpLoss > 0 ? `-${startHpLoss} HP` : ''} ${startWaskitaLoss > 0 ? `-${startWaskitaLoss} Waskita` : ''}.`);
  }

  // Check if Raka collapsed before acting
  if (nextSave.rakaHp <= 0 || nextSave.rakaWaskita <= 0) {
    nextCombat.phase = 'defeat';
    nextCombat.defeatReason = nextSave.rakaWaskita <= 0 ? 'Waskita Raka runtuh oleh korosi Lorong.' : 'Tubuh Raka gugur di medan rawa.';
    nextSave.status = 'defeated';
    return { combat: nextCombat, save: nextSave, floatingEvents };
  }

  // Determine target
  const livingEnemies = nextCombat.enemies.filter((e) => e.hp > 0);
  const target = livingEnemies.find((e) => e.instanceId === targetInstanceId) ?? livingEnemies[0];

  const waskitaTier = getWaskitaTier(nextSave.rakaWaskita, nextSave.rakaMaxWaskita);
  const isBlinded = nextCombat.rakaStatuses.some((s) => s.type === 'poison_blind');
  const hasHighGround = nextCombat.rakaStatuses.some((s) => s.type === 'high_ground');
  const hasMustikaBara = nextCombat.rakaStatuses.some((s) => s.type === 'rajah_ward' && s.label === 'Bara Empu');

  // Hit accuracy check
  let hitChance = 0.92;
  if (waskitaTier === 'tinggi') hitChance += 0.08;
  if (waskitaTier === 'kritis') hitChance -= 0.16;
  if (isBlinded) hitChance -= 0.14;
  if (hasHighGround) hitChance += 0.1;

  // Decrement cooldowns
  Object.keys(nextCombat.cooldowns).forEach((k) => {
    if (nextCombat.cooldowns[k] > 0) nextCombat.cooldowns[k] -= 1;
  });

  // Execute Player Action
  if (action === 'serang_keris' && target) {
    const rollsHit = Math.random() <= hitChance;
    if (!rollsHit) {
      nextCombat.comboCount = 0;
      floatingEvents.push({ targetId: target.instanceId, text: 'Meleset!', tone: 'status' });
      log('Raka', 'player', `Tebasan Keris ke ${target.name} meleset karena pandangan terganggu!`);
    } else {
      const baseDmg = 19 + (nextSave.kerisLevel - 1) * 6 + (hasHighGround ? 5 : 0);
      const comboBonus = Math.min(3, nextCombat.comboCount) * 4;
      const isCrit = waskitaTier === 'tinggi' ? Math.random() < 0.35 : Math.random() < 0.15;
      const armor = computeEnemyDamageReduction(target);
      let raw = baseDmg + comboBonus - armor;
      if (isCrit) raw = Math.round(raw * 1.45);
      if (hasMustikaBara) raw = Math.round(raw * 1.65);
      const finalDmg = Math.max(6, raw);

      target.hp = Math.max(0, target.hp - finalDmg);
      nextCombat.comboCount += 1;
      floatingEvents.push({ targetId: target.instanceId, text: `-${finalDmg}${isCrit ? ' KRITIS!' : ''}`, tone: 'damage' });
      log('Raka', 'player', `Serangan Keris Pusaka menghujam ${target.name} sebesar ${finalDmg} damage${isCrit ? ' (Kritikal Waskita!)' : ''}.`);
    }
  } else if (action === 'silat_tangkis') {
    nextCombat.rakaStatuses = addStatus(nextCombat.rakaStatuses, {
      type: 'parry_stance',
      label: 'Kuda-Kuda Tangkis',
      turns: 2,
      potency: 55,
      description: 'Mengurangi 55% damage serangan masuk & membalas counter 12 damage.',
    });
    nextSave.rakaWaskita = Math.min(nextSave.rakaMaxWaskita, nextSave.rakaWaskita + 6);
    floatingEvents.push({ targetId: 'raka', text: 'Tangkis Silat (+6 Waskita)', tone: 'heal' });
    log('Raka', 'player', 'Raka memasang kuda-kuda Pencak Silat siap menangkis & membalas serangan (+6 Waskita).');
  } else if (action === 'pindah_posisi') {
    nextCombat.rakaStatuses = addStatus(nextCombat.rakaStatuses, {
      type: 'high_ground',
      label: 'Tanah Kering',
      turns: 3,
      potency: 5,
      description: 'Posisi pijakan kering: +10% akurasi & +5 damage Keris.',
    });
    floatingEvents.push({ targetId: 'raka', text: 'Posisi Tanah Kering', tone: 'status' });
    log('Raka', 'player', 'Raka melompat ke batu/tanah kering, menghindari genangan lumpur rawa.');
  } else if (action === 'rajah_lorong' && target) {
    const cost = 10;
    nextSave.rakaWaskita = Math.max(1, nextSave.rakaWaskita - cost);
    nextCombat.cooldowns.rajah_lorong = 2;

    // Purify debuffs on Raka & strip moss armor on all enemies
    nextCombat.rakaStatuses = nextCombat.rakaStatuses.filter(
      (s) => s.type !== 'tulah' && s.type !== 'poison_blind' && s.type !== 'lotus_curse'
    );
    const rajahDmg = 22 + (nextSave.rajahLevel - 1) * 8;
    target.statuses = target.statuses.filter((s) => s.type !== 'moss_armor');
    target.hp = Math.max(0, target.hp - rajahDmg);

    floatingEvents.push({ targetId: target.instanceId, text: `-${rajahDmg} Rajah!`, tone: 'waskita' });
    floatingEvents.push({ targetId: 'raka', text: 'Murni (-10 Waskita)', tone: 'status' });
    log('Rajah Lorong', 'rajah', `Rajah di lengan berpendar cyan! Memurnikan kutukan/racun, meretakkan zirah ${target.name}, dan memberi ${rajahDmg} damage murni.`);
  } else if (action === 'tapa_brata') {
    const recover = 28 + nextSave.rajahLevel * 4;
    nextSave.rakaWaskita = Math.min(nextSave.rakaMaxWaskita, nextSave.rakaWaskita + recover);
    nextSave.rakaHp = Math.min(nextSave.rakaMaxHp, nextSave.rakaHp + 10);
    // Tapa Brata makes Raka briefly vulnerable (removes parry)
    nextCombat.rakaStatuses = nextCombat.rakaStatuses.filter((s) => s.type !== 'parry_stance');
    floatingEvents.push({ targetId: 'raka', text: `+${recover} Waskita / +10 HP`, tone: 'heal' });
    log('Tapa Brata', 'rajah', `Raka menyatukan napas batin (+${recover} Waskita, +10 HP), namun terbuka terhadap serangan musuh!`);
  } else if (action === 'buka_lorong' && target) {
    nextCombat.overdriveUsed += 1;
    nextCombat.cooldowns.buka_lorong = 3;
    const backlashWaskita = 18;
    nextSave.rakaWaskita = Math.max(0, nextSave.rakaWaskita - backlashWaskita);
    const burst = 44 + (nextSave.kerisLevel + nextSave.rajahLevel) * 7;
    nextCombat.enemies.forEach((e) => {
      if (e.hp > 0) {
        const dmg = e.instanceId === target.instanceId ? burst : Math.round(burst * 0.55);
        e.hp = Math.max(0, e.hp - dmg);
        floatingEvents.push({ targetId: e.instanceId, text: `-${dmg} BUKA LORONG!`, tone: 'waskita' });
      }
    });
    nextCombat.rakaStatuses = addStatus(nextCombat.rakaStatuses, {
      type: 'tulah',
      label: 'Gema Buka Lorong',
      turns: 2,
      potency: 6,
      description: 'Konsekuensi overdrive: -6 Waskita per giliran.',
    });
    floatingEvents.push({ targetId: 'raka', text: `-${backlashWaskita} Waskita (Risiko)`, tone: 'tulah' as unknown as 'waskita' });
    log('Buka Lorong', 'rajah', `OVERDRIVE! Energi Lorong meledak menghantam seluruh musuh (${burst} dmg utama), memicu gema Tulah (-${backlashWaskita} Waskita).`);
  } else if (action === 'use_item' && itemId) {
    const def = ITEMS[itemId];
    const invIdx = nextSave.inventory.findIndex((i) => i.itemId === itemId && i.quantity > 0);
    if (def && invIdx >= 0) {
      nextSave.inventory[invIdx].quantity -= 1;
      nextSave.inventory = nextSave.inventory.filter((i) => i.quantity > 0);

      if (itemId === 'jamu_pegel') {
        nextSave.rakaHp = Math.min(nextSave.rakaMaxHp, nextSave.rakaHp + 42);
        nextCombat.rakaStatuses = nextCombat.rakaStatuses.filter((s) => s.type !== 'bleed');
        floatingEvents.push({ targetId: 'raka', text: '+42 HP (Jamu)', tone: 'heal' });
        log('Item', 'player', 'Meminum Jamu Kunir Sepuh: +42 HP & menghentikan Luka Berdarah.');
      } else if (itemId === 'minyak_wening') {
        nextSave.rakaWaskita = Math.min(nextSave.rakaMaxWaskita, nextSave.rakaWaskita + 34);
        nextCombat.rakaStatuses = nextCombat.rakaStatuses.filter((s) => s.type !== 'tulah');
        floatingEvents.push({ targetId: 'raka', text: '+34 Waskita', tone: 'heal' });
        log('Item', 'rajah', 'Mengoleskan Minyak Wening Serai: +34 Waskita & membersihkan Tulah.');
      } else if (itemId === 'penawar_bisa') {
        nextSave.rakaHp = Math.min(nextSave.rakaMaxHp, nextSave.rakaHp + 15);
        nextCombat.rakaStatuses = nextCombat.rakaStatuses.filter(
          (s) => s.type !== 'poison_blind' && s.type !== 'bleed'
        );
        floatingEvents.push({ targetId: 'raka', text: '+15 HP & Bebas Bisa', tone: 'heal' });
        log('Item', 'player', 'Bisa Penawar Kembang membersihkan racun, kabur mata, dan pendarahan.');
      } else if (itemId === 'jimat_kelor') {
        nextCombat.rakaStatuses = addStatus(nextCombat.rakaStatuses, {
          type: 'rajah_ward',
          label: 'Jimat Daun Kelor',
          turns: 3,
          potency: 4,
          description: 'Mengurangi damage fisik & menahan 35% tekanan Tulah.',
        });
        floatingEvents.push({ targetId: 'raka', text: 'Rajah Ward Aktif', tone: 'status' });
        log('Jimat', 'rajah', 'Jimat Daun Kelor berpendar melindungi batin & fisik selama 3 giliran.');
      } else if (itemId === 'mustika_karang') {
        nextCombat.enemies.forEach((e) => {
          if (e.hp > 0) {
            e.statuses = e.statuses.filter((s) => s.type !== 'moss_armor');
            e.hp = Math.max(0, e.hp - 28);
            floatingEvents.push({ targetId: e.instanceId, text: '-28 Mustika!', tone: 'waskita' });
          }
        });
        log('Mustika', 'rajah', 'Mustika Batu Kali Wening memecah seluruh Perisai Lumut & memberi 28 damage murni!');
      } else if (itemId === 'mustika_api_tempa') {
        nextSave.rakaWaskita = Math.min(nextSave.rakaMaxWaskita, nextSave.rakaWaskita + 12);
        nextCombat.rakaStatuses = addStatus(nextCombat.rakaStatuses, {
          type: 'rajah_ward',
          label: 'Bara Empu',
          turns: 2,
          potency: 65,
          description: 'Serangan Keris berikutnya +65% damage.',
        });
        floatingEvents.push({ targetId: 'raka', text: 'Bara Empu (+12 Waskita)', tone: 'heal' });
        log('Mustika', 'rajah', 'Mustika Bara Empu menyalakan energi tempa pada keris Raka.');
      }
    }
  }

  // Check boss phase transition (Ratu Ambar Sari < 55% HP)
  nextCombat.enemies.forEach((e) => {
    if (e.id === 'ratu_ambar_sari' && e.hp > 0 && e.phase === 1 && e.hp <= e.maxHp * 0.55) {
      e.phase = 2;
      log('Ratu Ambar Sari', 'enemy', 'FASE 2: "Berani kau menginjak Telaga Mustika?!" Air telaga menghitam, akar teratai berduri bangkit!');
    }
  });

  // Check if all enemies defeated after player action
  if (nextCombat.enemies.every((e) => e.hp <= 0)) {
    const rewardKuping = nextCombat.enemies.reduce((acc, e) => acc + e.rewardKuping, 0);
    nextSave.kuping += rewardKuping;
    nextSave.mapState[nextCombat.nodeId] = 'cleared';
    nextSave.turnCount += nextCombat.turn;
    nextCombat.phase = 'victory';
    log('Sistem', 'system', `Pertempuran dimenangkan! Memperoleh +${rewardKuping} keping Kuping.`);
    return { combat: nextCombat, save: nextSave, floatingEvents };
  }

  // Enemy Turns
  const parry = nextCombat.rakaStatuses.find((s) => s.type === 'parry_stance');
  const currentWard = nextCombat.rakaStatuses.find((s) => s.type === 'rajah_ward');

  for (const enemy of nextCombat.enemies) {
    if (enemy.hp <= 0) continue;
    const eligibleSkills = enemy.skills.filter((sk) => !sk.phaseMin || enemy.phase >= sk.phaseMin);
    const chosenSkill = eligibleSkills[enemy.intentIndex % eligibleSkills.length];
    enemy.intentIndex += 1;

    let dmg = randRange(chosenSkill.damageMin, chosenSkill.damageMax);
    if (nextSave.difficulty === 'tulah') dmg = Math.round(dmg * 1.15);
    if (currentWard && currentWard.label === 'Jimat Daun Kelor') dmg = Math.max(2, dmg - currentWard.potency);

    if (parry) {
      dmg = Math.max(2, Math.round(dmg * (1 - parry.potency / 100)));
      const counterDmg = 10 + nextSave.kerisLevel * 3;
      enemy.hp = Math.max(0, enemy.hp - counterDmg);
      floatingEvents.push({ targetId: enemy.instanceId, text: `-${counterDmg} Balasan!`, tone: 'damage' });
      log('Tangkisan Silat', 'player', `Raka menangkis ${chosenSkill.name} dari ${enemy.name} dan membalas ${counterDmg} damage!`);
    }

    nextSave.rakaHp = Math.max(0, nextSave.rakaHp - dmg);
    floatingEvents.push({ targetId: 'raka', text: `-${dmg} HP`, tone: 'damage' });

    if (chosenSkill.waskitaDamage) {
      const wDmg = currentWard ? Math.max(2, Math.round(chosenSkill.waskitaDamage * 0.65)) : chosenSkill.waskitaDamage;
      nextSave.rakaWaskita = Math.max(0, nextSave.rakaWaskita - wDmg);
      floatingEvents.push({ targetId: 'raka', text: `-${wDmg} Waskita`, tone: 'waskita' });
    }

    if (chosenSkill.inflictStatus && (!parry || Math.random() < 0.5)) {
      nextCombat.rakaStatuses = addStatus(nextCombat.rakaStatuses, chosenSkill.inflictStatus);
    }

    if (chosenSkill.selfBuff) {
      enemy.statuses = addStatus(enemy.statuses, chosenSkill.selfBuff);
    }

    log(enemy.name, 'enemy', `${enemy.name} melancarkan ${chosenSkill.name}: -${dmg} HP${chosenSkill.waskitaDamage ? ` & tekanan Waskita` : ''}.`);
  }

  // Decay durations at end of round
  nextCombat.rakaStatuses = nextCombat.rakaStatuses
    .map((s) => ({ ...s, turns: s.turns - 1 }))
    .filter((s) => s.turns > 0);
  nextCombat.enemies.forEach((e) => {
    e.statuses = e.statuses.map((s) => ({ ...s, turns: s.turns - 1 })).filter((s) => s.turns > 0);
  });

  nextCombat.turn += 1;
  nextSave.turnCount += 1;

  // Update turnOrder liveness
  nextCombat.turnOrder = nextCombat.turnOrder.map((slot) => {
    if (slot.isPlayer) return { ...slot, alive: nextSave.rakaHp > 0 && nextSave.rakaWaskita > 0 };
    const en = nextCombat.enemies.find((e) => e.instanceId === slot.actorId);
    return { ...slot, alive: Boolean(en && en.hp > 0) };
  });

  if (nextCombat.enemies.every((e) => e.hp <= 0)) {
    const rewardKuping = nextCombat.enemies.reduce((acc, e) => acc + e.rewardKuping, 0);
    nextSave.kuping += rewardKuping;
    nextSave.mapState[nextCombat.nodeId] = 'cleared';
    nextCombat.phase = 'victory';
    log('Sistem', 'system', `Pertempuran dimenangkan lewat serangan balasan! +${rewardKuping} Kuping.`);
  } else if (nextSave.rakaHp <= 0 || nextSave.rakaWaskita <= 0) {
    nextCombat.phase = 'defeat';
    nextCombat.defeatReason =
      nextSave.rakaWaskita <= 0
        ? 'Kesadaran Waskita Raka tertelan oleh kabut Tulah Lorong.'
        : 'Raka tumbang oleh serangan mematikan penghuni Candi Karangasem.';
    nextSave.status = 'defeated';
  }

  return { combat: nextCombat, save: nextSave, floatingEvents };
}
