// ============================================================
// 信喵之野望 - 遊戲資料庫
// Nobunyaga's Ambition - Game Data
// ============================================================

const GameData = {
  // ---- 稀有度定義 ----
  RARITY: {
    COMMON: { id: 'common', name: '普', color: '#8B8B8B', star: 1, statMultiplier: 1.0 },
    RARE: { id: 'rare', name: '珍', color: '#4A90D9', star: 2, statMultiplier: 1.3 },
    SUPER_RARE: { id: 'sr', name: '稀', color: '#9B59B6', star: 3, statMultiplier: 1.6 },
    ULTRA_RARE: { id: 'ur', name: '極', color: '#F39C12', star: 4, statMultiplier: 2.0 }
  },

  // ---- 兵種定義（三角剋制：足輕 > 騎馬 > 鐵砲 > 足輕）----
  TROOP_TYPES: {
    ASHIGARU: { id: 'ashigaru', name: '足輕', icon: '🗡️', strong: 'cavalry', weak: 'gunner' },
    CAVALRY: { id: 'cavalry', name: '騎馬', icon: '🐴', strong: 'gunner', weak: 'ashigaru' },
    GUNNER: { id: 'gunner', name: '鐵砲', icon: '🔫', strong: 'ashigaru', weak: 'cavalry' }
  },

  // ---- 五大屬性 ----
  ATTRIBUTES: {
    ATK: { id: 'atk', name: '攻（火）', element: '火', icon: '🔥', color: '#E74C3C' },
    DEF: { id: 'def', name: '防（地）', element: '地', icon: '🛡️', color: '#8B4513' },
    SPD: { id: 'spd', name: '速（風）', element: '風', icon: '💨', color: '#2ECC71' },
    INT: { id: 'int', name: '德（水）', element: '水', icon: '💧', color: '#3498DB' },
    STR: { id: 'str', name: '策（空）', element: '空', icon: '✨', color: '#9B59B6' }
  },

  // ---- 陣型定義 ----
  FORMATIONS: [
    { id: 'crane', name: '鶴翼之陣', desc: '全體攻擊力+10%', bonus: { atk: 0.10 }, icon: '🦅' },
    { id: 'fish', name: '魚鱗之陣', desc: '前排攻擊力+20%', bonus: { atk: 0.20, position: 'front' }, icon: '🐟' },
    { id: 'crescent', name: '偃月之陣', desc: '防禦力+15%', bonus: { def: 0.15 }, icon: '🌙' },
    { id: 'diamond', name: '方圓之陣', desc: '全體防禦+20%', bonus: { def: 0.20 }, icon: '💎' },
    { id: 'charge', name: '鋒矢之陣', desc: '速度+15%，攻擊+5%', bonus: { spd: 0.15, atk: 0.05 }, icon: '➡️' },
    { id: 'siege', name: '雁行之陣', desc: '鐵砲攻擊+20%', bonus: { atk: 0.20, troop: 'gunner' }, icon: '🦆' },
    { id: 'ambush', name: '長蛇之陣', desc: '奇襲成功率+30%', bonus: { ambush: 0.30 }, icon: '🐍' },
    { id: 'turtle', name: '車懸之陣', desc: '反擊傷害+25%', bonus: { counter: 0.25 }, icon: '🔄' },
    { id: 'wing', name: '衡軛之陣', desc: '騎馬攻擊+20%', bonus: { atk: 0.20, troop: 'cavalry' }, icon: '⚔️' },
    { id: 'guard', name: '備之陣', desc: '總大將防禦+30%', bonus: { def: 0.30, position: 'leader' }, icon: '🏯' }
  ],

  // ---- 技能定義 ----
  SKILLS: [
    // 攻擊系技能
    { id: 'slash', name: '猛爪斬', type: 'active', element: 'fire', power: 150, cost: 3, desc: '對單體造成150%攻擊傷害', reqAtk: 5 },
    { id: 'flame_claw', name: '烈火爪', type: 'active', element: 'fire', power: 200, cost: 5, desc: '對單體造成200%火屬性傷害', reqAtk: 10 },
    { id: 'war_cry', name: '戰吼', type: 'active', element: 'fire', power: 120, cost: 4, desc: '對全體造成120%傷害', reqAtk: 8, aoe: true },
    { id: 'frenzy', name: '狂亂', type: 'passive', element: 'fire', desc: 'HP低於30%時攻擊力+50%', reqAtk: 12, trigger: 'low_hp', bonus: { atk: 0.5 } },
    // 防禦系技能
    { id: 'iron_wall', name: '鐵壁', type: 'passive', element: 'earth', desc: '防禦力永久+20%', reqDef: 5, bonus: { def: 0.2 } },
    { id: 'shield_bash', name: '盾擊', type: 'active', element: 'earth', power: 100, cost: 2, desc: '造成100%傷害並降低對手攻擊', reqDef: 8, debuff: { atk: -0.15 } },
    { id: 'fortify', name: '堅守', type: 'active', element: 'earth', power: 0, cost: 3, desc: '全隊防禦+30%持續2回合', reqDef: 10, buff: { def: 0.3, duration: 2 }, aoe: true },
    { id: 'last_stand', name: '死守', type: 'passive', element: 'earth', desc: '致命傷害時有30%機率存活1HP', reqDef: 15, trigger: 'fatal', chance: 0.3 },
    // 速度系技能
    { id: 'quick_step', name: '疾風步', type: 'passive', element: 'wind', desc: '速度+15%', reqSpd: 5, bonus: { spd: 0.15 } },
    { id: 'double_strike', name: '二連擊', type: 'active', element: 'wind', power: 80, cost: 4, desc: '連續攻擊2次各80%傷害', reqSpd: 10, hits: 2 },
    { id: 'evasion', name: '迴避', type: 'passive', element: 'wind', desc: '15%機率閃避攻擊', reqSpd: 8, trigger: 'attacked', chance: 0.15 },
    { id: 'blitz', name: '電光石火', type: 'active', element: 'wind', power: 250, cost: 6, desc: '先制攻擊造成250%傷害', reqSpd: 15, priority: true },
    // 德系技能
    { id: 'heal', name: '治癒', type: 'active', element: 'water', power: 0, cost: 3, desc: '回復單體30%HP', reqInt: 5, heal: 0.3 },
    { id: 'inspire', name: '鼓舞', type: 'active', element: 'water', power: 0, cost: 4, desc: '全隊攻擊+20%持續3回合', reqInt: 10, buff: { atk: 0.2, duration: 3 }, aoe: true },
    { id: 'purify', name: '淨化', type: 'active', element: 'water', power: 0, cost: 2, desc: '解除單體全部負面狀態', reqInt: 8, cleanse: true },
    { id: 'blessing', name: '祝福', type: 'passive', element: 'water', desc: '每回合回復5%HP', reqInt: 12, trigger: 'turn_start', heal: 0.05 },
    // 策系技能
    { id: 'tactics', name: '軍略', type: 'passive', element: 'void', desc: '陣型加成效果+25%', reqStr: 5, bonus: { formation: 0.25 } },
    { id: 'weaken', name: '弱體化', type: 'active', element: 'void', power: 0, cost: 3, desc: '降低敵方全體防禦15%', reqStr: 8, debuff: { def: -0.15 }, aoe: true },
    { id: 'predict', name: '看破', type: 'passive', element: 'void', desc: '20%機率使敵技能無效', reqStr: 12, trigger: 'enemy_skill', chance: 0.2 },
    { id: 'ambush_skill', name: '伏兵', type: 'active', element: 'void', power: 180, cost: 5, desc: '奇襲攻擊造成180%傷害，無視防禦30%', reqStr: 15, ignoreDefRate: 0.3 }
  ],

  // ---- 五輪奧義 ----
  OUGI: [
    { id: 'ougi_fire', name: '火輪・天照', element: 'fire', power: 300, desc: '火焰覆蓋全場造成300%傷害', aoe: true, icon: '🔥' },
    { id: 'ougi_earth', name: '地輪・不動', element: 'earth', power: 0, desc: '全隊獲得無敵1回合', shield: true, duration: 1, icon: '🛡️' },
    { id: 'ougi_wind', name: '風輪・神速', element: 'wind', power: 200, desc: '全體連續攻擊3次各200%傷害', hits: 3, aoe: true, icon: '💨' },
    { id: 'ougi_water', name: '水輪・慈悲', element: 'water', power: 0, desc: '全隊回復80%HP', heal: 0.8, aoe: true, icon: '💧' },
    { id: 'ougi_void', name: '空輪・無常', element: 'void', power: 400, desc: '對單體造成400%真實傷害', trueDamage: true, icon: '✨' }
  ],

  // ---- 建築物定義 ----
  BUILDINGS: [
    { id: 'castle', name: '天守閣', desc: '主城，提升全體武將基礎屬性', maxLevel: 10, cost: [100, 200, 400, 800, 1600, 3200, 6400, 12800, 25600, 51200], effect: { allStats: 0.02 }, icon: '🏯', category: 'core' },
    { id: 'dojo', name: '武道場', desc: '提升武將經驗獲取速度', maxLevel: 10, cost: [80, 160, 320, 640, 1280, 2560, 5120, 10240, 20480, 40960], effect: { expBonus: 0.1 }, icon: '⚔️', category: 'military' },
    { id: 'stable', name: '馬廄', desc: '強化騎馬兵種', maxLevel: 10, cost: [80, 160, 320, 640, 1280, 2560, 5120, 10240, 20480, 40960], effect: { cavalryBonus: 0.05 }, icon: '🐴', category: 'military' },
    { id: 'smithy', name: '鍛冶屋', desc: '強化足輕兵種', maxLevel: 10, cost: [80, 160, 320, 640, 1280, 2560, 5120, 10240, 20480, 40960], effect: { ashigaruBonus: 0.05 }, icon: '🔨', category: 'military' },
    { id: 'gunsmith', name: '鐵砲鍛冶', desc: '強化鐵砲兵種', maxLevel: 10, cost: [80, 160, 320, 640, 1280, 2560, 5120, 10240, 20480, 40960], effect: { gunnerBonus: 0.05 }, icon: '💥', category: 'military' },
    { id: 'market', name: '市場', desc: '增加金幣產出', maxLevel: 10, cost: [60, 120, 240, 480, 960, 1920, 3840, 7680, 15360, 30720], effect: { goldIncome: 50 }, icon: '🏪', category: 'economy' },
    { id: 'farm', name: '田畑', desc: '增加糧食產出', maxLevel: 10, cost: [50, 100, 200, 400, 800, 1600, 3200, 6400, 12800, 25600], effect: { foodIncome: 50 }, icon: '🌾', category: 'economy' },
    { id: 'shrine', name: '神社', desc: '增加小判（課金幣）獲取', maxLevel: 5, cost: [200, 500, 1000, 2000, 5000], effect: { kobanIncome: 1 }, icon: '⛩️', category: 'special' },
    { id: 'inn', name: '茶屋', desc: '加速體力回復', maxLevel: 5, cost: [100, 250, 500, 1000, 2500], effect: { staminaRegen: 1 }, icon: '🍵', category: 'support' },
    { id: 'warehouse', name: '藏', desc: '增加資源儲存上限', maxLevel: 10, cost: [70, 140, 280, 560, 1120, 2240, 4480, 8960, 17920, 35840], effect: { storageBonus: 500 }, icon: '📦', category: 'economy' },
    { id: 'wall', name: '城壁', desc: '防禦戰時增加防禦力', maxLevel: 10, cost: [90, 180, 360, 720, 1440, 2880, 5760, 11520, 23040, 46080], effect: { wallDef: 0.05 }, icon: '🧱', category: 'military' },
    { id: 'tower', name: '物見櫓', desc: '偵查敵方情報', maxLevel: 5, cost: [150, 300, 600, 1200, 2400], effect: { scoutLevel: 1 }, icon: '🗼', category: 'military' }
  ],

  // ---- 貓武將資料（以歷史武將為原型）----
  CAT_WARRIORS: [
    // ---- 極（UR）級武將 ----
    {
      id: 'oda_nobunaga', name: '織田信喵', rarity: 'ur', cost: 4,
      title: '第六天魔王', clan: '織田家',
      baseStats: { atk: 90, def: 60, spd: 75, int: 80, str: 85 },
      troop: 'gunner', skills: ['flame_claw', 'war_cry', 'frenzy'],
      desc: '尾張的大傻貓，以革新戰法統一天下的野心家。',
      sprite: '😼', bgColor: '#C0392B'
    },
    {
      id: 'takeda_shingen', name: '武田喵玄', rarity: 'ur', cost: 4,
      title: '甲斐之虎', clan: '武田家',
      baseStats: { atk: 85, def: 80, spd: 70, int: 75, str: 90 },
      troop: 'cavalry', skills: ['war_cry', 'fortify', 'tactics'],
      desc: '風林火山的繼承者，甲斐最強的戰略貓。',
      sprite: '🐱', bgColor: '#8E44AD'
    },
    {
      id: 'uesugi_kenshin', name: '上杉喵信', rarity: 'ur', cost: 4,
      title: '越後之龍', clan: '上杉家',
      baseStats: { atk: 95, def: 65, spd: 80, int: 70, str: 75 },
      troop: 'cavalry', skills: ['blitz', 'double_strike', 'frenzy'],
      desc: '被稱為戰神的毘沙門天化身，武勇無雙。',
      sprite: '😺', bgColor: '#2980B9'
    },
    {
      id: 'tokugawa_ieyasu', name: '德喵家康', rarity: 'ur', cost: 4,
      title: '東照大權現', clan: '德川家',
      baseStats: { atk: 70, def: 90, spd: 65, int: 85, str: 95 },
      troop: 'ashigaru', skills: ['iron_wall', 'fortify', 'predict'],
      desc: '忍耐的化身，最終統一天下的忍耐貓。',
      sprite: '😸', bgColor: '#27AE60'
    },
    {
      id: 'date_masamune', name: '咪達政宗', rarity: 'ur', cost: 4,
      title: '獨眼龍', clan: '伊達家',
      baseStats: { atk: 88, def: 68, spd: 82, int: 78, str: 80 },
      troop: 'gunner', skills: ['flame_claw', 'double_strike', 'evasion'],
      desc: '奧州的獨眼龍，若早生二十年便能奪取天下。',
      sprite: '😾', bgColor: '#2C3E50'
    },
    // ---- 稀（SR）級武將 ----
    {
      id: 'toyotomi_hideyoshi', name: '喵臣秀吉', rarity: 'sr', cost: 3,
      title: '太閣', clan: '豐臣家',
      baseStats: { atk: 65, def: 55, spd: 75, int: 85, str: 80 },
      troop: 'ashigaru', skills: ['inspire', 'tactics', 'weaken'],
      desc: '從足輕爬到天下人的傳奇貓。',
      sprite: '🐱', bgColor: '#F1C40F'
    },
    {
      id: 'sanada_yukimura', name: '真田喵村', rarity: 'sr', cost: 3,
      title: '日本第一兵', clan: '真田家',
      baseStats: { atk: 85, def: 50, spd: 85, int: 55, str: 60 },
      troop: 'cavalry', skills: ['blitz', 'frenzy', 'double_strike'],
      desc: '被譽為日本第一勇士的真田幸村。',
      sprite: '😼', bgColor: '#E74C3C'
    },
    {
      id: 'honda_tadakatsu', name: '本多喵勝', rarity: 'sr', cost: 3,
      title: '戰國最強', clan: '德川家',
      baseStats: { atk: 88, def: 75, spd: 65, int: 45, str: 50 },
      troop: 'ashigaru', skills: ['slash', 'iron_wall', 'last_stand'],
      desc: '德川四天王之首，從未負傷的猛將。',
      sprite: '🐱', bgColor: '#34495E'
    },
    {
      id: 'shimazu_yoshihiro', name: '島津喵弘', rarity: 'sr', cost: 3,
      title: '鬼島津', clan: '島津家',
      baseStats: { atk: 82, def: 70, spd: 72, int: 55, str: 65 },
      troop: 'gunner', skills: ['flame_claw', 'war_cry', 'iron_wall'],
      desc: '讓朝鮮和明軍聞風喪膽的鬼島津。',
      sprite: '😾', bgColor: '#C0392B'
    },
    {
      id: 'akechi_mitsuhide', name: '明智喵秀', rarity: 'sr', cost: 3,
      title: '叛逆者', clan: '明智家',
      baseStats: { atk: 72, def: 55, spd: 78, int: 88, str: 82 },
      troop: 'ashigaru', skills: ['ambush_skill', 'predict', 'weaken'],
      desc: '本能寺之變的策劃者，才華洋溢的智將。',
      sprite: '🐱', bgColor: '#7F8C8D'
    },
    {
      id: 'mouri_motonari', name: '毛利喵就', rarity: 'sr', cost: 3,
      title: '謀神', clan: '毛利家',
      baseStats: { atk: 60, def: 65, spd: 60, int: 90, str: 92 },
      troop: 'ashigaru', skills: ['tactics', 'weaken', 'predict'],
      desc: '三支箭的教誨，中國地方的智謀之神。',
      sprite: '😸', bgColor: '#16A085'
    },
    {
      id: 'naoe_kanetsugu', name: '直江喵續', rarity: 'sr', cost: 3,
      title: '義之貓', clan: '上杉家',
      baseStats: { atk: 60, def: 60, spd: 65, int: 85, str: 78 },
      troop: 'ashigaru', skills: ['inspire', 'heal', 'purify'],
      desc: '頭戴「愛」字的義之武將。',
      sprite: '🐱', bgColor: '#2980B9'
    },
    // ---- 珍（R）級武將 ----
    {
      id: 'maeda_toshiie', name: '前田喵家', rarity: 'rare', cost: 2,
      title: '槍之又左', clan: '前田家',
      baseStats: { atk: 70, def: 60, spd: 65, int: 55, str: 55 },
      troop: 'ashigaru', skills: ['slash', 'iron_wall'],
      desc: '加賀百萬石之主，以長槍聞名。',
      sprite: '🐱', bgColor: '#D4AC0D'
    },
    {
      id: 'ii_naomasa', name: '井伊喵政', rarity: 'rare', cost: 2,
      title: '赤鬼', clan: '德川家',
      baseStats: { atk: 72, def: 55, spd: 70, int: 50, str: 48 },
      troop: 'cavalry', skills: ['slash', 'quick_step'],
      desc: '率領赤備軍團的猛將。',
      sprite: '😼', bgColor: '#E74C3C'
    },
    {
      id: 'kato_kiyomasa', name: '加藤喵正', rarity: 'rare', cost: 2,
      title: '虎之助', clan: '豐臣家',
      baseStats: { atk: 75, def: 65, spd: 55, int: 45, str: 45 },
      troop: 'ashigaru', skills: ['slash', 'iron_wall'],
      desc: '朝鮮之役的虎退治猛將。',
      sprite: '🐱', bgColor: '#2C3E50'
    },
    {
      id: 'fukushima_masanori', name: '福島喵則', rarity: 'rare', cost: 2,
      title: '猛將', clan: '豐臣家',
      baseStats: { atk: 78, def: 48, spd: 62, int: 40, str: 42 },
      troop: 'ashigaru', skills: ['slash', 'frenzy'],
      desc: '豐臣家的猛將，一番槍的男人。',
      sprite: '😼', bgColor: '#E67E22'
    },
    {
      id: 'kuroda_kanbei', name: '黑田喵兵衛', rarity: 'rare', cost: 2,
      title: '軍師', clan: '黑田家',
      baseStats: { atk: 50, def: 50, spd: 55, int: 78, str: 75 },
      troop: 'ashigaru', skills: ['tactics', 'weaken'],
      desc: '被秀吉畏懼才能的天才軍師。',
      sprite: '🐱', bgColor: '#2C3E50'
    },
    {
      id: 'takenaka_hanbei', name: '竹中喵兵衛', rarity: 'rare', cost: 2,
      title: '今孔明', clan: '豐臣家',
      baseStats: { atk: 45, def: 45, spd: 60, int: 80, str: 72 },
      troop: 'ashigaru', skills: ['heal', 'tactics'],
      desc: '以少數兵力攻取稻葉山城的天才。',
      sprite: '😸', bgColor: '#1ABC9C'
    },
    {
      id: 'hattori_hanzo', name: '服部喵藏', rarity: 'rare', cost: 2,
      title: '鬼半藏', clan: '德川家',
      baseStats: { atk: 65, def: 40, spd: 85, int: 60, str: 55 },
      troop: 'ashigaru', skills: ['evasion', 'ambush_skill'],
      desc: '德川家最強的忍者貓。',
      sprite: '🐱', bgColor: '#2C3E50'
    },
    {
      id: 'ono_no_oichi', name: '阿市喵', rarity: 'rare', cost: 2,
      title: '戰國美女', clan: '織田家',
      baseStats: { atk: 40, def: 50, spd: 60, int: 75, str: 65 },
      troop: 'ashigaru', skills: ['heal', 'inspire'],
      desc: '織田信長之妹，戰國最美的女貓。',
      sprite: '😺', bgColor: '#FF69B4'
    },
    // ---- 普（N）級武將 ----
    {
      id: 'ashigaru_cat1', name: '足輕喵太郎', rarity: 'common', cost: 1,
      title: '足輕', clan: '浪人',
      baseStats: { atk: 45, def: 40, spd: 40, int: 30, str: 30 },
      troop: 'ashigaru', skills: ['slash'],
      desc: '普通的足輕貓兵。',
      sprite: '🐱', bgColor: '#95A5A6'
    },
    {
      id: 'cavalry_cat1', name: '騎馬喵次郎', rarity: 'common', cost: 1,
      title: '騎兵', clan: '浪人',
      baseStats: { atk: 50, def: 35, spd: 50, int: 25, str: 30 },
      troop: 'cavalry', skills: ['quick_step'],
      desc: '普通的騎馬貓兵。',
      sprite: '🐱', bgColor: '#BDC3C7'
    },
    {
      id: 'gunner_cat1', name: '鐵砲喵三郎', rarity: 'common', cost: 1,
      title: '砲兵', clan: '浪人',
      baseStats: { atk: 55, def: 30, spd: 35, int: 35, str: 35 },
      troop: 'gunner', skills: ['slash'],
      desc: '普通的鐵砲貓兵。',
      sprite: '🐱', bgColor: '#7F8C8D'
    },
    {
      id: 'ronin_cat1', name: '浪人喵之介', rarity: 'common', cost: 1,
      title: '浪人', clan: '浪人',
      baseStats: { atk: 48, def: 42, spd: 45, int: 35, str: 32 },
      troop: 'ashigaru', skills: ['slash'],
      desc: '四處流浪的野貓武士。',
      sprite: '😼', bgColor: '#A0522D'
    },
    {
      id: 'scout_cat1', name: '偵查喵四郎', rarity: 'common', cost: 1,
      title: '斥候', clan: '浪人',
      baseStats: { atk: 35, def: 30, spd: 60, int: 40, str: 38 },
      troop: 'ashigaru', skills: ['quick_step'],
      desc: '擅長偵查的忍者見習貓。',
      sprite: '🐱', bgColor: '#566573'
    },
    {
      id: 'healer_cat1', name: '藥師喵五郎', rarity: 'common', cost: 1,
      title: '藥師', clan: '浪人',
      baseStats: { atk: 30, def: 35, spd: 40, int: 55, str: 45 },
      troop: 'ashigaru', skills: ['heal'],
      desc: '懂得草藥知識的貓醫師。',
      sprite: '😸', bgColor: '#1E8449'
    },
    // ---- 新增極（UR）級武將 ----
    {
      id: 'imagawa_yoshimoto', name: '今川喵元', rarity: 'ur', cost: 4,
      title: '東海道霸者', clan: '今川家',
      baseStats: { atk: 72, def: 78, spd: 60, int: 88, str: 92 },
      troop: 'ashigaru', skills: ['inspire', 'tactics', 'predict'],
      desc: '東海道最強的名門大名，文武雙全的蹴鞠愛好者。',
      sprite: '😺', bgColor: '#D4AC0D'
    },
    {
      id: 'chosokabe_motochika', name: '長宗我部喵親', rarity: 'ur', cost: 4,
      title: '鬼若子', clan: '長宗我部家',
      baseStats: { atk: 82, def: 72, spd: 78, int: 75, str: 80 },
      troop: 'ashigaru', skills: ['war_cry', 'iron_wall', 'tactics'],
      desc: '四國統一的豪傑，從軟弱少年蛻變為一方霸主。',
      sprite: '😼', bgColor: '#1E8449'
    },
    {
      id: 'uesugi_kagetora', name: '上杉喵虎', rarity: 'ur', cost: 4,
      title: '北條之龍', clan: '上杉家',
      baseStats: { atk: 80, def: 75, spd: 85, int: 70, str: 72 },
      troop: 'cavalry', skills: ['blitz', 'evasion', 'double_strike'],
      desc: '北條家出身的悲劇王子，御館之亂的主角。',
      sprite: '😾', bgColor: '#5B2C6F'
    },
    // ---- 新增稀（SR）級武將 ----
    {
      id: 'takeda_katsuyori', name: '武田喵賴', rarity: 'sr', cost: 3,
      title: '甲斐之子', clan: '武田家',
      baseStats: { atk: 80, def: 55, spd: 75, int: 50, str: 55 },
      troop: 'cavalry', skills: ['slash', 'frenzy', 'quick_step'],
      desc: '武田信玄之子，長篠合戰的悲運武將。',
      sprite: '🐱', bgColor: '#922B21'
    },
    {
      id: 'uesugi_kagekatsu', name: '上杉喵勝', rarity: 'sr', cost: 3,
      title: '義之繼承者', clan: '上杉家',
      baseStats: { atk: 70, def: 72, spd: 65, int: 68, str: 75 },
      troop: 'ashigaru', skills: ['iron_wall', 'fortify', 'inspire'],
      desc: '上杉謙信的養子，沉默寡言的堅毅大名。',
      sprite: '😸', bgColor: '#2471A3'
    },
    {
      id: 'matsunaga_hisahide', name: '松永喵秀', rarity: 'sr', cost: 3,
      title: '梟雄', clan: '松永家',
      baseStats: { atk: 68, def: 50, spd: 72, int: 88, str: 85 },
      troop: 'gunner', skills: ['ambush_skill', 'weaken', 'predict'],
      desc: '燒毀東大寺的梟雄，以平蜘蛛茶釜自爆而終。',
      sprite: '😼', bgColor: '#4A235A'
    },
    {
      id: 'shibata_katsuie', name: '柴田喵家', rarity: 'sr', cost: 3,
      title: '鬼柴田', clan: '織田家',
      baseStats: { atk: 85, def: 70, spd: 55, int: 50, str: 52 },
      troop: 'ashigaru', skills: ['slash', 'war_cry', 'iron_wall'],
      desc: '織田家第一猛將，瓶割柴田之名威震天下。',
      sprite: '😾', bgColor: '#641E16'
    },
    {
      id: 'otani_yoshitsugu', name: '大谷喵繼', rarity: 'sr', cost: 3,
      title: '義之將', clan: '豐臣家',
      baseStats: { atk: 58, def: 65, spd: 55, int: 82, str: 80 },
      troop: 'ashigaru', skills: ['fortify', 'inspire', 'heal'],
      desc: '關原之戰為友情而戰的義之將，三成最好的朋友。',
      sprite: '😸', bgColor: '#7D6608'
    },
    {
      id: 'tachibana_muneshige', name: '立花喵茂', rarity: 'sr', cost: 3,
      title: '西國無雙', clan: '立花家',
      baseStats: { atk: 82, def: 65, spd: 80, int: 60, str: 58 },
      troop: 'cavalry', skills: ['blitz', 'double_strike', 'quick_step'],
      desc: '被豐臣秀吉譽為「西國無雙」的猛將。',
      sprite: '😼', bgColor: '#1B4F72'
    },
    {
      id: 'ishida_mitsunari', name: '石田喵成', rarity: 'sr', cost: 3,
      title: '佐和山之主', clan: '豐臣家',
      baseStats: { atk: 50, def: 55, spd: 60, int: 85, str: 88 },
      troop: 'ashigaru', skills: ['tactics', 'weaken', 'inspire'],
      desc: '豐臣家的忠臣，關原西軍的總大將。',
      sprite: '🐱', bgColor: '#6C3483'
    },
    {
      id: 'shimazu_toyohisa', name: '島津喵久', rarity: 'sr', cost: 3,
      title: '捨奸之將', clan: '島津家',
      baseStats: { atk: 88, def: 58, spd: 78, int: 45, str: 48 },
      troop: 'ashigaru', skills: ['flame_claw', 'frenzy', 'last_stand'],
      desc: '關原撤退戰中殿後犧牲的勇猛青年將領。',
      sprite: '😾', bgColor: '#B03A2E'
    },
    // ---- 新增珍（R）級武將 ----
    {
      id: 'yamanaka_shikanosuke', name: '山中喵之介', rarity: 'rare', cost: 2,
      title: '三日月之祈', clan: '尼子家',
      baseStats: { atk: 72, def: 48, spd: 70, int: 50, str: 52 },
      troop: 'ashigaru', skills: ['slash', 'frenzy'],
      desc: '向三日月許願的忠臣，誓言復興尼子家。',
      sprite: '😼', bgColor: '#1A5276'
    },
    {
      id: 'saika_magoichi', name: '雜賀喵一', rarity: 'rare', cost: 2,
      title: '鐵砲頭領', clan: '雜賀眾',
      baseStats: { atk: 78, def: 42, spd: 60, int: 55, str: 58 },
      troop: 'gunner', skills: ['flame_claw', 'double_strike'],
      desc: '紀伊國最強鐵砲傭兵集團的頭領。',
      sprite: '😼', bgColor: '#784212'
    },
    {
      id: 'mori_ranmaru', name: '森喵丸', rarity: 'rare', cost: 2,
      title: '信長的寵臣', clan: '織田家',
      baseStats: { atk: 65, def: 50, spd: 75, int: 60, str: 55 },
      troop: 'ashigaru', skills: ['quick_step', 'evasion'],
      desc: '容貌端麗、武藝出眾的信長近侍。',
      sprite: '😺', bgColor: '#D35400'
    },
    {
      id: 'nene', name: '喵寧', rarity: 'rare', cost: 2,
      title: '北政所', clan: '豐臣家',
      baseStats: { atk: 35, def: 55, spd: 55, int: 80, str: 70 },
      troop: 'ashigaru', skills: ['heal', 'purify'],
      desc: '秀吉的正室，賢內助中的賢內助。',
      sprite: '😺', bgColor: '#E91E63'
    },
    {
      id: 'mogami_yoshiaki', name: '最上喵光', rarity: 'rare', cost: 2,
      title: '出羽之狐', clan: '最上家',
      baseStats: { atk: 58, def: 55, spd: 62, int: 78, str: 75 },
      troop: 'ashigaru', skills: ['tactics', 'ambush_skill'],
      desc: '以謀略擴張領土的出羽大名。',
      sprite: '🐱', bgColor: '#7B7D7D'
    },
    {
      id: 'ukita_hideie', name: '宇喜多喵家', rarity: 'rare', cost: 2,
      title: '備前宰相', clan: '宇喜多家',
      baseStats: { atk: 68, def: 60, spd: 58, int: 55, str: 52 },
      troop: 'ashigaru', skills: ['slash', 'iron_wall'],
      desc: '豐臣五大老之一，關原西軍的主力。',
      sprite: '🐱', bgColor: '#1F618D'
    },
    {
      id: 'tachibana_ginchiyo', name: '立花喵千代', rarity: 'rare', cost: 2,
      title: '雷神之女', clan: '立花家',
      baseStats: { atk: 70, def: 55, spd: 68, int: 62, str: 55 },
      troop: 'ashigaru', skills: ['slash', 'quick_step'],
      desc: '繼承雷神之力的女城主，立花道雪之女。',
      sprite: '😺', bgColor: '#F4D03F'
    },
    {
      id: 'kobayakawa_hideaki', name: '小早川喵秋', rarity: 'rare', cost: 2,
      title: '裏切者', clan: '小早川家',
      baseStats: { atk: 55, def: 52, spd: 60, int: 48, str: 58 },
      troop: 'gunner', skills: ['ambush_skill', 'evasion'],
      desc: '關原之戰的關鍵叛變者，改變了戰局。',
      sprite: '🐱', bgColor: '#839192'
    },
    // ---- 新增普（N）級武將 ----
    {
      id: 'ashigaru_cat2', name: '足輕喵六郎', rarity: 'common', cost: 1,
      title: '槍足輕', clan: '浪人',
      baseStats: { atk: 48, def: 42, spd: 38, int: 28, str: 32 },
      troop: 'ashigaru', skills: ['slash'],
      desc: '持長槍的足輕貓兵。',
      sprite: '🐱', bgColor: '#808B96'
    },
    {
      id: 'cavalry_cat2', name: '騎馬喵七郎', rarity: 'common', cost: 1,
      title: '輕騎兵', clan: '浪人',
      baseStats: { atk: 46, def: 32, spd: 55, int: 28, str: 30 },
      troop: 'cavalry', skills: ['quick_step'],
      desc: '速度出眾的輕騎兵貓。',
      sprite: '🐱', bgColor: '#A6ACAF'
    },
    {
      id: 'gunner_cat2', name: '鐵砲喵八郎', rarity: 'common', cost: 1,
      title: '狙擊手', clan: '浪人',
      baseStats: { atk: 58, def: 28, spd: 32, int: 38, str: 32 },
      troop: 'gunner', skills: ['slash'],
      desc: '瞄準精確的鐵砲狙擊貓。',
      sprite: '🐱', bgColor: '#616A6B'
    },
    {
      id: 'merchant_cat1', name: '商人喵九郎', rarity: 'common', cost: 1,
      title: '行商人', clan: '浪人',
      baseStats: { atk: 32, def: 38, spd: 45, int: 50, str: 48 },
      troop: 'ashigaru', skills: ['heal'],
      desc: '走遍諸國的行商貓，懂得各種情報。',
      sprite: '😸', bgColor: '#B7950B'
    },
    {
      id: 'farmer_cat1', name: '農民喵十郎', rarity: 'common', cost: 1,
      title: '地下人', clan: '浪人',
      baseStats: { atk: 42, def: 48, spd: 35, int: 32, str: 35 },
      troop: 'ashigaru', skills: ['iron_wall'],
      desc: '被徵召上戰場的農民貓，意外的堅韌。',
      sprite: '🐱', bgColor: '#6E2C00'
    }
  ],

  // ---- 天氣系統 ----
  WEATHER: [
    { id: 'clear', name: '晴天', icon: '☀️', effect: { none: true }, desc: '無特殊效果' },
    { id: 'rain', name: '雨天', icon: '🌧️', effect: { gunnerPenalty: -0.3 }, desc: '鐵砲攻擊力-30%' },
    { id: 'fog', name: '濃霧', icon: '🌫️', effect: { accuracyPenalty: -0.15 }, desc: '全體命中率-15%' },
    { id: 'snow', name: '大雪', icon: '❄️', effect: { spdPenalty: -0.2 }, desc: '全體速度-20%' },
    { id: 'storm', name: '暴風', icon: '⛈️', effect: { gunnerPenalty: -0.5, spdPenalty: -0.1 }, desc: '鐵砲-50%，速度-10%' }
  ],

  // ---- 地圖區域（日本戰國地圖）----
  REGIONS: [
    { id: 'owari', name: '尾張', clan: '織田家', difficulty: 1, rewards: { gold: 100, exp: 50 }, icon: '🏯' },
    { id: 'mikawa', name: '三河', clan: '德川家', difficulty: 1, rewards: { gold: 100, exp: 50 }, icon: '🏯' },
    { id: 'kai', name: '甲斐', clan: '武田家', difficulty: 2, rewards: { gold: 200, exp: 100 }, icon: '⛰️' },
    { id: 'echigo', name: '越後', clan: '上杉家', difficulty: 2, rewards: { gold: 200, exp: 100 }, icon: '⛰️' },
    { id: 'settsu', name: '攝津', clan: '豐臣家', difficulty: 3, rewards: { gold: 300, exp: 150 }, icon: '🏯' },
    { id: 'satsuma', name: '薩摩', clan: '島津家', difficulty: 3, rewards: { gold: 300, exp: 150 }, icon: '🌋' },
    { id: 'mutsu', name: '陸奧', clan: '伊達家', difficulty: 4, rewards: { gold: 400, exp: 200 }, icon: '🏔️' },
    { id: 'aki', name: '安藝', clan: '毛利家', difficulty: 4, rewards: { gold: 400, exp: 200 }, icon: '⛩️' },
    { id: 'omi', name: '近江', clan: '明智家', difficulty: 5, rewards: { gold: 500, exp: 250 }, icon: '🏯' },
    { id: 'kyoto', name: '京都', clan: '足利家', difficulty: 6, rewards: { gold: 800, exp: 400 }, icon: '👑' }
  ],

  // ---- 抽卡池設定 ----
  GACHA: {
    normal: {
      name: '普通召喚',
      cost: { gold: 500 },
      rates: { common: 0.60, rare: 0.30, sr: 0.08, ur: 0.02 }
    },
    premium: {
      name: '極召喚',
      cost: { koban: 5 },
      rates: { common: 0.30, rare: 0.40, sr: 0.22, ur: 0.08 }
    },
    ten_pull: {
      name: '十連召喚',
      cost: { koban: 45 },
      rates: { common: 0.25, rare: 0.40, sr: 0.27, ur: 0.08 },
      guaranteed: 'rare' // 保底至少一張珍以上
    }
  },

  // ---- 貓場所（競技場）段位 ----
  ARENA_RANKS: [
    { id: 'jonokuchi', name: '序之口', minPoints: 0, reward: { gold: 100 } },
    { id: 'jonidan', name: '序二段', minPoints: 100, reward: { gold: 200 } },
    { id: 'sandanme', name: '三段目', minPoints: 300, reward: { gold: 400 } },
    { id: 'makushita', name: '幕下', minPoints: 600, reward: { gold: 600, koban: 1 } },
    { id: 'juryo', name: '十兩', minPoints: 1000, reward: { gold: 1000, koban: 2 } },
    { id: 'maegashira', name: '前頭', minPoints: 1500, reward: { gold: 1500, koban: 3 } },
    { id: 'komusubi', name: '小結', minPoints: 2500, reward: { gold: 2000, koban: 5 } },
    { id: 'sekiwake', name: '關脇', minPoints: 4000, reward: { gold: 3000, koban: 8 } },
    { id: 'ozeki', name: '大關', minPoints: 6000, reward: { gold: 5000, koban: 10 } },
    { id: 'yokozuna', name: '横綱', minPoints: 10000, reward: { gold: 10000, koban: 20 } }
  ],

  // ---- 初始玩家資料 ----
  INITIAL_PLAYER: {
    name: '新米大名',
    level: 1,
    exp: 0,
    expToNext: 100,
    gold: 1000,
    food: 500,
    koban: 10,
    stamina: 50,
    maxStamina: 50,
    arenaPoints: 0,
    conqueredRegions: [],
    formation: 'crane',
    maxTeamCost: 10
  }
};

// 導出
if (typeof module !== 'undefined' && module.exports) {
  module.exports = GameData;
}
