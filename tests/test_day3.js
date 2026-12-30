const assert=require('assert');let n=0;
const t=(name,fn)=>{fn();n++;console.log('ok',name)};
const B=require('../bubble-reef/logic.js'),R=require('../river-hop/logic.js'),
 P=require('../parking-jam/logic.js'),G=require('../gravity-flip/logic.js'),
 D=require('../dungeon-dice/logic.js');
t('bubble cluster+neighbors',()=>{const g=B.makeGrid(()=>0,2);
 assert.strictEqual(B.cluster(g,0,0).length,20);assert(B.neighbors(0,0).length>=2)});
t('bubble floating drops detached',()=>{const g=B.makeGrid(()=>0.99,0);
 g[0][0]=1;g[5][5]=2;assert.deepStrictEqual(B.floating(g),[[5,5]])});
t('bubble snap picks empty touching cell',()=>{const g=B.makeGrid(()=>0,3);
 const s=B.snap(g,60,180,19);assert(s&&g[s[0]][s[1]]<0)});
t('river wrap/overlap/speed',()=>{assert.strictEqual(R.wrap(-1,10),9);
 assert(R.overlaps({x:0,w:2},{x:1.5,w:2}));assert(!R.overlaps({x:0,w:1},{x:2,w:1}));
 assert(R.laneSpeed(2,3)>2)});
t('river lanes/items/onItem',()=>{const lanes=R.makeLanes(1);assert.strictEqual(lanes.length,7);
 const log=lanes[0];const it=R.items(log,0,10)[0];
 assert(R.onItem(log,0,it.x+0.2,10));assert.strictEqual(R.scoreFor(1,10),110)});
t('parking move rules',()=>{const lv=P.LEVELS[0];
 assert(!P.canMove(lv,0,0,1));assert(P.canMove(lv,0,1,0));
 assert.strictEqual(P.move(lv,0,0,1),null);assert(!P.solved(lv))});
t('parking all levels solvable (BFS)',()=>{P.LEVELS.forEach(lv=>{
 const seen=new Set([JSON.stringify(lv.map(c=>[c.x,c.y]))]);let q=[lv],found=false,d=0;
 while(q.length&&!found&&d<40){const nq=[];
  for(const s of q){if(P.solved(s)){found=true;break}
   for(let i=0;i<s.length;i++)for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){
    const m=P.move(s,i,dx,dy);
    if(m){const k=JSON.stringify(m.map(c=>[c.x,c.y]));
     if(!seen.has(k)){seen.add(k);nq.push(m)}}}}
  q=nq;d++}
 assert(found,'level unsolvable')})});
t('gravity physics+flip',()=>{let p={x:0,y:100,vy:0,g:1,r:17};
 p=G.stepPlayer(p,0.1,360);assert(p.y>100&&p.vy>0);
 p=G.flip(p);assert.strictEqual(p.g,-1);
 let q={x:0,y:350,vy:500,g:1,r:17};q=G.stepPlayer(q,0.1,360);
 assert.strictEqual(q.y,343);assert(q.grounded)});
t('gravity hit/speed/score',()=>{assert(G.rectHit(50,50,17,{x:40,y:40,w:30,h:30}));
 assert(!G.rectHit(0,0,17,{x:100,y:100,w:10,h:10}));
 assert(G.speedAt(10000)>G.speedAt(0));assert.strictEqual(G.scoreFor(500,2),60)});
t('dungeon deterministic+roll bounds',()=>{const a=D.makeLevel(7,2),b=D.makeLevel(7,2);
 assert.deepStrictEqual(a,b);const r=D.rng(3);
 for(let i=0;i<50;i++){const v=D.roll(r,6);assert(v>=1&&v<=6)}
 assert.strictEqual(a.enemies.length,5)});
t('dungeon enemy steps toward player',()=>{const e={x:5,y:5,hp:6};
 const s=D.enemyStep(e,{x:5,y:7},{},[e]);assert.strictEqual(s.y,6);
 assert(D.adjacent({x:1,y:1},{x:1,y:2}));assert(!D.adjacent({x:1,y:1},{x:3,y:1}))});
console.log(n+' day3 tests passed');
