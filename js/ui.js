// ============================================================
// 信喵之野望 - UI 系統
// Screen rendering, interactions, scene management
// ============================================================

const UI = {
  currentScene: 'home',
  selectedWarrior: null,

  // ---- 場景切換 ----
  switchScene(sceneName) {
    this.currentScene = sceneName;
    document.querySelectorAll('.nav-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.scene === sceneName);
    });
    this.renderScene(sceneName);
  },

  renderScene(scene) {
    const content = document.getElementById('main-content');
    if (!content) return;

    switch (scene) {
      case 'home': this.renderHome(content); break;
      case 'team': this.renderTeam(content); break;
      case 'battle': this.renderBattleMap(content); break;
      case 'gacha': this.renderGacha(content); break;
      case 'base': this.renderBase(content); break;
      case 'arena': this.renderArena(content); break;
      case 'codex': this.renderCodex(content); break;
      default: this.renderHome(content);
    }
  },

  // ---- 更新頂部資源列 ----
  updateResourceBar() {
    if (!Engine.state) return;
    const p = Engine.state.player;
    document.getElementById('player-name').textContent = p.name;
    document.getElementById('player-level').textContent = p.level;
    document.getElementById('res-gold').textContent = this.formatNumber(p.gold);
    document.getElementById('res-food').textContent = this.formatNumber(p.food);
    document.getElementById('res-koban').textContent = p.koban;
    document.getElementById('res-stamina').textContent = `${p.stamina}/${p.maxStamina}`;

    const expPercent = (p.exp / p.expToNext) * 100;
    document.getElementById('exp-bar').style.width = expPercent + '%';
    document.getElementById('exp-text').textContent = `${p.exp} / ${p.expToNext}`;
  },

  // =============== HOME ===============
  renderHome(container) {
    const p = Engine.state.player;
    container.innerHTML = `
      <div class="home-banner">
        <h2>歡迎回來，${p.name}</h2>
        <p>Lv.${p.level} | 勝率：${Engine.state.stats.totalBattles > 0 ? Math.floor(Engine.state.stats.totalWins / Engine.state.stats.totalBattles * 100) : 0}% | 已征服：${Engine.state.conqueredRegions.length}/${GameData.REGIONS.length} 地區</p>
      </div>

      <div class="home-quick-actions">
        <div class="quick-action-btn" onclick="UI.switchScene('battle')">
          <span class="qa-icon">⚔️</span>
          <span class="qa-label">出陣合戰</span>
        </div>
        <div class="quick-action-btn" onclick="UI.switchScene('gacha')">
          <span class="qa-icon">🎴</span>
          <span class="qa-label">召喚武將</span>
        </div>
        <div class="quick-action-btn" onclick="UI.switchScene('base')">
          <span class="qa-icon">🏯</span>
          <span class="qa-label">內政建設</span>
        </div>
        <div class="quick-action-btn" onclick="UI.switchScene('arena')">
          <span class="qa-icon">🏟️</span>
          <span class="qa-label">貓場所</span>
        </div>
      </div>

      <div class="home-news">
        <h3>戰國速報</h3>
        <div class="news-item">歡迎來到信喵之野望！收集貓武將，征服戰國天下！</div>
        <div class="news-item">提示：注意兵種剋制 — 足輕 > 騎馬 > 鐵砲 > 足輕</div>
        <div class="news-item">提示：隊伍 Cost 上限為 ${p.maxTeamCost}，升級可提高上限</div>
        <div class="news-item">提示：建設市場和田畑可以增加金幣和糧食收入</div>
        <div class="news-item">目前武將數：${Engine.state.inventory.length} | 圖鑑完成度：${Engine.state.codex.length}/${GameData.CAT_WARRIORS.length}</div>
      </div>
    `;
  },

  // =============== TEAM ===============
  renderTeam(container) {
    const team = Engine.getTeam();
    const teamCost = Engine.getTeamCost();
    const maxCost = Engine.state.player.maxTeamCost;
    const costClass = teamCost > maxCost ? 'cost-over' : 'cost-current';

    // 隊伍編成
    let teamSlotsHTML = '';
    for (let i = 0; i < 5; i++) {
      const w = team[i];
      const leaderClass = i === 0 ? 'leader' : '';
      if (w) {
        const template = Engine.getWarriorTemplate(w.templateId);
        const rarityData = Object.values(GameData.RARITY).find(r => r.id === w.rarity);
        teamSlotsHTML += `
          <div class="team-slot filled ${leaderClass} card-rarity-${w.rarity}" onclick="UI.showWarriorDetail('${w.uid}')">
            <div class="card">
              <div class="card-sprite" style="background:${template?.bgColor || '#666'}">${template?.sprite || '🐱'}</div>
              <div class="card-name">${w.name}</div>
              <div class="card-title">Lv.${w.level}</div>
            </div>
          </div>`;
      } else {
        teamSlotsHTML += `
          <div class="team-slot ${leaderClass}" onclick="UI.showTeamPicker(${i})">
            <span class="team-slot-empty">+</span>
          </div>`;
      }
    }

    // 陣型選擇
    let formationHTML = '';
    GameData.FORMATIONS.forEach(f => {
      const selected = Engine.state.player.formation === f.id ? 'selected' : '';
      formationHTML += `
        <div class="formation-item ${selected}" onclick="UI.selectFormation('${f.id}')">
          <span class="fi-name">${f.icon} ${f.name}</span>
          <div class="fi-desc">${f.desc}</div>
        </div>`;
    });

    // 所有武將列表
    let inventoryHTML = '';
    const inventory = Engine.state.inventory;
    inventory.sort((a, b) => {
      const rarityOrder = { ur: 4, sr: 3, rare: 2, common: 1 };
      return (rarityOrder[b.rarity] || 0) - (rarityOrder[a.rarity] || 0);
    });

    inventory.forEach(w => {
      const template = Engine.getWarriorTemplate(w.templateId);
      const inTeam = Engine.state.team.includes(w.uid);
      inventoryHTML += `
        <div class="card card-rarity-${w.rarity} ${inTeam ? 'in-team' : ''}" onclick="UI.showWarriorDetail('${w.uid}')">
          <div class="card-cost-badge">C:${w.cost}</div>
          <div class="card-rarity-badge" style="background:${Object.values(GameData.RARITY).find(r => r.id === w.rarity)?.color || '#888'};color:white">
            ${Object.values(GameData.RARITY).find(r => r.id === w.rarity)?.name || ''}
          </div>
          <div class="card-sprite" style="background:${template?.bgColor || '#666'}">${template?.sprite || '🐱'}</div>
          <div class="card-name">${w.name}</div>
          <div class="card-title">Lv.${w.level}</div>
          <div class="card-troop-badge">${this.getTroopIcon(w.troop)}</div>
        </div>`;
    });

    container.innerHTML = `
      <div class="team-container">
        <div class="team-header">
          <h3 class="section-title">出陣隊伍</h3>
          <span class="team-cost">Cost: <span class="${costClass}">${teamCost}</span> / ${maxCost}</span>
        </div>
        <div class="team-slots">${teamSlotsHTML}</div>
      </div>

      <div class="formation-selector">
        <h3>陣型選擇</h3>
        <div class="formation-list">${formationHTML}</div>
      </div>

      <div class="section-header">
        <h3 class="section-title">武將一覽 (${inventory.length})</h3>
      </div>
      <div class="filter-bar">
        <button class="filter-btn active" onclick="UI.filterWarriors('all')">全部</button>
        <button class="filter-btn" onclick="UI.filterWarriors('ur')">極</button>
        <button class="filter-btn" onclick="UI.filterWarriors('sr')">稀</button>
        <button class="filter-btn" onclick="UI.filterWarriors('rare')">珍</button>
        <button class="filter-btn" onclick="UI.filterWarriors('common')">普</button>
      </div>
      <div class="card-grid" id="inventory-grid">${inventoryHTML}</div>
    `;
  },

  filterWarriors(rarity) {
    document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');

    const cards = document.querySelectorAll('#inventory-grid .card');
    cards.forEach(card => {
      if (rarity === 'all') {
        card.style.display = '';
      } else {
        card.style.display = card.classList.contains(`card-rarity-${rarity}`) ? '' : 'none';
      }
    });
  },

  selectFormation(formationId) {
    Engine.state.player.formation = formationId;
    Engine.save();
    this.renderScene('team');
  },

  showTeamPicker(slotIndex) {
    const available = Engine.state.inventory.filter(w => !Engine.state.team.includes(w.uid));
    if (available.length === 0) {
      this.showToast('沒有可用的武將', 'error');
      return;
    }

    let cardsHTML = '';
    available.forEach(w => {
      const template = Engine.getWarriorTemplate(w.templateId);
      cardsHTML += `
        <div class="card card-rarity-${w.rarity}" onclick="UI.assignToTeam(${slotIndex}, '${w.uid}')">
          <div class="card-sprite" style="background:${template?.bgColor || '#666'}">${template?.sprite || '🐱'}</div>
          <div class="card-name">${w.name}</div>
          <div class="card-title">Lv.${w.level} | C:${w.cost}</div>
        </div>`;
    });

    this.showModal('選擇武將', `<div class="card-grid">${cardsHTML}</div>`);
  },

  assignToTeam(slotIndex, uid) {
    const result = Engine.setTeamSlot(slotIndex, uid);
    if (!result) {
      this.showToast('Cost 超過上限！', 'error');
      return;
    }
    this.closeModal();
    this.renderScene('team');
    this.updateResourceBar();
  },

  showWarriorDetail(uid) {
    const w = Engine.getWarrior(uid);
    if (!w) return;
    const template = Engine.getWarriorTemplate(w.templateId);
    if (!template) return;

    const rarityData = Object.values(GameData.RARITY).find(r => r.id === w.rarity);
    const maxStat = 200;

    // 屬性條
    const statEntries = [
      { key: 'atk', label: '攻（火）', color: '#E74C3C' },
      { key: 'def', label: '防（地）', color: '#8B4513' },
      { key: 'spd', label: '速（風）', color: '#2ECC71' },
      { key: 'int', label: '德（水）', color: '#3498DB' },
      { key: 'str', label: '策（空）', color: '#9B59B6' }
    ];

    let statsHTML = statEntries.map(s => `
      <div class="stat-row">
        <span class="stat-label">${s.label}</span>
        <div class="stat-bar-bg">
          <div class="stat-bar-fill" style="width:${(w.stats[s.key] / maxStat) * 100}%;background:${s.color}"></div>
        </div>
        <span class="stat-value" style="color:${s.color}">${w.stats[s.key]}</span>
      </div>
    `).join('');

    // 技能列表
    let skillsHTML = w.skills.map(sid => {
      const skill = GameData.SKILLS.find(s => s.id === sid);
      if (!skill) return '';
      return `
        <div class="skill-item">
          <div class="skill-icon" style="background:${this.getElementColor(skill.element)}">${this.getElementIcon(skill.element)}</div>
          <div class="skill-info">
            <div class="skill-name">${skill.name}</div>
            <div class="skill-desc">${skill.desc}</div>
          </div>
          <span class="skill-type">${skill.type === 'active' ? '主動' : '被動'}</span>
        </div>`;
    }).join('');

    const troopType = Object.values(GameData.TROOP_TYPES).find(t => t.id === w.troop);
    const inTeam = Engine.state.team.includes(w.uid);

    const html = `
      <div class="char-detail">
        <div class="char-detail-header">
          <div class="char-detail-sprite" style="background:${template.bgColor}">
            ${template.sprite}
          </div>
          <div class="char-detail-info">
            <div class="char-detail-name">${w.name}</div>
            <div class="char-detail-title">
              <span style="color:${rarityData?.color}">${rarityData?.name}</span> | ${template.title} | ${template.clan}
            </div>
            <div class="char-detail-clan">
              Lv.${w.level} | EXP: ${w.exp}/${w.expToNext} | Cost: ${w.cost}
            </div>
            <div style="font-size:0.75rem;margin-top:0.2rem">
              兵種：${troopType?.icon || ''} ${troopType?.name || ''} | HP: ${w.currentHp}/${w.maxHp}
            </div>
          </div>
        </div>
        <div class="char-detail-desc">${template.desc}</div>
        <h4 style="color:var(--color-gold);margin-bottom:0.3rem;font-family:var(--font-main)">屬性</h4>
        <div class="stat-bars">${statsHTML}</div>
        <h4 style="color:var(--color-gold);margin-bottom:0.3rem;font-family:var(--font-main)">技能</h4>
        <div class="skill-list">${skillsHTML}</div>
      </div>
    `;

    const footerHTML = inTeam
      ? `<button class="btn btn-danger btn-small" onclick="Engine.removeFromTeam('${w.uid}');UI.closeModal();UI.renderScene('team')">移出隊伍</button>`
      : `<button class="btn btn-primary btn-small" onclick="UI.quickAddToTeam('${w.uid}')">加入隊伍</button>`;

    this.showModal(w.name, html, footerHTML);
  },

  quickAddToTeam(uid) {
    const emptySlot = Engine.state.team.indexOf(null);
    if (emptySlot === -1) {
      this.showToast('隊伍已滿', 'error');
      return;
    }
    const result = Engine.setTeamSlot(emptySlot, uid);
    if (!result) {
      this.showToast('Cost 超過上限！', 'error');
      return;
    }
    this.closeModal();
    this.renderScene('team');
    this.showToast('已加入隊伍', 'success');
  },

  // =============== BATTLE MAP ===============
  renderBattleMap(container) {
    let regionsHTML = '';
    GameData.REGIONS.forEach(r => {
      const conquered = Engine.isRegionConquered(r.id);
      const stars = Array(6).fill(0).map((_, i) =>
        `<span class="region-star ${i < r.difficulty ? '' : 'empty'}">★</span>`
      ).join('');

      regionsHTML += `
        <div class="region-item ${conquered ? 'conquered' : ''}" onclick="UI.startRegionBattle('${r.id}')">
          <span class="region-icon">${r.icon}</span>
          <div class="region-info">
            <div class="region-name">${r.name}</div>
            <div class="region-clan">${r.clan}</div>
            <div class="region-difficulty">${stars}</div>
            <div class="region-rewards">💰 ${r.rewards.gold} | ⭐ ${r.rewards.exp} EXP</div>
          </div>
          ${conquered ? '<span class="region-status">已征服</span>' : ''}
        </div>`;
    });

    container.innerHTML = `
      <div class="section-header">
        <h3 class="section-title">合戰地圖</h3>
        <span class="text-dim" style="font-size:0.75rem">消耗體力: 10</span>
      </div>
      <div class="region-list">${regionsHTML}</div>
    `;
  },

  startRegionBattle(regionId) {
    const region = GameData.REGIONS.find(r => r.id === regionId);
    if (!region) return;

    // 檢查體力
    if (!Engine.useStamina(10)) {
      this.showToast('體力不足！', 'error');
      return;
    }

    // 檢查隊伍
    const team = Engine.getTeam().filter(w => w !== null);
    if (team.length === 0) {
      this.showToast('請先編組隊伍！', 'error');
      Engine.recoverStamina(10);
      return;
    }

    // 生成敵軍
    const enemyTeam = Engine.generateArenaOpponent(region.difficulty);

    // 取得陣型
    const formationId = Engine.state.player.formation;
    const formation = GameData.FORMATIONS.find(f => f.id === formationId) || GameData.FORMATIONS[0];

    // 初始化戰鬥
    BattleSystem.initBattle({
      playerTeam: team,
      enemyTeam: enemyTeam,
      region: region,
      formation: formation,
      type: 'region'
    });

    this.showBattleScreen();
  },

  // =============== GACHA ===============
  renderGacha(container) {
    const pools = GameData.GACHA;

    container.innerHTML = `
      <div class="gacha-container">
        <div class="gacha-banner">
          <h2>武將召喚</h2>
          <p>集結天下英才，組建最強部隊！</p>
        </div>

        <div class="gacha-buttons">
          <button class="btn gacha-btn" onclick="UI.doGacha('normal')">
            <span class="gacha-btn-label">普通召喚</span>
            <span class="gacha-btn-cost">💰 ${pools.normal.cost.gold} 金幣</span>
          </button>
          <button class="btn btn-primary gacha-btn" onclick="UI.doGacha('premium')">
            <span class="gacha-btn-label">極召喚</span>
            <span class="gacha-btn-cost">🪙 ${pools.premium.cost.koban} 小判</span>
          </button>
          <button class="btn btn-primary gacha-btn" onclick="UI.doGacha('ten_pull')" style="border-color:#f39c12">
            <span class="gacha-btn-label">十連召喚</span>
            <span class="gacha-btn-cost">🪙 ${pools.ten_pull.cost.koban} 小判（保底珍以上）</span>
          </button>
        </div>

        <div class="gacha-rates">
          <h4>出現機率</h4>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.5rem">
            <div>
              <p style="color:var(--color-text);margin-bottom:0.2rem"><strong>普通召喚</strong></p>
              <div class="rate-row"><span style="color:#F39C12">極</span><span>${(pools.normal.rates.ur * 100).toFixed(0)}%</span></div>
              <div class="rate-row"><span style="color:#9B59B6">稀</span><span>${(pools.normal.rates.sr * 100).toFixed(0)}%</span></div>
              <div class="rate-row"><span style="color:#4A90D9">珍</span><span>${(pools.normal.rates.rare * 100).toFixed(0)}%</span></div>
              <div class="rate-row"><span style="color:#8B8B8B">普</span><span>${(pools.normal.rates.common * 100).toFixed(0)}%</span></div>
            </div>
            <div>
              <p style="color:var(--color-text);margin-bottom:0.2rem"><strong>極/十連召喚</strong></p>
              <div class="rate-row"><span style="color:#F39C12">極</span><span>${(pools.premium.rates.ur * 100).toFixed(0)}%</span></div>
              <div class="rate-row"><span style="color:#9B59B6">稀</span><span>${(pools.premium.rates.sr * 100).toFixed(0)}%</span></div>
              <div class="rate-row"><span style="color:#4A90D9">珍</span><span>${(pools.premium.rates.rare * 100).toFixed(0)}%</span></div>
              <div class="rate-row"><span style="color:#8B8B8B">普</span><span>${(pools.premium.rates.common * 100).toFixed(0)}%</span></div>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  doGacha(poolId) {
    const pool = GameData.GACHA[poolId];
    if (!pool) return;

    if (!Engine.canAfford(pool.cost)) {
      const costType = pool.cost.gold ? '金幣' : '小判';
      this.showToast(`${costType}不足！`, 'error');
      return;
    }

    const results = Engine.performGacha(poolId);
    if (!results || results.length === 0) return;

    this.updateResourceBar();
    this.showGachaResults(results);
  },

  showGachaResults(results) {
    const overlay = document.getElementById('gacha-overlay');
    const animContainer = document.getElementById('gacha-animation');
    overlay.style.display = 'flex';

    if (results.length === 1) {
      // 單抽
      const w = results[0];
      const template = Engine.getWarriorTemplate(w.templateId);
      const rarityData = Object.values(GameData.RARITY).find(r => r.id === w.rarity);

      animContainer.innerHTML = `
        <div class="gacha-reveal">
          <div class="gacha-card-large card-rarity-${w.rarity}" style="border-color:${rarityData?.color}">
            <div class="card-sprite" style="background:${template?.bgColor || '#666'};font-size:5rem;padding:1rem;border-radius:8px">${template?.sprite || '🐱'}</div>
            <div class="card-name" style="font-size:1.3rem;margin-top:0.5rem;color:${rarityData?.color}">${w.name}</div>
            <div class="card-title" style="font-size:0.9rem">${template?.title || ''}</div>
            <div style="font-size:0.8rem;color:var(--color-text-dim);margin-top:0.3rem">${rarityData?.name} | Cost ${w.cost}</div>
          </div>
          <button class="btn btn-primary mt-2" onclick="UI.closeGacha()" style="margin-top:1.5rem">確認</button>
        </div>`;
    } else {
      // 十連
      let cardsHTML = results.map(w => {
        const template = Engine.getWarriorTemplate(w.templateId);
        const rarityData = Object.values(GameData.RARITY).find(r => r.id === w.rarity);
        return `
          <div class="card card-rarity-${w.rarity}" style="padding:0.3rem">
            <div class="card-sprite" style="background:${template?.bgColor || '#666'};font-size:1.5rem">${template?.sprite || '🐱'}</div>
            <div class="card-name" style="font-size:0.6rem">${w.name}</div>
            <div style="font-size:0.5rem;color:${rarityData?.color}">${rarityData?.name}</div>
          </div>`;
      }).join('');

      animContainer.innerHTML = `
        <div class="gacha-reveal">
          <h2 style="color:var(--color-gold);font-family:var(--font-main);margin-bottom:1rem">十連召喚結果</h2>
          <div class="gacha-multi-results">${cardsHTML}</div>
          <button class="btn btn-primary" onclick="UI.closeGacha()" style="margin-top:1rem">確認</button>
        </div>`;
    }
  },

  closeGacha() {
    document.getElementById('gacha-overlay').style.display = 'none';
    this.renderScene('gacha');
  },

  // =============== BASE ===============
  renderBase(container) {
    const totalSlots = 16;
    const buildings = Engine.state.buildings;

    let slotsHTML = '';
    for (let i = 0; i < totalSlots; i++) {
      const built = buildings[i];
      if (built) {
        const def = GameData.BUILDINGS.find(b => b.id === built.buildingId);
        slotsHTML += `
          <div class="base-slot built" onclick="UI.showBuildingDetail(${i})">
            <span class="base-slot-icon">${def?.icon || '?'}</span>
            <span class="base-slot-name">${def?.name || '?'}</span>
            <span class="base-slot-level">Lv.${built.level}</span>
          </div>`;
      } else {
        slotsHTML += `
          <div class="base-slot" onclick="UI.showBuildMenu(${i})">
            <span class="base-slot-empty">+</span>
          </div>`;
      }
    }

    // 建築效果摘要
    const goldIncome = Engine.getBuildingBonus('goldIncome');
    const foodIncome = Engine.getBuildingBonus('foodIncome');
    const kobanIncome = Engine.getBuildingBonus('kobanIncome');

    container.innerHTML = `
      <div class="section-header">
        <h3 class="section-title">里（領地建設）</h3>
      </div>
      <div style="font-size:0.75rem;color:var(--color-text-dim);margin-bottom:0.5rem">
        每分鐘收入 — 💰 +${goldIncome} | 🍚 +${foodIncome} | 🪙 +${kobanIncome}
      </div>
      <div class="base-grid">${slotsHTML}</div>
    `;
  },

  showBuildMenu(slotIndex) {
    let menuHTML = '';
    const categories = { core: '核心', military: '軍事', economy: '經濟', special: '特殊', support: '輔助' };

    Object.entries(categories).forEach(([catId, catName]) => {
      const buildings = GameData.BUILDINGS.filter(b => b.category === catId);
      if (buildings.length === 0) return;
      menuHTML += `<h4 style="color:var(--color-gold);margin:0.5rem 0 0.3rem;font-size:0.85rem">${catName}</h4>`;
      buildings.forEach(b => {
        menuHTML += `
          <div class="skill-item" style="cursor:pointer" onclick="UI.buildAt(${slotIndex}, '${b.id}')">
            <div class="skill-icon">${b.icon}</div>
            <div class="skill-info">
              <div class="skill-name">${b.name}</div>
              <div class="skill-desc">${b.desc}</div>
            </div>
            <span class="skill-type">💰 ${b.cost[0]}</span>
          </div>`;
      });
    });

    this.showModal('建設選單', menuHTML);
  },

  buildAt(slotIndex, buildingId) {
    const result = Engine.buildOrUpgrade(slotIndex, buildingId);
    if (result.success) {
      this.showToast(result.msg, 'success');
      this.closeModal();
      this.renderScene('base');
      this.updateResourceBar();
    } else {
      this.showToast(result.msg, 'error');
    }
  },

  showBuildingDetail(slotIndex) {
    const built = Engine.state.buildings[slotIndex];
    if (!built) return;
    const def = GameData.BUILDINGS.find(b => b.id === built.buildingId);
    if (!def) return;

    const isMaxLevel = built.level >= def.maxLevel;
    const upgradeCost = isMaxLevel ? '-' : def.cost[built.level];

    const html = `
      <div style="text-align:center;margin-bottom:1rem">
        <span style="font-size:3rem">${def.icon}</span>
        <h3 style="color:var(--color-gold);font-family:var(--font-main)">${def.name} Lv.${built.level}</h3>
        <p style="font-size:0.8rem;color:var(--color-text-dim)">${def.desc}</p>
      </div>
      <div style="font-size:0.8rem">
        <div>等級: ${built.level} / ${def.maxLevel}</div>
        <div>升級費用: ${isMaxLevel ? '已達最高等級' : '💰 ' + upgradeCost}</div>
      </div>
    `;

    const footer = isMaxLevel
      ? '<span style="color:var(--color-gold);font-size:0.8rem">已達最高等級</span>'
      : `<button class="btn btn-primary btn-small" onclick="UI.upgradeBuilding(${slotIndex})">升級</button>
         <button class="btn btn-danger btn-small" onclick="UI.demolishBuilding(${slotIndex})">拆除</button>`;

    this.showModal(def.name, html, footer);
  },

  upgradeBuilding(slotIndex) {
    const built = Engine.state.buildings[slotIndex];
    if (!built) return;
    const result = Engine.buildOrUpgrade(slotIndex, built.buildingId);
    if (result.success) {
      this.showToast(result.msg, 'success');
      this.closeModal();
      this.renderScene('base');
      this.updateResourceBar();
    } else {
      this.showToast(result.msg, 'error');
    }
  },

  demolishBuilding(slotIndex) {
    delete Engine.state.buildings[slotIndex];
    Engine.save();
    this.showToast('建築已拆除', 'info');
    this.closeModal();
    this.renderScene('base');
  },

  // =============== ARENA ===============
  renderArena(container) {
    const rank = Engine.getArenaRank();
    const nextRank = Engine.getNextArenaRank();
    const points = Engine.state.player.arenaPoints;
    const record = Engine.state.arenaRecord;

    const progressPercent = nextRank
      ? ((points - rank.minPoints) / (nextRank.minPoints - rank.minPoints)) * 100
      : 100;

    // 生成對手
    const difficulty = Math.floor(points / 200) + 1;
    const opponents = [
      { name: '野良貓軍團', power: difficulty * 100 + Math.floor(Math.random() * 50), level: difficulty },
      { name: '黑貓忍者隊', power: difficulty * 120 + Math.floor(Math.random() * 80), level: difficulty + 1 },
      { name: '白虎武將團', power: difficulty * 150 + Math.floor(Math.random() * 100), level: difficulty + 2 }
    ];

    let opponentsHTML = opponents.map((opp, idx) => `
      <div class="arena-opponent">
        <span style="font-size:2rem">😼</span>
        <div class="arena-opp-info">
          <div class="arena-opp-name">${opp.name}</div>
          <div class="arena-opp-power">戰力: ${opp.power} | 難度: ${'★'.repeat(opp.level)}</div>
        </div>
        <button class="btn btn-small btn-primary" onclick="UI.startArenaBattle(${opp.level})">挑戰</button>
      </div>`
    ).join('');

    container.innerHTML = `
      <div class="arena-header">
        <div class="arena-rank-name">${rank.name}</div>
        <div class="arena-points">積分: ${points} ${nextRank ? `| 下一段: ${nextRank.name} (${nextRank.minPoints})` : '| 最高段位！'}</div>
        <div class="arena-progress"><div class="arena-progress-fill" style="width:${Math.min(progressPercent, 100)}%"></div></div>
        <div style="font-size:0.75rem;color:var(--color-text-dim);margin-top:0.3rem">
          戰績: ${record.wins}勝 ${record.losses}敗 | 連勝: ${record.streak}
        </div>
      </div>

      <div class="section-header">
        <h3 class="section-title">對手列表</h3>
        <span class="text-dim" style="font-size:0.75rem">消耗體力: 5</span>
      </div>
      <div class="arena-opponents">${opponentsHTML}</div>
    `;
  },

  startArenaBattle(difficulty) {
    if (!Engine.useStamina(5)) {
      this.showToast('體力不足！', 'error');
      return;
    }

    const team = Engine.getTeam().filter(w => w !== null);
    if (team.length === 0) {
      this.showToast('請先編組隊伍！', 'error');
      Engine.recoverStamina(5);
      return;
    }

    const enemyTeam = Engine.generateArenaOpponent(difficulty);
    const formationId = Engine.state.player.formation;
    const formation = GameData.FORMATIONS.find(f => f.id === formationId) || GameData.FORMATIONS[0];

    BattleSystem.initBattle({
      playerTeam: team,
      enemyTeam: enemyTeam,
      formation: formation,
      type: 'arena'
    });

    this.showBattleScreen();
  },

  // =============== CODEX ===============
  renderCodex(container) {
    const owned = Engine.state.codex;
    const total = GameData.CAT_WARRIORS.length;
    const percent = Math.floor((owned.length / total) * 100);

    const rarityGroups = {
      ur: { name: '極', warriors: GameData.CAT_WARRIORS.filter(c => c.rarity === 'ur') },
      sr: { name: '稀', warriors: GameData.CAT_WARRIORS.filter(c => c.rarity === 'sr') },
      rare: { name: '珍', warriors: GameData.CAT_WARRIORS.filter(c => c.rarity === 'rare') },
      common: { name: '普', warriors: GameData.CAT_WARRIORS.filter(c => c.rarity === 'common') }
    };

    let cardsHTML = '';
    Object.entries(rarityGroups).forEach(([rarity, group]) => {
      cardsHTML += `<h4 style="color:${Object.values(GameData.RARITY).find(r => r.id === rarity)?.color};margin:0.5rem 0 0.3rem;font-family:var(--font-main);grid-column:1/-1">${group.name}（${group.warriors.filter(w => owned.includes(w.id)).length}/${group.warriors.length}）</h4>`;
      group.warriors.forEach(w => {
        const unlocked = owned.includes(w.id);
        cardsHTML += `
          <div class="card card-rarity-${w.rarity} ${unlocked ? 'codex-card unlocked' : 'codex-card'}" onclick="${unlocked ? `UI.showCodexDetail('${w.id}')` : ''}">
            <div class="card-sprite" style="background:${unlocked ? w.bgColor : '#333'}">${unlocked ? w.sprite : '❓'}</div>
            <div class="card-name">${unlocked ? w.name : '？？？'}</div>
            <div class="card-title">${unlocked ? w.title : '未獲得'}</div>
          </div>`;
      });
    });

    container.innerHTML = `
      <div class="section-header">
        <h3 class="section-title">貓武鑑</h3>
      </div>
      <div class="codex-progress">
        圖鑑完成度: ${owned.length} / ${total} (${percent}%)
        <div style="width:100%;height:8px;background:var(--color-bg-light);border-radius:4px;margin-top:0.3rem;overflow:hidden">
          <div style="height:100%;width:${percent}%;background:linear-gradient(90deg,var(--color-gold-dark),var(--color-gold));border-radius:4px"></div>
        </div>
      </div>
      <div class="card-grid">${cardsHTML}</div>
    `;
  },

  showCodexDetail(templateId) {
    const template = GameData.CAT_WARRIORS.find(c => c.id === templateId);
    if (!template) return;
    const rarityData = Object.values(GameData.RARITY).find(r => r.id === template.rarity);
    const troopType = Object.values(GameData.TROOP_TYPES).find(t => t.id === template.troop);

    const html = `
      <div class="char-detail">
        <div class="char-detail-header">
          <div class="char-detail-sprite" style="background:${template.bgColor}">${template.sprite}</div>
          <div class="char-detail-info">
            <div class="char-detail-name">${template.name}</div>
            <div class="char-detail-title" style="color:${rarityData?.color}">${rarityData?.name} | ${template.title}</div>
            <div class="char-detail-clan">${template.clan} | Cost: ${template.cost}</div>
            <div style="font-size:0.75rem">兵種: ${troopType?.icon} ${troopType?.name}</div>
          </div>
        </div>
        <div class="char-detail-desc">${template.desc}</div>
        <h4 style="color:var(--color-gold);font-size:0.85rem;margin-bottom:0.3rem">基礎屬性</h4>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.2rem;font-size:0.8rem">
          <div>攻: ${template.baseStats.atk}</div>
          <div>防: ${template.baseStats.def}</div>
          <div>速: ${template.baseStats.spd}</div>
          <div>德: ${template.baseStats.int}</div>
          <div>策: ${template.baseStats.str}</div>
        </div>
      </div>`;

    this.showModal(template.name, html);
  },

  // =============== BATTLE SCREEN ===============
  showBattleScreen() {
    document.getElementById('main-screen').classList.remove('active');
    document.getElementById('battle-screen').classList.add('active');
    this.renderBattleUnits();
    this.updateBattleUI();
  },

  hideBattleScreen() {
    document.getElementById('battle-screen').classList.remove('active');
    document.getElementById('main-screen').classList.add('active');
    this.updateResourceBar();
    this.renderScene(this.currentScene);
  },

  renderBattleUnits() {
    const bs = BattleSystem.battleState;
    if (!bs) return;

    // 戰場資訊
    document.getElementById('battle-region-name').textContent = bs.region ? bs.region.name : '貓場所';
    document.getElementById('battle-weather').textContent = `${bs.weather.icon} ${bs.weather.name}`;
    document.getElementById('player-formation').textContent = `陣型: ${bs.playerFormation.icon} ${bs.playerFormation.name}`;
    document.getElementById('enemy-formation').textContent = `陣型: ${bs.enemyFormation.icon} ${bs.enemyFormation.name}`;

    this.renderBattleTeam('player-units', bs.playerTeam);
    this.renderBattleTeam('enemy-units', bs.enemyTeam);
  },

  renderBattleTeam(containerId, team) {
    const container = document.getElementById(containerId);
    container.innerHTML = team.filter(u => u).map(unit => {
      const hpPercent = (unit.currentHp / unit.maxHp) * 100;
      const hpClass = hpPercent < 25 ? 'hp-low' : hpPercent < 50 ? 'hp-mid' : '';
      return `
        <div class="battle-unit ${unit.isAlive ? '' : 'defeated'}" id="unit-${unit.uid}">
          <div class="battle-unit-sprite">${unit.sprite}</div>
          <div class="battle-unit-name">${unit.name}</div>
          <div class="battle-unit-hp-bar">
            <div class="battle-unit-hp-fill ${hpClass}" style="width:${hpPercent}%"></div>
          </div>
          <div style="font-size:0.5rem;color:var(--color-text-dim)">${unit.currentHp}/${unit.maxHp}</div>
        </div>`;
    }).join('');
  },

  updateBattleUI() {
    const bs = BattleSystem.battleState;
    if (!bs) return;

    document.getElementById('battle-turn').textContent = bs.turn;
    this.renderBattleTeam('player-units', bs.playerTeam);
    this.renderBattleTeam('enemy-units', bs.enemyTeam);

    // 戰鬥日誌
    const logContainer = document.getElementById('battle-log');
    logContainer.innerHTML = bs.log.map(msg =>
      `<div class="battle-log-entry">${msg}</div>`
    ).join('');
    logContainer.scrollTop = logContainer.scrollHeight;

    // 奧義按鈕狀態
    const ougiBtn = document.getElementById('btn-battle-ougi');
    if (bs.ougiGauge >= bs.maxOugiGauge) {
      ougiBtn.classList.remove('btn-disabled');
      ougiBtn.textContent = `奧義 (Ready!)`;
    } else {
      ougiBtn.textContent = `奧義 (${bs.ougiGauge}/${bs.maxOugiGauge})`;
    }

    // 戰鬥結束
    if (bs.phase === 'ended') {
      const resultText = bs.result === 'win' ? '勝利！' : bs.result === 'lose' ? '敗北...' : bs.result === 'retreat' ? '撤退' : '平手';
      const resultColor = bs.result === 'win' ? 'var(--color-gold)' : 'var(--color-red)';

      const rewards = bs.region && bs.result === 'win'
        ? `<div style="margin-top:0.5rem;font-size:0.85rem">獎勵: 💰 ${bs.region.rewards.gold} | ⭐ ${bs.region.rewards.exp} EXP</div>`
        : '';

      this.showModal('戰鬥結果', `
        <div style="text-align:center;padding:1rem">
          <h2 style="color:${resultColor};font-family:var(--font-main);font-size:2rem">${resultText}</h2>
          <div style="font-size:0.85rem;color:var(--color-text-dim);margin-top:0.5rem">回合數: ${bs.turn}</div>
          ${rewards}
        </div>
      `, `<button class="btn btn-primary" onclick="UI.closeModal();UI.hideBattleScreen()">返回</button>`);
    }
  },

  // =============== MODAL ===============
  showModal(title, bodyHTML, footerHTML) {
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-body').innerHTML = bodyHTML;
    document.getElementById('modal-footer').innerHTML = footerHTML || '';
    document.getElementById('modal-overlay').classList.add('active');
  },

  closeModal() {
    document.getElementById('modal-overlay').classList.remove('active');
  },

  // =============== TOAST ===============
  showToast(message, type) {
    type = type || 'info';
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => { toast.remove(); }, 3000);
  },

  // =============== HELPERS ===============
  formatNumber(n) {
    if (n >= 10000) return (n / 10000).toFixed(1) + '萬';
    if (n >= 1000) return (n / 1000).toFixed(1) + 'k';
    return n.toString();
  },

  getTroopIcon(troopId) {
    const t = Object.values(GameData.TROOP_TYPES).find(t => t.id === troopId);
    return t ? t.icon : '';
  },

  getElementColor(element) {
    const colors = { fire: '#E74C3C', earth: '#8B4513', wind: '#2ECC71', water: '#3498DB', void: '#9B59B6' };
    return colors[element] || '#666';
  },

  getElementIcon(element) {
    const icons = { fire: '🔥', earth: '🛡️', wind: '💨', water: '💧', void: '✨' };
    return icons[element] || '?';
  }
};
