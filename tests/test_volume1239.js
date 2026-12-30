'use strict';const assert=require('assert');let n=0;
function ok(name,fn){fn();n++;console.log('ok '+name)}
function rng(seed){let s=seed;return()=>{s=(s*1103515245+12345)%2147483648;return s/2147483648}}

const Pour=require('../prism-pour/logic.js');
ok('pour level composition',()=>{for(let seed=1;seed<40;seed++){const t=Pour.makeLevel(rng(seed));
 assert.strictEqual(t.length,6);assert.strictEqual(t.flat().length,16);
 Pour.COLORS.forEach(c=>assert.strictEqual(t.flat().filter(x=>x===c).length,4));
 assert.ok(!Pour.isSolved(t))}});
ok('pour rules',()=>{assert.ok(Pour.canPour(['ruby'],[]));assert.ok(!Pour.canPour(['ruby'],['sapphire']));
 assert.ok(!Pour.canPour([],[]));assert.ok(!Pour.canPour(['ruby'],['ruby','ruby','ruby','ruby']));
 const t=Pour.pour([['ruby','ruby','sapphire'],['sapphire'],[],[],[],[]],0,1);
 assert.deepStrictEqual(t[0],['ruby','ruby']);assert.deepStrictEqual(t[1],['sapphire','sapphire']);
 assert.strictEqual(Pour.pour([['ruby'],['sapphire']],0,1),null);
 assert.ok(Pour.isSolved([['ruby','ruby','ruby','ruby'],[],['amber','amber','amber','amber']]));
 assert.ok(Pour.scoreFor(10,30)>Pour.scoreFor(40,120))});

const Comet=require('../comet-courier/logic.js');
ok('comet gravity/thrust/fuel',()=>{const s={x:100,y:100,vx:0,vy:0,fuel:100};
 assert.ok(Comet.step(s,{},0.1).vy>0);
 assert.ok(Comet.step(s,{up:true},0.1).vy<Comet.step(s,{},0.1).vy);
 assert.ok(Comet.step(s,{up:true},0.1).fuel<100);
 assert.strictEqual(Comet.step({x:0,y:0,vx:0,vy:0,fuel:0},{up:true},0.1).fuel,0);
 assert.ok(Comet.step(s,{left:true},0.1).vx<0&&Comet.step(s,{right:true},0.1).vx>0)});
ok('comet landing verdicts',()=>{assert.strictEqual(Comet.judgeLanding(0,10,true),'safe');
 assert.strictEqual(Comet.judgeLanding(0,50,true),'hard');
 assert.strictEqual(Comet.judgeLanding(0,90,true),'crash');
 assert.strictEqual(Comet.judgeLanding(0,10,false),'rough');
 assert.ok(Comet.scoreFor('safe',80,20)>Comet.scoreFor('hard',80,20));
 assert.strictEqual(Comet.scoreFor('crash',0,10),0)});

const Auc=require('../auction-night/logic.js');
ok('auction values/profit',()=>{assert.strictEqual(Auc.LOTS.length,10);
 Auc.LOTS.forEach(l=>{for(let i=0;i<20;i++){const v=Auc.trueValue(l,rng(i+3));
  assert.ok(v>=l.lo&&v<=l.hi)}});
 assert.strictEqual(Auc.profitFor(200,350),150);assert.strictEqual(Auc.profitFor(400,350),-50);
 assert.ok(Auc.aiWants(100,200));assert.ok(!Auc.aiWants(195,200));
 assert.ok([110,150].includes(Auc.aiRaise(100,rng(1))))});

const Morse=require('../morse-relay/logic.js');
ok('morse code table',()=>{assert.strictEqual(Object.keys(Morse.CODE).length,26);
 assert.strictEqual(Morse.CODE.E,'.');assert.strictEqual(Morse.CODE.T,'-');
 assert.strictEqual(Morse.CODE.S,'...');assert.strictEqual(Morse.CODE.O,'---');
 assert.strictEqual(Morse.encode('SOS'),'... --- ...');
 const codes=Object.values(Morse.CODE);assert.strictEqual(new Set(codes).size,26)});
ok('morse choices',()=>{for(let i=0;i<30;i++){const c=Morse.choicesFor('Q',rng(i+1));
 assert.strictEqual(c.length,4);assert.ok(c.includes('Q'));assert.strictEqual(new Set(c).size,4)}
 assert.ok(Morse.scoreFor(5,30)>Morse.scoreFor(0,30))});

const Curl=require('../granite-curling/logic.js');
ok('curling friction stops stone',()=>{let s={x:340,y:392,vx:0,vy:-300,mine:true};
 for(let i=0;i<600&&Math.hypot(s.vx,s.vy)>0;i++)s=Curl.stepStone(s,0.016);
 assert.strictEqual(Math.hypot(s.vx,s.vy),0);assert.ok(s.y<392)});
ok('curling scoring + collision',()=>{const stones=[{x:340,y:118,mine:true},{x:360,y:118,mine:true},
 {x:420,y:118,mine:false},{x:340,y:300,mine:true}];
 assert.strictEqual(Curl.endScore(stones,340,118),2);
 const far=[{x:340,y:118,mine:false},{x:370,y:118,mine:true}];
 assert.strictEqual(Curl.endScore(far,340,118),0);
 const pair=Curl.collide({x:0,y:0,vx:100,vy:0,mine:true},{x:30,y:0,vx:0,vy:0,mine:false});
 assert.ok(pair[1].vx>0&&pair[0].vx<pair[1].vx)});

const Led=require('../ledger-lines/logic.js');
ok('ledger rounds always solvable',()=>{for(let seed=1;seed<80;seed++){const r=Led.makeRound(rng(seed));
 assert.strictEqual(r.grid.length,16);assert.ok(r.grid.every(x=>x>=1&&x<=9));
 assert.strictEqual(Led.pathSum(r.grid,r.solution),r.target);
 assert.ok(r.solution.length>=3);
 for(let i=1;i<r.solution.length;i++)assert.ok(Led.adjacent(r.solution[i-1],r.solution[i]))}});
ok('ledger adjacency/extend',()=>{assert.ok(Led.adjacent(0,1));assert.ok(Led.adjacent(0,4));
 assert.ok(!Led.adjacent(0,5));assert.ok(!Led.adjacent(3,4));
 assert.ok(Led.canExtend([0,1],5));assert.ok(!Led.canExtend([0,1],1));assert.ok(!Led.canExtend([0],2))});

const Kite=require('../kite-festival/logic.js');
ok('kite climb/sink/bounds',()=>{const s={y:220,vy:0};
 assert.ok(Kite.stepKite(s,true,0,0.1).vy<0);assert.ok(Kite.stepKite(s,false,0,0.1).vy>0);
 let k={y:40,vy:-300};for(let i=0;i<100;i++)k=Kite.stepKite(k,true,0,0.016);
 assert.ok(k.y>=34);let k2={y:400,vy:300};for(let i=0;i<100;i++)k2=Kite.stepKite(k2,false,0,0.016);
 assert.ok(k2.y<=406);
 assert.ok(Kite.ringHit(200,{y:220}));assert.ok(!Kite.ringHit(200,{y:300}));
 assert.ok(Math.abs(Kite.gustAt(3))<=135)});

const Shadow=require('../shadow-shapes/logic.js');
ok('shadow judge/flip/angle',()=>{assert.strictEqual(Shadow.SHAPES.length,5);
 assert.strictEqual(Shadow.angleDiff(350,10),20);assert.strictEqual(Shadow.angleDiff(0,180),180);
 assert.ok(Shadow.judge(90,95,false,false));assert.ok(!Shadow.judge(90,120,false,false));
 assert.ok(!Shadow.judge(90,90,true,false));assert.ok(Shadow.judge(90,90,true,true));
 const p=Shadow.rotatePoint([10,0],90,false);assert.ok(Math.abs(p[0])<1e-9&&Math.abs(p[1]-10)<1e-9);
 const f=Shadow.rotatePoint([10,0],0,true);assert.strictEqual(f[0],-10)});

const Crane=require('../tower-crane/logic.js');
ok('crane swing/judge/score',()=>{assert.strictEqual(Crane.hookX(340,0),340);
 assert.ok(Crane.hookX(340,1)>340);
 assert.strictEqual(Crane.judgeDrop(340,340,104),'stable');
 assert.strictEqual(Crane.judgeDrop(385,340,104),'wobbly');
 assert.strictEqual(Crane.judgeDrop(430,340,104),'fall');
 assert.ok(Crane.scoreFor(8,0)>Crane.scoreFor(8,3));
 assert.strictEqual(Crane.trolleyStep(590,1,1),590);assert.strictEqual(Crane.trolleyStep(90,-1,1),90)});

const Honey=require('../honeycomb-words/logic.js');
ok('honeycomb word lists are legal',()=>{assert.strictEqual(Honey.PUZZLES.length,3);
 Honey.PUZZLES.forEach(p=>{assert.strictEqual(new Set(p.words).size,p.words.length,'dupes');
  assert.ok(p.words.length>=20);
  p.words.forEach(w=>{assert.ok(w.length>=4,w);assert.ok(w.includes(p.center),w+' lacks centre');
   assert.ok(Honey.isValid(p,w),w)});
  assert.ok(p.words.some(w=>Honey.isPangram(p,w)),'puzzle needs a pangram')})});
ok('honeycomb rejects',()=>{const p=Honey.PUZZLES[0];
 assert.ok(!Honey.isValid(p,'TREE'));      // no centre A
 assert.ok(!Honey.isValid(p,'CAT'));       // too short + illegal letter
 assert.ok(!Honey.isValid(p,'APPLES'));    // legal letters, not in list -> rejected honestly
 assert.ok(Honey.scoreWord(p,'PLASTER')>Honey.scoreWord(p,'PART'))});

console.log(n+' volume1239 tests passed');
