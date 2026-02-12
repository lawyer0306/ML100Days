// ============================================================
// 信喵之野望 - 遊戲引擎
// State management, save/load, resource management
// ============================================================

const Engine = {
  // ---- 遊戲狀態 ----
  state: null,
  saveKey: 'nobunyaga_save',
  tickInterval: null,

  // 初始化
  init() {
    this.load();
    this.startTick();
  },

  // 建立新遊戲
  newGame(playerName) {
    const initial = JSON.parse(JSON.stringify(GameData.INITIAL_PLAYER));
    initial.name = playerName || '新米大名';

    this.state = {
      player: initial,
      team: [null, null, null, null, null], // 5個隊伍位置
      inventory: [],  // 擁有的武將
      buildings: {},  // 已建設建築 { slotIndex: { buildingId, level } }
      codex: [],      // 已解鎖的武將ID
      conqueredRegions: [],
      arenaRecord: { wins: 0, losses: 0, streak: 0 },
      settings: { autoSave: true, battleSpeed: 1 },
      stats: {
        totalBattles: 0,
        totalWins: 0,
        totalGacha: 0,
        totalGoldSpent: 0,
        playTime: 0
      },
      lastLogin: Date.now(),
      created: Date.now()
    };

    // 給予初始武將
    const starters = ['ashigaru_cat1', 'cavalry_cat1', 'gunner_cat1'];
    starters.forEach(id => {
      const warrior = this.createWarriorInstance(id);
      if (warrior) {
        this.state.inventory.push(warrior);
        this.state.codex.push(id);
      }
    });

    // 初始隊伍
    for (let i = 0; i < Math.min(3, this.state.inventory.length); i++) {
      this.state.team[i] = this.state.inventory[i].uid;
    }

    this.save();
    return this.state;
  },

  // 根據模板建立武將實例
  createWarriorInstance(templateId) {
    const template = GameData.CAT_WARRIORS.find(c => c.id === templateId);
    if (!template) return null;

    const rarityData = Object.values(GameData.RARITY).find(r => r.id === template.rarity);
    const multiplier = rarityData ? rarityData.statMultiplier : 1;

    return {
      uid: this.generateUID(),
      templateId: template.id,
      name: template.name,
      rarity: template.rarity,
      cost: template.cost,
      level: 1,
      exp: 0,
      expToNext: 100,
      maxHp: Math.floor((template.baseStats.def * 5 + 100) * multiplier),
      currentHp: Math.floor((template.baseStats.def * 5 + 100) * multiplier),
      stats: {
        atk: Math.floor(template.baseStats.atk * multiplier),
        def: Math.floor(template.baseStats.def * multiplier),
        spd: Math.floor(template.baseStats.spd * multiplier),
        int: Math.floor(template.baseStats.int * multiplier),
        str: Math.floor(template.baseStats.str * multiplier)
      },
      troop: template.troop,
      skills: template.skills.slice(),
      attrLevels: { atk: 1, def: 1, spd: 1, int: 1, str: 1 },
      equipped: null
    };
  },

  // 生成唯一ID
  generateUID() {
    return 'w_' + Date.now().toString(36) + '_' + Math.random().toString(36).substr(2, 6);
  },

  // ---- 存檔/讀檔 ----
  save() {
    if (!this.state) return;
    try {
      localStorage.setItem(this.saveKey, JSON.stringify(this.state));
    } catch (e) {
      console.warn('Save failed:', e);
    }
  },

  load() {
    try {
      const data = localStorage.getItem(this.saveKey);
      if (data) {
        this.state = JSON.parse(data);
        return true;
      }
    } catch (e) {
      console.warn('Load failed:', e);
    }
    return false;
  },

  hasSave() {
    return !!localStorage.getItem(this.saveKey);
  },

  deleteSave() {
    localStorage.removeItem(this.saveKey);
    this.state = null;
  },

  // ---- 資源管理 ----
  getResource(type) {
    if (!this.state) return 0;
    return this.state.player[type] || 0;
  },

  addResource(type, amount) {
    if (!this.state) return;
    this.state.player[type] = (this.state.player[type] || 0) + amount;

    // 計算儲存上限
    const maxStorage = this.getMaxStorage();
    if (type === 'gold') this.state.player.gold = Math.min(this.state.player.gold, maxStorage);
    if (type === 'food') this.state.player.food = Math.min(this.state.player.food, maxStorage);

    if (amount < 0) {
      this.state.stats.totalGoldSpent += Math.abs(amount);
    }
    this.save();
  },

  canAfford(costs) {
    for (const [type, amount] of Object.entries(costs)) {
      if (this.getResource(type) < amount) return false;
    }
    return true;
  },

  spendResources(costs) {
    if (!this.canAfford(costs)) return false;
    for (const [type, amount] of Object.entries(costs)) {
      this.addResource(type, -amount);
    }
    return true;
  },

  getMaxStorage() {
    let base = 5000;
    const buildings = this.state?.buildings || {};
    Object.values(buildings).forEach(b => {
      if (b.buildingId === 'warehouse') {
        const def = GameData.BUILDINGS.find(bd => bd.id === 'warehouse');
        if (def) base += def.effect.storageBonus * b.level;
      }
    });
    return base;
  },

  // ---- 體力系統 ----
  useStamina(amount) {
    if (this.state.player.stamina < amount) return false;
    this.state.player.stamina -= amount;
    this.save();
    return true;
  },

  recoverStamina(amount) {
    this.state.player.stamina = Math.min(
      this.state.player.stamina + amount,
      this.state.player.maxStamina
    );
    this.save();
  },

  // ---- 經驗 / 升級 ----
  addPlayerExp(amount) {
    if (!this.state) return;
    this.state.player.exp += amount;
    while (this.state.player.exp >= this.state.player.expToNext) {
      this.state.player.exp -= this.state.player.expToNext;
      this.state.player.level++;
      this.state.player.expToNext = Math.floor(100 * Math.pow(1.2, this.state.player.level - 1));
      this.state.player.maxStamina += 2;
      this.state.player.stamina = this.state.player.maxStamina;
      this.state.player.maxTeamCost = Math.min(10 + Math.floor(this.state.player.level / 5), 20);
      UI.showToast(`升級！達到 Lv.${this.state.player.level}`, 'gold');
    }
    this.save();
  },

  addWarriorExp(uid, amount) {
    const warrior = this.getWarrior(uid);
    if (!warrior) return;

    // 經驗加成
    const dojoBonuses = this.getBuildingBonus('expBonus');
    amount = Math.floor(amount * (1 + dojoBonuses));

    warrior.exp += amount;
    while (warrior.exp >= warrior.expToNext && warrior.level < 99) {
      warrior.exp -= warrior.expToNext;
      warrior.level++;
      warrior.expToNext = Math.floor(100 * Math.pow(1.15, warrior.level - 1));

      // 提升屬性
      const template = GameData.CAT_WARRIORS.find(c => c.id === warrior.templateId);
      if (template) {
        const growth = 0.03;
        const rarityData = Object.values(GameData.RARITY).find(r => r.id === warrior.rarity);
        const mult = rarityData ? rarityData.statMultiplier : 1;
        warrior.stats.atk = Math.floor(template.baseStats.atk * mult * (1 + growth * (warrior.level - 1)));
        warrior.stats.def = Math.floor(template.baseStats.def * mult * (1 + growth * (warrior.level - 1)));
        warrior.stats.spd = Math.floor(template.baseStats.spd * mult * (1 + growth * (warrior.level - 1)));
        warrior.stats.int = Math.floor(template.baseStats.int * mult * (1 + growth * (warrior.level - 1)));
        warrior.stats.str = Math.floor(template.baseStats.str * mult * (1 + growth * (warrior.level - 1)));
        warrior.maxHp = Math.floor((warrior.stats.def * 5 + 100) * mult);
        warrior.currentHp = warrior.maxHp;
      }
    }
    this.save();
  },

  // ---- 隊伍管理 ----
  getTeam() {
    if (!this.state) return [];
    return this.state.team.map(uid => uid ? this.getWarrior(uid) : null);
  },

  getTeamCost() {
    return this.getTeam().reduce((sum, w) => sum + (w ? w.cost : 0), 0);
  },

  setTeamSlot(slotIndex, uid) {
    if (slotIndex < 0 || slotIndex >= 5) return false;

    // 如果已經在隊伍中，移除
    const existingIdx = this.state.team.indexOf(uid);
    if (existingIdx !== -1) {
      this.state.team[existingIdx] = null;
    }

    // 檢查 Cost
    const warrior = uid ? this.getWarrior(uid) : null;
    if (warrior) {
      const currentCost = this.getTeamCost() - (this.state.team[slotIndex] ? this.getWarrior(this.state.team[slotIndex])?.cost || 0 : 0);
      if (currentCost + warrior.cost > this.state.player.maxTeamCost) {
        return false;
      }
    }

    this.state.team[slotIndex] = uid;
    this.save();
    return true;
  },

  removeFromTeam(uid) {
    const idx = this.state.team.indexOf(uid);
    if (idx !== -1) {
      this.state.team[idx] = null;
      this.save();
    }
  },

  // ---- 武將管理 ----
  getWarrior(uid) {
    if (!this.state) return null;
    return this.state.inventory.find(w => w.uid === uid) || null;
  },

  getWarriorTemplate(templateId) {
    return GameData.CAT_WARRIORS.find(c => c.id === templateId) || null;
  },

  addWarrior(templateId) {
    const warrior = this.createWarriorInstance(templateId);
    if (!warrior) return null;
    this.state.inventory.push(warrior);
    if (!this.state.codex.includes(templateId)) {
      this.state.codex.push(templateId);
    }
    this.save();
    return warrior;
  },

  // ---- 建築管理 ----
  buildOrUpgrade(slotIndex, buildingId) {
    const buildingDef = GameData.BUILDINGS.find(b => b.id === buildingId);
    if (!buildingDef) return { success: false, msg: '建築不存在' };

    const existing = this.state.buildings[slotIndex];
    let level = existing ? existing.level : 0;
    let nextLevel = level + 1;

    if (nextLevel > buildingDef.maxLevel) {
      return { success: false, msg: '已達最大等級' };
    }

    const cost = buildingDef.cost[level];
    if (!this.canAfford({ gold: cost })) {
      return { success: false, msg: `金幣不足 (需要 ${cost})` };
    }

    this.spendResources({ gold: cost });
    this.state.buildings[slotIndex] = { buildingId, level: nextLevel };
    this.save();

    return { success: true, msg: `${buildingDef.name} 升級至 Lv.${nextLevel}` };
  },

  getBuildingBonus(effectKey) {
    let total = 0;
    const buildings = this.state?.buildings || {};
    Object.values(buildings).forEach(b => {
      const def = GameData.BUILDINGS.find(bd => bd.id === b.buildingId);
      if (def && def.effect[effectKey]) {
        total += def.effect[effectKey] * b.level;
      }
    });
    return total;
  },

  // ---- 征服區域 ----
  conquerRegion(regionId) {
    if (!this.state.conqueredRegions.includes(regionId)) {
      this.state.conqueredRegions.push(regionId);
      this.save();
    }
  },

  isRegionConquered(regionId) {
    return this.state?.conqueredRegions?.includes(regionId) || false;
  },

  // ---- 抽卡 ----
  performGacha(poolId) {
    const pool = GameData.GACHA[poolId];
    if (!pool) return null;

    // 檢查費用
    if (!this.canAfford(pool.cost)) return null;
    this.spendResources(pool.cost);
    this.state.stats.totalGacha++;

    const results = [];
    const count = poolId === 'ten_pull' ? 10 : 1;

    for (let i = 0; i < count; i++) {
      let rarity = this.rollRarity(pool.rates);

      // 十連保底：最後一張至少珍
      if (poolId === 'ten_pull' && i === 9 && pool.guaranteed) {
        const guaranteedRarities = ['rare', 'sr', 'ur'];
        if (!guaranteedRarities.includes(rarity)) {
          rarity = pool.guaranteed;
        }
      }

      const candidates = GameData.CAT_WARRIORS.filter(c => c.rarity === rarity);
      if (candidates.length > 0) {
        const chosen = candidates[Math.floor(Math.random() * candidates.length)];
        const warrior = this.addWarrior(chosen.id);
        results.push(warrior);
      }
    }

    this.save();
    return results;
  },

  rollRarity(rates) {
    const rand = Math.random();
    let cumulative = 0;
    for (const [rarity, rate] of Object.entries(rates)) {
      cumulative += rate;
      if (rand <= cumulative) return rarity;
    }
    return 'common';
  },

  // ---- 貓場所（競技場）----
  getArenaRank() {
    const points = this.state?.player?.arenaPoints || 0;
    let rank = GameData.ARENA_RANKS[0];
    for (const r of GameData.ARENA_RANKS) {
      if (points >= r.minPoints) rank = r;
    }
    return rank;
  },

  getNextArenaRank() {
    const points = this.state?.player?.arenaPoints || 0;
    for (const r of GameData.ARENA_RANKS) {
      if (points < r.minPoints) return r;
    }
    return null;
  },

  addArenaPoints(points) {
    const oldRank = this.getArenaRank();
    this.state.player.arenaPoints += points;
    if (this.state.player.arenaPoints < 0) this.state.player.arenaPoints = 0;
    const newRank = this.getArenaRank();
    if (newRank.id !== oldRank.id && newRank.minPoints > oldRank.minPoints) {
      UI.showToast(`晉升！段位提升為「${newRank.name}」`, 'gold');
    }
    this.save();
  },

  generateArenaOpponent(powerLevel) {
    const warriors = [];
    const count = 3 + Math.floor(Math.random() * 3);
    for (let i = 0; i < count; i++) {
      const pool = GameData.CAT_WARRIORS.filter(c => {
        if (powerLevel < 3) return c.rarity === 'common' || c.rarity === 'rare';
        if (powerLevel < 6) return c.rarity !== 'ur';
        return true;
      });
      const chosen = pool[Math.floor(Math.random() * pool.length)];
      const w = this.createWarriorInstance(chosen.id);
      w.level = Math.max(1, Math.floor(powerLevel * 2 + Math.random() * 5));
      const template = GameData.CAT_WARRIORS.find(c => c.id === w.templateId);
      if (template) {
        const rarityData = Object.values(GameData.RARITY).find(r => r.id === w.rarity);
        const mult = rarityData ? rarityData.statMultiplier : 1;
        const growth = 0.03;
        w.stats.atk = Math.floor(template.baseStats.atk * mult * (1 + growth * (w.level - 1)));
        w.stats.def = Math.floor(template.baseStats.def * mult * (1 + growth * (w.level - 1)));
        w.stats.spd = Math.floor(template.baseStats.spd * mult * (1 + growth * (w.level - 1)));
        w.stats.int = Math.floor(template.baseStats.int * mult * (1 + growth * (w.level - 1)));
        w.stats.str = Math.floor(template.baseStats.str * mult * (1 + growth * (w.level - 1)));
        w.maxHp = Math.floor((w.stats.def * 5 + 100) * mult);
        w.currentHp = w.maxHp;
      }
      warriors.push(w);
    }
    return warriors;
  },

  // ---- 定時更新 ----
  startTick() {
    if (this.tickInterval) clearInterval(this.tickInterval);
    this.tickInterval = setInterval(() => this.tick(), 60000); // 每分鐘
  },

  tick() {
    if (!this.state) return;

    // 體力恢復
    const innBonus = this.getBuildingBonus('staminaRegen');
    this.recoverStamina(1 + innBonus);

    // 資源產出
    const goldIncome = this.getBuildingBonus('goldIncome');
    const foodIncome = this.getBuildingBonus('foodIncome');
    const kobanIncome = this.getBuildingBonus('kobanIncome');
    if (goldIncome > 0) this.addResource('gold', goldIncome);
    if (foodIncome > 0) this.addResource('food', foodIncome);
    if (kobanIncome > 0) this.addResource('koban', kobanIncome);

    // 遊戲時間
    this.state.stats.playTime++;

    if (this.state.settings.autoSave) this.save();
  }
};
