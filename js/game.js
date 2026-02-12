// ============================================================
// 信喵之野望 - 主入口
// Game initialization, event binding, startup
// ============================================================

const Game = {
  init() {
    this.simulateLoading();
  },

  // ---- 模擬載入 ----
  simulateLoading() {
    const loadingBar = document.getElementById('loading-bar');
    const loadingText = document.getElementById('loading-text');
    const btnStart = document.getElementById('btn-start');

    const steps = [
      { progress: 15, text: '載入貓武將資料...' },
      { progress: 35, text: '準備戰場...' },
      { progress: 55, text: '初始化貓場所...' },
      { progress: 75, text: '部署忍者貓...' },
      { progress: 90, text: '餵食戰國喵...' },
      { progress: 100, text: '準備完成！' }
    ];

    let i = 0;
    const interval = setInterval(() => {
      if (i >= steps.length) {
        clearInterval(interval);
        btnStart.style.display = 'inline-block';
        btnStart.addEventListener('click', () => this.onStartClick());
        return;
      }
      loadingBar.style.width = steps[i].progress + '%';
      loadingText.textContent = steps[i].text;
      i++;
    }, 400);
  },

  onStartClick() {
    if (Engine.hasSave()) {
      // 有存檔：直接進入
      Engine.init();
      this.enterGame();
    } else {
      // 新遊戲：詢問名字
      this.showNameInput();
    }
  },

  showNameInput() {
    const loadingContent = document.querySelector('.loading-content');
    loadingContent.innerHTML = `
      <div class="game-logo">
        <h1 class="logo-text">信喵之野望</h1>
        <p class="logo-sub">~ 創建你的大名 ~</p>
      </div>
      <div style="margin-top:2rem">
        <input type="text" id="name-input" placeholder="輸入大名名稱" maxlength="8"
          style="
            width:80%;max-width:250px;padding:0.8rem;text-align:center;
            background:var(--color-bg-panel);border:2px solid var(--color-border-gold);
            color:var(--color-gold);font-family:var(--font-main);font-size:1.2rem;
            border-radius:4px;outline:none;
          ">
        <br>
        <button class="btn btn-primary btn-large" id="btn-confirm-name" style="margin-top:1.5rem;letter-spacing:0.1em">
          天下布武！
        </button>
      </div>
    `;

    document.getElementById('btn-confirm-name').addEventListener('click', () => {
      const name = document.getElementById('name-input').value.trim() || '新米大名';
      Engine.newGame(name);
      this.enterGame();
    });

    document.getElementById('name-input').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        document.getElementById('btn-confirm-name').click();
      }
    });
  },

  enterGame() {
    // 隱藏載入畫面
    document.getElementById('loading-screen').classList.remove('active');
    document.getElementById('main-screen').classList.add('active');

    // 更新UI
    UI.updateResourceBar();
    UI.switchScene('home');

    // 綁定事件
    this.bindEvents();

    UI.showToast(`歡迎，${Engine.state.player.name}！`, 'gold');
  },

  bindEvents() {
    // 底部導航
    document.querySelectorAll('.nav-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const scene = btn.dataset.scene;
        if (scene) UI.switchScene(scene);
      });
    });

    // 模態框關閉
    document.getElementById('modal-close').addEventListener('click', () => UI.closeModal());
    document.getElementById('modal-overlay').addEventListener('click', (e) => {
      if (e.target === document.getElementById('modal-overlay')) UI.closeModal();
    });

    // 戰鬥按鈕
    document.getElementById('btn-battle-auto').addEventListener('click', () => {
      if (BattleSystem.isAutoMode) {
        BattleSystem.stopAutoMode();
        document.getElementById('btn-battle-auto').textContent = '自動戰鬥';
      } else {
        BattleSystem.startAutoMode();
        document.getElementById('btn-battle-auto').textContent = '停止自動';
      }
    });

    document.getElementById('btn-battle-skill').addEventListener('click', () => {
      if (!BattleSystem.battleState || BattleSystem.battleState.phase === 'ended') return;
      BattleSystem.executeTurn();
    });

    document.getElementById('btn-battle-ougi').addEventListener('click', () => {
      if (!BattleSystem.battleState || BattleSystem.battleState.phase === 'ended') return;
      this.showOugiMenu();
    });

    document.getElementById('btn-battle-retreat').addEventListener('click', () => {
      BattleSystem.retreat();
    });

    // 鍵盤快捷鍵
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') UI.closeModal();
    });
  },

  showOugiMenu() {
    const bs = BattleSystem.battleState;
    if (!bs || bs.ougiGauge < bs.maxOugiGauge) {
      UI.showToast('奧義槽未滿！', 'error');
      return;
    }

    let ougiHTML = GameData.OUGI.map(o => `
      <div class="skill-item" style="cursor:pointer" onclick="Game.useOugi('${o.id}')">
        <div class="skill-icon" style="background:${UI.getElementColor(o.element)};font-size:1.5rem">${o.icon}</div>
        <div class="skill-info">
          <div class="skill-name">${o.name}</div>
          <div class="skill-desc">${o.desc}</div>
        </div>
      </div>`
    ).join('');

    UI.showModal('五輪奧義', ougiHTML);
  },

  useOugi(ougiId) {
    UI.closeModal();
    BattleSystem.executeOugi(ougiId);
    if (BattleSystem.battleState.phase !== 'ended') {
      BattleSystem.executeTurn();
    }
  }
};

// ---- 啟動遊戲 ----
document.addEventListener('DOMContentLoaded', () => {
  Game.init();
});
