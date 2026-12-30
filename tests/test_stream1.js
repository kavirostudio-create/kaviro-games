'use strict';
const assert=require('assert');
let n=0;function ok(name,fn){fn();n++;console.log('ok '+name)}
function rng(seed){let s=seed;return()=>{s=(s*1103515245+12345)%2147483648;return s/2147483648}}

const Star=require('../star-chart/logic.js');
ok('star chart spacing + count',()=>{
  const stars=Star.makeStars(rng(7),Star.starsForLevel(2),680,420);
  assert.strictEqual(stars.length,13);
  for(let i=0;i<stars.length;i++)for(let j=i+1;j<stars.length;j++){
    const dx=stars[i].x-stars[j].x,dy=stars[i].y-stars[j].y;
    assert.ok(dx*dx+dy*dy>=62*62-1,'stars too close');}});
ok('star judge + nearest + score',()=>{
  assert.strictEqual(Star.judgeClick(2,2),'advance');
  assert.strictEqual(Star.judgeClick(2,3),'wrong');
  assert.strictEqual(Star.judgeClick(2,-1),'miss');
  assert.strictEqual(Star.nearestStar([{x:10,y:10},{x:100,y:100}],14,12,44),0);
  assert.ok(Star.scoreFor(10,30,0,1)>Star.scoreFor(10,30,3,1));});

const Bakery=require('../bakery-rush/logic.js');
ok('bakery order shape',()=>{
  const o=Bakery.makeOrder(rng(3),3);
  assert.ok(o.length>=2&&o.length<=4);
  o.forEach(i=>assert.ok(Bakery.MENU.includes(i)));});
ok('bakery exact match is multiset',()=>{
  assert.ok(Bakery.sameOrder(['Tart','Roll','Tart'],['Roll','Tart','Tart']));
  assert.ok(!Bakery.sameOrder(['Tart','Roll'],['Tart','Tart']));
  assert.ok(!Bakery.sameOrder(['Tart'],['Tart','Roll']));});
ok('bakery patience/score/level',()=>{
  assert.ok(Bakery.patienceFor(5)<Bakery.patienceFor(1));
  assert.ok(Bakery.patienceFor(99)>=14);
  assert.ok(Bakery.scoreFor(['Tart','Roll'],20,3)>Bakery.scoreFor(['Tart'],0,0));
  assert.strictEqual(Bakery.levelFor(12),3);});

const Magnet=require('../magnet-lab/logic.js');
ok('magnet pull vs push direction',()=>{
  const ball={x:100,y:100,vx:0,vy:0,r:14};
  const pull=Magnet.stepBall(ball,[{x:300,y:100,polarity:1}],0.016,680,380);
  const push=Magnet.stepBall(ball,[{x:300,y:100,polarity:-1}],0.016,680,380);
  assert.ok(pull.vx>0&&push.vx<0);});
ok('magnet flip/touch/levels/score',()=>{
  assert.strictEqual(Magnet.flip({polarity:1}).polarity,-1);
  assert.ok(Magnet.touches({x:0,y:0,r:10},{x:15,y:0,r:10}));
  assert.ok(!Magnet.touches({x:0,y:0,r:10},{x:40,y:0,r:10}));
  assert.strictEqual(Magnet.LEVELS.length,3);
  Magnet.LEVELS.forEach(l=>assert.strictEqual(l.magnets.length,3));
  assert.ok(Magnet.scoreFor(1,10,2)>Magnet.scoreFor(1,60,20));});
ok('magnet ball stays in bounds',()=>{
  let b={x:670,y:370,vx:900,vy:900,r:14};
  for(let i=0;i<120;i++)b=Magnet.stepBall(b,Magnet.LEVELS[0].magnets,0.016,680,380);
  assert.ok(b.x>=14&&b.x<=666&&b.y>=14&&b.y<=366);});

const Lex=require('../lexicon-steps/logic.js');
ok('lexicon all puzzle paths valid',()=>{
  assert.strictEqual(Lex.PUZZLES.length,6);
  Lex.PUZZLES.forEach(p=>{
    assert.strictEqual(p.path[0],p.from);
    assert.strictEqual(p.path[p.path.length-1],p.to);
    for(let i=1;i<p.path.length;i++)
      assert.ok(Lex.isValidStep(p.path[i-1],p.path[i]),p.path[i-1]+'->'+p.path[i]);});});
ok('lexicon rejects nonsense + two-letter jumps',()=>{
  assert.ok(!Lex.isValidStep('CAT','XYZ'));
  assert.ok(!Lex.isValidStep('CAT','DOG'));
  assert.ok(!Lex.isValidStep('CAT','CATS'));
  assert.strictEqual(Lex.diffCount('COLD','WARM'),4);});
ok('lexicon par/score',()=>{
  const p=Lex.PUZZLES[0];
  assert.strictEqual(Lex.par(p),3);
  assert.ok(Lex.scoreFor(p,3,0)>Lex.scoreFor(p,6,1));});

const Train=require('../train-dispatcher/logic.js');
ok('train routing judge',()=>{
  assert.ok(Train.judge('crimson',0));
  assert.ok(Train.judge('azure',1));
  assert.ok(!Train.judge('emerald',1));
  assert.strictEqual(Train.destinationFor(99),'emerald');});
ok('train switch clamps + speed/gap scale',()=>{
  assert.strictEqual(Train.moveSwitch(0,-1),0);
  assert.strictEqual(Train.moveSwitch(2,1),2);
  assert.ok(Train.speedFor(20)>Train.speedFor(0));
  assert.ok(Train.spawnGapFor(30,()=>0.5)>=1.15);
  assert.ok(Train.scoreFor(5)>Train.scoreFor(0));});

console.log(n+' stream1 tests passed');
