(() => {
  "use strict";

  const APP_VERSION = "1.3.4";
  // Keep the ending review conditions until the user requests their rollback.
  const ENDING_REVIEW_RELEASE = false;
  const ANCIENT_XP = 30000000;
  const ANCIENT = {
    worldtree:{name:"고대 세계수",weapon:"axe",kind:"wood",sprite:"worldtree",bg:"worldtree_cave"},
    ancient_golem:{name:"고대 철골렘",weapon:"pickaxe",kind:"ore",sprite:"ancient_golem",bg:"ancient_golem_cave"},
    ancient_beast:{name:"고대 괴수",weapon:"sword",kind:"gold",sprite:"ancient_beast",bg:"ancient_beast_cave"},
  };
  const blessingDescription = () => `보유시 자동 사용되어 장비 파괴를 1회 방지합니다.${transcendenceUnlocked()?" (초월강화제외)":""}`;
  const STACK_ITEMS = {
    blessing:{name:"칠흑의 가호",icon:"dark_blessing",description:"강화 시 파괴 방지"},
    token_wood:{name:"고대의 증표(목)",icon:"ancient_token_wood",description:"오래된 문을 여는 데 필요한 증표"},
    token_ore:{name:"고대의 증표(철)",icon:"ancient_token_iron",description:"오래된 문을 여는 데 필요한 증표"},
    token_gold:{name:"고대의 증표(금)",icon:"ancient_token_gold",description:"오래된 문을 여는 데 필요한 증표"},
    transcendence:{name:"초월석",icon:"transcendence_stone",description:"신의 장비를 초월하는 데 자동 사용됩니다"},
  };
  const isAncient = (place=S.place) => !!ANCIENT[place];
  const inCave = () => S.place==="cave_entrance"||isAncient();
  const isRestArea = () => S.place==="home"||S.place==="cave_entrance";
  const canWork = () => ["forest","mine","dungeon"].includes(S.place)||isAncient();
  const MAX_LEVEL = 200;
  const SAVE_VERSION = "1.1.0";
  const SAVE_KEY = "isekai_lumberjack_save_v11";
  const META_KEY = "isekai_lumberjack_meta";
  const MAX_ITEM_COUNT = 99999;
  const GEAR_CAPACITY = 40;
  const BOSS_PRELUDE_MS = 2000;
  const OPENING_SCENE_MS = 5000;
  const OPENING_BLACK_MS = 3000;
  const ENDING_SCENE_MS = 10000;
  const ENDING_CREDITS_DELAY_MS = 3000;
  const ENDING_CREDITS_MS = 38000;
  const ENDING_ACTION_DELAY_MS = 0;
  const SECRET_EXCHANGE_INTERVAL_MS = 3 * 60 * 60 * 1000;
  const SECRET_EXCHANGE_OFFER_COUNT = 4;
  const FINAL_BOSS = { hp: 10000000, def: 20000, reflectMin: 75, reflectMax: 150 };
  const TOP_REFLECTION = { min: 5, max: 20 };
  const TIERS = ["허름한", "쓸만한", "장인의", "영웅의", "신의"];
  const GRADES = ["하급", "중급", "상급", "최상급"];
  const AREA_ASSET_GRADES = ["low", "mid", "high", "top"];
  const TOME_LABEL = { wood: "목의 비의서", ore: "철의 비의서", gold: "금의 비의서" };
  const GEAR_LABEL = { axe: "도끼", pickaxe: "곡괭이", rod: "낚싯대", sword: "검", armor: "갑옷" };
  const WEAPON_POWER = [10, 20, 100, 700, 5000];
  const ARMOR_HP = [100, 200, 500, 1500, 9000];
  const PLACE_LABEL = { home: "집", forest: "숲", mine: "광산", pond: "연못", dungeon: "던전", worldtree: "칠흑의 세계수" };
  const PLACE_RESOURCE = { forest: "wood", mine: "ore", dungeon: "gold" };
  const RESOURCE_LABEL = { wood: "목재", ore: "광석", gold: "금화" };
  const FISH = ["해초", "조개", "민어", "숭어", "연어", "랍스터"];
  const FISH_KEY = { 해초: "seaweed", 조개: "shell", 민어: "croaker", 숭어: "mullet", 연어: "salmon", 랍스터: "lobster" };
  const ROD_PROBS = [[80,19,1,0,0,0],[70,20,8,1.6,.3,.1],[60,25,10,3.4,1.2,.4],[50,20,20,11,3,1],[30,15,25,16,11,4]];
  const TARGET_STATS = [
    { min: 200, max: 400, def: 0, xp: 20 },
    { min: 1000, max: 2000, def: 200, xp: 100 },
    { min: 5000, max: 10000, def: 1000, xp: 1000 },
    { min: 30000, max: 45000, def: 5000, xp: 20000 },
  ];

  const GEAR_COST = {
    axe: [{}, {wood0:100}, {wood0:1000,gold0:1000,wood1:100,gold1:100}, {wood1:1000,gold1:1000,wood2:100,gold2:100}, {wood2:2000,gold2:2000,tome_wood:100}],
    pickaxe: [{}, {ore0:100}, {ore0:1000,gold0:1000,ore1:100,gold1:100}, {ore1:1000,gold1:1000,ore2:100,gold2:100}, {ore2:2000,gold2:2000,tome_ore:100}],
    sword: [{}, {wood0:50,ore0:50}, {wood0:1000,ore0:1000,wood1:100,ore1:100}, {wood1:1000,ore1:1000,wood2:100,ore2:100}, {wood2:2000,ore2:2000,tome_gold:100}],
    rod: [{}, {wood0:20,ore0:20,gold0:40}, {wood0:200,ore0:200,gold0:400,wood1:20,ore1:20,gold1:40}, {wood1:200,ore1:200,gold1:400,wood2:20,ore2:20,gold2:40}, {wood2:400,ore2:400,gold2:800,tome_wood:20,tome_ore:20,tome_gold:40}],
    armor: [{}, {wood0:40,ore0:40,gold0:20}, {wood0:400,ore0:400,gold0:200,wood1:40,ore1:40,gold1:20}, {wood1:400,ore1:400,gold1:200,wood2:40,ore2:40,gold2:20}, {wood2:800,ore2:800,gold2:400,tome_wood:40,tome_ore:40,tome_gold:20}],
  };

  const HOUSES = [
    { name: "초라한 오두막", heal: 1, cost: {} },
    { name: "괜찮은 목조주택", heal: 2, cost: {gold0:1000} },
    { name: "넓은 전원주택", heal: 5, cost: {gold1:1000} },
    { name: "고급 저택", heal: 20, cost: {gold1:5000,gold2:1000} },
    { name: "귀족풍 대저택", heal: 100, cost: {gold1:49999,gold2:9999} },
  ];

  const RECIPES = [
    { name: "생선 수프", icon: "fish_soup", heal: 100, cost: {해초:100,민어:25} },
    { name: "해산물 스튜", icon: "seafood_stew", heal: 300, cost: {해초:100,조개:100,민어:50} },
    { name: "어탕", icon: "fish_tang", heal: 600, cost: {민어:200} },
    { name: "구운 생선", icon: "grilled_fish", heal: 1000, cost: {숭어:100} },
    { name: "연어 스테이크", icon: "salmon_steak", heal: 2000, cost: {연어:100} },
    { name: "고급 랍스터 정식", icon: "lobster_course", heal: 5000, cost: {랍스터:100} },
  ];

  const SECRET_EXCHANGE_TEMPLATES = [
    { id:1, minLevel:30, reward:{key:"stone0",amount:500}, costs:[{key:"stone1",min:30,max:70}] },
    { id:2, minLevel:60, reward:{key:"stone1",amount:500}, costs:[{key:"stone2",min:30,max:70}] },
    { id:3, minLevel:30, reward:{key:"wood1",amount:100}, costs:[{key:"wood0",min:1000,max:2000},{key:"gold0",min:1000,max:2000}] },
    { id:4, minLevel:30, reward:{key:"ore1",amount:100}, costs:[{key:"ore0",min:1000,max:2000},{key:"gold0",min:1000,max:2000}] },
    { id:5, minLevel:30, reward:{key:"gold1",amount:100}, costs:[{key:"wood0",min:1000,max:2000},{key:"ore0",min:1000,max:2000}] },
    { id:6, minLevel:60, reward:{key:"wood2",amount:100}, costs:[{key:"wood1",min:1000,max:2000},{key:"gold1",min:1000,max:2000}] },
    { id:7, minLevel:60, reward:{key:"ore2",amount:100}, costs:[{key:"ore1",min:1000,max:2000},{key:"gold1",min:1000,max:2000}] },
    { id:8, minLevel:60, reward:{key:"gold2",amount:100}, costs:[{key:"wood1",min:1000,max:2000},{key:"ore1",min:1000,max:2000}] },
    { id:9, minLevel:30, reward:{key:"food0",amount:5}, randomCostKeys:["wood0","ore0","gold0"], costs:[{min:700,max:1300}] },
    { id:10, minLevel:30, reward:{key:"food3",amount:1}, randomCostKeys:["wood0","ore0","gold0"], costs:[{min:1400,max:2600}] },
    { id:11, minLevel:30, reward:{key:"wood0",amount:1000}, costs:[{key:"wood1",min:100,max:200}] },
    { id:12, minLevel:30, reward:{key:"ore0",amount:1000}, costs:[{key:"ore1",min:100,max:200}] },
    { id:13, minLevel:30, reward:{key:"gold0",amount:1000}, costs:[{key:"gold1",min:100,max:200}] },
    { id:14, minLevel:60, reward:{key:"wood1",amount:1000}, costs:[{key:"wood2",min:100,max:200}] },
    { id:15, minLevel:60, reward:{key:"ore1",amount:1000}, costs:[{key:"ore2",min:100,max:200}] },
    { id:16, minLevel:60, reward:{key:"gold1",amount:1000}, costs:[{key:"gold2",min:100,max:200}] },
    { id:17, minLevel:90, reward:{key:"tome_wood",amount:10}, costs:[{key:"wood2",min:500,max:1500,step:1}] },
    { id:18, minLevel:90, reward:{key:"tome_ore",amount:10}, costs:[{key:"ore2",min:500,max:1500,step:1}] },
    { id:19, minLevel:90, reward:{key:"tome_gold",amount:10}, costs:[{key:"gold2",min:500,max:1500,step:1}] },
    { id:20, minLevel:90, reward:{key:"dark_blessing",amount:1}, costs:[{key:"tome_ore",min:100,max:400,step:1},{key:"tome_gold",min:100,max:400,step:1},{key:"tome_wood",min:100,max:400,step:1}] },
    { id:21, minLevel:90, reward:{key:"transcendence",amount:1}, costs:[{key:"tome_wood",min:400,max:800,step:1},{key:"tome_ore",min:400,max:800,step:1},{key:"tome_gold",min:400,max:800,step:1}] },
    { id:22, minLevel:60, reward:{key:"food1",amount:5}, randomCostKeys:["wood1","ore1","gold1"], costs:[{min:700,max:1300}] },
    { id:23, minLevel:60, reward:{key:"food2",amount:5}, randomCostKeys:["wood1","ore1","gold1"], costs:[{min:1400,max:2600}] },
    { id:24, minLevel:90, reward:{key:"food4",amount:2}, randomCostKeys:["wood2","ore2","gold2"], costs:[{min:700,max:1300}] },
    { id:25, minLevel:90, reward:{key:"food5",amount:2}, randomCostKeys:["wood2","ore2","gold2"], costs:[{min:1400,max:2600}] },
    { id:26, minLevel:90, reward:{key:"stone2",amount:500}, randomCostKeys:["tome_wood","tome_ore","tome_gold"], costs:[{min:10,max:20,step:1}] },
  ];
  const SECRET_EXCHANGE_BONUS_IDS = {
    30:new Set([1,3,4,5,11,12,13]),
    60:new Set([1,2,6,7,8,14,15,16]),
    90:new Set([2,17,18,19,20,21,26]),
  };

  const BGM_FILES = { title:"title", home:"home", forest:"forest", mine:"mine", pond:"pond", dungeon:"dungeon", worldtree:"ancient_world_tree", ancient_golem:"ancient_iron_golem", ancient_beast:"ancient_beast", cave_entrance:"cave_entrance", map:"map", cave_map:"ancient_cave_map", ending:"ending", true_ending:"true_ending" };
  const ANCIENT_SHOP_ITEMS = [
    {id:"axe",gearType:"axe",costs:[{key:"wood2",amount:5000},{key:"gold2",amount:5000},{key:"tome_wood",amount:250},{key:"stone2",amount:50}]},
    {id:"pickaxe",gearType:"pickaxe",costs:[{key:"ore2",amount:5000},{key:"gold2",amount:5000},{key:"tome_ore",amount:250},{key:"stone2",amount:50}]},
    {id:"sword",gearType:"sword",costs:[{key:"wood2",amount:5000},{key:"ore2",amount:5000},{key:"tome_gold",amount:250},{key:"stone2",amount:50}]},
    {id:"rod",gearType:"rod",costs:[{key:"wood2",amount:1000},{key:"ore2",amount:1000},{key:"gold2",amount:2000},{key:"tome_ore",amount:50},{key:"tome_wood",amount:50},{key:"tome_gold",amount:100},{key:"stone2",amount:50}]},
    {id:"armor",gearType:"armor",costs:[{key:"wood2",amount:2000},{key:"ore2",amount:2000},{key:"gold2",amount:1000},{key:"tome_ore",amount:50},{key:"tome_wood",amount:50},{key:"tome_gold",amount:100},{key:"stone2",amount:50}]},
    ...["wood","ore","gold"].map(kind=>({id:kind,reward:{key:`${kind}2`,amount:1000},costs:[{key:`tome_${kind}`,amount:10}]})),
    ...SECRET_EXCHANGE_TEMPLATES.filter(({reward})=>["dark_blessing","transcendence"].includes(reward.key))
      .map(({reward,costs})=>({id:reward.key,reward:{...reward},costs:costs.map(({key,max})=>({key,amount:max}))})),
  ];
  const EXHAUSTED_MESSAGE = "체력이 없어 동작할 수 없습니다.\n집이나 동굴입구에서 휴식해 주세요.";
  const SFX_FILES = new Set([
    "ui_click","ui_back","ui_confirm","ui_error","auto_on","auto_off","axe_swing","axe_hit","tree_break",
    "pickaxe_swing","pickaxe_hit","ore_break","sword_swing","sword_hit","monster_defeat","fish_cast","water_splash",
    "fish_bite","fish_reel","fish_catch","loot_common","loot_rare","purchase","equip","cook","eat","heal",
    "heartbeat","flatline","enhance_start","enhance_success","enhance_fail","gear_break","level_up","exhausted","world_unlock",
  ]);

  const $ = (id) => document.getElementById(id);
  const dom = {
    intro: $("introScreen"), story: $("storyScreen"), bossPrelude: $("bossPreludeScreen"), play: $("playScreen"), ending: $("endingScreen"), scene: $("scene"), placeTitle: $("placeTitle"),
    menuToggle: $("menuToggle"), mainMenu: $("mainMenu"), mapMenuButton: $("mapMenuButton"), targetHud: $("targetHud"), targetArea: $("targetArea"), targetName: $("targetName"), targetImage: $("targetImage"), targetHpFill: $("targetHpFill"), targetHpText: $("targetHpText"),
    character: $("character"), fishingLine: $("fishingLine"), bobber: $("bobber"), fishingStatus: $("fishingStatus"), tapHint: $("tapHint"), lootBurst: $("lootBurst"), hitFlash: $("hitFlash"),
    level: $("levelLabel"), xpFill: $("xpFill"), xpText: $("xpText"), hp: $("hpStat"), hpMeter: $("hpMeter"), hpFill: $("hpFill"), attack: $("attackStat"), place: $("placeStat"), equipped: $("equippedGrid"), log: $("logPanel"),
    autoButton: $("autoButton"), autoState: $("autoState"), overlay: $("overlay"), overlayTitle: $("overlayTitle"), overlayContent: $("overlayContent"),
    toast: $("toast"), dialog: $("confirmDialog"), dialogTitle: $("dialogTitle"), dialogMessage: $("dialogMessage"), dialogCancel: $("dialogCancel"), dialogConfirm: $("dialogConfirm"), guide: $("newUserGuide"),
  };

  let S;
  let M = { endingSeen:false, endingCount:0, lastEndingId:null };
  let saveQueue = Promise.resolve();
  let secondTimer = null;
  let fishTimer = null;
  let statusTimer = null;
  let toastTimer = null;
  let actionLocked = false;
  let overlayStack = [];
  let selectedWorkshop = { type: "axe", tier: 1 };
  let selectedHouse = 0;
  let selectedRecipe = 0;
  let selectedGearId = null;
  let selectedFoodIndex = null;
  let selectedEnhanceId = null;
  let enhancing = false;
  let crafting = false;
  let saveClearedAfterEnding = false;
  let endingFinalization = null;
  let lastBackAt = 0;
  let resetNotice = "";
  let bgm = null;
  let bgmKey = "";
  let fishingCastUntil = 0;
  let fishingRewardAt = 0;
  let fishingLiftUntil = 0;
  let cinematicToken = 0;
  let cinematicTimers = [];
  let endingAudio=null;
  let normalCreditsHtml=null;
  let menuOpen = false;
  let selectedSecretOfferId = null;
  let selectedAncientShopId = "axe";
  let tutorialStage = "";

  function newId(prefix="g") { return `${prefix}_${Date.now().toString(36)}_${Math.floor(Math.random()*1e9).toString(36)}`; }

  function endingCount() {
    return Math.max(M.endingSeen?1:0,Number.isSafeInteger(M.endingCount)?M.endingCount:0);
  }

  function transcendenceUnlocked() { return endingCount()>0; }

  function freshState() {
    const gear = Object.keys(GEAR_LABEL).map((type, i) => ({ id:`starter_${type}_${i}`, type, tier:0, enh:0 }));
    if(endingCount()>0) gear.push({id:"easter_egg",type:"easteregg",tier:0,enh:0,special:true});
    return {
      version: SAVE_VERSION, runId:newId("run"), lv:1, xp:0, hp:500, place:"home", grade:0, auto:false, resting:false,
      rngSeed: (Date.now() >>> 0) || 1, res:{wood:[0,0,0],ore:[0,0,0],gold:[0,0,0]},
      tomes:{wood:0,ore:0,gold:0}, ancientDefeated:{worldtree:false,ancient_golem:false,ancient_beast:false}, ancientShopUnlocked:false,
      fish:Object.fromEntries(FISH.map(x=>[x,0])), stones:[0,0,0], houses:[true,false,false,false,false], house:0,
      gear, equipped:Object.fromEntries(gear.filter(g=>!g.special).map(g=>[g.type,g.id])), foodCatalogVersion:2, foods:Array(RECIPES.length).fill(0), equippedFood:null, unseenGearIds:[], unseenFoodIndices:[], logs:[], target:null, fishState:null,
      restProgress:0, restElapsed:0, openingSeen:false, tutorialSeen:false, secretExchange:null, worldGateUnlocked:false, ended:false, lastSeen:Date.now(), lastVisit:Date.now(), settings:{bgm:.5,sfx:.5},
    };
  }

  const storage = {
    async load() {
      try {
        if (window.__TAURI__?.core?.invoke) return await window.__TAURI__.core.invoke("load_save");
        return localStorage.getItem(SAVE_KEY);
      } catch (error) { console.warn("save load failed", error); return localStorage.getItem(SAVE_KEY); }
    },
    async write(contents) {
      if (window.__TAURI__?.core?.invoke) return window.__TAURI__.core.invoke("write_save", { contents });
      localStorage.setItem(SAVE_KEY, contents);
    },
    async remove() {
      if (window.__TAURI__?.core?.invoke) await window.__TAURI__.core.invoke("delete_save");
      localStorage.removeItem(SAVE_KEY);
    },
    async loadMeta() {
      try {
        if(window.__TAURI__?.core?.invoke) return await window.__TAURI__.core.invoke("load_meta");
        return localStorage.getItem(META_KEY);
      } catch(error) { console.warn("meta load failed",error); return localStorage.getItem(META_KEY); }
    },
    async writeMeta(contents) {
      if(window.__TAURI__?.core?.invoke) return window.__TAURI__.core.invoke("write_meta",{contents});
      localStorage.setItem(META_KEY,contents);
    },
  };

  function persist(touch=true) {
    if (!S||saveClearedAfterEnding) return Promise.resolve();
    if (touch) { S.lastSeen = Date.now(); S.lastVisit = Date.now(); }
    const snapshot = JSON.stringify(S);
    saveQueue = saveQueue.then(() => storage.write(snapshot)).catch(error => console.warn("save failed", error));
    return saveQueue;
  }

  function rand() {
    S.rngSeed = (Math.imul(1664525, S.rngSeed >>> 0) + 1013904223) >>> 0;
    return S.rngSeed / 4294967296;
  }

  function randNorm(min, max) {
    let u=0, v=0; while(!u) u=rand(); while(!v) v=rand();
    const z=Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v);
    return Math.round(Math.max(min,Math.min(max,(min+max)/2+z*(max-min)/6)));
  }

  function randNormStep(min,max,step=10) {
    const rounded=Math.round(randNorm(min,max)/step)*step;
    return Math.max(min,Math.min(max,rounded));
  }

  function secretWindowId(now=Date.now()) {
    const date=new Date(Math.max(0,Number(now)||0));
    const year=date.getFullYear(),month=String(date.getMonth()+1).padStart(2,"0"),day=String(date.getDate()).padStart(2,"0");
    return `${year}-${month}-${day}-3h-${Math.floor(date.getHours()/3)}`;
  }

  function secretResetAt(now=Date.now()) {
    const date=new Date(Math.max(0,Number(now)||0));
    date.setHours((Math.floor(date.getHours()/3)+1)*3,0,0,0);
    return date.getTime();
  }

  function createSecretExchange(windowId=secretWindowId(),level=S.lv) {
    const pool=SECRET_EXCHANGE_TEMPLATES.filter(template=>level>=template.minLevel&&(template.reward.key!=="transcendence"||transcendenceUnlocked()));
    const bonus=SECRET_EXCHANGE_BONUS_IDS[level>=90?90:level>=60?60:30];
    const chosen=[];
    while(chosen.length<SECRET_EXCHANGE_OFFER_COUNT&&pool.length){
      const index=weightedIndex(pool.map(template=>bonus.has(template.id)?3:1),rand());
      chosen.push(pool.splice(index,1)[0]);
    }
    const offers=chosen.map(template=>{
      const multiplier=template.reward.key.startsWith("food")?1+Math.floor(rand()*5):1;
      const randomKey=template.randomCostKeys?.[Math.floor(rand()*template.randomCostKeys.length)];
      const costs=template.costs.map(cost=>({key:cost.key||randomKey,amount:randNormStep(cost.min,cost.max,cost.step??10)*multiplier}));
      return {id:`secret_${windowId}_${template.id}`,templateId:template.id,reward:{...template.reward,amount:template.reward.amount*multiplier},costs,claimed:false};
    });
    return {windowId,offers,balanceVersion:APP_VERSION};
  }

  function validSecretExchange(exchange,windowId) {
    return !!exchange&&exchange.windowId===windowId&&Array.isArray(exchange.offers)&&exchange.offers.length===SECRET_EXCHANGE_OFFER_COUNT&&exchange.offers.every(offer=>offer&&typeof offer.id==="string"&&offer.reward&&Array.isArray(offer.costs)&&typeof offer.claimed==="boolean");
  }

  function ensureSecretExchange(now=Date.now(),save=true) {
    if(!S||S.lv<30)return false;
    const windowId=secretWindowId(now);
    if(validSecretExchange(S.secretExchange,windowId)){
      if(S.secretExchange.balanceVersion!==APP_VERSION){
        let changed=false;
        const [major=0,minor=0,patch=0]=String(S.secretExchange.balanceVersion||"0.0.0").split(".").map(part=>Number(part)||0);
        const needsFoodRebalance=major<1||(major===1&&(minor<2||(minor===2&&patch<7)));
        if(needsFoodRebalance){
          for(const offer of S.secretExchange.offers){
            if(offer.templateId===10||offer.reward.key==="food2"){
              changed=true;offer.reward.amount=1;
              for(const cost of offer.costs)cost.amount=Math.max(1400,Math.min(2600,cost.amount*2));
            }
          }
        }
        S.secretExchange.balanceVersion=APP_VERSION;if(save)persist(false);return changed;
      }
      return false;
    }
    S.secretExchange=createSecretExchange(windowId,S.lv);
    selectedSecretOfferId=S.secretExchange.offers[0]?.id||null;
    if(save)persist(false);
    return true;
  }

  function activeSecretOffers(now=Date.now()) {
    if(!S||S.lv<30)return [];
    ensureSecretExchange(now);
    return S.secretExchange.offers.filter(offer=>!offer.claimed&&(offer.reward.key!=="transcendence"||transcendenceUnlocked()));
  }

  function secretExchangeVisible(now=Date.now()) {
    return S.lv>=30&&activeSecretOffers(now).length>0;
  }

  function baseMaxHp() {
    let value=500;
    for(let level=2;level<=S.lv;level++) value += level>=60 ? 45 : level>=30 ? 20 : 10;
    return value;
  }

  function baseAttack() {
    let value=10;
    for(let level=2;level<=S.lv;level++) value += level>=60 ? 45 : level>=30 ? 10 : 5;
    return value;
  }

  function gearById(id) { return S.gear.find(g=>g.id===id); }
  function equipped(type) { return gearById(S.equipped[type]); }
  function gearBase(g) { if(!g||g.special)return 0;return g.type === "armor" ? ARMOR_HP[g.tier] : WEAPON_POWER[g.tier]; }
  function enhancementMultiplier(g) {
    if(!g) return 1;
    let multiplier=1;
    const ordinaryLevels=g.tier===4?Math.min(g.enh,10):g.enh;
    for(let i=1;i<=ordinaryLevels;i++) multiplier += g.tier===0 ? .2 : i<=4 ? .2 : i<=7 ? .5 : 2;
    return multiplier+(isTranscendenceAttempt(g)?(g.enh-10)*10:0);
  }
  function gearPower(g) {
    if (!g) return 0;
    return Math.round(gearBase(g)*enhancementMultiplier(g));
  }
  function fishingDuration(baseSeconds,rod=equipped("rod")) {
    const multiplier=enhancementMultiplier(rod);
    return rod?.tier===4?1+(baseSeconds-1)/multiplier:Math.max(1,baseSeconds/multiplier);
  }
  function rodMeanSeconds(g=equipped("rod")) { return fishingDuration(15,g); }
  function gearEffectText(g) {
    if(STACK_ITEMS[g.type]) return STACK_ITEMS[g.type].description;
    if(g.special) return "엔딩을 목격한 자에게 남는 수상한 징표";
    if(g.type==="rod"){const seconds=rodMeanSeconds(g);return `희귀 어종 확률 상승 · 평균 ${seconds.toFixed(g.tier===4&&seconds<2?3:1)}초`;}
    if(g.type==="armor") return `최대 체력 +${gearPower(g).toLocaleString()}`;
    return `공격력 +${gearPower(g).toLocaleString()}`;
  }

  function maxHp() { return baseMaxHp() + gearPower(equipped("armor")); }
  function currentWeaponType() {
    if(isAncient()) return ANCIENT[S.place].weapon;
    return S.place==="forest"?"axe":S.place==="mine"?"pickaxe":S.place==="dungeon"?"sword":null;
  }
  function totalAttack() { const type=currentWeaponType(); return baseAttack() + (type ? gearPower(equipped(type)) : 0); }
  function needXp(level=S.lv) { return Math.round(100*Math.pow(1.1,level-1)); }
  function gearIcon(g) { return STACK_ITEMS[g?.type]?`assets/items/${STACK_ITEMS[g.type].icon}.png`:g?.special?"assets/items/easter_egg.png":`assets/items/${g.type}_${g.tier}.png`; }
  function gearDisplayName(g) { return STACK_ITEMS[g?.type]?STACK_ITEMS[g.type].name:g?.special?"이스터에그":`${TIERS[g.tier]} ${GEAR_LABEL[g.type]}${g.enh?` +${g.enh}`:""}`; }
  function blessingCount() { return capped(S.gear.find(g=>g.type==="blessing")?.count); }
  function specialStackCount(g) { return STACK_ITEMS[g.type]?stackCount(g.type):endingCount(); }
  function stackCount(type) { return capped(S.gear.find(g=>g.type===type)?.count); }
  function addStack(type,amount) {
    // Guaranteed boss drops may create a special stack even with a full ordinary bag.
    let item=S.gear.find(g=>g.type===type);
    if(!item){item={id:newId(type),type,tier:0,enh:0,special:true,count:0};S.gear.push(item);}
    item.count=capped(stackCount(type)+amount);markGearUnseen(item.id);return item;
  }
  function consumeStack(type,amount=1) {
    const item=S.gear.find(g=>g.type===type);if(!item||stackCount(type)<amount)return false;
    item.count-=amount;if(item.count===0){S.gear=S.gear.filter(g=>g!==item);markGearSeen(item.id);}return true;
  }
  function specialDescription(g) { return g.type==="blessing"?blessingDescription():STACK_ITEMS[g.type]?.description||"엔딩 완료 영구 징표"; }
  function consumeBlessing() {
    const item=S.gear.find(g=>g.type==="blessing");
    if(!item||blessingCount()<=0)return false;
    item.count=blessingCount()-1;
    if(item.count===0){S.gear=S.gear.filter(g=>g!==item);markGearSeen(item.id);}
    return true;
  }
  function inventoryGearCount() { return S.gear.filter(g=>!g.special).length; }
  function inventoryFoodKindCount() { return RECIPES.filter((_,index)=>foodCount(index)>0).length; }
  function inventoryItemCount() { return S.gear.length+inventoryFoodKindCount(); }
  function foodCount(index) { return capped(S.foods?.[index]); }
  function foodIcon(index) { return `assets/foods/${RECIPES[index].icon}.png`; }
  function resourceIcon(kind, grade) { return `assets/resources/${kind}_${AREA_ASSET_GRADES[grade]}.png`; }
  function stoneIcon(grade) { return `assets/resources/stone_${AREA_ASSET_GRADES[grade]}.png`; }
  function fishIcon(name) { return `assets/resources/${FISH_KEY[name]}.png`; }
  function capped(value) { return Math.max(0,Math.min(MAX_ITEM_COUNT,Math.floor(Number(value)||0))); }
  function compactXp(value) { const amount=Math.max(0,Math.floor(Number(value)||0));return amount>=1000?`${Math.floor(amount/1000)}k`:amount.toLocaleString(); }
  function weightedIndex(weights,unitRoll) {
    const total=weights.reduce((sum,value)=>sum+Math.max(0,Number(value)||0),0);
    if(total<=0)return 0;
    const roll=Math.max(0,Math.min(.999999999999,Number(unitRoll)||0))*total;
    let sum=0;
    for(let index=0;index<weights.length;index++){sum+=Math.max(0,Number(weights[index])||0);if(roll<sum)return index;}
    return Math.max(0,weights.length-1);
  }
  function elapsedLabel(seconds) { const total=Math.max(0,Math.floor(seconds||0));if(total<60)return `${total}초`;if(total<3600)return `${Math.floor(total/60)}분 ${total%60}초`;return `${Math.floor(total/3600)}시간 ${Math.floor(total%3600/60)}분`; }
  function hasAllDivineGear() { return Object.keys(GEAR_LABEL).every(type=>S.gear.some(g=>g.type===type&&g.tier===4)); }
  function refreshWorldGateUnlock(announce=false) {
    if(!ENDING_REVIEW_RELEASE&&S.reviewGateUnlocked){
      S.worldGateUnlocked=S.lv>=100||hasAllDivineGear();delete S.reviewGateUnlocked;
      if(!S.worldGateUnlocked&&!S.ended&&inCave()){
        S.place="home";S.target=null;S.auto=false;S.resting=false;S.fishState=null;
      }
    }
    if(S.worldGateUnlocked) return true;
    if(S.lv>=(ENDING_REVIEW_RELEASE?1:100)||hasAllDivineGear()) {
      S.worldGateUnlocked=true;
      if(ENDING_REVIEW_RELEASE&&S.lv<100&&!hasAllDivineGear())S.reviewGateUnlocked=true;
      if(announce) { addLog("원래세계로 가는 문이 열렸습니다.","assets/ui/map.png","rare"); playSfx("world_unlock"); }
    }
    return !!S.worldGateUnlocked;
  }
  function normalizeInventory() {
    S.gear=S.gear.filter(g=>!STACK_ITEMS[g.type]||capped(g.count)>0);
    for(const item of S.gear.filter(g=>STACK_ITEMS[g.type])){item.count=capped(item.count);item.special=true;}
    S.tomes=Object.fromEntries(Object.keys(TOME_LABEL).map(kind=>[kind,capped(S.tomes?.[kind])]));
    for(const kind of ["wood","ore","gold"]) S.res[kind]=(S.res[kind]||[0,0,0]).map(capped);
    S.stones=(S.stones||[0,0,0]).map(capped);
    for(const name of FISH) S.fish[name]=capped(S.fish[name]);
    S.foods=Array.from({length:RECIPES.length},(_,index)=>capped(S.foods?.[index]));
    if(!Number.isInteger(S.equippedFood)||foodCount(S.equippedFood)<=0)S.equippedFood=null;
    const gearIds=new Set(S.gear.map(item=>item.id));
    S.unseenGearIds=Array.from(new Set(Array.isArray(S.unseenGearIds)?S.unseenGearIds:[])).filter(id=>gearIds.has(id));
    S.unseenFoodIndices=Array.from(new Set(Array.isArray(S.unseenFoodIndices)?S.unseenFoodIndices:[])).filter(index=>Number.isInteger(index)&&foodCount(index)>0);
  }

  function migrateFoodCatalog() {
    if(S.foodCatalogVersion===2)return false;
    const oldFoods=Array.isArray(S.foods)?S.foods:[];
    S.foods=[...oldFoods.slice(0,2),0,...oldFoods.slice(2)];
    if(Number.isInteger(S.equippedFood)&&S.equippedFood>=2)S.equippedFood++;
    if(Array.isArray(S.unseenFoodIndices))S.unseenFoodIndices=S.unseenFoodIndices.map(index=>Number.isInteger(index)&&index>=2?index+1:index);
    for(const offer of S.secretExchange?.offers||[]){
      const match=String(offer.reward?.key).match(/^food([2-4])$/);
      if(match)offer.reward.key=`food${Number(match[1])+1}`;
    }
    S.foodCatalogVersion=2;
    return true;
  }

  function markGearUnseen(id) {
    if(!id||String(id).startsWith("starter_")||S.unseenGearIds.includes(id))return;
    S.unseenGearIds.push(id);
  }
  function markFoodUnseen(index) {
    if(!Number.isInteger(index)||S.unseenFoodIndices.includes(index))return;
    S.unseenFoodIndices.push(index);
  }
  function markGearSeen(id) { S.unseenGearIds=S.unseenGearIds.filter(value=>value!==id); }
  function markFoodSeen(index) { S.unseenFoodIndices=S.unseenFoodIndices.filter(value=>value!==index); }

  function addLog(text, icon="assets/ui/logo_mark.png", tone="", at=Date.now()) {
    S.logs.push({ text, icon, tone, at });
    if (S.logs.length > 300) S.logs.splice(0, S.logs.length-300);
  }

  function addXp(amount, at=Date.now()) {
    if(S.lv>=MAX_LEVEL) return;
    S.xp += amount;
    while(S.lv<MAX_LEVEL && S.xp>=needXp()) {
      S.xp -= needXp(); S.lv++;
      addLog(`레벨 ${S.lv} 달성!`,"assets/ui/energy.png","good",at);
      if (dom.play.classList.contains("active")) playSfx("level_up");
    }
    if(S.lv>=MAX_LEVEL) S.xp=0;
    refreshWorldGateUnlock(true);
  }

  function currentPlaceName() {
    if(S.place==="home") return HOUSES[S.house].name;
    if(S.place==="pond") return "연못";
    if(isAncient()) return ANCIENT[S.place].name;
    if(S.place==="cave_entrance") return "동굴입구";
    return `${GRADES[S.grade]} ${PLACE_LABEL[S.place]}`;
  }

  function targetXp(grade=S.grade) { return TARGET_STATS[grade].xp; }
  function newTarget() {
    if(isAncient()) { S.target={hp:FINAL_BOSS.hp,max:FINAL_BOSS.hp,def:FINAL_BOSS.def,xp:ANCIENT_XP}; return; }
    const stat=TARGET_STATS[S.grade], hp=randNorm(stat.min,stat.max);
    S.target={hp,max:hp,def:stat.def,xp:targetXp()};
  }

  function targetAsset() {
    if(isAncient()) return `assets/targets/${ANCIENT[S.place].sprite}.png`;
    const kind=S.place==="forest"?"tree":S.place==="mine"?"ore":"monster";
    return `assets/targets/${kind}_${AREA_ASSET_GRADES[S.grade]}.png`;
  }

  function targetLabel() {
    if(isAncient()) return ANCIENT[S.place].name;
    if(S.place==="forest") return `${GRADES[S.grade]} 나무`;
    if(S.place==="mine") return `${GRADES[S.grade]} 광맥`;
    return ["고블린","마물","드래곤","흑수정 드래곤"][S.grade];
  }

  function consumeFood(index,{automatic=false,simulated=false,at=Date.now()}={}) {
    index=Number(index);
    if(!Number.isInteger(index)||!RECIPES[index]||foodCount(index)<=0||S.hp>=maxHp())return false;
    const recipe=RECIPES[index],before=S.hp;
    S.foods[index]=capped(foodCount(index)-1);
    S.hp=Math.min(maxHp(),S.hp+recipe.heal);
    const gained=Math.max(0,Math.floor(S.hp-before));
    addLog(`${recipe.name} ${automatic?"자동 섭취":"섭취"}: 체력 ${gained.toLocaleString()} 회복.`,foodIcon(index),"good",at);
    if(S.foods[index]===0){if(S.equippedFood===index)S.equippedFood=null;if(selectedFoodIndex===index)selectedFoodIndex=null;markFoodSeen(index);}
    if(!simulated){playSfx("eat");setTimeout(()=>playSfx("heal"),180);}
    return true;
  }

  function handleExhaustion(simulated=false,at=Date.now()) {
    if(S.hp>0)return true;
    if(Number.isInteger(S.equippedFood)&&consumeFood(S.equippedFood,{automatic:true,simulated,at}))return true;
    if(S.auto){S.auto=false;addLog("체력이 모두 소진되어 오토가 해제되었습니다.","assets/ui/energy.png","warn",at);}
    return false;
  }

  function depleteOneHp(simulated=false,at=Date.now()) {
    if(S.hp<=0)return false;
    S.hp=Math.max(0,S.hp-1);
    if(S.hp===0)handleExhaustion(simulated,at);
    return true;
  }

  function stoneDropGrade(dungeonGrade,roll) {
    if(dungeonGrade===0) return roll<.10?0:null;
    if(dungeonGrade===1) return roll<.02?0:roll<.10?1:null;
    return roll<.03?1:roll<.10?2:null;
  }

  function stoneDropGradeForPlace(place,grade,roll) {
    return ["forest","mine","dungeon"].includes(place)?stoneDropGrade(grade,roll):null;
  }

  function dropStone(grade,at,visual=true) {
    const count=1;
    S.stones[grade]=capped(S.stones[grade]+count);
    const icon=stoneIcon(grade);
    addLog(`${GRADES[grade]} 강화의 돌 ${count}개 획득!`,icon,"rare",at);
    if(visual) { lootBurst(icon,Math.min(count,14)); playSfx("loot_rare"); }
  }

  function resourceDropGrade(areaGrade,roll) {
    if(areaGrade<=0)return 0;
    if(areaGrade===1)return roll<.35?1:0;
    if(areaGrade===3)return 2;
    return roll<(20/55)?2:1;
  }

  // Shift the quantity distribution with target max HP, independently of item odds.
  function rewardCount(min,max,hpRatio,roll=rand()) {
    const ratio=Math.max(0,Math.min(1,hpRatio));
    const center=min+Math.round(ratio*(max-min));
    const spread=Math.max(1,Math.floor((max-min)/4));
    return Math.max(min,Math.min(max,center+Math.floor(roll*(spread*2+1))-spread));
  }

  function topDropKind(roll) { return roll<.05?"tome":roll<.15?"stone":"resource"; }
  function tomeIcon(kind) { return `assets/resources/tome_${kind}.png`; }
  function dropTome(hpRatio,at,visual=true) {
    const kind=PLACE_RESOURCE[S.place],count=rewardCount(1,3,hpRatio),icon=tomeIcon(kind);
    S.tomes[kind]=capped(S.tomes[kind]+count);
    addLog(`${TOME_LABEL[kind]} ${count}개 획득!`,icon,"rare",at);
    if(visual){lootBurst(icon,count);playSfx("loot_rare");}
  }

  function dropResource(hpRatio, at, visual=true) {
    const kind=PLACE_RESOURCE[S.place]; let grade=0, count=1;
    if(S.grade===0) {
      count=rewardCount(1,10,hpRatio);
    } else if(S.grade===3) {
      grade=2;count=rewardCount(5,15,hpRatio);
    } else {
      grade=resourceDropGrade(S.grade,rand());
      count=grade===S.grade?rewardCount(1,10,hpRatio):rewardCount(15,45,hpRatio);
    }
    S.res[kind][grade]=capped(S.res[kind][grade]+count);
    const icon=resourceIcon(kind,grade);
    addLog(`${GRADES[grade]} ${RESOURCE_LABEL[kind]} ${count}개 획득!`,icon,"",at);
    if(visual) { lootBurst(icon,Math.min(count,18)); playSfx(count>=10?"loot_rare":"loot_common"); }
  }

  function ancientDropKind(roll,hasEgg=endingCount()>0) {
    return !hasEgg||roll<.10?"token":roll<.70?"tome":roll<.90?"blessing":"transcendence";
  }
  function defeatAncient(at=Date.now(),visual=true) {
    const boss=ANCIENT[S.place],drop=ancientDropKind(rand());
    S.ancientDefeated=S.ancientDefeated||{};
    S.ancientDefeated[S.place]=true;
    refreshAncientShopUnlock();
    addXp(ANCIENT_XP,at);let count=1,icon,name;
    if(drop==="tome"){
      count=randNorm(300,600);S.tomes[boss.kind]=capped(S.tomes[boss.kind]+count);icon=tomeIcon(boss.kind);name=TOME_LABEL[boss.kind];
    }else{
      const type=drop==="token"?`token_${boss.kind}`:drop;
      const item=addStack(type,1);icon=gearIcon(item);name=gearDisplayName(item);
    }
    addLog(`${boss.name} 처치! ${name} ${count}개 획득!`,icon,"rare",at);
    if(visual){lootBurst(icon,Math.min(count,12));playSfx("loot_rare");}
    newTarget();
  }
  function defeatTarget(at=Date.now(), visual=true) {
    if(isAncient()){defeatAncient(at,visual);return;}
    const hpRatio=(S.target.max-TARGET_STATS[S.grade].min)/(TARGET_STATS[S.grade].max-TARGET_STATS[S.grade].min);
    addXp(S.target.xp,at);
    if(S.grade===3){
      const drop=topDropKind(rand());
      if(drop==="tome")dropTome(hpRatio,at,visual);
      else if(drop==="stone")dropStone(2,at,visual);
      else dropResource(hpRatio,at,visual);
    } else {
      const stoneGrade=stoneDropGradeForPlace(S.place,S.grade,rand());
      if(stoneGrade!==null) dropStone(stoneGrade,at,visual); else dropResource(hpRatio,at,visual);
    }
    if(visual) playSfx(S.place==="forest"?"tree_break":S.place==="mine"?"ore_break":"monster_defeat");
    newTarget();
  }

  function reflectDamage(min,max,simulated,at) {
    const reflected=randNorm(min,max);
    S.hp=Math.max(0,S.hp-reflected);
    if(!simulated){
      addLog(`${targetLabel()}의 반사 피해 ${reflected.toLocaleString()}.`,"assets/ui/energy.png","warn",at);
      setTimeout(animateReflection,150);
    }
    if(S.hp<=0)handleExhaustion(simulated,at);
  }

  function workAction(simulated=false, at=Date.now()) {
    if(!canWork()||S.ended) return;
    if(S.hp<=0&&!handleExhaustion(simulated,at)) {
      if(!simulated) { toast(EXHAUSTED_MESSAGE); playSfx("exhausted"); }
      S.auto=false; return;
    }
    if(!S.target) newTarget();
    depleteOneHp(simulated,at);
    const damage=Math.max(1,totalAttack()-S.target.def);
    S.target.hp-=damage;
    if(!simulated) animateAction();
    if(isAncient()) {
      reflectDamage(FINAL_BOSS.reflectMin,FINAL_BOSS.reflectMax,simulated,at);
      if(S.target.hp<=0)defeatAncient(at,!simulated);
    } else {
      if(S.grade===3)reflectDamage(TOP_REFLECTION.min,TOP_REFLECTION.max,simulated,at);
      if(S.target.hp<=0)defeatTarget(at,!simulated);
    }
    if(!simulated) { render(); persist(); }
  }

  function startFishing(simulated=false, startAt=Date.now()) {
    if(S.place!=="pond" || S.fishState) return false;
    if(S.hp<=0&&!handleExhaustion(simulated,startAt)) {
      S.auto=false;
      if(!simulated) { toast(EXHAUSTED_MESSAGE); playSfx("exhausted"); }
      return false;
    }
    const baseDuration=randNorm(5,25);
    const duration=fishingDuration(baseDuration);
    S.fishState={startAt,endAt:startAt+duration*1000,duration,baseDuration};
    if(!simulated) {
      fishingCastUntil=Date.now()+520; dom.character.src="assets/sprites/fishing/cast.png"; playSfx("fish_cast");
      setTimeout(()=>{ if(S.fishState) renderScene(); },520);
      render();scheduleFishing();persist();
    }
    return true;
  }

  function completeFishing(simulated=false, at=Date.now()) {
    if(!S.fishState) return;
    if(S.hp<=0&&!handleExhaustion(simulated,at)) { S.auto=false; S.fishState=null; if(!simulated){toast(EXHAUSTED_MESSAGE);playSfx("exhausted");render();persist();} return; }
    depleteOneHp(simulated,at);
    const duration=S.fishState.baseDuration??S.fishState.duration;
    const rodTier=equipped("rod")?.tier??0, probs=ROD_PROBS[rodTier], index=weightedIndex(probs,rand());
    const chance3=Math.max(0,Math.min(1,(duration-5)/20));
    const count=rand()<chance3*.45?3:rand()<.45?2:1;
    const name=FISH[index], icon=fishIcon(name);
    S.fish[name]=capped(S.fish[name]+count); S.fishState=null;
    addLog(`${name} ${count}개 낚음!`,icon,index>=4?"rare":"",at);
    if(!simulated) {
      fishingLiftUntil=Date.now()+330; fishingRewardAt=Date.now()+1060;
      dom.character.src="assets/sprites/fishing/hook.png"; playSfx("fish_reel");
      setTimeout(()=>{dom.character.src="assets/sprites/fishing/idle.png";playSfx("fish_catch");lootBurst(icon,count);},330);
      setTimeout(()=>{fishingLiftUntil=0;fishingRewardAt=0;renderScene();},1060); render(); persist();
      if(S.auto && S.hp>0) fishTimer=setTimeout(()=>startFishing(false),2060);
    }
  }

  function settleOffline(now=Date.now()) {
    const from=Number(S.lastSeen)||now;
    const elapsed=Math.max(0,Math.floor((now-from)/1000));
    if(elapsed<=0) { if(!Number.isFinite(Number(S.lastSeen)))S.lastSeen=now; return 0; }
    if(isRestArea()&&S.resting) {
      S.restElapsed=(S.restElapsed||0)+elapsed;
      const ticks=elapsed;S.restProgress=0;
      if(ticks>0 && S.hp<maxHp()) {
        const before=S.hp; S.hp=Math.min(maxHp(),S.hp+ticks*HOUSES[S.house].heal);
        const gained=S.hp-before;
        if(gained>0&&(elapsed>1||S.hp>=maxHp()))addLog(`${S.place==="home"?HOUSES[S.house].name:"동굴입구"}에서 체력 ${gained} 회복.`,"assets/ui/realestate.png","good",now);
      }
    } else if(S.place==="pond") {
      if(S.auto) {
        let cursor=from, guard=0;
        if(!S.fishState) startFishing(true,cursor);
        while(S.fishState && S.fishState.endAt<=now && guard++<200000) {
          cursor=S.fishState.endAt; completeFishing(true,cursor);
          if(!S.auto || S.hp<=0) break;
          cursor+=1000; if(cursor>now) break;
          startFishing(true,cursor);
        }
      }
    } else if(S.auto && canWork()) {
      const actions=Math.min(elapsed,200000);
      for(let i=0;i<actions&&S.auto&&S.hp>0&&!S.ended;i++)workAction(true,from+(i+1)*1000);
    }
    S.lastSeen=from+elapsed*1000; S.lastVisit=now;
    return elapsed;
  }

  function secondTick() {
    if(!dom.play.classList.contains("active")) return;
    const beforeHp=S.hp,beforeTargetHp=S.target?.hp;
    const elapsed=settleOffline(Date.now());
    if(elapsed<=0)return;
    if(S.ended){startEnding();return;}
    if(S.auto&&canWork()&&beforeHp>S.hp&&beforeTargetHp!==S.target?.hp)animateAction();
    render();scheduleFishing();persist(false);
  }

  function startLoops() {
    clearInterval(secondTimer); clearInterval(statusTimer); clearTimeout(fishTimer);
    secondTimer=setInterval(secondTick,1000);
    statusTimer=setInterval(updateActivityStatus,250);
    scheduleFishing();
  }

  function scheduleFishing() {
    clearTimeout(fishTimer);
    if(S.place!=="pond" || !S.fishState) return;
    const remaining=Math.max(0,S.fishState.endAt-Date.now());
    fishTimer=setTimeout(()=>completeFishing(false),remaining);
  }

  function updateActivityStatus() {
    const now=Date.now(),exchangeChanged=ensureSecretExchange(now);
    if(exchangeChanged&&dom.overlay.classList.contains("open")&&overlayStack[overlayStack.length-1]?.type==="workshop")renderWorkshop();
    document.querySelectorAll?.("[data-secret-countdown]").forEach(button=>button.textContent=`교환하기 · ${secretCountdownLabel(now)}`);
    if(isRestArea()&&S.resting) {
      dom.fishingStatus.textContent=`휴식 중 · ${elapsedLabel(S.restElapsed)} 경과 · 1초당 +${HOUSES[S.house].heal}`;
      return;
    }
    if(S.place==="pond"&&S.fishState) {
      const seconds=Math.max(0,Math.ceil((S.fishState.endAt-now)/1000));
      dom.fishingStatus.textContent=`입질을 기다리는 중 · ${seconds}초`;
    }
  }

  function toggleResting() {
    if(!isRestArea())return;
    S.resting=!S.resting;S.auto=S.resting;S.restProgress=0;S.restElapsed=0;
    if(S.resting) {
      addLog(`휴식 시작: 1초마다 체력 ${HOUSES[S.house].heal} 회복.`,"assets/ui/realestate.png","good");
      toast(`휴식을 시작합니다.\n1초마다 체력 +${HOUSES[S.house].heal}`);playSfx("auto_on");
    } else {
      addLog("휴식을 종료했습니다.","assets/ui/realestate.png");toast("휴식을 종료했습니다.");playSfx("auto_off");
    }
    render();persist();
  }

  function toggleAuto() {
    if(isRestArea()) { toggleResting(); return; }
    if(S.hp<=0) { S.auto=false; toast(EXHAUSTED_MESSAGE); playSfx("exhausted"); render(); return; }
    S.auto=!S.auto; playSfx(S.auto?"auto_on":"auto_off");
    addLog(`오토 ${S.auto?"시작":"종료"}.`,"assets/ui/auto.png",S.auto?"good":"");
    if(S.auto && S.place==="pond" && !S.fishState) startFishing(false);
    render(); persist();
  }

  function travel(place, grade=0) {
    const leavingBoss=isAncient()&&S.target&&S.target.hp>0;
    const oldBoss=leavingBoss?ANCIENT[S.place]:null;
    if(isRestArea()&&place!==S.place){S.resting=false;S.auto=false;}
    S.place=place; S.grade=grade; S.target=null; S.restProgress=0;S.restElapsed=0;
    if(place!=="pond") S.fishState=null;
    if(place==="home"||place==="cave_entrance") {S.auto=false;S.resting=false;}
    if(leavingBoss) addLog(`${oldBoss.name}의 상처가 어둠 속에서 완전히 회복되었습니다.`,`assets/targets/${oldBoss.sprite}.png`,"warn");
    addLog(`${currentPlaceName()}으로 이동.`,"assets/ui/map.png");
    setMenuOpen(false);closeOverlay(); startLoops(); render(); setBgm(place); persist();
  }

  function animateAction() {
    if(actionLocked) return;
    actionLocked=true;
    const type=currentWeaponType();
    dom.character.src=`assets/sprites/${type}/windup.png`;
    playSfx(`${type}_swing`);
    setTimeout(()=>{
      dom.character.src=`assets/sprites/${type}/hit.png`;
      playSfx(`${type}_hit`);
      dom.targetImage.classList.remove("struck"); void dom.targetImage.offsetWidth; dom.targetImage.classList.add("struck");
      dom.hitFlash.classList.remove("play"); void dom.hitFlash.offsetWidth; dom.hitFlash.classList.add("play");
    },90);
    setTimeout(()=>{actionLocked=false;renderScene();},230);
  }

  function animateReflection() {
    dom.character.classList.remove("reflected"); void dom.character.offsetWidth; dom.character.classList.add("reflected");
    setTimeout(()=>dom.character.classList.remove("reflected"),280);
  }

  function lootBurst(icon,count) {
    dom.lootBurst.innerHTML="";
    for(let i=0;i<count;i++) {
      const img=document.createElement("img"); img.src=icon; img.className="loot-particle";
      img.style.setProperty("--x",`${(rand()-.5)*330}px`); img.style.setProperty("--y",`${-70-rand()*220}px`); img.style.setProperty("--r",`${(rand()-.5)*620}deg`);
      img.style.animationDelay=`${rand()*.14}s`; dom.lootBurst.appendChild(img);
    }
    setTimeout(()=>{dom.lootBurst.innerHTML="";},1500);
  }

  function setMenuOpen(open) {
    menuOpen=!!open;
    dom.mainMenu.classList.toggle("open",menuOpen);
    dom.mainMenu.setAttribute("aria-hidden",String(!menuOpen));
    dom.menuToggle.setAttribute("aria-expanded",String(menuOpen));
    dom.menuToggle.setAttribute("aria-label",menuOpen?"메뉴 접기":"메뉴 펼치기");
    dom.scene.classList.toggle("menu-open",menuOpen);
  }

  function toggleMenu() { setMenuOpen(!menuOpen); }

  function clearNewUserGuideVisuals() {
    tutorialStage="";dom.guide.classList.add("hidden");dom.guide.classList.remove("map-step");dom.menuToggle.classList.remove("tutorial-highlight");
    dom.mapMenuButton.classList.remove("tutorial-map-highlight");
  }

  function startNewUserGuide() {
    if(S.tutorialSeen||!dom.play.classList.contains("active")){clearNewUserGuideVisuals();return false;}
    tutorialStage="menu";setMenuOpen(false);dom.guide.classList.remove("hidden","map-step");dom.menuToggle.classList.add("tutorial-highlight");
    dom.mapMenuButton.classList.remove("tutorial-map-highlight");return true;
  }

  function showTutorialMapStep() {
    if(tutorialStage!=="menu")return false;
    tutorialStage="map";setMenuOpen(true);dom.guide.classList.add("map-step");dom.menuToggle.classList.remove("tutorial-highlight");
    dom.mapMenuButton.classList.add("tutorial-map-highlight");return true;
  }

  function finishNewUserGuide() {
    if(!tutorialStage)return false;
    S.tutorialSeen=true;clearNewUserGuideVisuals();persist();return true;
  }

  function render(save=false) {
    renderScene(); renderHud();
    dom.autoButton.disabled=false;
    dom.autoState.textContent=S.auto?"ON":"OFF"; dom.autoButton.classList.toggle("on",S.auto);
    if(save) persist();
  }

  function renderScene() {
    const bg=S.place==="home"?`home${S.house+1}.png`:S.place==="pond"?"pond.png":isAncient()?`${ANCIENT[S.place].bg}.png`:S.place==="cave_entrance"?"cave_entrance_camp.png":`${S.place}${S.grade+1}.png`;
    dom.scene.style.backgroundImage=`url("assets/bg/${bg}")`;
    dom.placeTitle.textContent=currentPlaceName();
    dom.scene.classList.toggle("worldtree-scene",isAncient());
    dom.scene.classList.toggle("ancient-golem-scene",S.place==="ancient_golem");
    dom.scene.classList.toggle("crystal-scene",S.grade===3&&["forest","mine","dungeon"].includes(S.place));
    const hasTarget=canWork();
    dom.targetArea.classList.toggle("hidden",!hasTarget);dom.targetHud.classList.toggle("hidden",!hasTarget);
    dom.bobber.classList.add("hidden"); dom.fishingLine.classList.add("hidden"); dom.fishingStatus.classList.add("hidden"); dom.character.classList.remove("fishing","casting","waiting","lifting","rewarding");
    if(isRestArea()) {
      dom.character.src=S.resting?"assets/sprites/rest/rest.png":"assets/sprites/rest/idle.png";
      dom.tapHint.textContent=S.resting?"화면을 탭하면 휴식 종료":"화면을 탭해 휴식 시작";
      if(S.resting){dom.fishingStatus.classList.remove("hidden");updateActivityStatus();}
    } else if(S.place==="pond") {
      dom.character.classList.add("fishing");
      const now=Date.now();
      if(fishingLiftUntil>now) { dom.character.src="assets/sprites/fishing/hook.png"; dom.character.classList.add("lifting"); }
      else if(fishingRewardAt>now) { dom.character.src="assets/sprites/fishing/idle.png"; dom.character.classList.add("rewarding"); }
      else if(S.fishState&&fishingCastUntil>now) { dom.character.src="assets/sprites/fishing/cast.png"; dom.character.classList.add("casting"); }
      else if(S.fishState) { dom.character.src="assets/sprites/fishing/cast.png"; dom.character.classList.add("waiting"); }
      else dom.character.src="assets/sprites/fishing/idle.png";
      if(S.fishState&&fishingCastUntil<=now) { dom.bobber.classList.remove("hidden"); dom.fishingLine.classList.remove("hidden"); dom.fishingStatus.classList.remove("hidden"); updateActivityStatus(); }
      dom.tapHint.textContent=S.fishState?"":"화면을 탭해 낚시 시작";
    } else {
      if(!S.target) newTarget();
      const type=currentWeaponType(); if(!actionLocked) dom.character.src=`assets/sprites/${type}/idle.png`;
      dom.targetImage.src=targetAsset(); dom.targetName.textContent=targetLabel();
      dom.targetHpFill.style.width=`${Math.max(0,S.target.hp/S.target.max*100)}%`;
      dom.targetHpText.textContent=`${Math.max(0,Math.ceil(S.target.hp)).toLocaleString()} / ${S.target.max.toLocaleString()}`;
      dom.tapHint.textContent="화면을 탭해 행동";
    }
  }

  function renderHud() {
    const hpMax=maxHp(),hpNow=Math.max(0,Math.floor(S.hp)),hpPercent=Math.max(0,Math.min(100,hpNow/hpMax*100));
    dom.level.textContent=`Lv.${S.lv}`; dom.hp.textContent=`${hpNow.toLocaleString()} / ${hpMax.toLocaleString()}`;dom.hpFill.style.width=`${hpPercent}%`;dom.hpMeter.setAttribute("aria-valuemax",String(hpMax));dom.hpMeter.setAttribute("aria-valuenow",String(hpNow));
    dom.attack.textContent=totalAttack().toLocaleString(); dom.place.textContent=currentPlaceName();
    dom.xpFill.style.width=`${S.lv>=MAX_LEVEL?100:S.xp/needXp()*100}%`; dom.xpText.textContent=S.lv>=MAX_LEVEL?"MAX":`${compactXp(S.xp)} / ${compactXp(needXp())}`;
    const gearSlots=Object.keys(GEAR_LABEL).map(type=>{
      const g=equipped(type); return g?`<div class="equip-slot" title="${TIERS[g.tier]} ${GEAR_LABEL[type]}"><img src="${gearIcon(g)}" alt="${GEAR_LABEL[type]}"><small>${GEAR_LABEL[type]}</small>${g.enh?`<i class="enh-badge">+${g.enh}</i>`:""}</div>`:`<div class="equip-slot empty"><small>${GEAR_LABEL[type]} 없음</small></div>`;
    }).join("");
    const foodIndex=Number.isInteger(S.equippedFood)&&foodCount(S.equippedFood)>0?S.equippedFood:null;
    const foodSlot=foodIndex!==null?`<div class="equip-slot food-slot" title="${RECIPES[foodIndex].name}"><img src="${foodIcon(foodIndex)}" alt="${RECIPES[foodIndex].name}"><i class="food-count-badge">x${foodCount(foodIndex).toLocaleString()}</i><small>음식</small></div>`:`<div class="equip-slot empty food-slot"><small>음식 없음</small></div>`;
    dom.equipped.innerHTML=gearSlots+foodSlot;
    dom.log.innerHTML=S.logs.slice().reverse().map(entry=>`<div class="log-entry ${entry.tone||""}"><img src="${entry.icon}" alt=""><div><time>${new Date(entry.at).toLocaleTimeString("ko-KR",{hour:"2-digit",minute:"2-digit"})}</time><br>${entry.text}</div></div>`).join("") || `<div class="log-entry"><img src="assets/ui/logo_mark.png" alt=""><div>이세계에서 눈을 떴습니다.</div></div>`;
  }

  function showScreen(name) {
    if(name!=="play"){setMenuOpen(false);clearNewUserGuideVisuals();}
    [dom.intro,dom.story,dom.bossPrelude,dom.play,dom.ending].forEach(x=>x.classList.remove("active"));
    ({intro:dom.intro,story:dom.story,bossPrelude:dom.bossPrelude,play:dom.play,ending:dom.ending})[name].classList.add("active");
  }

  function playSfx(name) {
    if(!S || !SFX_FILES.has(name) || S.settings.sfx<=0) return;
    const audio=new Audio(`assets/audio/sfx/${name}.ogg`); audio.volume=Math.min(1,S.settings.sfx); audio.play().catch(()=>{});
  }

  function setBgm(key) {
    if(!S || !BGM_FILES[key]) return;
    if(bgmKey===key&&bgm){bgm.volume=Math.min(1,S.settings.bgm*1.4);if(S.settings.bgm>0&&bgm.paused)bgm.play().catch(()=>{});return;}
    bgmKey=key;
    if(bgm){bgm.pause();bgm=null;}
    bgm=new Audio(`assets/audio/bgm/${BGM_FILES[key]}.ogg`); bgm.loop=true; bgm.volume=Math.min(1,S.settings.bgm*1.4);
    if(S.settings.bgm>0) bgm.play().catch(()=>{});
  }

  function toast(message,ms=1500) {
    clearTimeout(toastTimer); dom.toast.textContent=message; dom.toast.classList.add("show");
    toastTimer=setTimeout(()=>dom.toast.classList.remove("show"),ms);
  }

  function showConfirm(title,message,confirmText="확인") {
    return new Promise(resolve=>{
      dom.dialogTitle.textContent=title; dom.dialogMessage.textContent=message; dom.dialogConfirm.textContent=confirmText;
      dom.dialog.classList.add("open"); dom.dialog.setAttribute("aria-hidden","false");
      const finish=value=>{dom.dialog.classList.remove("open");dom.dialog.setAttribute("aria-hidden","true");dom.dialogConfirm.onclick=null;dom.dialogCancel.onclick=null;resolve(value);};
      dom.dialogConfirm.onclick=()=>finish(true); dom.dialogCancel.onclick=()=>finish(false);
    });
  }

  function costValue(key) {
    if(key.startsWith("tome_"))return capped(S.tomes?.[key.slice(5)]);
    const match=key.match(/(wood|ore|gold)(\d)/); return match ? S.res[match[1]][+match[2]] : 0;
  }
  function canPay(cost) { return Object.entries(cost).every(([key,value])=>costValue(key)>=value); }
  function pay(cost) {
    if(!canPay(cost))return false;
    for(const[key,value]of Object.entries(cost)){
      if(key.startsWith("tome_")){S.tomes[key.slice(5)]-=value;continue;}
      const m=key.match(/(wood|ore|gold)(\d)/);S.res[m[1]][+m[2]]-=value;
    }
    return true;
  }
  function costMeta(key) {
    if(key.startsWith("tome_")){const kind=key.slice(5);return {kind,name:TOME_LABEL[kind],icon:tomeIcon(kind)};}
    const m=key.match(/(wood|ore|gold)(\d)/); return {kind:m[1],grade:+m[2],name:`${GRADES[+m[2]]} ${RESOURCE_LABEL[m[1]]}`,icon:resourceIcon(m[1],+m[2])};
  }

  function secretItemMeta(key) {
    if(key==="dark_blessing")return {key,kind:"blessing",name:"칠흑의 가호",icon:"assets/items/dark_blessing.png",value:"강화 시 파괴 방지",description:blessingDescription()};
    if(key==="transcendence")return {key,kind:"special",name:"초월석",icon:"assets/items/transcendence_stone.png",value:"신의 장비 초월 강화",description:STACK_ITEMS.transcendence.description};
    const tome=String(key).match(/^tome_(wood|ore|gold)$/);
    if(tome)return {key,kind:"tome",name:TOME_LABEL[tome[1]],icon:tomeIcon(tome[1]),value:"재화",description:"신의 장비 제작과 비밀교환소에서 사용하는 비의서입니다."};
    let match=String(key).match(/^(wood|ore|gold)([0-2])$/);
    if(match){const kind=match[1],grade=+match[2];return {key,kind:"resource",name:`${GRADES[grade]} ${RESOURCE_LABEL[kind]}`,icon:resourceIcon(kind,grade),value:"재화",description:"장비를 제작하는 데 필요한 재료입니다."};}
    match=String(key).match(/^stone([0-2])$/);
    if(match){const grade=+match[1];return {key,kind:"stone",name:`${GRADES[grade]} 강화의 돌`,icon:stoneIcon(grade),value:"재화",description:"장비를 강화하는 데 필요한 재료입니다."};}
    match=String(key).match(/^food([0-5])$/);
    if(match){const index=+match[1],recipe=RECIPES[index];return {key,kind:"food",index,name:recipe.name,icon:foodIcon(index),value:`체력 +${recipe.heal.toLocaleString()}`,description:`보유 ${foodCount(index).toLocaleString()}개 · 마이페이지에서 장착 또는 섭취`};}
    return {key,kind:"unknown",name:key,icon:"assets/ui/logo_mark.png",value:"",description:""};
  }

  function secretItemCount(key) {
    if(key==="dark_blessing")return blessingCount();
    if(key==="transcendence")return stackCount("transcendence");
    const tome=String(key).match(/^tome_(wood|ore|gold)$/);if(tome)return capped(S.tomes[tome[1]]);
    let match=String(key).match(/^(wood|ore|gold)([0-2])$/);if(match)return capped(S.res[match[1]][+match[2]]);
    match=String(key).match(/^stone([0-2])$/);if(match)return capped(S.stones[+match[1]]);
    match=String(key).match(/^food([0-5])$/);if(match)return foodCount(+match[1]);
    return 0;
  }

  function canPaySecret(costs) { return costs.every(cost=>secretItemCount(cost.key)>=cost.amount); }

  function paySecret(costs) {
    if(!canPaySecret(costs))return false;
    for(const cost of costs){
      const tome=cost.key.match(/^tome_(wood|ore|gold)$/);if(tome){S.tomes[tome[1]]-=cost.amount;continue;}
      let match=cost.key.match(/^(wood|ore|gold)([0-2])$/);if(match){S.res[match[1]][+match[2]]-=cost.amount;continue;}
      match=cost.key.match(/^stone([0-2])$/);if(match){S.stones[+match[1]]-=cost.amount;continue;}
      match=cost.key.match(/^food([0-5])$/);if(match){S.foods[+match[1]]=capped(foodCount(+match[1])-cost.amount);}
    }
    return true;
  }

  function canReceiveSecret(reward) {
    const current=secretItemCount(reward.key);
    if(current+reward.amount>MAX_ITEM_COUNT)return false;
    const meta=secretItemMeta(reward.key);
    if(meta.kind==="unknown")return false;
    return !["food","blessing","special"].includes(meta.kind)||current>0||inventoryItemCount()<GEAR_CAPACITY;
  }

  function addSecretReward(reward) {
    if(!canReceiveSecret(reward))return false;
    if(reward.key==="transcendence"){addStack("transcendence",reward.amount);return true;}
    if(reward.key==="dark_blessing"){
      let item=S.gear.find(g=>g.type==="blessing");
      if(!item){item={id:"dark_blessing",type:"blessing",tier:0,enh:0,special:true,count:0};S.gear.push(item);}
      item.count=capped(blessingCount()+reward.amount);markGearUnseen(item.id);return true;
    }
    const tome=reward.key.match(/^tome_(wood|ore|gold)$/);if(tome){S.tomes[tome[1]]=capped(S.tomes[tome[1]]+reward.amount);return true;}
    let match=reward.key.match(/^(wood|ore|gold)([0-2])$/);if(match){S.res[match[1]][+match[2]]=capped(S.res[match[1]][+match[2]]+reward.amount);return true;}
    match=reward.key.match(/^stone([0-2])$/);if(match){S.stones[+match[1]]=capped(S.stones[+match[1]]+reward.amount);return true;}
    match=reward.key.match(/^food([0-5])$/);if(match){const index=+match[1];S.foods[index]=capped(foodCount(index)+reward.amount);markFoodUnseen(index);return true;}
    return false;
  }

  function secretRequirementHtml(costs) {
    return costs.map(cost=>{const meta=secretItemMeta(cost.key),have=secretItemCount(cost.key);return `<div class="requirement-row ${have<cost.amount?"missing":""}"><img src="${meta.icon}" alt=""><span>${meta.name}</span><b>${have.toLocaleString()} / ${cost.amount.toLocaleString()}</b></div>`;}).join("");
  }

  function secretCountdownLabel(now=Date.now()) {
    const seconds=Math.max(0,Math.ceil((secretResetAt(now)-now)/1000));
    const hours=String(Math.floor(seconds/3600)).padStart(2,"0"),minutes=String(Math.floor(seconds%3600/60)).padStart(2,"0"),remaining=String(seconds%60).padStart(2,"0");
    return `${hours}:${minutes}:${remaining}`;
  }

  function requirementHtml(cost) {
    if(!Object.keys(cost).length) return `<div class="requirement-row"><img src="assets/ui/profile.png" alt=""><span>기본 지급 장비</span><b>보유</b></div>`;
    return Object.entries(cost).map(([key,need])=>{const meta=costMeta(key),have=costValue(key);return `<div class="requirement-row ${have<need?"missing":""}"><img src="${meta.icon}" alt=""><span>${meta.name}</span><b>${have.toLocaleString()} / ${need.toLocaleString()}</b></div>`;}).join("");
  }

  function walletHtml() {
    const cards=[];
    for(const kind of ["wood","ore","gold"]) for(let grade=0;grade<3;grade++) cards.push(`<div class="wallet-card"><img src="${resourceIcon(kind,grade)}" alt=""><span>${GRADES[grade]} ${RESOURCE_LABEL[kind]}<b>${S.res[kind][grade].toLocaleString()}</b></span></div>`);
    for(let grade=0;grade<3;grade++) cards.push(`<div class="wallet-card"><img src="${stoneIcon(grade)}" alt=""><span>${GRADES[grade]} 강화돌<b>${S.stones[grade].toLocaleString()}</b></span></div>`);
    for(const kind of Object.keys(TOME_LABEL))cards.push(`<div class="wallet-card tome-card"><img src="${tomeIcon(kind)}" alt=""><span>${TOME_LABEL[kind]}<b>${capped(S.tomes?.[kind]).toLocaleString()}</b></span></div>`);
    return `<div class="resource-wallet">${cards.join("")}</div>`;
  }

  function openView(type,args={},stack=true) {
    setMenuOpen(false);
    if(stack) overlayStack.push({type,args}); else overlayStack[overlayStack.length-1]={type,args};
    dom.overlay.classList.add("open"); dom.overlay.setAttribute("aria-hidden","false"); setBgm(overlayBgmKey()); renderView();
  }

  function overlayBgmKey() { return inCave()&&["map","door"].includes(overlayStack[overlayStack.length-1]?.type)?"cave_map":"map"; }

  function renderView() {
    const view=overlayStack[overlayStack.length-1]; if(!view) return closeOverlay();
    const renderers={map:renderMap,tier:renderTier,workshop:renderWorkshop,realestate:renderEstate,cooking:renderCooking,enhance:renderEnhance,profile:renderProfile,settings:renderSettings,door:renderOldDoor};
    renderers[view.type](view.args||{});
  }

  function setOverlayHeader(title) { dom.overlayTitle.textContent=title; }

  function closeOverlay() {
    overlayStack=[]; dom.overlay.classList.remove("open"); dom.overlay.setAttribute("aria-hidden","true");
    if(dom.play.classList.contains("active")) setBgm(S.place);
  }

  function overlayBack() {
    playSfx("ui_back");
    if(overlayStack.length>1){overlayStack.pop();setBgm(overlayBgmKey());renderView();}else closeOverlay();
  }

  function renderMap() {
    setOverlayHeader("지도");
    if(inCave()){
      setOverlayHeader("동굴 지도");
      dom.overlayContent.innerHTML=`<div class="map-area cave-map"><img class="cave-map-art" src="assets/bg/cave_map.png" alt="" draggable="false"><button class="cave-exit" data-do="travel" data-place="home" aria-label="집으로 나가기"><img src="assets/ui/cave_exit.png" alt="나가기"></button><button class="map-point cave-door" data-do="old-door">오래된 문</button><button class="map-point cave-home" data-do="travel" data-place="cave_entrance">동굴입구</button>${Object.entries(ANCIENT).map(([place,boss])=>`<button class="map-point cave-${place}" data-do="travel" data-place="${place}">${boss.name}</button>`).join("")}</div>`;return;
    }
    refreshWorldGateUnlock();
    const world=S.worldGateUnlocked?`<button class="map-point world" data-do="world">원래세계로 가는 문</button>`:"";
    dom.overlayContent.innerHTML=`<div class="map-area">${world}<button class="map-point home" data-do="travel" data-place="home">집</button><button class="map-point forest" data-do="tier" data-place="forest">숲</button><button class="map-point pond" data-do="travel" data-place="pond">연못</button><button class="map-point mine" data-do="tier" data-place="mine">광산</button><button class="map-point dungeon" data-do="tier" data-place="dungeon">던전</button></div>`;
  }

  function renderTier({place}) {
    setOverlayHeader(`${PLACE_LABEL[place]} 선택`);
    dom.overlayContent.innerHTML=`<div class="tier-grid">${[0,1,2,3].map(grade=>`<button class="tier-option ${AREA_ASSET_GRADES[grade]}" data-do="travel" data-place="${place}" data-grade="${grade}"><img src="assets/targets/${place==="forest"?"tree":place==="mine"?"ore":"monster"}_${AREA_ASSET_GRADES[grade]}.png" alt=""><span><strong>${GRADES[grade]} ${PLACE_LABEL[place]}</strong><small>HP ${TARGET_STATS[grade].min.toLocaleString()}~${TARGET_STATS[grade].max.toLocaleString()} · 방어력 ${TARGET_STATS[grade].def.toLocaleString()} · EXP ${compactXp(targetXp(grade))}${grade===3?" · 반사 피해 5~20":""}</small></span></button>`).join("")}</div>`;
  }

  function refreshAncientShopUnlock() {
    if(!S)return false;
    if(endingCount()>0&&Object.keys(ANCIENT).every(place=>S.ancientDefeated?.[place]===true))S.ancientShopUnlocked=true;
    return endingCount()>0&&S.ancientShopUnlocked===true;
  }

  function workshopTabsHtml(active) {
    const gearTabs=Object.keys(GEAR_LABEL).map(key=>`<button class="${key===active?"active":""}" data-do="workshop-type" data-type="${key}">${GEAR_LABEL[key]}</button>`).join("");
    const secretTab=secretExchangeVisible()?`<button class="secret-tab ${active==="secret"?"active":""}" data-do="workshop-type" data-type="secret">비밀교환소</button>`:"";
    const ancientTab=refreshAncientShopUnlock()?`<button class="ancient-tab ${active==="ancient"?"active":""}" data-do="workshop-type" data-type="ancient">고대 상점</button>`:"";
    return `<div class="category-tabs">${gearTabs}${secretTab}${ancientTab}</div>`;
  }

  function ancientShopRewardMeta(item) {
    if(!item.gearType)return secretItemMeta(item.reward.key);
    const gear={type:item.gearType,tier:4,enh:5};
    return {name:gearDisplayName(gear),icon:gearIcon(gear),value:gearEffectText(gear),description:"같은 장비를 여러 개 교환할 수 있습니다."};
  }

  function canReceiveAncientShop(item) {
    return item.gearType?inventoryItemCount()<GEAR_CAPACITY:canReceiveSecret(item.reward);
  }

  function renderAncientShop() {
    if(!refreshAncientShopUnlock()){selectedWorkshop={type:"axe",tier:1};return renderWorkshop();}
    const item=ANCIENT_SHOP_ITEMS.find(item=>item.id===selectedAncientShopId)||ANCIENT_SHOP_ITEMS[0];
    selectedAncientShopId=item.id;
    const meta=ancientShopRewardMeta(item),label=meta.name+(item.reward?` x${item.reward.amount.toLocaleString()}`:"");
    setOverlayHeader("고대 상점");
    dom.overlayContent.innerHTML=`${workshopTabsHtml("ancient")}<div class="detail-card"><div class="detail-hero"><div class="detail-icon"><img src="${meta.icon}" alt="">${item.gearType?'<i class="enh-badge">+5</i>':""}</div><div class="detail-copy"><h3>${label}</h3><p class="value">${meta.value}</p><p>${meta.description}</p></div></div><div class="requirements"><div class="section-title">보유 아이템 / 필요 아이템</div>${secretRequirementHtml(item.costs)}<button class="primary-button wide-action ancient-exchange-button" data-do="ancient-exchange" ${canPaySecret(item.costs)&&canReceiveAncientShop(item)?"":"disabled"}>교환하기</button></div></div><div class="section-title">교환 목록</div><div class="item-list">${ANCIENT_SHOP_ITEMS.map(entry=>{const reward=ancientShopRewardMeta(entry);return `<button class="item-card ${entry.id===item.id?"selected":""}" data-do="ancient-shop-item" data-id="${entry.id}"><img src="${reward.icon}" alt=""><span><b>${reward.name}${entry.reward?` x${entry.reward.amount.toLocaleString()}`:""}</b><small>${reward.value}</small></span></button>`;}).join("")}</div><div class="section-title">보유 재화</div>${walletHtml()}`;
  }

  function exchangeSelectedAncientShop() {
    if(!refreshAncientShopUnlock())return false;
    const item=ANCIENT_SHOP_ITEMS.find(entry=>entry.id===selectedAncientShopId);
    if(!item||!canPaySecret(item.costs)){toast("교환에 필요한 아이템이 부족합니다.");playSfx("ui_error");return false;}
    if(!canReceiveAncientShop(item)){toast(item.gearType||(["dark_blessing","transcendence"].includes(item.reward.key)&&secretItemCount(item.reward.key)===0)?"보관함이 가득 찼습니다.":"보유 한도를 초과해 교환할 수 없습니다.");playSfx("ui_error");return false;}
    if(!paySecret(item.costs))return false;
    if(item.gearType){
      const gear={id:newId(item.gearType),type:item.gearType,tier:4,enh:5};
      S.gear.push(gear);markGearUnseen(gear.id);refreshWorldGateUnlock(true);
    }else addSecretReward(item.reward);
    const meta=ancientShopRewardMeta(item);addLog(`고대 상점: ${meta.name}${item.reward?` x${item.reward.amount.toLocaleString()}`:""} 교환 완료.`,meta.icon,"rare");
    playSfx("purchase");toast("교환이 완료되었습니다.");renderAncientShop();renderHud();persist();return true;
  }

  function renderWorkshop() {
    ensureSecretExchange(Date.now());
    if(selectedWorkshop.type==="ancient")return renderAncientShop();
    if(selectedWorkshop.type==="secret"){
      if(secretExchangeVisible())return renderSecretExchange();
      selectedWorkshop={type:"axe",tier:1};
    }
    const {type,tier}=selectedWorkshop, cost=GEAR_COST[type][tier], sample={type,tier,enh:0};
    setOverlayHeader("제작소");
    const stat=gearEffectText(sample);
    dom.overlayContent.innerHTML=`
      ${workshopTabsHtml(type)}
      <div class="detail-card"><div class="detail-hero"><div class="detail-icon"><img src="${gearIcon(sample)}" alt=""></div><div class="detail-copy"><h3>${TIERS[tier]} ${GEAR_LABEL[type]}</h3><p class="value">${stat}</p><p>${tier===0?"처음 지급되는 기본 장비입니다.":"같은 장비를 여러 개 제작할 수 있습니다."}</p></div></div><div class="requirements"><div class="section-title">보유 아이템 / 필요 아이템</div>${requirementHtml(cost)}<button class="primary-button wide-action" data-do="craft" ${tier===0||!canPay(cost)||crafting?"disabled":""}>${tier===0?"기본 지급":crafting?"제작 완료!":"제작하기"}</button></div></div>
      <div class="section-title">제작 목록</div><div class="item-list">${[0,1,2,3,4].map(i=>{const item={type,tier:i,enh:0};return `<button class="item-card ${i===tier?"selected":""}" data-do="workshop-tier" data-tier="${i}"><img src="assets/items/${type}_${i}.png" alt=""><span><b>${TIERS[i]} ${GEAR_LABEL[type]}</b><small>${gearEffectText(item)}</small></span></button>`;}).join("")}</div>
      <div class="section-title">보유 재화</div>${walletHtml()}`;
  }

  function renderSecretExchange(now=Date.now()) {
    ensureSecretExchange(now);
    const offers=activeSecretOffers(now);
    if(!offers.length){selectedWorkshop={type:"axe",tier:1};return renderWorkshop();}
    let offer=offers.find(item=>item.id===selectedSecretOfferId)||offers[0];selectedSecretOfferId=offer.id;
    const reward=secretItemMeta(offer.reward.key),canExchange=canPaySecret(offer.costs)&&canReceiveSecret(offer.reward);
    setOverlayHeader("비밀교환소");
    dom.overlayContent.innerHTML=`
      ${workshopTabsHtml("secret")}
      <div class="detail-card secret-detail"><div class="detail-hero"><div class="detail-icon"><img src="${reward.icon}" alt=""></div><div class="detail-copy"><h3>${reward.name} x${offer.reward.amount.toLocaleString()}</h3><p class="value">${reward.value}</p><p>${reward.description}</p></div></div><div class="requirements"><div class="section-title">보유 아이템 / 필요 아이템</div>${secretRequirementHtml(offer.costs)}<button class="primary-button wide-action secret-exchange-button" data-do="secret-exchange" data-secret-countdown ${canExchange?"":"disabled"}>교환하기 · ${secretCountdownLabel(now)}</button></div></div>
      <div class="section-title">한정 교환 목록 · 남은 ${offers.length}/${SECRET_EXCHANGE_OFFER_COUNT}</div><div class="item-list">${offers.map(item=>{const meta=secretItemMeta(item.reward.key);return `<button class="item-card ${item.id===offer.id?"selected":""}" data-do="secret-offer" data-id="${item.id}"><img src="${meta.icon}" alt=""><span><b>${meta.name} x${item.reward.amount.toLocaleString()}</b><small>${item.costs.map(cost=>`${secretItemMeta(cost.key).name} ${cost.amount.toLocaleString()}`).join(" · ")}</small></span></button>`;}).join("")}</div>
      <div class="section-title">보유 재화</div>${walletHtml()}`;
  }

  function exchangeSelectedSecret(now=Date.now()) {
    const changed=ensureSecretExchange(now);
    if(changed){toast("교환 목록이 갱신되었습니다.");renderSecretExchange(now);return false;}
    const offer=activeSecretOffers(now).find(item=>item.id===selectedSecretOfferId);
    if(!offer){renderWorkshop();return false;}
    if(!canPaySecret(offer.costs)){toast("교환에 필요한 아이템이 부족합니다.");playSfx("ui_error");return false;}
    if(!canReceiveSecret(offer.reward)){toast(["food","blessing"].includes(secretItemMeta(offer.reward.key).kind)&&secretItemCount(offer.reward.key)===0?"보관함이 가득 찼습니다.":"보유 한도를 초과해 교환할 수 없습니다.");playSfx("ui_error");return false;}
    if(!paySecret(offer.costs)||!addSecretReward(offer.reward))return false;
    offer.claimed=true;
    const reward=secretItemMeta(offer.reward.key);addLog(`비밀교환소: ${reward.name} x${offer.reward.amount.toLocaleString()} 교환 완료.`,reward.icon,"rare");
    playSfx("purchase");toast("교환이 완료되었습니다.");
    const remaining=activeSecretOffers(now);selectedSecretOfferId=remaining[0]?.id||null;
    if(!remaining.length)selectedWorkshop={type:"axe",tier:1};
    renderWorkshop();renderHud();persist();return true;
  }

  function craftSelected() {
    if(crafting)return;
    if(!Object.hasOwn(GEAR_COST,selectedWorkshop.type))return;
    const {type,tier}=selectedWorkshop, cost=GEAR_COST[type][tier];
    if(inventoryItemCount()>=GEAR_CAPACITY){toast("보관함이 가득 찼습니다. 장비를 버리거나 음식을 사용해 주세요.");playSfx("ui_error");return;}
    if(tier===0||!pay(cost)){playSfx("ui_error");return;}
    crafting=true;
    const gear={id:newId(type),type,tier,enh:0};S.gear.push(gear);markGearUnseen(gear.id);refreshWorldGateUnlock(true);addLog(`${TIERS[tier]} ${GEAR_LABEL[type]} 제작 완료.`,gearIcon(gear),"good");playSfx("purchase");toast("제작 완료!",1500);renderWorkshop();renderHud();persist();
    setTimeout(()=>{crafting=false;if(dom.overlay.classList.contains("open"))renderWorkshop();},1000);
  }

  function renderEstate() {
    const house=HOUSES[selectedHouse],owned=S.houses[selectedHouse]; setOverlayHeader("부동산");
    dom.overlayContent.innerHTML=`<div class="detail-card"><div class="detail-hero"><div class="detail-icon"><img src="assets/bg/home${selectedHouse+1}.png" alt=""></div><div class="detail-copy"><h3>${house.name}</h3><p class="value">1초마다 체력 +${house.heal}</p><p>${S.house===selectedHouse?"현재 휴식처":owned?"보유 중":"미보유"}</p></div></div><div class="requirements"><div class="section-title">보유 아이템 / 필요 아이템</div>${requirementHtml(house.cost)}<button class="primary-button wide-action" data-do="house-action" ${!owned&&!canPay(house.cost)?"disabled":""}>${owned?(S.house===selectedHouse?"사용 중":"휴식처로 지정"):"구입하기"}</button></div></div><div class="section-title">매물 목록</div><div class="item-list">${HOUSES.map((h,i)=>`<button class="item-card ${i===selectedHouse?"selected":""}" data-do="house-select" data-house="${i}"><img src="assets/bg/home${i+1}.png" alt=""><span><b>${h.name}</b><small>1초당 +${h.heal} · ${S.houses[i]?"보유":"미보유"}</small></span></button>`).join("")}</div>`;
  }

  function houseAction() {
    const h=HOUSES[selectedHouse];
    if(S.houses[selectedHouse]) { S.house=selectedHouse; addLog(`${h.name}을 휴식처로 지정.`,"assets/ui/realestate.png","good"); playSfx("equip"); }
    else if(pay(h.cost)) { S.houses[selectedHouse]=true; addLog(`${h.name} 구입 완료.`,"assets/ui/realestate.png","good"); playSfx("purchase"); }
    renderEstate();render();persist();
  }

  function fishRequirementHtml(cost) {
    return Object.entries(cost).map(([name,need])=>{const have=S.fish[name];return `<div class="requirement-row ${have<need?"missing":""}"><img src="${fishIcon(name)}" alt=""><span>${name}</span><b>${have.toLocaleString()} / ${need.toLocaleString()}</b></div>`;}).join("");
  }
  function canFishPay(cost){return Object.entries(cost).every(([n,v])=>S.fish[n]>=v);}
  function fishPay(cost){if(!canFishPay(cost))return false;for(const[n,v]of Object.entries(cost))S.fish[n]-=v;return true;}

  function renderCooking() {
    const recipe=RECIPES[selectedRecipe],needsSlot=foodCount(selectedRecipe)<=0,storageFull=needsSlot&&inventoryItemCount()>=GEAR_CAPACITY;setOverlayHeader("요리");
    dom.overlayContent.innerHTML=`<div class="detail-card"><div class="detail-hero"><div class="detail-icon"><img src="assets/foods/${recipe.icon}.png" alt=""></div><div class="detail-copy"><h3>${recipe.name}</h3><p class="value">체력 +${recipe.heal.toLocaleString()}</p><p>보유 ${foodCount(selectedRecipe).toLocaleString()}개 · 마이페이지에서 장착 또는 섭취</p></div></div><div class="requirements"><div class="section-title">보유 아이템 / 필요 아이템</div>${fishRequirementHtml(recipe.cost)}<button class="primary-button wide-action" data-do="cook" ${!canFishPay(recipe.cost)||foodCount(selectedRecipe)>=MAX_ITEM_COUNT||storageFull?"disabled":""}>요리하기</button></div></div><div class="section-title">요리 목록</div><div class="item-list">${RECIPES.map((r,i)=>`<button class="item-card ${i===selectedRecipe?"selected":""}" data-do="recipe-select" data-recipe="${i}"><img src="assets/foods/${r.icon}.png" alt=""><span><b>${r.name}</b><small>체력 +${r.heal.toLocaleString()} · 보유 x${foodCount(i).toLocaleString()}</small></span></button>`).join("")}</div><div class="section-title">보유 낚시 재료</div><div class="resource-wallet">${FISH.map(name=>`<div class="wallet-card"><img src="${fishIcon(name)}" alt=""><span>${name}<b>${S.fish[name].toLocaleString()}</b></span></div>`).join("")}</div>`;
  }

  function cookSelected() {
    const r=RECIPES[selectedRecipe];
    if(foodCount(selectedRecipe)<=0&&inventoryItemCount()>=GEAR_CAPACITY){toast("보관함이 가득 찼습니다. 장비를 버리거나 음식을 사용해 주세요.");playSfx("ui_error");return;}
    if(foodCount(selectedRecipe)>=MAX_ITEM_COUNT||!fishPay(r.cost)){playSfx("ui_error");return;}
    S.foods[selectedRecipe]=capped(foodCount(selectedRecipe)+1);
    markFoodUnseen(selectedRecipe);
    const message=`${r.name} 1개를 만들었습니다.`;
    addLog(message,foodIcon(selectedRecipe),"good");playSfx("cook");toast(message);renderCooking();renderHud();persist();
  }

  function isTranscendenceAttempt(g) { return g.tier===4&&g.enh>=10; }
  function enhRequirements(g) {
    if(isTranscendenceAttempt(g))return {transcendence:1};
    const step=g.enh+1;
    if(g.tier<=1)return{0:step}; if(g.tier===2)return{0:step,1:step}; if(g.tier===3)return{1:step,2:step}; return{2:step*2};
  }
  function enhChance(g){return isTranscendenceAttempt(g)?30:95-g.enh*5;}
  function maxEnhancement(g){return g.tier===4&&transcendenceUnlocked()?Infinity:10;}
  function enhancementHave(key){return key==="transcendence"?stackCount(key):S.stones[key];}

  function renderEnhance() {
    const candidates=S.gear.filter(g=>!g.special);let g=gearById(selectedEnhanceId);if(!g||g.special){g=candidates[0];selectedEnhanceId=g?.id||null;}
    setOverlayHeader("강화");
    if(!g){dom.overlayContent.innerHTML="<p>강화할 장비가 없습니다.</p>";return;}
    const req=g.enh<maxEnhancement(g)?enhRequirements(g):{},ok=Object.entries(req).every(([k,v])=>enhancementHave(k)>=v);
    const transcending=transcendenceUnlocked()&&isTranscendenceAttempt(g);
    const failureHint=g.tier===0?"실패해도 보존":transcending?(blessingCount()>0?"실패 시 장비 파괴(칠흑의 가호 사용불가)":"실패 시 장비 파괴"):blessingCount()>0?`실패 시 칠흑의 가호 자동 사용 · 보유 ${blessingCount().toLocaleString()}개`:"실패 시 장비 파괴";
    const reqHtml=Object.entries(req).map(([grade,need])=>`<div class="requirement-row ${enhancementHave(grade)<need?"missing":""}"><img src="${grade==="transcendence"?"assets/items/transcendence_stone.png":stoneIcon(+grade)}" alt=""><span>${grade==="transcendence"?"초월석":`${GRADES[grade]} 강화의 돌`}</span><b>${enhancementHave(grade).toLocaleString()} / ${need}</b></div>`).join("");
    dom.overlayContent.innerHTML=`<div class="detail-card"><div class="detail-hero"><div class="detail-icon"><img src="${gearIcon(g)}" alt="">${g.enh?`<i class="enh-badge">+${g.enh}</i>`:""}</div><div class="detail-copy"><h3>${gearDisplayName(g)}</h3><p class="value">${gearEffectText(g)}</p><p>${g.enh>=maxEnhancement(g)?"최대 강화":`성공 확률 ${enhChance(g)}%`}${g.enh>=maxEnhancement(g)?"":`<br>${failureHint}`}</p></div></div><div class="requirements"><div class="section-title">보유 아이템 / 필요 아이템</div>${g.enh>=maxEnhancement(g)?`<div class="requirement-row"><img src="assets/ui/enhance.png" alt=""><span>최대 강화입니다</span><b>+${maxEnhancement(g)}</b></div>`:reqHtml}<button class="primary-button wide-action" data-do="enhance-now" ${g.enh>=maxEnhancement(g)||!ok||enhancing?"disabled":""}>${enhancing?"강화 중입니다…":"강화 시작"}</button></div></div><div class="section-title">보유 장비</div><div class="item-list">${candidates.map(item=>`<button class="item-card ${item.id===g.id?"selected":""}" data-do="enhance-select" data-id="${item.id}"><img src="${gearIcon(item)}" alt=""><span><b>${gearDisplayName(item)}</b><small>${gearEffectText(item)}</small></span></button>`).join("")}</div>`;
  }

  function enhanceNow() {
    const g=gearById(selectedEnhanceId);if(!g||g.special||g.enh>=maxEnhancement(g)||enhancing)return;const req=enhRequirements(g),transcending=isTranscendenceAttempt(g);
    if(!Object.entries(req).every(([k,v])=>enhancementHave(k)>=v)){playSfx("ui_error");return;}
    for(const[k,v]of Object.entries(req)){if(k==="transcendence")consumeStack(k,v);else S.stones[k]-=v;}enhancing=true;playSfx("enhance_start");renderEnhance();toast("강화 중입니다…",3900);persist();
    setTimeout(()=>{
      if(!S.gear.includes(g)||S.ended){enhancing=false;return;}
      const success=rand()*100<enhChance(g);enhancing=false;
      if(success){g.enh++;markGearUnseen(g.id);addLog(`${TIERS[g.tier]} ${GEAR_LABEL[g.type]} +${g.enh} 강화 성공!`,gearIcon(g),"good");playSfx("enhance_success");toast(`강화 성공! +${g.enh}`);}
      else if(g.tier===0){addLog(`허름한 ${GEAR_LABEL[g.type]} 강화 실패. 장비는 보존되었습니다.`,gearIcon(g),"warn");playSfx("enhance_fail");toast("강화 실패 · 장비 보존");}
      else if(!transcending&&consumeBlessing()){addLog(`${gearDisplayName(g)} 강화 실패. 칠흑의 가호 1개를 사용하여 장비 파괴를 막았습니다.`,"assets/items/dark_blessing.png","good");playSfx("enhance_fail");toast("칠흑의 가호 사용 · 장비 보존");}
      else {const label=`${TIERS[g.tier]} ${GEAR_LABEL[g.type]}${g.enh?` +${g.enh}`:""}`;S.gear=S.gear.filter(x=>x.id!==g.id);markGearSeen(g.id);if(S.equipped[g.type]===g.id){const replacement=S.gear.filter(x=>x.type===g.type).sort((a,b)=>gearPower(b)-gearPower(a))[0];S.equipped[g.type]=replacement?.id||null;if(g.type==="armor")S.hp=Math.min(S.hp,maxHp());}selectedEnhanceId=null;addLog(`${label} 강화 실패. 장비가 파괴되었습니다.`,gearIcon(g),"warn");playSfx("gear_break");toast("강화 실패 · 장비 파괴");}
      if(dom.overlay.classList.contains("open"))renderView();render();persist();
    },4000);
  }

  function renderProfile() {
    const visibleGear=S.gear.filter(item=>item.type!=="transcendence"||transcendenceUnlocked());
    const foodSelected=Number.isInteger(selectedFoodIndex)&&foodCount(selectedFoodIndex)>0;
    let g=null;
    if(!foodSelected){g=visibleGear.find(item=>item.id===selectedGearId);if(!g){g=equipped("axe")||visibleGear[0];selectedGearId=g?.id||null;}}
    setOverlayHeader("마이페이지");
    let detail="";
    if(foodSelected) {
      const recipe=RECIPES[selectedFoodIndex],isEquipped=S.equippedFood===selectedFoodIndex;
      detail=`<div class="detail-card"><div class="detail-hero"><div class="detail-icon"><img src="${foodIcon(selectedFoodIndex)}" alt=""></div><div class="detail-copy"><h3>${recipe.name} x${foodCount(selectedFoodIndex).toLocaleString()}</h3><p class="value">체력 +${recipe.heal.toLocaleString()}</p><p>${isEquipped?"현재 장착 중 · 체력 0에서 자동 섭취":"보유 중"}</p></div></div><div class="requirements profile-actions"><button class="primary-button" data-do="equip-food" ${isEquipped?"disabled":""}>${isEquipped?"장착 중":"장착하기"}</button><button class="secondary-button" data-do="${isEquipped?"unequip-food":"eat-food"}" ${!isEquipped&&S.hp>=maxHp()?"disabled":""}>${isEquipped?"장착 해제":"즉시먹기"}</button></div></div>`;
    } else if(g) {
      const isEquipped=!g.special&&S.equipped[g.type]===g.id;
      const equipDisabled=g.special||isEquipped,discardDisabled=g.special||g.tier===0||isEquipped;
      detail=`<div class="detail-card"><div class="detail-hero"><div class="detail-icon"><img src="${gearIcon(g)}" alt="">${g.enh?`<i class="enh-badge">+${g.enh}</i>`:""}</div><div class="detail-copy"><h3>${gearDisplayName(g)}${g.special?` x${specialStackCount(g).toLocaleString()}`:""}</h3><p class="value">${gearEffectText(g)}</p><p>${g.special?specialDescription(g):isEquipped?"현재 장착 중":"보유 중"}</p></div></div><div class="requirements profile-actions"><button class="primary-button" data-do="equip" ${equipDisabled?"disabled":""}>${g.special?"장착 불가":isEquipped?"장착 중":"장착하기"}</button><button class="danger-button" data-do="discard" ${discardDisabled?"disabled":""}>${g.special||g.tier===0?"버리기 불가":"버리기"}</button></div></div>`;
    }
    const foodCards=RECIPES.map((recipe,index)=>foodCount(index)>0?`<button class="item-card ${foodSelected&&index===selectedFoodIndex?"selected":""} ${S.unseenFoodIndices.includes(index)?"unseen":""}" data-do="food-select" data-food="${index}"><img src="${foodIcon(index)}" alt=""><span><b>${recipe.name} <em class="food-stack">x${foodCount(index).toLocaleString()}</em></b><small>${S.equippedFood===index?"장착 중":"보유"}</small></span></button>`:"").join("");
    const gearCards=visibleGear.map(item=>`<button class="item-card ${!foodSelected&&item.id===g?.id?"selected":""} ${S.unseenGearIds.includes(item.id)?"unseen":""}" data-do="gear-select" data-id="${item.id}"><img src="${gearIcon(item)}" alt=""><span><b>${gearDisplayName(item)}${item.special?` <em class="food-stack">x${specialStackCount(item).toLocaleString()}</em>`:""}</b><small>${item.special?(item.type==="blessing"?"강화 시 파괴 방지":"영구 징표"):S.equipped[item.type]===item.id?"장착 중":"보유"}</small></span></button>`).join("");
    dom.overlayContent.innerHTML=`${detail}<div class="section-title">보유 장비 ${inventoryItemCount()}/${GEAR_CAPACITY}</div><div class="gear-inventory-box"><div class="item-list">${gearCards}${foodCards}</div></div><div class="section-title">보유 재화</div>${walletHtml()}<div class="section-title">낚시 재료</div><div class="resource-wallet">${FISH.map(name=>`<div class="wallet-card"><img src="${fishIcon(name)}" alt=""><span>${name}<b>${S.fish[name].toLocaleString()}</b></span></div>`).join("")}</div>`;
  }

  function equipSelected() {
    const g=gearById(selectedGearId);if(!g||g.special)return;S.equipped[g.type]=g.id;if(S.hp>maxHp())S.hp=maxHp();addLog(`${gearDisplayName(g)} 장착.`,gearIcon(g),"good");playSfx("equip");renderProfile();render();persist();
  }

  function equipSelectedFood() {
    if(!Number.isInteger(selectedFoodIndex)||foodCount(selectedFoodIndex)<=0)return;
    S.equippedFood=selectedFoodIndex;
    addLog(`${RECIPES[selectedFoodIndex].name} 장착. 체력 0에서 자동으로 먹습니다.`,foodIcon(selectedFoodIndex),"good");
    playSfx("equip");renderProfile();render();persist();
  }

  function unequipSelectedFood() {
    if(!Number.isInteger(selectedFoodIndex)||S.equippedFood!==selectedFoodIndex)return;
    const index=selectedFoodIndex;S.equippedFood=null;
    addLog(`${RECIPES[index].name} 장착 해제.`,foodIcon(index));
    playSfx("equip");renderProfile();render();persist();
  }

  function eatSelectedFood() {
    if(!Number.isInteger(selectedFoodIndex)||!consumeFood(selectedFoodIndex)){playSfx("ui_error");return;}
    if(foodCount(selectedFoodIndex)<=0)selectedFoodIndex=null;
    renderProfile();render();persist();
  }

  async function discardSelected() {
    const g=gearById(selectedGearId);if(!g)return;
    if(g.special){toast(`${gearDisplayName(g)}: 버릴 수 없습니다.`);playSfx("ui_error");return;}
    if(g.tier===0){toast("허름한 장비는 버릴 수 없습니다.");playSfx("ui_error");return;}
    if(S.equipped[g.type]===g.id){toast("장착 중인 장비는 버릴 수 없습니다.");playSfx("ui_error");return;}
    const label=gearDisplayName(g);
    const yes=await showConfirm("장비 버리기",`${label} 장비를 버리시겠습니까?\n버린 장비는 복구할 수 없습니다.`,"버리기");
    if(!yes)return;
    S.gear=S.gear.filter(item=>item.id!==g.id);markGearSeen(g.id);selectedGearId=S.gear[0]?.id||null;addLog(`${label} 장비를 버렸습니다.`,gearIcon(g),"warn");playSfx("ui_confirm");renderProfile();render();persist();
  }

  function renderSettings() {
    setOverlayHeader("설정");
    dom.overlayContent.innerHTML=`<div class="settings-group"><label><span>BGM</span><input type="range" min="0" max="100" value="${Math.round(S.settings.bgm*100)}" data-setting="bgm"><b>${Math.round(S.settings.bgm*100)}%</b></label><label><span>효과음</span><input type="range" min="0" max="100" value="${Math.round(S.settings.sfx*100)}" data-setting="sfx"><b>${Math.round(S.settings.sfx*100)}%</b></label></div><div class="settings-actions"><button class="danger-button" data-do="quit">게임 종료</button><button class="danger-button" data-do="reset">세이브 초기화</button></div><p class="section-title">진행 상황은 자동 저장됩니다 · 버전 ${APP_VERSION}</p>`;
  }

  function clearCinematicTimers() { if(endingAudio){endingAudio.pause();endingAudio=null;} cinematicToken++; for(const timer of cinematicTimers) clearTimeout(timer); cinematicTimers=[]; }
  function cinematicLater(callback,delay,token=cinematicToken) { const timer=setTimeout(()=>{if(token===cinematicToken)callback();},delay);cinematicTimers.push(timer);return timer; }

  async function worldConfirm() {
    if(!refreshWorldGateUnlock())return;
    S.auto=false;S.fishState=null;await persist();closeOverlay();startBossPrelude();
  }
  function startBossPrelude() {
    clearCinematicTimers();const token=cinematicToken;
    showScreen("bossPrelude");$("bossChallenge").classList.add("hidden");setBgm("cave_entrance");
    cinematicLater(()=>$("bossChallenge").classList.remove("hidden"),BOSS_PRELUDE_MS,token);
  }
  function startFinalBattle() {
    clearCinematicTimers();showScreen("play");travel("cave_entrance");
  }
  function doorRequirements() {
    const amount=ENDING_REVIEW_RELEASE?0:endingCount()>0?100:1;
    return {token_wood:amount,token_ore:amount,token_gold:amount};
  }
  function canEnterEnding() {return Object.entries(doorRequirements()).every(([type,n])=>stackCount(type)>=n);}
  function renderOldDoor() {
    setOverlayHeader("오래된 문");
    const rows=Object.entries(doorRequirements()).map(([type,n])=>`<div class="requirement-row ${stackCount(type)<n?"missing":""}"><img src="assets/items/${STACK_ITEMS[type].icon}.png" alt=""><span>${STACK_ITEMS[type].name}</span><b>${stackCount(type).toLocaleString()} / ${n}</b></div>`).join("");
    const egg=endingCount()>0?`<div class="requirement-row"><img src="assets/items/easter_egg.png" alt=""><span>이스터에그</span><b>${endingCount().toLocaleString()} / 1</b></div>`:"";
    dom.overlayContent.innerHTML=`<div class="detail-card old-door-detail"><h3>고대의 증표를 사용하여 문을 엽니다</h3><div class="requirements"><div class="section-title">보유 아이템 / 필요 아이템</div>${egg}${rows}<button class="primary-button wide-action" data-do="return-world" ${canEnterEnding()&&!enhancing?"":"disabled"}>문 열기</button></div></div>`;
  }
  async function returnThroughDoor() {
    if(!inCave()||S.ended||enhancing||!canEnterEnding())return;
    const runId=S.runId;
    const yes=await showConfirm("원래세계로 귀환","원래세계로 가면 이세계로 다시는 돌아올 수 없습니다.\n계속하시겠습니까?","귀환한다");
    if(!yes||runId!==S.runId||S.ended||enhancing||!canEnterEnding())return;
    S.endingKind=endingCount()>0?"true":"normal";
    for(const [type,n]of Object.entries(doorRequirements()))if(n>0)consumeStack(type,n);
    // The permanent Easter egg is an ownership requirement, not a consumable.
    closeOverlay();startEnding();
  }

  function startOpeningStory() {
    clearCinematicTimers();const token=cinematicToken;const image=$("storyImage"),blackout=$("storyBlackout");
    showScreen("story");setBgm("title");blackout.classList.remove("show");image.className="story-image intro-one";image.src="assets/bg/story_intro1.png";
    cinematicLater(()=>{image.className="story-image intro-two shake";image.src="assets/bg/story_intro2.png";},OPENING_SCENE_MS,token);
    cinematicLater(()=>{blackout.classList.add("show");},OPENING_SCENE_MS*2,token);
    cinematicLater(()=>{image.className="story-image intro-three dust-in";image.src="assets/bg/story_intro3.png";blackout.classList.remove("show");},OPENING_SCENE_MS*2+OPENING_BLACK_MS,token);
    cinematicLater(()=>{S.openingSeen=true;persist();enterPlay();},OPENING_SCENE_MS*3+OPENING_BLACK_MS,token);
  }

  function startEnding() {
    if(enhancing)return;
    clearCinematicTimers();const token=cinematicToken;
    if(normalCreditsHtml===null)normalCreditsHtml=$("endingCreditsTrack").innerHTML;
    $("endingCreditsTrack").innerHTML=normalCreditsHtml;
    $("endingCreditsTrack").classList.remove("true-ending-thanks");
    dom.ending.classList.remove("true-ending");
    $("normalEndingHint").classList.toggle("hidden",S.endingKind==="true");
    if(S.endingKind==="true"){startTrueEnding(token);return;}
    $("endingReturnImage").src="assets/bg/ending_return.png";$("endingFinalImage").src="assets/bg/ending.png";
    S.ended=true;S.auto=false;S.fishState=null;persist();showScreen("ending");setBgm("ending");
    const images=$("endingImages"),first=$("endingReturnImage"),second=$("endingFinalImage"),track=$("endingCreditsTrack"),actions=$("endingActions");
    images.classList.remove("fade-out");first.classList.add("active");second.classList.remove("active");track.classList.remove("roll");actions.classList.add("hidden");
    cinematicLater(()=>{first.classList.remove("active");second.classList.add("active");},ENDING_SCENE_MS,token);
    cinematicLater(()=>track.classList.add("roll"),ENDING_CREDITS_DELAY_MS,token);
    cinematicLater(()=>images.classList.add("fade-out"),ENDING_SCENE_MS*2,token);
    cinematicLater(()=>finalizeEnding(actions),ENDING_CREDITS_DELAY_MS+ENDING_CREDITS_MS+ENDING_ACTION_DELAY_MS,token);
  }

  function endingSound(name,loop=false) {
    if(endingAudio)endingAudio.pause();
    endingAudio=new Audio(`assets/audio/sfx/${name}.ogg`);endingAudio.loop=loop;endingAudio.volume=Math.min(1,S.settings.sfx);endingAudio.play().catch(()=>{});
  }
  function startTrueEnding(token) {
    S.ended=true;S.auto=false;S.fishState=null;persist();showScreen("ending");
    setBgm("true_ending");dom.ending.classList.add("true-ending");
    const images=$("endingImages"),first=$("endingReturnImage"),second=$("endingFinalImage"),track=$("endingCreditsTrack"),actions=$("endingActions");
    first.classList.remove("active");second.classList.remove("active");images.classList.remove("fade-out");actions.classList.add("hidden");track.classList.remove("roll");
    const lines=["어렴풋이 알았다.","난 이미 죽음의 문턱에 있고, 지금의 나는 꺼져 가는 의식 어딘가에 있다.","문 너머는 원래 세상이 아니다. 원래 세상 같은 허상이다.","도끼질을 하는 것만이 내 낙이었다.<br>그래서인지 허상인 이 공간에서 나는 내 낙을 갈구해 왔던 것 같다.","영원히 반복될 이 허상을 이제 보내주자."];
    track.innerHTML=lines.map(line=>`<p>${line}</p>`).join("");
    cinematicLater(()=>track.classList.add("roll"),100,token);
    cinematicLater(()=>{track.classList.remove("roll");track.innerHTML="";first.src="assets/bg/true_ending_hospital.png";first.classList.add("active");if(bgm)bgm.pause();endingSound("heartbeat",true);},25500,token);
    cinematicLater(()=>{first.src="assets/bg/true_ending_monitor_alive.png";},33500,token);
    cinematicLater(()=>{first.src="assets/bg/true_ending_monitor_flatline.png";endingSound("flatline");},39500,token);
    cinematicLater(()=>{images.classList.add("fade-out");if(endingAudio){endingAudio.pause();endingAudio=null;}setBgm("true_ending");},45500,token);
    cinematicLater(()=>{track.innerHTML='<p>-이세계로 소환되어버린 나무꾼 진 엔딩-</p><p class="ending-thanks">플레이해 주셔서 감사합니다</p>';track.classList.add("true-ending-thanks");},47500,token);
    cinematicLater(()=>finalizeEnding(actions),52500,token);
  }

  async function finalizeEnding(actions) {
    if(saveClearedAfterEnding)return;
    if(endingFinalization)return endingFinalization;
    endingFinalization=(async()=>{
      // Save a stable playthrough ID before awarding; a restart cannot award it twice.
      S.runId=S.runId||newId("run");
      await persist();
      saveClearedAfterEnding=true;
      try {
        await saveQueue;
        if(M.lastEndingId!==S.runId){
          const next={endingSeen:true,endingCount:Math.min(Number.MAX_SAFE_INTEGER,endingCount()+1),lastEndingId:S.runId};
          await storage.writeMeta(JSON.stringify(next));
          M=next;
        }
        await storage.remove();
        actions.classList.remove("hidden");
      } catch(error) {
        saveClearedAfterEnding=false;
        console.warn("ending save failed",error);
        toast("엔딩 기록을 저장하지 못했습니다. 게임을 다시 시작하면 재시도합니다.",5000);
      }
    })();
    try {await endingFinalization;} finally {endingFinalization=null;}
  }

  function returnToIntroAfterEnding() {
    clearCinematicTimers();saveClearedAfterEnding=false;S=freshState();addLog("이세계에서 눈을 떴습니다.");showScreen("intro");renderIntro();setBgm("title");
  }

  async function resetSave() {
    const yes=await showConfirm("세이브 초기화","모든 진행 상황과 장비가 삭제됩니다.\n이 작업은 되돌릴 수 없습니다.","초기화");
    if(!yes)return;clearCinematicTimers();await storage.remove();saveClearedAfterEnding=false;S=freshState();addLog("이세계에서 눈을 떴습니다.");closeOverlay();showScreen("intro");renderIntro();setBgm("title");playSfx("ui_confirm");
  }

  async function quitGame() {
    await persist();
    if(window.__TAURI__?.core?.invoke){try{await window.__TAURI__.core.invoke("quit_game");return;}catch(error){console.warn(error);}}
    window.close();toast("창 닫기 버튼으로 종료할 수 있습니다.");
  }

  function renderIntro() {
    $("saveSummary").textContent=S.openingSeen?`나의 나무꾼 정보 : Lv.${S.lv}, 장소: ${currentPlaceName()}`:"나의 나무꾼이 없습니다.";
    $("startButton").textContent="게임 시작";$("versionResetNote").textContent=resetNotice;
  }

  async function startGame() {
    if(S.ended){startEnding();return;}
    if(!S.openingSeen){startOpeningStory();return;}
    enterPlay();
  }

  async function enterPlay() {
    settleOffline(Date.now());
    if(S.ended){startEnding();return;}
    ensureSecretExchange(Date.now(),false);showScreen("play");render();startLoops();setBgm(S.place);if(!S.tutorialSeen)startNewUserGuide();await persist();
  }

  function sceneAction(event) {
    if(tutorialStage)return;
    if(event.target.closest("button")||dom.overlay.classList.contains("open"))return;
    if(menuOpen){setMenuOpen(false);return;}
    if(isRestArea()) {toggleResting();return;}
    if(S.place==="pond") {
      if(S.fishState){dom.bobber.style.animation="none";void dom.bobber.offsetWidth;dom.bobber.style.animation="bob .22s ease-in-out 2 alternate";setTimeout(()=>dom.bobber.style.animation="",500);}else startFishing(false);
      return;
    }
    if(actionLocked)return;workAction(false);
  }

  function logicalBack() {
    if(tutorialStage){if(tutorialStage==="map")setMenuOpen(true);return;}
    if(dom.dialog.classList.contains("open")){dom.dialogCancel.click();return;}
    if(dom.overlay.classList.contains("open")){overlayBack();return;}
    if(menuOpen){setMenuOpen(false);return;}
    const now=Date.now();if(now-lastBackAt<2000){quitGame();return;}lastBackAt=now;toast("한 번 더 누르면 게임이 종료됩니다.",1800);
  }

  function handleOverlayClick(event) {
    const el=event.target.closest("[data-do]");if(!el)return;playSfx("ui_click");const action=el.dataset.do;
    if(action==="travel")travel(el.dataset.place,+(el.dataset.grade||0));
    else if(action==="tier")openView("tier",{place:el.dataset.place});
    else if(action==="world")worldConfirm();
    else if(action==="old-door")openView("door");
    else if(action==="return-world")returnThroughDoor();
    else if(action==="workshop-type"){selectedWorkshop.type=el.dataset.type;selectedWorkshop.tier=1;renderWorkshop();}
    else if(action==="workshop-tier"){selectedWorkshop.tier=+el.dataset.tier;renderWorkshop();}
    else if(action==="secret-offer"){selectedSecretOfferId=el.dataset.id;renderSecretExchange();}
    else if(action==="secret-exchange")exchangeSelectedSecret();
    else if(action==="ancient-shop-item"){selectedAncientShopId=el.dataset.id;renderAncientShop();}
    else if(action==="ancient-exchange")exchangeSelectedAncientShop();
    else if(action==="craft")craftSelected();
    else if(action==="house-select"){selectedHouse=+el.dataset.house;renderEstate();}
    else if(action==="house-action")houseAction();
    else if(action==="recipe-select"){selectedRecipe=+el.dataset.recipe;renderCooking();}
    else if(action==="cook")cookSelected();
    else if(action==="enhance-select"){selectedEnhanceId=el.dataset.id;renderEnhance();}
    else if(action==="enhance-now")enhanceNow();
    else if(action==="gear-select"){selectedGearId=el.dataset.id;selectedFoodIndex=null;markGearSeen(selectedGearId);renderProfile();persist();}
    else if(action==="food-select"){selectedFoodIndex=+el.dataset.food;selectedGearId=null;markFoodSeen(selectedFoodIndex);renderProfile();persist();}
    else if(action==="equip")equipSelected();
    else if(action==="equip-food")equipSelectedFood();
    else if(action==="unequip-food")unequipSelectedFood();
    else if(action==="eat-food")eatSelectedFood();
    else if(action==="discard")discardSelected();
    else if(action==="quit")quitGame();
    else if(action==="reset")resetSave();
  }

  function pauseForBackground() {
    if(!S)return;
    settleOffline(Date.now());persist(false);if(bgm)bgm.pause();if(endingAudio)endingAudio.pause();
  }

  function resumeFromBackground() {
    if(!S||document.hidden)return;
    settleOffline(Date.now());const exchangeChanged=ensureSecretExchange(Date.now(),false);
    if(dom.play.classList.contains("active")) {
      if(S.ended)startEnding();
      else {render();if(exchangeChanged&&dom.overlay.classList.contains("open")&&overlayStack[overlayStack.length-1]?.type==="workshop")renderWorkshop();startLoops();setBgm(dom.overlay.classList.contains("open")?overlayBgmKey():S.place);persist(false);}
    } else if(dom.intro.classList.contains("active"))setBgm("title");
    else if(dom.ending.classList.contains("active")){if(S.endingKind!=="true")setBgm("ending");else if(endingAudio)endingAudio.play().catch(()=>{});else setBgm("true_ending");}
  }

  function bindEvents() {
    $("startButton").addEventListener("click",startGame);$("endingQuitButton").addEventListener("click",quitGame);
    $("bossStartButton").addEventListener("click",startFinalBattle);$("endingIntroButton").addEventListener("click",returnToIntroAfterEnding);
    dom.scene.addEventListener("click",sceneAction);dom.menuToggle.addEventListener("click",event=>{event.stopPropagation();playSfx("ui_click");if(tutorialStage==="menu"){showTutorialMapStep();return;}if(tutorialStage==="map"){setMenuOpen(true);return;}toggleMenu();});dom.autoButton.addEventListener("click",event=>{event.stopPropagation();if(tutorialStage)return;toggleAuto();setMenuOpen(false);});
    dom.mainMenu.addEventListener("click",event=>{const button=event.target.closest("[data-menu]");if(!button)return;if(tutorialStage&&button.dataset.menu!=="map")return;playSfx("ui_click");if(tutorialStage)finishNewUserGuide();openView(button.dataset.menu);});
    $("backButton").addEventListener("click",overlayBack);$("closeButton").addEventListener("click",()=>{playSfx("ui_back");closeOverlay();});dom.overlayContent.addEventListener("click",handleOverlayClick);
    dom.overlayContent.addEventListener("input",event=>{const input=event.target.closest("[data-setting]");if(!input)return;const key=input.dataset.setting;S.settings[key]=+input.value/100;input.nextElementSibling.textContent=`${input.value}%`;if(key==="bgm"&&bgm){bgm.volume=Math.min(1,S.settings.bgm*1.4);if(S.settings.bgm>0&&bgm.paused)bgm.play().catch(()=>{});}persist();});
    document.addEventListener("pointerdown",()=>{if(dom.intro.classList.contains("active"))setBgm("title");},{once:true});
    document.addEventListener("visibilitychange",()=>document.hidden?pauseForBackground():resumeFromBackground());
    document.addEventListener("freeze",pauseForBackground);document.addEventListener("resume",resumeFromBackground);
    window.addEventListener("pagehide",pauseForBackground);window.addEventListener("pageshow",resumeFromBackground);window.addEventListener("focus",resumeFromBackground);
    window.addEventListener("beforeunload",()=>{if(S&&!saveClearedAfterEnding){S.lastSeen=Date.now();localStorage.setItem(SAVE_KEY,JSON.stringify(S));}});
    history.replaceState({gameRoot:true},"");history.pushState({gameGuard:true},"");window.addEventListener("popstate",()=>{logicalBack();history.pushState({gameGuard:true},"");});
  }

  function migrateBalance() {
    S.ancientDefeated=Object.fromEntries(Object.keys(ANCIENT).map(place=>[place,S.ancientDefeated?.[place]===true]));
    S.ancientShopUnlocked=S.ancientShopUnlocked===true;
    refreshAncientShopUnlock();
    S.hp=Math.min(S.hp,maxHp());
    if(isAncient()&&S.target)S.target.xp=ANCIENT_XP;
    if(["forest","mine","dungeon"].includes(S.place)&&S.grade===3&&S.target)S.target.xp=targetXp();
    // Keep an unfinished saved boss fight at the same health percentage.
    if(isAncient()&&!S.ended&&S.target&&(S.target.max!==FINAL_BOSS.hp||S.target.def!==FINAL_BOSS.def)){
      const ratio=Math.max(0,Math.min(1,S.target.hp/S.target.max));
      S.target={hp:Math.ceil(ratio*FINAL_BOSS.hp),max:FINAL_BOSS.hp,def:FINAL_BOSS.def,xp:ANCIENT_XP};
    }
  }

  async function init() {
    const metaRaw=await storage.loadMeta();
    M={endingSeen:false,endingCount:0,lastEndingId:null};
    if(metaRaw){try{const parsed=JSON.parse(metaRaw);M={endingSeen:!!parsed.endingSeen,endingCount:parsed.endingCount,lastEndingId:typeof parsed.lastEndingId==="string"?parsed.lastEndingId:null};M.endingCount=endingCount();M.endingSeen=M.endingCount>0;}catch(error){M={endingSeen:false,endingCount:0,lastEndingId:null};}}
    const raw=await storage.load();
    if(raw){
      try{const parsed=JSON.parse(raw);if(parsed.version===SAVE_VERSION)S=parsed;else{resetNotice=`업데이트 ${APP_VERSION} 적용으로 이전 세이브가 초기화되었습니다.`;await storage.remove();S=freshState();}}
      catch(error){resetNotice="손상된 세이브를 초기화했습니다.";S=freshState();}
    } else S=freshState();
    S.settings=S.settings||{bgm:.5,sfx:.5};S.logs=Array.isArray(S.logs)?S.logs:[];S.restProgress=0;S.restElapsed=S.restElapsed||0;S.resting=!!S.resting;S.openingSeen=!!S.openingSeen;if(typeof S.tutorialSeen!=="boolean")S.tutorialSeen=!!S.openingSeen;S.secretExchange=S.secretExchange||null;S.worldGateUnlocked=!!S.worldGateUnlocked;S.fish=S.fish||{};migrateFoodCatalog();normalizeInventory();migrateBalance();refreshWorldGateUnlock();ensureSecretExchange(Date.now(),false);
    S.runId=S.runId||newId("run");
    if(endingCount()>0&&!S.gear.some(g=>g.type==="easteregg"))S.gear.push({id:"easter_egg",type:"easteregg",tier:0,enh:0,special:true});
    if(!S.logs.length)addLog("이세계에서 눈을 떴습니다.");
    bindEvents();renderIntro();showScreen("intro");
  }

  if (location.search.includes("debug")) {
    window.__GAME_DEBUG__ = {
      state: () => S,
      meta: () => M,
      replaceState: (next) => { S = next; },
      flushSaveQueue: () => saveQueue,
      replaceMeta: (next) => { M = next; },
      freshState,
      ancientDropKind, defeatAncient, stackCount, addStack, consumeStack, doorRequirements, canEnterEnding, renderOldDoor, returnThroughDoor, worldConfirm, enhChance, maxEnhancement, enhRequirements,
      maxHp,
      gearPower,
      enhancementMultiplier,
      rodMeanSeconds,
      refreshWorldGateUnlock,
      hasAllDivineGear,
      migrateFoodCatalog, normalizeInventory, blessingCount, targetXp, enhanceNow,
      selectEnhance:(id)=>{selectedEnhanceId=id;},
      selectGear:(id)=>{selectedGearId=id;selectedFoodIndex=null;},
      inventoryGearCount,
      inventoryFoodKindCount,
      inventoryItemCount,
      markGearUnseen,
      markFoodUnseen,
      markGearSeen,
      markFoodSeen,
      foodCount,
      consumeFood,
      handleExhaustion,
      stoneDropGrade,
      stoneDropGradeForPlace,
      resourceDropGrade,
      rewardCount, topDropKind, dropResource, defeatTarget, newTarget, targetAsset, targetLabel,
      addXp, needXp, renderTier, renderMap, walletHtml, canPay, pay, costMeta,
      migrateBalance, init,
      compactXp,
      weightedIndex,
      totalAttack, currentWeaponType, render, endingCount, returnToIntroAfterEnding,
      settleOffline,
      workAction,
      startFishing,
      completeFishing,
      travel,
      toggleAuto,
      toggleResting,
      renderWorkshop,
      renderEstate,
      renderCooking,
      renderEnhance,
      renderProfile,
      renderSettings,
      renderHud,
      renderIntro,
      craftSelected,
      cookSelected,
      secretWindowId,
      secretResetAt,
      secretCountdownLabel,
      createSecretExchange,
      ensureSecretExchange,
      activeSecretOffers,
      secretExchangeVisible,
      secretItemMeta,
      secretItemCount,
      canPaySecret,
      canReceiveSecret,
      exchangeSelectedSecret,
      refreshAncientShopUnlock,renderAncientShop,exchangeSelectedAncientShop,
      ancientShopItems:()=>ANCIENT_SHOP_ITEMS,
      selectAncientShopItem:(id)=>{selectedAncientShopId=id;selectedWorkshop.type="ancient";},
      selectSecretOffer:(id)=>{selectedSecretOfferId=id;selectedWorkshop.type="secret";},
      startNewUserGuide,
      showTutorialMapStep,
      finishNewUserGuide,
      tutorialStage:()=>tutorialStage,
      equipSelectedFood,
      unequipSelectedFood,
      eatSelectedFood,
      selectRecipe:(index)=>{selectedRecipe=Math.max(0,Math.min(RECIPES.length-1,Number(index)||0));},
      selectFood:(index)=>{selectedFoodIndex=Number(index);selectedGearId=null;},
      sceneAction,
      audioState:()=>({bgmKey,bgmSrc:bgm?.src,bgmPaused:bgm?.paused,endingSrc:endingAudio?.src,endingPaused:endingAudio?.paused}),
      discardSelected,
      startFinalBattle,
      startEnding,
      finalizeEnding,
      setMenuOpen,
      constants:{ANCIENT_XP,ANCIENT,ENDING_REVIEW_RELEASE,ENDING_CREDITS_DELAY_MS,ENDING_CREDITS_MS,ENDING_ACTION_DELAY_MS,MAX_LEVEL,ARMOR_HP,TARGET_STATS,TOP_REFLECTION,TOME_LABEL,APP_VERSION,SAVE_VERSION,SAVE_KEY,MAX_ITEM_COUNT,GEAR_CAPACITY,FINAL_BOSS,ROD_PROBS,GEAR_COST,HOUSES,RECIPES,SECRET_EXCHANGE_INTERVAL_MS,SECRET_EXCHANGE_OFFER_COUNT,SECRET_EXCHANGE_TEMPLATES},
    };
  }

  init();
})();
