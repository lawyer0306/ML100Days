// ============================================================
// 信喵之野望 - 戰鬥系統
// Battle system with formations, troop types, skills, ougi
// ============================================================

const BattleSystem = {
  battleState: null,
  isAutoMode: false,
  battleSpeed: 1,
  animationTimer: null,

  // ---- 初始化戰鬥 ----
  initBattle(config) {
    // config: { playerTeam, enemyTeam, region, weather, formation, enemyFormation, type }
    const weather = config.weather || this.randomWeather();
    const playerFormation = config.formation || GameData.FORMATIONS[0];
    const enemyFormation = config.enemyFormation || GameData.FORMATIONS[Math.floor(Math.random() * GameData.FORMATIONS.length)];

    this.battleState = {
      turn: 1,
      maxTurns: 30,
      phase: 'start', // start, player_turn, enemy_turn, animating, ended
      weather: weather,
      region: config.region || null,
      type: config.type || 'region', // region, arena

      playerTeam: config.playerTeam.map(w => this.createBattleUnit(w, 'player')),
      enemyTeam: config.enemyTeam.map(w => this.createBattleUnit(w, 'enemy')),

      playerFormation: playerFormation,
      enemyFormation: enemyFormation,

      ougiGauge: 0,
      maxOugiGauge: 100,
      ougiAvailable: [],

      log: [],
      result: null // 'win', 'lose', 'draw'
    };

    // 設定奧義
    this.battleState.ougiAvailable = GameData.OUGI.slice(0, 3);

    // 應用陣型加成
    this.applyFormationBonus(this.battleState.playerTeam, playerFormation);
    this.applyFormationBonus(this.battleState.enemyTeam, enemyFormation);

    // 應用天氣效果
    this.applyWeatherEffect(this.battleState.playerTeam, weather);
    this.applyWeatherEffect(this.battleState.enemyTeam, weather);

    this.addLog(`== 戰鬥開始 ==`);
    this.addLog(`天氣：${weather.name} ${weather.icon} ${weather.desc}`);
    this.addLog(`我方陣型：${playerFormation.name} ${playerFormation.icon}`);
    this.addLog(`敵方陣型：${enemyFormation.name} ${enemyFormation.icon}`);

    this.isAutoMode = false;
    return this.battleState;
  },

  createBattleUnit(warrior, side) {
    if (!warrior) return null;
    const template = GameData.CAT_WARRIORS.find(c => c.id === warrior.templateId);
    return {
      uid: warrior.uid,
      templateId: warrior.templateId,
      name: warrior.name,
      rarity: warrior.rarity,
      sprite: template ? template.sprite : '🐱',
      bgColor: template ? template.bgColor : '#666',
      side: side,
      troop: warrior.troop,
      level: warrior.level,
      maxHp: warrior.maxHp,
      currentHp: warrior.maxHp,
      baseStats: { ...warrior.stats },
      stats: { ...warrior.stats },
      skills: warrior.skills.slice(),
      buffs: [],
      debuffs: [],
      isAlive: true,
      isLeader: false,
      skillCooldowns: {},
      actionTaken: false
    };
  },

  // ---- 陣型加成 ----
  applyFormationBonus(team, formation) {
    if (!formation || !formation.bonus) return;
    const b = formation.bonus;
    team.forEach((unit, idx) => {
      if (!unit || !unit.isAlive) return;

      // 位置限制
      if (b.position === 'front' && idx > 1) return;
      if (b.position === 'leader' && idx !== 0) return;
      // 兵種限制
      if (b.troop && unit.troop !== b.troop) return;

      if (b.atk) unit.stats.atk = Math.floor(unit.stats.atk * (1 + b.atk));
      if (b.def) unit.stats.def = Math.floor(unit.stats.def * (1 + b.def));
      if (b.spd) unit.stats.spd = Math.floor(unit.stats.spd * (1 + b.spd));
    });
    // 特殊效果
    if (formation.bonus.ambush) {
      team._ambushRate = formation.bonus.ambush;
    }
    if (formation.bonus.counter) {
      team._counterRate = formation.bonus.counter;
    }
  },

  // ---- 天氣效果 ----
  applyWeatherEffect(team, weather) {
    if (!weather || !weather.effect || weather.effect.none) return;
    const e = weather.effect;
    team.forEach(unit => {
      if (!unit || !unit.isAlive) return;
      if (e.gunnerPenalty && unit.troop === 'gunner') {
        unit.stats.atk = Math.floor(unit.stats.atk * (1 + e.gunnerPenalty));
      }
      if (e.spdPenalty) {
        unit.stats.spd = Math.floor(unit.stats.spd * (1 + e.spdPenalty));
      }
      if (e.accuracyPenalty) {
        unit._accuracyMod = e.accuracyPenalty;
      }
    });
  },

  randomWeather() {
    return GameData.WEATHER[Math.floor(Math.random() * GameData.WEATHER.length)];
  },

  // ---- 回合邏輯 ----
  executeTurn() {
    if (!this.battleState || this.battleState.phase === 'ended') return;
    if (this.battleState.turn > this.battleState.maxTurns) {
      this.endBattle('draw');
      return;
    }

    this.addLog(`\n--- 回合 ${this.battleState.turn} ---`);

    // 更新 Buff/Debuff
    this.tickBuffs(this.battleState.playerTeam);
    this.tickBuffs(this.battleState.enemyTeam);

    // 建立行動順序（速度排序）
    const allUnits = [
      ...this.battleState.playerTeam.filter(u => u && u.isAlive),
      ...this.battleState.enemyTeam.filter(u => u && u.isAlive)
    ];
    allUnits.sort((a, b) => b.stats.spd - a.stats.spd);

    // 每個單位行動
    for (const unit of allUnits) {
      if (!unit.isAlive) continue;
      this.unitAction(unit);

      // 檢查戰鬥是否結束
      if (this.checkBattleEnd()) return;
    }

    // 回復被動技能
    this.processPassives(this.battleState.playerTeam);
    this.processPassives(this.battleState.enemyTeam);

    // 奧義槽增加
    this.battleState.ougiGauge = Math.min(
      this.battleState.ougiGauge + 10,
      this.battleState.maxOugiGauge
    );

    this.battleState.turn++;
    this.battleState.phase = 'player_turn';

    // 更新UI
    if (typeof UI !== 'undefined') UI.updateBattleUI();
  },

  unitAction(unit) {
    const isPlayer = unit.side === 'player';
    const targetTeam = isPlayer ? this.battleState.enemyTeam : this.battleState.playerTeam;
    const aliveTargets = targetTeam.filter(t => t && t.isAlive);
    if (aliveTargets.length === 0) return;

    // AI or Auto：選擇技能或普攻
    const useSkill = Math.random() < 0.3;
    if (useSkill && unit.skills.length > 0) {
      const skillId = unit.skills[Math.floor(Math.random() * unit.skills.length)];
      const skill = GameData.SKILLS.find(s => s.id === skillId);
      if (skill && skill.type === 'active') {
        this.executeSkill(unit, skill, targetTeam, isPlayer ? this.battleState.playerTeam : this.battleState.enemyTeam);
        return;
      }
    }

    // 普通攻擊
    const target = aliveTargets[Math.floor(Math.random() * aliveTargets.length)];
    this.normalAttack(unit, target);
  },

  // ---- 普通攻擊 ----
  normalAttack(attacker, defender) {
    let damage = this.calculateDamage(attacker, defender, 1.0);

    // 兵種剋制
    const troopBonus = this.getTroopAdvantage(attacker.troop, defender.troop);
    damage = Math.floor(damage * troopBonus);

    // 暴擊
    const isCrit = Math.random() < 0.15;
    if (isCrit) damage = Math.floor(damage * 1.5);

    // 命中判定
    const accuracy = 0.9 + (attacker._accuracyMod || 0);
    if (Math.random() > accuracy) {
      this.addLog(`${attacker.name} 的攻擊被 ${defender.name} 閃避了！`);
      return;
    }

    // 閃避技能
    if (this.checkPassive(defender, 'attacked', 'evasion')) {
      this.addLog(`${defender.name} 發動「迴避」閃過了攻擊！`);
      return;
    }

    damage = Math.max(1, damage);
    this.applyDamage(defender, damage);

    let logMsg = `${attacker.name} 攻擊 ${defender.name}，`;
    if (troopBonus > 1) logMsg += '兵種剋制！';
    if (isCrit) logMsg += '暴擊！';
    logMsg += `造成 <span class="log-damage">${damage}</span> 傷害`;
    this.addLog(logMsg);

    // 反擊
    if (defender.isAlive && this.battleState.playerTeam._counterRate && defender.side === 'player') {
      if (Math.random() < this.battleState.playerTeam._counterRate) {
        const counterDmg = Math.floor(this.calculateDamage(defender, attacker, 0.5));
        this.applyDamage(attacker, counterDmg);
        this.addLog(`${defender.name} 反擊！造成 <span class="log-damage">${counterDmg}</span> 傷害`);
      }
    }
  },

  // ---- 技能執行 ----
  executeSkill(user, skill, targetTeam, allyTeam) {
    this.addLog(`${user.name} 發動 <span class="log-skill">「${skill.name}」</span>！`);

    // 攻擊型技能
    if (skill.power > 0) {
      const targets = skill.aoe ? targetTeam.filter(t => t && t.isAlive) : [this.pickTarget(targetTeam)];
      targets.forEach(target => {
        if (!target) return;
        let damage = this.calculateDamage(user, target, skill.power / 100);
        if (skill.ignoreDefRate) damage = Math.floor(damage / (1 - skill.ignoreDefRate));
        if (skill.hits) {
          for (let i = 0; i < skill.hits; i++) {
            const hitDmg = Math.floor(damage);
            this.applyDamage(target, hitDmg);
            this.addLog(`第${i + 1}擊！對 ${target.name} 造成 <span class="log-damage">${hitDmg}</span> 傷害`);
          }
        } else {
          this.applyDamage(target, damage);
          this.addLog(`對 ${target.name} 造成 <span class="log-damage">${damage}</span> 傷害`);
        }
      });
    }

    // 治療
    if (skill.heal) {
      const targets = skill.aoe ? allyTeam.filter(t => t && t.isAlive) : [user];
      targets.forEach(target => {
        const healAmount = Math.floor(target.maxHp * skill.heal);
        target.currentHp = Math.min(target.currentHp + healAmount, target.maxHp);
        this.addLog(`${target.name} 回復 <span class="log-heal">${healAmount}</span> HP`);
      });
    }

    // Buff
    if (skill.buff) {
      const targets = skill.aoe ? allyTeam.filter(t => t && t.isAlive) : [user];
      targets.forEach(target => {
        target.buffs.push({
          ...skill.buff,
          name: skill.name,
          remaining: skill.buff.duration || 3
        });
        this.applyBuffStats(target);
      });
      this.addLog(`增益效果已施加！`);
    }

    // Debuff
    if (skill.debuff) {
      const targets = skill.aoe ? targetTeam.filter(t => t && t.isAlive) : [this.pickTarget(targetTeam)];
      targets.forEach(target => {
        if (!target) return;
        target.debuffs.push({
          ...skill.debuff,
          name: skill.name,
          remaining: 3
        });
        this.applyDebuffStats(target);
      });
      this.addLog(`減益效果已施加！`);
    }

    // 淨化
    if (skill.cleanse) {
      user.debuffs = [];
      this.resetStats(user);
      this.addLog(`${user.name} 的負面狀態已清除！`);
    }
  },

  // ---- 奧義執行 ----
  executeOugi(ougiId) {
    if (this.battleState.ougiGauge < this.battleState.maxOugiGauge) return false;
    const ougi = GameData.OUGI.find(o => o.id === ougiId);
    if (!ougi) return false;

    this.battleState.ougiGauge = 0;
    this.addLog(`\n★★★ 發動五輪奧義 <span class="log-critical">「${ougi.name}」</span> ★★★`);

    const enemyTeam = this.battleState.enemyTeam;
    const playerTeam = this.battleState.playerTeam;

    if (ougi.power > 0) {
      const targets = ougi.aoe ? enemyTeam.filter(t => t && t.isAlive) : [this.pickTarget(enemyTeam)];
      targets.forEach(target => {
        if (!target) return;
        const leader = playerTeam.find(u => u && u.isAlive);
        let damage;
        if (ougi.trueDamage) {
          damage = Math.floor(leader.stats.atk * (ougi.power / 100));
        } else {
          damage = this.calculateDamage(leader, target, ougi.power / 100);
        }
        if (ougi.hits) {
          for (let i = 0; i < ougi.hits; i++) {
            this.applyDamage(target, damage);
            this.addLog(`第${i + 1}波！對 ${target.name} 造成 <span class="log-critical">${damage}</span> 傷害`);
          }
        } else {
          this.applyDamage(target, damage);
          this.addLog(`對 ${target.name} 造成 <span class="log-critical">${damage}</span> 傷害`);
        }
      });
    }

    if (ougi.heal) {
      playerTeam.filter(t => t && t.isAlive).forEach(unit => {
        const healAmount = Math.floor(unit.maxHp * ougi.heal);
        unit.currentHp = Math.min(unit.currentHp + healAmount, unit.maxHp);
        this.addLog(`${unit.name} 回復 <span class="log-heal">${healAmount}</span> HP`);
      });
    }

    if (ougi.shield) {
      playerTeam.filter(t => t && t.isAlive).forEach(unit => {
        unit.buffs.push({ shield: true, name: ougi.name, remaining: ougi.duration });
      });
      this.addLog(`全隊獲得無敵護盾！`);
    }

    if (typeof UI !== 'undefined') UI.updateBattleUI();
    return true;
  },

  // ---- 傷害計算 ----
  calculateDamage(attacker, defender, multiplier) {
    const atk = attacker.stats.atk;
    const def = defender.stats.def;
    // 基礎傷害 = ATK * 倍率 - DEF * 0.5，最低1
    let damage = Math.floor(atk * multiplier - def * 0.4);
    // 隨機浮動 ±10%
    damage = Math.floor(damage * (0.9 + Math.random() * 0.2));
    return Math.max(1, damage);
  },

  applyDamage(unit, damage) {
    // 護盾檢查
    const shieldBuff = unit.buffs.find(b => b.shield);
    if (shieldBuff) {
      this.addLog(`${unit.name} 的護盾抵擋了傷害！`);
      return;
    }

    // 死守檢查
    if (unit.currentHp - damage <= 0 && this.checkPassive(unit, 'fatal', 'last_stand')) {
      unit.currentHp = 1;
      this.addLog(`${unit.name} 發動「死守」，以1HP存活！`);
      return;
    }

    unit.currentHp = Math.max(0, unit.currentHp - damage);
    if (unit.currentHp <= 0) {
      unit.isAlive = false;
      this.addLog(`${unit.name} 被擊敗了！`);
    }
  },

  // ---- 兵種剋制 ----
  getTroopAdvantage(attackerTroop, defenderTroop) {
    const types = GameData.TROOP_TYPES;
    const atk = Object.values(types).find(t => t.id === attackerTroop);
    if (!atk) return 1.0;
    if (atk.strong === defenderTroop) return 1.3;
    if (atk.weak === defenderTroop) return 0.7;
    return 1.0;
  },

  // ---- 被動技能檢查 ----
  checkPassive(unit, trigger, skillId) {
    if (!unit.skills.includes(skillId)) return false;
    const skill = GameData.SKILLS.find(s => s.id === skillId);
    if (!skill || skill.type !== 'passive') return false;
    if (skill.trigger !== trigger) return false;
    return Math.random() < (skill.chance || 0);
  },

  processPassives(team) {
    team.forEach(unit => {
      if (!unit || !unit.isAlive) return;
      // 祝福（每回合回血）
      if (unit.skills.includes('blessing')) {
        const skill = GameData.SKILLS.find(s => s.id === 'blessing');
        if (skill) {
          const healAmt = Math.floor(unit.maxHp * skill.heal);
          unit.currentHp = Math.min(unit.currentHp + healAmt, unit.maxHp);
          if (healAmt > 0) {
            this.addLog(`${unit.name} 的「祝福」回復 <span class="log-heal">${healAmt}</span> HP`);
          }
        }
      }
      // 狂亂
      if (unit.skills.includes('frenzy') && unit.currentHp / unit.maxHp < 0.3) {
        const skill = GameData.SKILLS.find(s => s.id === 'frenzy');
        if (skill && !unit.buffs.find(b => b.name === '狂亂')) {
          unit.stats.atk = Math.floor(unit.baseStats.atk * (1 + skill.bonus.atk));
          unit.buffs.push({ name: '狂亂', atk: skill.bonus.atk, remaining: 99 });
          this.addLog(`${unit.name} 進入狂亂狀態！攻擊力大幅提升！`);
        }
      }
    });
  },

  // ---- Buff / Debuff 管理 ----
  applyBuffStats(unit) {
    unit.buffs.forEach(b => {
      if (b.atk) unit.stats.atk = Math.floor(unit.baseStats.atk * (1 + b.atk));
      if (b.def) unit.stats.def = Math.floor(unit.baseStats.def * (1 + b.def));
      if (b.spd) unit.stats.spd = Math.floor(unit.baseStats.spd * (1 + b.spd));
    });
  },

  applyDebuffStats(unit) {
    unit.debuffs.forEach(d => {
      if (d.atk) unit.stats.atk = Math.floor(unit.stats.atk * (1 + d.atk));
      if (d.def) unit.stats.def = Math.floor(unit.stats.def * (1 + d.def));
    });
  },

  resetStats(unit) {
    unit.stats = { ...unit.baseStats };
  },

  tickBuffs(team) {
    team.forEach(unit => {
      if (!unit) return;
      unit.buffs = unit.buffs.filter(b => {
        b.remaining--;
        return b.remaining > 0;
      });
      unit.debuffs = unit.debuffs.filter(d => {
        d.remaining--;
        return d.remaining > 0;
      });
      this.resetStats(unit);
      this.applyBuffStats(unit);
      this.applyDebuffStats(unit);
    });
  },

  // ---- 輔助函數 ----
  pickTarget(team) {
    const alive = team.filter(t => t && t.isAlive);
    if (alive.length === 0) return null;
    return alive[Math.floor(Math.random() * alive.length)];
  },

  addLog(msg) {
    if (!this.battleState) return;
    this.battleState.log.push(msg);
  },

  // ---- 勝負判定 ----
  checkBattleEnd() {
    const playerAlive = this.battleState.playerTeam.some(u => u && u.isAlive);
    const enemyAlive = this.battleState.enemyTeam.some(u => u && u.isAlive);

    if (!enemyAlive) {
      this.endBattle('win');
      return true;
    }
    if (!playerAlive) {
      this.endBattle('lose');
      return true;
    }
    return false;
  },

  endBattle(result) {
    this.battleState.result = result;
    this.battleState.phase = 'ended';
    this.isAutoMode = false;

    if (result === 'win') {
      this.addLog(`\n<span class="log-critical">★ 勝利！★</span>`);

      // 獎勵
      const region = this.battleState.region;
      if (region) {
        const rewards = region.rewards || {};
        if (rewards.gold) {
          Engine.addResource('gold', rewards.gold);
          this.addLog(`獲得金幣 <span class="log-heal">+${rewards.gold}</span>`);
        }
        if (rewards.exp) {
          Engine.addPlayerExp(rewards.exp);
          this.addLog(`獲得經驗 <span class="log-heal">+${rewards.exp}</span>`);
        }
        // 武將經驗
        Engine.getTeam().forEach(w => {
          if (w) Engine.addWarriorExp(w.uid, Math.floor((rewards.exp || 50) * 0.5));
        });
        Engine.conquerRegion(region.id);
      }

      // 貓場所
      if (this.battleState.type === 'arena') {
        const points = 50 + Math.floor(Math.random() * 30);
        Engine.addArenaPoints(points);
        Engine.state.arenaRecord.wins++;
        Engine.state.arenaRecord.streak++;
        this.addLog(`獲得貓場所積分 <span class="log-heal">+${points}</span>`);
      }

      Engine.state.stats.totalBattles++;
      Engine.state.stats.totalWins++;
    } else if (result === 'lose') {
      this.addLog(`\n<span class="log-damage">✖ 敗北...</span>`);
      Engine.state.stats.totalBattles++;
      if (this.battleState.type === 'arena') {
        Engine.addArenaPoints(-20);
        Engine.state.arenaRecord.losses++;
        Engine.state.arenaRecord.streak = 0;
      }
    } else {
      this.addLog(`\n引き分け（平手）`);
      Engine.state.stats.totalBattles++;
    }

    Engine.save();
    if (typeof UI !== 'undefined') UI.updateBattleUI();
  },

  // ---- 自動戰鬥 ----
  startAutoMode() {
    this.isAutoMode = true;
    this.runAutoTurn();
  },

  stopAutoMode() {
    this.isAutoMode = false;
    if (this.animationTimer) clearTimeout(this.animationTimer);
  },

  runAutoTurn() {
    if (!this.isAutoMode || !this.battleState || this.battleState.phase === 'ended') return;
    this.executeTurn();
    if (this.battleState.phase !== 'ended') {
      this.animationTimer = setTimeout(() => this.runAutoTurn(), 1500 / this.battleSpeed);
    }
  },

  // 撤退
  retreat() {
    if (this.battleState) {
      this.battleState.phase = 'ended';
      this.battleState.result = 'retreat';
      this.addLog(`\n撤退了...`);
      this.isAutoMode = false;
      if (typeof UI !== 'undefined') UI.updateBattleUI();
    }
  }
};
