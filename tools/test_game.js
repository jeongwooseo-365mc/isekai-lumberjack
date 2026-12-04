#!/usr/bin/env node
"use strict";

const fs = require("fs");
const vm = require("vm");
const assert = require("assert");

class ClassList {
  constructor(){this.items=new Set();}
  add(...names){names.forEach(n=>this.items.add(n));}
  remove(...names){names.forEach(n=>this.items.delete(n));}
  contains(name){return this.items.has(name);}
  toggle(name,force){if(force===undefined)force=!this.items.has(name);force?this.items.add(name):this.items.delete(name);return force;}
}

class FakeElement {
  constructor(id=""){
    this.id=id;this.classList=new ClassList();this.style={setProperty(k,v){this[k]=v;}};this.dataset={};
    this.textContent="";this.innerHTML="";this.value="";this.src="";this.children=[];this.listeners={};
    this.nextElementSibling={textContent:""};this.offsetWidth=1;
  }
  addEventListener(type,fn){(this.listeners[type]??=[]).push(fn);}
  setAttribute(){}
  appendChild(child){this.children.push(child);return child;}
  closest(){return null;}
  click(){for(const fn of this.listeners.click||[])fn({target:this,stopPropagation(){}});if(this.onclick)this.onclick();}
}

const elements=new Map();
const element=id=>{if(!elements.has(id))elements.set(id,new FakeElement(id));return elements.get(id);};
const document={
  hidden:false,
  getElementById:element,
  createElement:()=>new FakeElement(),
  addEventListener(){},
};
const store=new Map();
const localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)};
class FakeAudio {constructor(src){this.src=src;this.volume=1;this.loop=false;this.paused=true;}play(){this.paused=false;return Promise.resolve();}pause(){this.paused=true;}}
const history={replaceState(){},pushState(){}};
const location={search:"?debug=1"};
const window={document,localStorage,history,location,Audio:FakeAudio,addEventListener(){},close(){}};
window.window=window;

const context=vm.createContext({window,document,localStorage,history,location,Audio:FakeAudio,console,setTimeout,setInterval,clearTimeout,clearInterval,Date,Math,Promise});
vm.runInContext(fs.readFileSync("game.js","utf8"),context,{filename:"game.js"});

setTimeout(async()=>{
  try {
    const game=window.__GAME_DEBUG__;
    assert(game,"debug API should exist");
    let state=game.state();
    assert.equal(game.constants.APP_VERSION,"1.3.4","cave door, food, and transcendence release app version");
    assert.equal(game.constants.SAVE_VERSION,"1.1.0","v1.1 saves remain compatible with the hotfix");
    assert.equal(state.version,"1.1.0");
    assert.equal(state.lv,1,"release build starts at level 1");
    assert.equal(state.hp,500,"release build starts at base HP 500");
    assert.equal(game.maxHp(),600,"shabby armor raises max HP to 600");
    for(const values of Object.values(state.res)) assert(values.every(v=>v===0));
    assert(state.stones.every(v=>v===0));
    assert(Object.values(state.fish).every(v=>v===0));
    assert(state.foods.every(v=>v===0));
    assert.equal(state.equippedFood,null);
    assert.equal(state.worldGateUnlocked,false,"a new level-one game keeps the return gate locked");
    assert.equal(state.settings.bgm,.5,"default BGM volume is 50%");
    assert.equal(state.settings.sfx,.5,"default SFX volume is 50%");
    assert.deepEqual(Array.from(game.constants.ROD_PROBS,row=>Array.from(row)),[[80,19,1,0,0,0],[70,20,8,1.6,.3,.1],[60,25,10,3.4,1.2,.4],[50,20,20,11,3,1],[30,15,25,16,11,4]],"fishing weights match v1.1 balance");
    assert.equal(game.weightedIndex(game.constants.ROD_PROBS[3],.999),5,"hero rod can still catch lobster after weight normalization");
    assert.equal(game.weightedIndex(game.constants.ROD_PROBS[4],.999),5,"divine rod can still catch lobster after weight normalization");
    assert.deepEqual(Array.from(game.constants.RECIPES,r=>({name:r.name,heal:r.heal,cost:{...r.cost}})),[
      {name:"생선 수프",heal:100,cost:{해초:100,민어:25}},
      {name:"해산물 스튜",heal:300,cost:{해초:100,조개:100,민어:50}},
      {name:"어탕",heal:600,cost:{민어:200}},
      {name:"구운 생선",heal:1000,cost:{숭어:100}},
      {name:"연어 스테이크",heal:2000,cost:{연어:100}},
      {name:"고급 랍스터 정식",heal:5000,cost:{랍스터:100}},
    ],"recipe healing and tenfold material costs match v1.1.4 balance");
    assert.equal(game.constants.MAX_ITEM_COUNT,99999,"all materials use the expanded five-digit cap");
    assert.equal(game.constants.GEAR_CAPACITY,40,"combined inventory supports forty slots");
    assert.equal(game.constants.SECRET_EXCHANGE_INTERVAL_MS,3*60*60*1000,"secret exchange runs on three-hour windows");
    assert.equal(game.constants.SECRET_EXCHANGE_OFFER_COUNT,4,"each secret exchange window has four offers");
    assert.deepEqual({...game.constants.GEAR_COST.axe[4]},{wood2:2000,gold2:2000,tome_wood:100});
    assert.deepEqual({...game.constants.GEAR_COST.pickaxe[4]},{ore2:2000,gold2:2000,tome_ore:100});
    assert.deepEqual({...game.constants.GEAR_COST.sword[4]},{wood2:2000,ore2:2000,tome_gold:100});
    assert.deepEqual({...game.constants.GEAR_COST.rod[4]},{wood2:400,ore2:400,gold2:800,tome_wood:20,tome_ore:20,tome_gold:40});
    assert.deepEqual({...game.constants.GEAR_COST.armor[4]},{wood2:800,ore2:800,gold2:400,tome_wood:40,tome_ore:40,tome_gold:20});
    assert.equal(game.compactXp(999),"999");assert.equal(game.compactXp(2345),"2k");assert.equal(game.compactXp(1234567),"1234k","XP keeps k notation above one million");

    state=game.freshState();game.replaceState(state);state.lv=90;const armor=state.gear.find(g=>g.type==="armor");armor.tier=4;armor.enh=4;
    assert.equal(game.maxHp(),18975,"Lv90 divine armor +4 max HP");

    state=game.freshState();game.replaceState(state);const rod=state.gear.find(g=>g.type==="rod");rod.tier=4;rod.enh=4;
    assert(Math.abs(game.enhancementMultiplier(rod)-1.8)<.0001,"rod uses weapon enhancement multiplier");
    assert(Math.abs(game.rodMeanSeconds(rod)-8.7777777778)<.001,"rod +4 reduces mean fishing time");
    rod.enh=10;assert(Math.abs(game.enhancementMultiplier(rod)-9.3)<.0001,"+10 divine gear keeps the previous multiplier");
    rod.enh=11;assert(Math.abs(game.enhancementMultiplier(rod)-19.3)<.0001,"+11 divine gear adds 1000% of its base stat");
    assert.equal(game.rodMeanSeconds(rod).toFixed(3),"1.725","the +11 mean uses a single asymptotic duration formula");
    rod.enh=12;assert.equal(game.rodMeanSeconds(rod).toFixed(3),"1.478");
    state.place="pond";const castAt=1000;assert(game.startFishing(true,castAt));const cast=state.fishState;
    assert(Math.abs(cast.duration-(1+(cast.baseDuration-1)/29.3))<1e-9,"live cast uses the same formula as the mean");
    assert.equal(cast.endAt,castAt+cast.duration*1000);
    for(const type of ["axe","pickaxe","sword","armor"]){const gear=state.gear.find(g=>g.type===type);gear.tier=4;gear.enh=11;assert.equal(game.gearPower(gear),type==="armor"?173700:96500,`${type} uses the new +11 stat`);}

    state=game.freshState();game.replaceState(state);state.lv=99;state.worldGateUnlocked=false;
    rod.enh=50;assert(Math.abs(game.enhancementMultiplier(rod)-409.3)<.001,"every extra transcendence adds the same base-stat bonus");assert.equal(game.rodMeanSeconds(rod).toFixed(3),"1.034","high enhancement approaches one second");assert(game.rodMeanSeconds(rod)>1);
    assert.equal(game.maxEnhancement({tier:3}),10,"regular equipment keeps the +10 cap");
    state.gear=Object.keys(state.equipped).map((type,i)=>({id:`divine_${i}`,type,tier:4,enh:0}));
    assert.equal(game.hasAllDivineGear(),true);game.refreshWorldGateUnlock();assert.equal(state.worldGateUnlocked,true);
    state.gear.pop();assert.equal(game.refreshWorldGateUnlock(),true,"gate stays unlocked after divine gear is gone");

    state=game.freshState();game.replaceState(state);state.place="forest";state.hp=3;state.auto=true;state.target={hp:9999,max:9999,def:0,xp:20};
    game.workAction(true,1000);game.workAction(true,2000);game.workAction(true,3000);
    assert.equal(state.hp,0);assert.equal(state.auto,false,"auto must turn off at zero HP");

    state=game.freshState();game.replaceState(state);state.place="forest";state.hp=5;state.auto=true;state.target={hp:999999,max:999999,def:0,xp:20};state.lastSeen=Date.now()-10000;
    game.settleOffline(Date.now());assert.equal(state.hp,0,"offline auto consumes available HP");assert.equal(state.auto,false,"offline auto releases at zero HP");
    state=game.freshState();game.replaceState(state);state.place="forest";state.hp=5;state.auto=false;state.lastSeen=Date.now()-10000;
    game.settleOffline(Date.now());assert.equal(state.hp,5,"offline progress requires auto ON");

    state=game.freshState();game.replaceState(state);state.place="pond";state.hp=2;state.auto=true;state.fish=Object.fromEntries(Object.keys(state.fish).map(k=>[k,0]));const xp=state.xp;
    assert.equal(game.startFishing(true,1000),true);assert.equal(state.hp,2,"casting costs no HP");
    game.completeFishing(true,state.fishState.endAt);assert.equal(state.hp,1,"catching costs one HP");assert.equal(state.xp,xp,"fishing grants no XP");
    assert(Object.values(state.fish).reduce((a,b)=>a+b,0)>=1,"fishing grants materials");

    state=game.freshState();game.replaceState(state);state.place="pond";state.hp=2;state.auto=false;
    element("scene").click();assert(state.fishState,"a direct scene tap starts manual fishing");assert.equal(state.auto,false,"manual fishing does not enable auto");const manualEndAt=state.fishState.endAt;state.lastSeen=Date.now()-1000;game.settleOffline(Date.now());assert.equal(state.fishState.endAt,manualEndAt,"one-second settlement must not erase manual fishing");

    state=game.freshState();game.replaceState(state);state.place="pond";state.hp=3;state.auto=true;state.lastSeen=Date.now()-300000;
    game.settleOffline(Date.now());assert.equal(state.hp,0,"offline auto fishing consumes HP");assert.equal(state.auto,false,"fishing auto releases at zero HP");assert.equal(state.xp,0);

    state=game.freshState();game.replaceState(state);state.place="home";state.resting=true;state.auto=true;state.hp=0;state.lastSeen=Date.now()-100000;state.restProgress=0;
    game.settleOffline(Date.now());assert.equal(state.hp,100,"home offline recovery follows one-second ticks");
    state=game.freshState();game.replaceState(state);state.place="home";state.resting=true;state.auto=true;state.house=4;state.hp=0;const mansionNow=Date.now();state.lastSeen=mansionNow-3000;game.settleOffline(mansionNow);assert.equal(state.hp,300,"every house uses its configured heal amount each second");
    state=game.freshState();game.replaceState(state);state.place="home";state.resting=true;state.auto=true;state.hp=0;const quietTickNow=Date.now();state.lastSeen=quietTickNow-1000;game.settleOffline(quietTickNow);assert.equal(state.hp,1);assert.equal(state.logs.length,0,"one-second foreground recovery does not flood the activity log");
    state=game.freshState();game.replaceState(state);state.place="home";state.resting=false;state.hp=0;state.lastSeen=Date.now()-100000;
    game.settleOffline(Date.now());assert.equal(state.hp,0,"home recovery pauses when rest pose is off");
    game.toggleAuto();assert.equal(state.resting,true,"home auto button starts persistent rest pose");assert.equal(state.auto,true);assert(element("fishingStatus").textContent.includes("1초당"));assert(!element("fishingStatus").textContent.includes("다음 회복"),"rest status has no countdown");game.toggleResting();assert.equal(state.resting,false,"second toggle ends rest pose");

    assert.equal(game.stoneDropGrade(0,.099),0);assert.equal(game.stoneDropGrade(0,.10),null);
    assert.equal(game.stoneDropGrade(1,.019),0);assert.equal(game.stoneDropGrade(1,.02),1);assert.equal(game.stoneDropGrade(1,.099),1);assert.equal(game.stoneDropGrade(1,.10),null);
    assert.equal(game.stoneDropGrade(2,.029),1);assert.equal(game.stoneDropGrade(2,.03),2);assert.equal(game.stoneDropGrade(2,.099),2);assert.equal(game.stoneDropGrade(2,.10),null);
    assert.equal(game.resourceDropGrade(2,0),2);assert.equal(game.resourceDropGrade(2,.99),1);assert.notEqual(game.resourceDropGrade(2,.99),0,"high areas never drop low-tier resources");
    for(const place of ["forest","mine","dungeon"]){assert.equal(game.stoneDropGradeForPlace(place,0,.099),0,`${place} uses low-area stone rates`);assert.equal(game.stoneDropGradeForPlace(place,1,.021),1,`${place} uses mid-area stone rates`);assert.equal(game.stoneDropGradeForPlace(place,2,.031),2,`${place} uses high-area stone rates`);assert.notEqual(game.stoneDropGradeForPlace(place,2,.001),0,`${place} high area never drops a low stone`);}
    assert.equal(game.stoneDropGradeForPlace("pond",2,.001),null,"non-combat areas never drop stones");

    state=game.freshState();game.replaceState(state);state.place="home";state.resting=true;state.auto=true;state.hp=0;const clockNow=Date.now();state.lastSeen=clockNow-5500;state.restProgress=0;
    assert.equal(game.settleOffline(clockNow),5,"absolute clock settles complete elapsed seconds");assert.equal(state.hp,5);assert.equal(state.restProgress,0);assert.equal(state.lastSeen,clockNow-500,"clock keeps the sub-second remainder");
    assert.equal(game.settleOffline(clockNow+500),1,"the retained remainder is reconciled on the next lifecycle tick");assert.equal(state.hp,6);assert.equal(state.restProgress,0);

    state=game.freshState();game.replaceState(state);state.fish["해초"]=100;state.fish["민어"]=25;state.hp=125;
    game.selectRecipe(0);game.cookSelected();assert.equal(state.foods[0],1,"cooking creates one stored food");assert.equal(state.hp,125,"cooking does not immediately heal");assert.equal(state.fish["해초"],0);assert.equal(state.fish["민어"],0);assert(state.logs.at(-1).text.includes("생선 수프 1개를 만들었습니다."));
    state.equippedFood=0;state.place="forest";state.auto=true;state.hp=1;state.target={hp:999999,max:999999,def:0,xp:20};game.workAction(true,1000);
    assert.equal(state.hp,100,"equipped food automatically restores HP at zero");assert.equal(state.foods[0],0,"automatic eating consumes one food");assert.equal(state.equippedFood,null,"empty food stack clears the equipped slot");assert.equal(state.auto,true,"auto continues after automatic food recovery");assert(!state.unseenFoodIndices.includes(0),"empty food stacks clear their unseen marker");

    state=game.freshState();game.replaceState(state);state.foods[4]=2;state.hp=0;game.selectFood(4);game.equipSelectedFood();assert.equal(state.equippedFood,4);game.renderProfile();assert(element("overlayContent").innerHTML.includes("연어 스테이크 x2"));game.renderHud();assert.equal((element("equippedGrid").innerHTML.match(/class="equip-slot/g)||[]).length,6,"HUD includes five gear slots and one food slot");assert(element("equippedGrid").innerHTML.includes("x2"));
    assert(element("overlayContent").innerHTML.includes("장착 해제"),"equipped food offers an unequip action");assert(!element("overlayContent").innerHTML.includes("즉시먹기"),"equipped food hides immediate eating");game.unequipSelectedFood();assert.equal(state.equippedFood,null,"food can be unequipped without being consumed");game.renderProfile();assert(element("overlayContent").innerHTML.includes("즉시먹기"));
    game.eatSelectedFood();assert.equal(state.foods[4],1);assert.equal(state.hp,600,"immediate eating uses the updated recovery amount");

    state=game.freshState();game.replaceState(state);state.res.wood[0]=99998;game.normalizeInventory();state.res.wood[0]+=50;game.normalizeInventory();assert.equal(state.res.wood[0],99999,"resources cap at 99999");

    state=game.freshState();game.replaceState(state);state.res.wood[0]=200;game.craftSelected();game.craftSelected();assert.equal(state.gear.length,6,"craft completion lock blocks double click");assert.equal(state.res.wood[0],100,"double click consumes one recipe only");await new Promise(resolve=>setTimeout(resolve,1100));
    assert.equal(state.unseenGearIds.length,1,"newly crafted non-starter gear is marked unseen");game.renderProfile();assert(element("overlayContent").innerHTML.includes("item-card  unseen"),"unseen equipment receives the pale inventory border");game.markGearSeen(state.unseenGearIds[0]);assert.equal(state.unseenGearIds.length,0,"opening the equipment clears its unseen marker");
    state=game.freshState();game.replaceState(state);while(state.gear.length<40)state.gear.push({id:`extra_${state.gear.length}`,type:"axe",tier:1,enh:0});const woodBefore=state.res.wood[0];game.craftSelected();assert.equal(state.gear.length,40,"crafting cannot exceed combined inventory capacity");assert.equal(state.res.wood[0],woodBefore,"full storage does not consume crafting materials");

    state=game.freshState();game.replaceState(state);while(state.gear.length<12)state.gear.push({id:`gear_${state.gear.length}`,type:"axe",tier:1,enh:0});state.foods[0]=3;state.foods[2]=1;game.normalizeInventory();assert.equal(game.inventoryItemCount(),14,"food kinds and equipment share the displayed slot count");game.renderProfile();assert(element("overlayContent").innerHTML.includes("보유 장비 14/40"));assert(!element("overlayContent").innerHTML.includes("음식 2종"));
    game.markFoodUnseen(2);game.renderProfile();assert(element("overlayContent").innerHTML.includes("item-card  unseen"),"new food stacks receive the pale inventory border");game.markFoodSeen(2);assert(!state.unseenFoodIndices.includes(2),"opening food clears its unseen marker");

    state=game.freshState();game.replaceState(state);delete state.unseenGearIds;delete state.unseenFoodIndices;game.normalizeInventory();assert.deepEqual(state.unseenGearIds,[],"older v1.1 saves gain an empty unseen-equipment list");assert.deepEqual(state.unseenFoodIndices,[],"older v1.1 saves gain an empty unseen-food list");
    state=game.freshState();game.replaceState(state);while(state.gear.length<40)state.gear.push({id:`full_${state.gear.length}`,type:"axe",tier:1,enh:0});state.fish["해초"]=100;state.fish["민어"]=25;game.selectRecipe(0);game.cookSelected();assert.equal(state.foods[0],0,"a new food kind cannot exceed the shared forty-slot capacity");assert.equal(state.fish["해초"],100,"blocked cooking preserves ingredients");
    state.gear.pop();state.foods[0]=1;game.cookSelected();assert.equal(state.foods[0],2,"an existing food stack can grow while all forty shared slots are occupied");assert.equal(game.inventoryItemCount(),40);

    state=game.freshState();game.replaceState(state);game.renderProfile();const shabbyCount=state.gear.length;await game.discardSelected();assert.equal(state.gear.length,shabbyCount,"shabby gear cannot be discarded");

    state=game.freshState();game.replaceState(state);state.place="worldtree";state.hp=100000;state.target={hp:1,max:10000000,def:20000,xp:0};game.workAction(true,1000);
    assert.equal(state.ended,false,"ancient boss defeat does not trigger ending");assert(state.hp<100000,"world tree reflects damage");

    game.renderWorkshop();assert.equal(element("overlayTitle").textContent,"제작소");assert(element("overlayContent").innerHTML.includes("제작하기"));
    game.renderEstate();assert.equal(element("overlayTitle").textContent,"부동산");
    game.renderCooking();assert(element("overlayContent").innerHTML.includes("요리하기"));assert(!element("overlayContent").innerHTML.includes("만들어 먹기"));
    game.renderEnhance();assert(element("overlayContent").innerHTML.includes("낚싯대"),"rod is enhanceable");
    game.renderProfile();assert(element("overlayContent").innerHTML.includes("/40"),"profile shows combined inventory capacity");
    game.setMenuOpen(true);assert(element("mainMenu").classList.contains("open"),"mobile menu expands on demand");assert(element("scene").classList.contains("menu-open"),"target HUD receives menu avoidance state");game.setMenuOpen(false);
    game.renderSettings();assert(!element("overlayContent").innerHTML.includes("지금 저장"),"manual save button is removed");assert(element("overlayContent").innerHTML.includes("자동 저장"));

    await require("./test_v122_cases.js")({game,assert,element});

    const beforeThree=new Date(2026,8,7,2,59,59,0).getTime(),atThree=new Date(2026,8,7,3,0,0,0).getTime(),beforeSix=new Date(2026,8,7,5,59,59,0).getTime(),atSix=new Date(2026,8,7,6,0,0,0).getTime();
    assert.equal(game.secretWindowId(beforeThree),"2026-09-07-3h-0","local time before 03:00 belongs to the midnight window");
    assert.equal(game.secretWindowId(atThree),"2026-09-07-3h-1","local 03:00 starts a new fixed window");
    assert.equal(game.secretWindowId(beforeSix),"2026-09-07-3h-1");assert.equal(game.secretWindowId(atSix),"2026-09-07-3h-2","local 06:00 starts a new fixed window");
    assert.equal(game.secretResetAt(beforeThree),atThree,"countdown targets the next local fixed boundary");
    assert.equal(game.secretCountdownLabel(beforeThree),"00:00:01");

    state=game.freshState();game.replaceState(state);state.lv=29;game.renderWorkshop();assert(!element("overlayContent").innerHTML.includes("비밀교환소"),"secret exchange is hidden below level 30");
    const afterMidnight=new Date(2026,8,7,0,30,0,0).getTime();
    state.lv=30;assert.equal(game.ensureSecretExchange(afterMidnight,false),true);const firstWindow=JSON.stringify(state.secretExchange.offers);assert.equal(state.secretExchange.offers.length,4);
    assert(state.secretExchange.offers.every(offer=>game.constants.SECRET_EXCHANGE_TEMPLATES.find(template=>template.id===offer.templateId).minLevel<=30),"level 30 windows exclude every upper-tier offer");
    assert(state.secretExchange.offers.flatMap(offer=>offer.costs).every(cost=>cost.amount%10===0),"random costs are quantized to ten-item units");
    assert.equal(game.ensureSecretExchange(beforeThree,false),false,"reopening inside the same three-hour window preserves offers and prices");assert.equal(JSON.stringify(state.secretExchange.offers),firstWindow);
    assert.equal(game.ensureSecretExchange(atThree,false),true,"03:00 refreshes an expired midnight window");const secondWindow=JSON.stringify(state.secretExchange.offers);assert.notEqual(secondWindow,firstWindow);
    assert.equal(game.ensureSecretExchange(beforeSix,false),false,"an offline restart before 06:00 preserves the 03:00 window");assert.equal(JSON.stringify(state.secretExchange.offers),secondWindow);
    assert.equal(game.ensureSecretExchange(atSix,false),true,"an expired window refreshes immediately after an offline restart");assert.equal(state.secretExchange.windowId,"2026-09-07-3h-2");assert.notEqual(JSON.stringify(state.secretExchange.offers),secondWindow);
    game.renderWorkshop();assert(element("overlayContent").innerHTML.includes("비밀교환소"),"level 30 workshop shows the secret tab while offers remain");

    const claimed={id:"claimed",templateId:3,reward:{key:"wood1",amount:100},costs:[{key:"wood0",amount:1000}],claimed:true},tradeNow=Date.now();
    state.secretExchange={windowId:game.secretWindowId(tradeNow),offers:[{id:"trade",templateId:3,reward:{key:"wood1",amount:100},costs:[{key:"wood0",amount:1000}],claimed:false},{...claimed,id:"claimed2"},{...claimed,id:"claimed3"},{...claimed,id:"claimed4"}]};state.res.wood[0]=1000;state.res.wood[1]=0;game.selectSecretOffer("trade");
    assert.equal(game.exchangeSelectedSecret(tradeNow),true,"a funded secret offer exchanges successfully");assert.equal(state.res.wood[0],0);assert.equal(state.res.wood[1],100);assert.equal(state.secretExchange.offers[0].claimed,true,"an exchanged offer is permanently consumed for its window");assert.equal(game.secretExchangeVisible(tradeNow),false,"the secret tab disappears after every offer is consumed");

    state=game.freshState();game.replaceState(state);state.lv=60;state.secretExchange={windowId:game.secretWindowId(tradeNow),offers:[{id:"food-trade",templateId:9,reward:{key:"food0",amount:5},costs:[{key:"gold0",amount:700}],claimed:false},{...claimed,id:"food-claimed2"},{...claimed,id:"food-claimed3"},{...claimed,id:"food-claimed4"}]};state.res.gold[0]=700;game.selectSecretOffer("food-trade");assert.equal(game.exchangeSelectedSecret(tradeNow),true);assert.equal(state.foods[0],5,"food rewards enter the shared inventory");assert(state.unseenFoodIndices.includes(0),"exchanged food is marked as newly acquired");
    assert(game.constants.SECRET_EXCHANGE_TEMPLATES.filter(template=>template.minLevel===60&&![22,23].includes(template.id)).every(template=>{const names=[template.reward.key,...template.costs.map(cost=>cost.key||"")];return names.some(key=>/2$/.test(key));}),"upper-tier material exchanges are gated to level 60");

    state=game.freshState();game.replaceState(state);state.openingSeen=false;game.renderIntro();assert.equal(element("saveSummary").textContent,"나의 나무꾼이 없습니다.");state.openingSeen=true;state.lv=37;state.place="pond";game.renderIntro();assert.equal(element("saveSummary").textContent,"나의 나무꾼 정보 : Lv.37, 장소: 연못");
    element("playScreen").classList.add("active");state.tutorialSeen=false;assert.equal(game.startNewUserGuide(),true);assert.equal(game.tutorialStage(),"menu");assert(element("newUserGuide").classList.contains("hidden")===false);assert(element("menuToggle").classList.contains("tutorial-highlight"));assert.equal(game.showTutorialMapStep(),true);assert.equal(game.tutorialStage(),"map");assert(element("mapMenuButton").classList.contains("tutorial-map-highlight"));assert.equal(game.finishNewUserGuide(),true);assert.equal(state.tutorialSeen,true);assert(element("newUserGuide").classList.contains("hidden"),"tutorial disappears permanently after choosing the map");

    game.replaceMeta({endingSeen:true});state=game.freshState();game.replaceState(state);assert(state.gear.some(g=>g.special),"future games include the permanent Easter egg");game.renderProfile();assert(element("overlayContent").innerHTML.includes("이스터에그"));
    await game.flushSaveQueue();
    localStorage.setItem("isekai_lumberjack_save_v11","temporary ending save");const actions=element("endingActions");actions.classList.add("hidden");await game.finalizeEnding(actions);assert.equal(localStorage.getItem("isekai_lumberjack_save_v11"),null,"completed ending deletes ordinary save");assert.equal(JSON.parse(localStorage.getItem("isekai_lumberjack_meta")).endingSeen,true,"ending trophy flag persists separately");assert(!actions.classList.contains("hidden"),"ending actions appear after cleanup");
    await require("./test_v124_cases")({game,element,localStorage,assert});
    await require("./test_v125_cases")({game,element,localStorage,assert});
    await require("./test_v127_cases")({game,element,localStorage,assert});
    await require("./test_v131_stage12")({game,element,localStorage,assert});
    await require("./test_v132_stage1")({game,element,localStorage,assert});
    await require("./test_v132_stage2")({game,element,localStorage,assert});
    console.log("game logic smoke tests: OK");
    process.exit(0);
  } catch(error) { console.error(error.stack||error); process.exit(1); }
},30);
