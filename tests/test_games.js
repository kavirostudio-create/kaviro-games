const assert=require('assert');
const flood=require('../color-flood/logic.js');
const echo=require('../echo-pads/logic.js');
const orbit=require('../orbit-slingshot/logic.js');
const signal=require('../signal/logic.js');
const harbor=require('../harbor-dodge/logic.js');
let n=0;const t=(name,fn)=>{fn();n++;console.log('ok',name)};

t('flood expands through chosen color',()=>{const g=[[0,1,2],[1,1,2],[2,2,2]];const r=flood.flood(g,1);
assert.strictEqual(r[0][0],1);assert.strictEqual(r[0][1],1);assert.strictEqual(r[1][1],1);assert.strictEqual(r[2][2],2)});
t('flood same color no-op',()=>{assert.deepStrictEqual(flood.flood([[1,2],[2,1]],1),[[1,2],[2,1]])});
t('flood won',()=>{assert(flood.won([[3,3],[3,3]]));assert(!flood.won([[3,3],[3,1]]))});
t('flood make shape',()=>{const g=flood.make(12,6,()=>0.5);assert.strictEqual(g.length,12);assert.strictEqual(g[0][0],3)});
t('echo grows',()=>{assert.deepStrictEqual(echo.nextSeq([1],()=>0.9),[1,3])});
t('echo check states',()=>{assert.strictEqual(echo.check([1,2],[1]),'ok');
assert.strictEqual(echo.check([1,2],[1,2]),'complete');assert.strictEqual(echo.check([1,2],[2]),'wrong')});
t('orbit gravity bends toward planet',()=>{const p=orbit.step({x:0,y:225,vx:100,vy:0},{x:400,y:225,mu:900000},0.1);
assert(p.vx>100);assert(Math.abs(p.vy)<1e-9)});
t('orbit hit',()=>{assert(orbit.hit({x:10,y:10},{x:12,y:12},5));assert(!orbit.hit({x:0,y:0},{x:50,y:50},5))});
t('signal grade/best',()=>{assert.strictEqual(signal.grade(150),'Lightning');assert.strictEqual(signal.best([300,210,260]),210)});
t('harbor collide/score',()=>{assert(harbor.collide({x:0,y:0,r:10},{x:15,y:0,r:10}));
assert(!harbor.collide({x:0,y:0,r:5},{x:50,y:0,r:5}));assert.strictEqual(harbor.scoreFor(100,2),150)});
console.log(n+' tests passed');

const stack=require('../lantern-stack/logic.js');
const word=require('../word-bloom/logic.js');
const four=require('../four-in-a-row/logic.js');
const maze=require('../lantern-maze/logic.js');
const brick=require('../brick-garden/logic.js');
t('stack trims overhang',()=>{const r=stack.place({x:100,w:200},{x:150,w:200});
assert(r.ok);assert.deepStrictEqual(r.block,{x:150,w:150});assert(!stack.place({x:0,w:50},{x:100,w:50}).ok)});
t('stack perfect + score',()=>{assert(stack.place({x:100,w:200},{x:102,w:200}).perfect);
assert.strictEqual(stack.scoreFor(5,2),100)});
t('word scramble/check/points',()=>{const s=word.scramble('lantern',()=>0.42);
assert.strictEqual(s.split('').sort().join(''),'aelnnrt');assert(word.check('Lantern',' lantern '));
assert.strictEqual(word.points('river',30),80)});
t('four drop+winner',()=>{let b=four.empty();for(let i=0;i<4;i++)b=four.drop(b,i,1).board;
assert.strictEqual(four.winner(b),1);assert.strictEqual(four.drop(b,0,2).row,4)});
t('four ai blocks',()=>{let b=four.empty();for(let i=0;i<3;i++)b=four.drop(b,i,1).board;
assert.strictEqual(four.aiMove(b),3)});
t('maze solvable shape',()=>{const g=maze.make(11,()=>0.5);assert.strictEqual(g.length,11);
assert.strictEqual(g[1][1],0);assert.strictEqual(g[9][9],0);
assert(maze.solved(g,{r:9,c:9}));assert.strictEqual(maze.move(g,{r:1,c:1},-1,0).r,1)});
t('brick bounce/paddle/hit',()=>{assert.strictEqual(brick.bounceWalls({x:2,y:50,vx:-100,vy:0},640,440,8).vx,100);
assert(brick.paddleBounce({x:320,y:400,vx:0,vy:200},{x:270,y:405,w:100,h:12},8));
assert(brick.brickHit({x:50,y:50},{x:30,y:40,w:58,h:20,alive:true},8));
assert.strictEqual(brick.makeBricks(5,9).length,45)});
console.log('extra: '+(n)+' tests total passed');

const rhythm=require('../rhythm-lanes/logic.js');
const pebble=require('../pebble-field/logic.js');
const merge=require('../tile-merge/logic.js');
const stones=require('../stepping-stones/logic.js');
const cards=require('../card-duel/logic.js');
t('rhythm judge/points/chart',()=>{assert.strictEqual(rhythm.judge(30),'Perfect');
assert.strictEqual(rhythm.judge(-120),'Good');assert.strictEqual(rhythm.judge(200),'Miss');
assert.strictEqual(rhythm.points('Perfect',10),350);assert.strictEqual(rhythm.points('Miss',10),0);
const chart=rhythm.makeChart(8,()=>0.5);assert.strictEqual(chart.length,8);
assert(chart.every(n=>n.lane>=0&&n.lane<4));
assert.strictEqual(rhythm.accuracy({Perfect:8,Great:0,Good:0,Miss:2}),80)});
t('pebble safe start + counts',()=>{const b=pebble.make(9,9,10,Math.random,{r:4,c:4});
assert.strictEqual(pebble.mineCount(b),10);
for(let r=3;r<=5;r++)for(let c=3;c<=5;c++)assert(!b[r][c].mine);
assert.strictEqual(pebble.reveal(b,4,4).hit,false)});
t('pebble reveal flood + win',()=>{const b=pebble.make(3,3,1,()=>0.99);
const r=pebble.reveal(b,0,0);assert(!r.hit);assert(r.opened>=5);
b.forEach(row=>row.forEach(cell=>{if(!cell.mine)cell.open=true}));
assert(pebble.won(b))});
t('merge slide',()=>{assert.deepStrictEqual(merge.slideRow([2,2,2,0]),{row:[4,2,0,0],gained:4});
assert.deepStrictEqual(merge.slideRow([2,2,4,4]),{row:[4,8,0,0],gained:12})});
t('merge moves all directions',()=>{const b=[[2,0,0,2],[0,0,0,0],[4,0,0,0],[4,0,0,0]];
assert.deepStrictEqual(merge.move(b,'left').board[0],[4,0,0,0]);
assert.deepStrictEqual(merge.move(b,'right').board[0],[0,0,0,4]);
assert.strictEqual(merge.move(b,'up').board[1][0],8);
assert.strictEqual(merge.move(b,'down').board[3][0],8);
assert(!merge.move([[2,4],[4,2]],'left').changed)});
t('merge spawn/canMove',()=>{const b=merge.spawn([[0,0],[0,0]],()=>0);
assert.strictEqual(b[0][0],2);
assert(!merge.canMove([[2,4],[4,2]]));assert(merge.canMove([[2,2],[4,8]]))});
t('stones landing + jump',()=>{const lv=stones.makeLevel(1);
const p={x:30,y:300,w:26,h:34,vx:0,vy:0,grounded:false};
for(let i=0;i<60;i++)stones.step(p,{},1/60,lv.platforms);
assert(p.grounded);assert.strictEqual(p.y,366);
stones.step(p,{jump:true},1/60,lv.platforms);assert(p.vy<0)});
t('stones collect + level shape',()=>{const lv=stones.makeLevel(2);
assert(lv.platforms.length>7);assert(lv.width>640);
assert.strictEqual(stones.collect({x:0,y:0,w:30,h:30},
[{x:5,y:5,w:10,h:10,taken:false},{x:100,y:100,w:10,h:10,taken:false}]),1)});
t('cards deck/shuffle',()=>{const d=cards.makeDeck();assert.strictEqual(d.length,52);
assert.strictEqual(new Set(d.map(cards.label)).size,52);
assert.strictEqual(cards.shuffle(d,()=>0.5).length,52)});
t('cards guess/points',()=>{assert.strictEqual(
cards.guess({rank:5,suit:'♠'},{rank:9,suit:'♥'},'higher'),'win');
assert.strictEqual(cards.guess({rank:9,suit:'♠'},{rank:9,suit:'♥'},'lower'),'push');
assert.strictEqual(cards.guess({rank:9,suit:'♠'},{rank:3,suit:'♥'},'higher'),'lose');
assert.strictEqual(cards.points(3),25);assert.strictEqual(cards.label({rank:14,suit:'♠'}),'A♠')});
console.log('batch3: '+n+' tests total passed');

const snake=require('../paper-snake/logic.js');
const gem=require('../gem-rows/logic.js');
const dice=require('../dice-garden/logic.js');
const quiz=require('../atlas-quiz/logic.js');
const sudoku=require('../quiet-sudoku/logic.js');
t('snake moves, eats, dies on wall',()=>{let s=snake.make(10,()=>0);
  s.food={x:6,y:5};snake.step(s,()=>0);
  assert.strictEqual(s.score,10);assert.strictEqual(s.snake.length,4);
  snake.turn(s,{x:-1,y:0});assert.strictEqual(s.nextDir.x,1);
  for(let i=0;i<10;i++)snake.step(s,()=>0);assert(!s.alive);
  assert(snake.speed(0)>snake.speed(200))});
t('gem board clean + swap resolves',()=>{for(let i=0;i<50;i++){
  const b=gem.make(8,Math.random);assert.strictEqual(gem.matches(b).size,0);
  assert(gem.hasMove(b))}
  const b=[[0,0,1,2],[1,2,0,1],[2,1,2,0],[0,2,1,2]];
  assert(!gem.trySwap(b,{r:0,c:0},{r:3,c:3}).valid);
  const hit=[[0,0,1],[1,2,0],[2,1,0]];
  let seed=7;const rng=()=>{seed=(seed*37+11)%97;return seed/97};
  const r=gem.trySwap(hit,{r:0,c:2},{r:1,c:2},rng);
  assert(r.valid);assert(r.score>=30);
  assert.strictEqual(gem.matches(r.board).size,0)});
t('dice scoring categories',()=>{assert.strictEqual(dice.score([6,6,6,1,2],'Sixes'),18);
  assert.strictEqual(dice.score([2,2,2,5,5],'Full house'),25);
  assert.strictEqual(dice.score([1,2,3,4,4],'Small straight'),30);
  assert.strictEqual(dice.score([2,3,4,5,6],'Large straight'),40);
  assert.strictEqual(dice.score([4,4,4,4,4],'Garden (five)'),50);
  assert.strictEqual(dice.score([1,2,3,4,5],'Chance'),15);
  assert.deepStrictEqual(dice.roll([1,2,3,4,5],[true,false,true,false,true],()=>0),
    [1,1,3,1,5]);
  assert.strictEqual(dice.bestCategory([6,6,6,6,6],{}).category,'Garden (five)')});
t('quiz shape + points',()=>{const q=quiz.makeQuiz(()=>0.42,10);
  assert.strictEqual(q.length,10);
  q.forEach(item=>{assert.strictEqual(item.options.length,4);
    assert(item.correct>=0&&item.correct<4);
    assert.strictEqual(new Set(item.options).size,4)});
  assert.strictEqual(quiz.points(10),150);assert.strictEqual(quiz.points(-3),100);
  assert.strictEqual(quiz.grade(1400,10),'Atlas master')});
t('sudoku solution valid, puzzle blanks',()=>{for(let i=0;i<50;i++){
  const m=sudoku.make(Math.random,18);
  assert(sudoku.solved(m.solution));
  assert.strictEqual(sudoku.filled(m.puzzle),18);
  m.puzzle.forEach((row,r)=>row.forEach((v,c)=>{
    if(v)assert.strictEqual(v,m.solution[r][c])}))}
  const bad=sudoku.solution(()=>0.5);bad[0][1]=bad[0][0];
  assert(sudoku.conflicts(bad).size>=2);assert(!sudoku.solved(bad))});
console.log('batch4: '+n+' tests total passed');

const marble=require('../marble-drop/logic.js');
const cipher=require('../cipher-garden/logic.js');
const defense=require('../lantern-defense/logic.js');
const pairs=require('../velvet-pairs/logic.js');
const slide=require('../tile-slide/logic.js');
t('marble pegs/slots/step',()=>{assert.strictEqual(marble.pegs(640,560).length,72);
  assert.strictEqual(marble.scoreAt(320,640),250);
  assert.strictEqual(marble.scoreAt(5,640),10);
  const b={x:320,y:500,vx:0,vy:0,r:13};
  assert(marble.step(b,[],0.5,560))});
t('cipher evaluate duplicates',()=>{assert.deepStrictEqual(
  cipher.evaluate([1,1,2,3],[1,2,1,1]),{exact:1,near:2,won:false});
  assert(cipher.evaluate([0,1,2,3],[0,1,2,3]).won);
  assert.strictEqual(cipher.makeCode(()=>0.5).length,4);
  assert.strictEqual(cipher.points(3),220)});
t('defense path/wave/step kill+leak',()=>{const path=[{x:0,y:0},{x:100,y:0},{x:100,y:100}];
  assert.strictEqual(defense.pathLength(path),200);
  assert.deepStrictEqual(defense.posAt(path,150),{x:100,y:50});
  assert.strictEqual(defense.makeWave(1).count,7);
  const st={path:path,gold:0,lives:5,
    enemies:[{dist:10,hp:5,speed:0,reward:7},{dist:199,hp:50,speed:100,reward:7}],
    towers:[{x:10,y:0,range:50,damage:9,rate:.5,cool:0}]};
  const r=defense.step(st,1);
  assert.strictEqual(r.killed,1);assert.strictEqual(r.leaked,1);
  assert.strictEqual(st.gold,7);assert.strictEqual(st.lives,4)});
t('pairs deck/pair/score',()=>{const d=pairs.makeDeck(()=>0.42);
  assert.strictEqual(d.length,16);
  pairs.FACES.forEach(f=>assert.strictEqual(d.filter(c=>c.face===f).length,2));
  assert(pairs.isPair({face:'★',id:1},{face:'★',id:2}));
  assert(!pairs.isPair({face:'★',id:1},{face:'★',id:1}));
  assert(pairs.score(8,30)>pairs.score(20,90))});
t('slide shuffle solvable-by-construction + move/win',()=>{
  for(let i=0;i<30;i++){const b=slide.shuffle(Math.random,60);
    assert.strictEqual(b.slice().sort().join(''),'012345678');assert(!slide.won(b))}
  let b=slide.solvedBoard();assert(slide.won(b));
  b=slide.move(b,7);assert.strictEqual(b[8],8);assert(!slide.won(b));
  assert.deepStrictEqual(slide.move(b,0),b);
  assert.deepStrictEqual(slide.move(slide.solvedBoard(),0),slide.solvedBoard());
  b=slide.move(b,8);assert(slide.won(b))});
console.log('batch5: '+n+' tests total passed');

const grid=require('../lantern-grid/logic.js');
const ember=require('../ember-words/logic.js');
const pong=require('../velvet-pong/logic.js');
const cross=require('../marble-cross/logic.js');
const star=require('../starfall-defender/logic.js');
t('grid press toggles cross, generated solvable shape',()=>{
  let b=[[0,0,0],[0,0,0],[0,0,0]];b=grid.press(b,1,1);
  assert.strictEqual(grid.lit(b),5);assert.strictEqual(b[0][0],0);
  b=grid.press(b,1,1);assert(grid.won(b));
  for(let i=0;i<50;i++){const g=grid.make(5,Math.random,8);
    assert.strictEqual(g.length,5);assert(!grid.won(g))}
  assert(grid.score(5,10)>grid.score(20,60))});
t('ember guess/mask/state',()=>{
  let g=ember.guess('lantern','a',[]);assert(g.hit);
  g=ember.guess('lantern','z',g.guessed);assert(!g.hit);
  assert.strictEqual(ember.mask('lantern',g.guessed),'_ a _ _ _ _ _');
  assert.strictEqual(ember.misses('lantern',g.guessed),1);
  assert.strictEqual(ember.state('ab',['a','b']),'won');
  assert.strictEqual(ember.state('ab',['c','d','e','f','g','h']),'lost');
  assert(ember.WORDS.includes(ember.pick(()=>0)))});
t('pong step scores and bounces',()=>{
  const s=pong.make(640,400);
  s.ball={x:650,y:200,vx:300,vy:0,r:9};pong.step(s,0.1,{});
  assert.strictEqual(s.scoreL,1);
  const s2=pong.make(640,400);s2.ball={x:320,y:8,vx:0,vy:-200,r:9};
  pong.step(s2,0.05,{});assert(s2.ball.vy>0);
  const s3=pong.make(640,400);s3.ball={x:40,y:200,vx:-400,vy:0,r:9};
  pong.step(s3,0.05,{pointerY:200});assert(s3.ball.vx>0);
  s3.scoreL=7;assert.strictEqual(pong.winner(s3),'left')});
t('cross winner/minimax blocks and wins',()=>{
  assert.strictEqual(cross.winner(['X','X','X','','O','','O','','']),'X');
  assert.strictEqual(cross.winner(['X','O','X','X','O','O','O','X','X']),'draw');
  // O to move must block X at 2
  assert.strictEqual(cross.minimax(['X','X','','O','','','','',''],'O').move,2);
  // O takes winning move
  assert.strictEqual(cross.minimax(['O','O','','X','X','','','',''],'O').move,2);
  // perfect O never loses vs random X
  for(let game=0;game<60;game++){let b=Array(9).fill('');
    while(!cross.winner(b)){const m=cross.moves(b);
      b[m[Math.floor(Math.random()*m.length)]]='X';
      if(cross.winner(b))break;b[cross.minimax(b.slice(),'O').move]='O'}
    assert.notStrictEqual(cross.winner(b),'X')}});
t('star step fire/hit/leak',()=>{
  const s=star.make(640,440);
  star.step(s,0.1,{fire:true},()=>0.5);
  assert.strictEqual(s.bullets.length,1);
  const s2=star.make(640,440);s2.spawn=99;
  s2.rocks=[{x:320,y:300,r:20,vy:0,vx:0}];
  s2.bullets=[{x:320,y:310,vy:-520}];
  star.step(s2,0.01,{},()=>0.5);
  assert.strictEqual(s2.score,10);assert.strictEqual(s2.rocks.length,0);
  const s3=star.make(640,440);s3.spawn=99;
  s3.rocks=[{x:100,y:445,r:16,vy:200,vx:0}];
  star.step(s3,0.1,{},()=>0.5);assert.strictEqual(s3.lives,2);
  s3.lives=0;assert(star.over(s3))});
console.log('batch6: '+n+' tests total passed');

const reversi=require('../crown-reversi/logic.js');
const bj=require('../royal-blackjack/logic.js');
const blocks=require('../platinum-blocks/logic.js');
const cogs=require('../clockwork-cogs/logic.js');
const pearl=require('../pearl-dive/logic.js');
t('reversi opening moves/flip/ai',()=>{
  const b=reversi.empty();
  assert.strictEqual(reversi.moves(b,1).length,4);
  const n=reversi.apply(b,2,3,1);assert(n);
  assert.deepStrictEqual(reversi.counts(n),{gold:4,slate:1});
  assert.strictEqual(reversi.apply(b,0,0,1),null);
  const m=reversi.aiMove(n,2);assert(m);assert(reversi.flips(n,m.r,m.c,2).length>0);
  // full random game terminates with consistent counts
  let g=reversi.empty(),p=1,guard=0;
  while(!reversi.over(g)&&guard++<200){const ms=reversi.moves(g,p);
    if(ms.length){const mv=ms[Math.floor(Math.random()*ms.length)];g=reversi.apply(g,mv.r,mv.c,p)}p=3-p}
  const c=reversi.counts(g);assert(c.gold+c.slate<=64);assert(c.gold+c.slate>4)});
t('blackjack value/dealer/outcome/payout',()=>{
  const A={rank:14,suit:'♠'},K={rank:13,suit:'♥'},five={rank:5,suit:'♦'},nine={rank:9,suit:'♣'};
  assert.strictEqual(bj.value([A,K]),21);assert(bj.isBlackjack([A,K]));
  assert.strictEqual(bj.value([A,five,nine]),15);
  assert.strictEqual(bj.outcome([A,K],[nine,nine]),'blackjack');
  assert.strictEqual(bj.payout('blackjack',50),125);
  assert.strictEqual(bj.outcome([K,nine],[nine,five,five]),'push');
  assert.strictEqual(bj.outcome([K,nine,five],[K,nine]),'lose');
  const r=bj.dealerPlay([nine,five],[{rank:2,suit:'♠'},{rank:13,suit:'♠'}]);
  assert(bj.value(r.hand)>=17);
  assert.strictEqual(bj.makeDeck().length,52);
  assert.strictEqual(bj.label(A),'A♠')});
t('blocks rotate/collide/merge/clear/spawn',()=>{
  assert.deepStrictEqual(blocks.rotate(blocks.SHAPES.T),[[1,0],[1,1],[1,0]]);
  const b=blocks.empty(10,20);
  assert(blocks.collides(b,blocks.SHAPES.I,-1,0));
  assert(blocks.collides(b,blocks.SHAPES.I,0,20));
  assert(!blocks.collides(b,blocks.SHAPES.I,0,19));
  let full=blocks.empty(4,3);full[2]=[1,1,1,1];full[1]=[1,0,1,1];
  const r=blocks.clear(full);assert.strictEqual(r.lines,1);assert.strictEqual(r.score,100);
  assert.deepStrictEqual(r.board[2],[1,0,1,1]);
  const merged=blocks.merge(b,blocks.SHAPES.O,4,18,'O');
  assert.strictEqual(merged[19][5],'O');
  const sp=blocks.spawn(()=>0);assert.strictEqual(sp.key,'I')});
t('cogs turn inverse/make/score',()=>{
  let b=[[0,0,0],[0,0,0],[0,0,0]];
  b=cogs.turn(b,1,1,1);
  assert.strictEqual(b[1][1],1);assert.strictEqual(b[0][1],3);assert.strictEqual(b[0][0],0);
  for(let i=0;i<3;i++)b=cogs.turn(b,1,1,1);
  assert(cogs.solved(b));
  for(let i=0;i<50;i++){const g=cogs.make(4,Math.random,7);
    assert.strictEqual(g.length,4);assert(!cogs.solved(g))}
  assert(cogs.score(5,10)>cogs.score(20,60))});
t('pearl catch/miss/bomb',()=>{
  const s=pearl.make(640,440);s.spawn=99;
  s.items=[{x:320,y:390,vy:100,bomb:false,r:16}];
  pearl.step(s,0.1,{pointerX:320},()=>0.5);
  assert.strictEqual(s.score,15);assert.strictEqual(s.lives,3);
  const s2=pearl.make(640,440);s2.spawn=99;
  s2.items=[{x:100,y:445,vy:200,bomb:false,r:16}];
  pearl.step(s2,0.1,{pointerX:320},()=>0.5);
  assert.strictEqual(s2.lives,2);
  const s3=pearl.make(640,440);s3.spawn=99;
  s3.items=[{x:320,y:390,vy:100,bomb:true,r:16}];
  pearl.step(s3,0.1,{pointerX:320},()=>0.5);
  assert.strictEqual(s3.lives,2);assert.strictEqual(s3.score,0);
  s3.lives=0;assert(pearl.over(s3))});
console.log('batch7: '+n+' tests total passed');

const domino=require('../ivory-dominoes/logic.js');
const pegs=require('../crystal-pegs/logic.js');
const racer=require('../copper-racer/logic.js');
const trader=require('../silk-trader/logic.js');
const roulette=require('../golden-roulette/logic.js');
t('domino deck/deal/place/ai/full game',()=>{
  assert.strictEqual(domino.deck().length,28);
  const s=domino.make(()=>0.42);
  assert.strictEqual(s.hand.length,7);assert.strictEqual(s.ai.length,7);
  assert.strictEqual(s.boneyard.length,14);
  assert.strictEqual(domino.playable(s.hand,s).length,7);
  const first=s.hand[0].slice();
  assert(domino.place(s,'you',0,'right'));
  assert.deepStrictEqual(domino.ends(s),first);
  // a matching tile orients correctly on the right end
  const s2=domino.make(()=>0.1);s2.chain=[[3,5]];s2.hand=[[5,2],[1,1]];
  assert(domino.place(s2,'you',0,'right'));
  assert.deepStrictEqual(s2.chain[1],[5,2]);
  assert(!domino.place(s2,'you',0,'right')); // [1,1] matches neither 3 nor 2
  s2.hand=[[3,6]];assert(domino.place(s2,'you',0,'left'));
  assert.deepStrictEqual(s2.chain[0],[6,3]);
  // full game vs AI terminates
  for(let g=0;g<30;g++){const st=domino.make(Math.random);let guard=0;
    while(!st.over&&guard++<300){
      const opts=domino.playable(st.hand,st);
      if(opts.length){const i=opts[0],e=domino.ends(st);
        domino.place(st,'you',i,!e||st.hand[i].includes(e[1])?'right':'left')}
      else if(st.boneyard.length)domino.draw(st,'you');
      else{st.passes++;domino.finish(st)}
      if(!st.over)domino.aiTurn(st)}
    assert(st.over);assert(['you','ai','draw'].includes(st.winner))}});
t('pegs make/moves/apply/over',()=>{
  const b=pegs.make();
  assert.strictEqual(pegs.remaining(b),32);
  assert.strictEqual(pegs.moves(b).length,4);
  const m=pegs.moves(b)[0],n=pegs.apply(b,m);
  assert.strictEqual(pegs.remaining(n),31);
  assert.strictEqual(n[m.to[0]][m.to[1]],1);
  assert.strictEqual(n[m.over[0]][m.over[1]],0);
  assert.strictEqual(pegs.remaining(b),32); // immutable
  // random playout terminates, never gains pegs
  let g=pegs.make(),guard=0;
  while(!pegs.over(g)&&guard++<40){const ms=pegs.moves(g);
    g=pegs.apply(g,ms[Math.floor(Math.random()*ms.length)])}
  assert(pegs.over(g));assert(pegs.remaining(g)>=1);
  assert(pegs.rating(g).length>0);
  assert(!pegs.valid(0,0));assert(pegs.valid(3,3))});
t('racer step coin/crash/score',()=>{
  const s=racer.make();s.spawn=99;
  s.items=[{lane:1,y:330,coin:true}];
  racer.step(s,0.05,{},()=>0.5);
  assert.strictEqual(s.coins,1);assert.strictEqual(s.shields,3);
  const s2=racer.make();s2.spawn=99;
  s2.items=[{lane:1,y:330,coin:false}];
  racer.step(s2,0.05,{},()=>0.5);
  assert.strictEqual(s2.shields,2);assert(s2.invuln>0);
  // invulnerable: second crate in window does no damage
  s2.items=[{lane:1,y:330,coin:false}];s2.spawn=99;
  racer.step(s2,0.05,{},()=>0.5);
  assert.strictEqual(s2.shields,2);
  const s3=racer.make();racer.step(s3,0.1,{lane:0},()=>0.5);
  assert(s3.x<320);assert(racer.score(s3)>=0);
  s3.shields=0;assert(racer.over(s3))});
t('trader buy/sell/day/worth',()=>{
  const s=trader.make(()=>0.5);
  assert.strictEqual(s.cash,300);assert.strictEqual(s.goods.length,4);
  const silk=s.goods[0],p=silk.price;
  assert.strictEqual(trader.buy(s,'silk',2),2);
  assert.strictEqual(s.cash,300-2*p);assert.strictEqual(silk.owned,2);
  assert.strictEqual(trader.worth(s),300);
  assert.strictEqual(trader.sell(s,'silk',99),2);
  assert.strictEqual(s.cash,300);
  assert.strictEqual(trader.buy(s,'jade',999),Math.floor(300/s.goods[3].price));
  for(let i=0;i<20;i++)trader.nextDay(s,Math.random);
  assert.strictEqual(s.day,12);assert(trader.over(s));
  for(const g of s.goods)assert(g.price>=3);
  assert(trader.verdict(s).includes('gold'))});
t('roulette wheel/color/payout/settle',()=>{
  assert.strictEqual(roulette.WHEEL.length,37);
  assert.strictEqual(new Set(roulette.WHEEL).size,37);
  assert.strictEqual(roulette.color(0),'green');
  assert.strictEqual(roulette.color(1),'red');
  assert.strictEqual(roulette.color(2),'black');
  assert.strictEqual(roulette.payout('red',3,25),50);
  assert.strictEqual(roulette.payout('red',2,25),0);
  assert.strictEqual(roulette.payout('red',0,25),0);
  assert.strictEqual(roulette.payout('zero',0,25),900);
  assert.strictEqual(roulette.payout('d2',20,25),75);
  assert.strictEqual(roulette.payout('even',0,25),0);
  const r=roulette.spin(()=>0);
  assert.strictEqual(r.number,0);
  const out=roulette.settle(500,'black',25,{number:2});
  assert.deepStrictEqual(out,{chips:525,back:50,profit:25})});
console.log('batch8: '+n+' tests total passed');

const knight=require('../emerald-knight/logic.js');
const glide=require('../gilded-glide/logic.js');
const bingo=require('../ruby-bingo/logic.js');
const hanoi=require('../obsidian-towers/logic.js');
const sokoban=require('../sapphire-sokoban/logic.js');
t('knight moves/move/over',()=>{
  const corner=knight.make(6,[0,0]);
  assert.strictEqual(knight.moves(corner).length,2);
  const s=knight.make(6,[2,2]);
  assert(knight.moves(s).length>=4);
  const [r,c]=knight.moves(s)[0];
  assert(knight.move(s,r,c));assert.strictEqual(s.count,2);
  assert(!knight.move(s,2,2)); // visited / not a knight jump back to start square value
  assert.strictEqual(s.board[r][c],2);
  // random tour terminates within 36
  let g=knight.make(6,[0,0]),guard=0;
  while(!knight.over(g)&&guard++<40){
    const ms=knight.moves(g);
    // Warnsdorff-ish: pick fewest onward moves for a longer tour
    ms.sort((a,b)=>{
      const sa=JSON.parse(JSON.stringify(g));knight.move(sa,a[0],a[1]);
      const sb=JSON.parse(JSON.stringify(g));knight.move(sb,b[0],b[1]);
      return knight.moves(sa).length-knight.moves(sb).length});
    knight.move(g,ms[0][0],ms[0][1])}
  assert(knight.over(g));assert(g.count>20);
  assert(knight.rating(g).length>0)});
t('glide flap/gravity/score/crash',()=>{
  const s=glide.make();const y0=s.y;
  glide.step(s,0.05,false,()=>0.5);
  assert.strictEqual(s.y,y0); // not started yet
  glide.step(s,0.05,true,()=>0.5);
  assert(s.y<y0);assert(s.started);
  const vy=s.vy;glide.step(s,0.05,false,()=>0.5);
  assert(s.vy>vy); // gravity pulls back down
  const s2=glide.make();s2.started=true;s2.y=225;s2.vy=0;s2.spawn=99;
  s2.pipes=[{x:40,gapY:225,passed:false}];
  glide.step(s2,0.05,false,()=>0.5);
  assert.strictEqual(s2.score,1);assert(!s2.dead);
  const s3=glide.make();s3.started=true;s3.y=40;s3.spawn=99;
  s3.pipes=[{x:110,gapY:330,passed:false}];
  glide.step(s3,0.016,false,()=>0.5);
  assert(s3.dead);
  const s4=glide.make();s4.started=true;s4.y=449;s4.spawn=99;s4.pipes=[];
  glide.step(s4,0.05,false,()=>0.5);
  assert(s4.dead);
  assert(glide.medal(30).includes('Platinum'))});
t('bingo card/draw/lines',()=>{
  const s=bingo.make(Math.random);
  assert.strictEqual(s.card[2][2],0);
  const flat=s.card.flat().filter(v=>v!==0);
  assert.strictEqual(new Set(flat).size,24);
  for(let c=0;c<5;c++)for(let r=0;r<5;r++){
    const v=s.card[r][c];
    if(v)assert(v>c*15&&v<=c*15+15)}
  assert.strictEqual(bingo.letter(1),'B');
  assert.strictEqual(bingo.letter(75),'O');
  const drawn=new Set();
  let guard=0;
  while(!s.won&&guard++<75){const b=bingo.draw(s);assert(b>=1&&b<=75);
    assert(!drawn.has(b));drawn.add(b)}
  assert(s.won);assert(bingo.lines(s).length>=1);
  assert.strictEqual(bingo.draw(s),null);
  // crafted row win
  const s2=bingo.make(()=>0.5);
  s2.drawn=s2.card[0].slice();
  assert(bingo.lines(s2).includes('row0'))});
t('hanoi move rules/solve',()=>{
  const s=hanoi.make(4);
  assert.deepStrictEqual(s.pegs[0],[4,3,2,1]);
  assert(hanoi.canMove(s,0,1));assert(!hanoi.canMove(s,1,2));
  assert(hanoi.move(s,0,1));
  assert(!hanoi.move(s,0,1)); // disk 2 onto disk 1 is illegal
  assert.strictEqual(s.moves,1);
  assert.strictEqual(hanoi.minMoves(4),15);
  // optimal recursive solution wins in exactly 15
  const g=hanoi.make(4);
  (function solve(n,from,to,via){
    if(!n)return;solve(n-1,from,via,to);
    assert(hanoi.move(g,from,to));solve(n-1,via,to,from)})(4,0,2,1);
  assert(hanoi.won(g));assert.strictEqual(g.moves,15);
  assert(hanoi.rating(g).includes('Flawless'))});
t('sokoban parse/push/win/solvable',()=>{
  const s=sokoban.parse(sokoban.LEVELS[0]);
  assert.strictEqual(s.crates.length,2);
  assert(!sokoban.move(s,'left')); // wall
  assert(sokoban.move(s,'right')); // push onto seal
  assert.strictEqual(s.pushes,1);
  assert(sokoban.move(s,'down')); // push second crate onto seal
  assert(sokoban.won(s));
  for(const lvl of sokoban.LEVELS){
    const st=sokoban.parse(lvl);
    const sol=sokoban.solve(st);
    assert(sol&&sol.length>0);
    const replay=sokoban.parse(lvl);
    for(const d of sol)assert(sokoban.move(replay,d));
    assert(sokoban.won(replay))}});
console.log('batch9: '+n+' tests total passed');

const archery=require('../topaz-archery/logic.js');
const checkers=require('../scarlet-checkers/logic.js');
const mahjong=require('../moonstone-mahjong/logic.js');
const pinball=require('../platinum-pinball/logic.js');
const moles=require('../amber-moles/logic.js');
t('archery rings/shoot/quiver',()=>{
  assert.strictEqual(archery.ringScore(0,46),10);
  assert.strictEqual(archery.ringScore(46,46),2);
  assert.strictEqual(archery.ringScore(47,46),0);
  // a bullseye exists in the angle/power grid for a calm target
  let best=0;
  for(let a=5;a<80;a+=2)for(let p=10;p<=100;p+=5){
    const s=archery.start(archery.make(()=>0.5));
    best=Math.max(best,archery.shoot(s,a,p).points);}
  assert.strictEqual(best,10);
  const s=archery.start(archery.make(Math.random));
  for(let i=0;i<10;i++)assert(archery.shoot(s,30,60));
  assert(archery.over(s));assert.strictEqual(archery.shoot(s,30,60),null);
  assert(s.score>=0&&s.score<=100);
  assert(archery.rating(s).length>0)});
t('checkers setup/mandatory capture/king/ai game',()=>{
  const s=checkers.make();
  assert.deepStrictEqual(checkers.counts(s),{r:12,b:12});
  assert.strictEqual(checkers.moves(s,'r').length,7);
  // crafted capture is mandatory
  const g=checkers.make();
  g.board=Array.from({length:8},()=>Array(8).fill(null));
  g.board[5][2]='r';g.board[4][3]='b';g.board[6][5]='r';g.board[0][1]='b';
  const ms=checkers.moves(g,'r');
  assert.strictEqual(ms.length,1);assert(ms[0].capture);
  assert(checkers.apply(g,ms[0]));
  assert.strictEqual(g.captured.r,1);assert.strictEqual(g.turn,'b');
  // promotion
  const k=checkers.make();
  k.board=Array.from({length:8},()=>Array(8).fill(null));
  k.board[1][2]='r';k.board[6][5]='b';
  assert(checkers.apply(k,{from:[1,2],to:[0,3],capture:null}));
  assert.strictEqual(k.board[0][3],'R');
  // full random-vs-AI games terminate with a winner
  for(let game=0;game<10;game++){
    const st=checkers.make();let guard=0;
    while(!checkers.winner(st)&&guard++<600){
      if(st.turn==='r'){const m=checkers.moves(st,'r');
        checkers.apply(st,m[Math.floor(Math.random()*m.length)]);}
      else checkers.aiMove(st);}
    assert(checkers.winner(st),'game '+game+' should finish');}});
t('mahjong solvable/free/pairs',()=>{
  for(let i=0;i<30;i++){
    const s=mahjong.make();
    assert.strictEqual(mahjong.remaining(s),40);
    assert.strictEqual(s.solution.length,20);
    for(const[a,b]of s.solution)assert(mahjong.tryPair(s,a,b));
    assert(mahjong.won(s));}
  const s=mahjong.make(()=>0.42);
  // a covered bottom tile is not free
  const covered=s.tiles.find(t=>t.z===0&&s.tiles.some(o=>o.z===1&&o.x===t.x&&o.y===t.y));
  assert(covered);assert(!mahjong.isFree(s.tiles,covered));
  assert(!mahjong.tryPair(s,0,0));
  const h=mahjong.hint(s);
  if(h)assert.strictEqual(s.tiles[h[0]].sym,s.tiles[h[1]].sym);
  assert(mahjong.availablePairs(s)>=0)});
t('pinball launch/bumpers/drain/over',()=>{
  const s=pinball.make();
  assert(pinball.launch(s,0.9));assert(!pinball.launch(s,0.9));
  // ball dropped on centre bumper scores
  const b=pinball.make();b.launched=true;b.x=180;b.y=180;b.vx=0;b.vy=300;
  for(let i=0;i<30&&b.score===0;i++)pinball.step(b,1/60);
  assert(b.score>=250);
  // no-flipper games drain all 3 balls and end
  const g=pinball.make();pinball.launch(g,0.85);let guard=0;
  while(!pinball.over(g)&&guard++<60*180){
    pinball.step(g,1/60);
    if(!g.launched&&g.balls>0)pinball.launch(g,0.85);}
  assert(pinball.over(g));assert(g.score>0);
  assert(pinball.rating(g).length>0)});
t('moles spawn/whack/timer/golden',()=>{
  const s=moles.make(()=>0.5);
  moles.tick(s,0.1);assert(s.active>=0);
  const pts=moles.whack(s,s.active);
  assert(pts===10||pts===50);assert.strictEqual(s.score,pts);
  assert.strictEqual(moles.whack(s,0),0); // nothing up right after a bonk
  // golden mole pays 50 (rng: hole pick then golden roll <0.12)
  const seq=[0.1,0.05];let i=0;
  const g=moles.make(()=>seq[i++%seq.length]);
  moles.spawn(g);assert(g.golden);
  assert.strictEqual(moles.whack(g,g.active),50);
  // speed rises over time; game ends at 45s
  const fast=moles.make(Math.random);fast.timeLeft=5;
  assert(moles.interval(fast)<moles.interval(moles.make(Math.random)));
  const e=moles.make(Math.random);
  for(let t2=0;t2<50;t2+=0.5)moles.tick(e,0.5);
  assert(e.over);assert.strictEqual(e.timeLeft,0);
  assert(moles.rating(e).length>0)});
console.log('batch10: '+n+' tests total passed');

const fleet=require('../sapphire-fleet/logic.js');
const pipes=require('../jade-pipes/logic.js');
const golf=require('../emerald-golf/logic.js');
const slots=require('../golden-slots/logic.js');
const chess=require('../onyx-chess/logic.js');
function rng(seed){return function(){seed=(seed*1103515245+12345)%2147483648;
  return seed/2147483648;};}
t('fleet placement/shoot/sink/win',()=>{
  for(let i=0;i<50;i++){const s=fleet.make(rng(i+1));
    assert.strictEqual(s.ships.length,4);
    const cells=s.ships.flatMap(sh=>sh.cells);
    assert.strictEqual(cells.length,12);
    assert.strictEqual(new Set(cells.map(c=>c.join(','))).size,12);}
  const s=fleet.make(rng(7));
  assert.strictEqual(fleet.shoot(s,-1,0),null);
  const empty=[];for(let y=0;y<8;y++)for(let x=0;x<8;x++)
    if(!s.ships.some(sh=>sh.cells.some(c=>c[0]===x&&c[1]===y)))empty.push([x,y]);
  assert.strictEqual(fleet.shoot(s,empty[0][0],empty[0][1]).result,'miss');
  assert.strictEqual(fleet.shoot(s,empty[0][0],empty[0][1]),null);
  let sunk=0;
  for(const sh of s.ships)for(const c of sh.cells){
    const r=fleet.shoot(s,c[0],c[1]);
    assert(r.result==='hit'||r.result==='sunk');
    if(r.result==='sunk')sunk++;}
  assert.strictEqual(sunk,4);assert(s.won&&s.over);
  assert.strictEqual(s.hits,12);assert(fleet.score(s)>0);
  assert(fleet.rating(s).length>0);});
t('pipes generated solvable/not pre-solved/rotate',()=>{
  for(let i=0;i<60;i++){const s=pipes.make(rng(i+3));
    assert(!pipes.won(s),'seed '+i+' should start unsolved');
    pipes.solve(s);assert(pipes.won(s),'seed '+i+' solution must flow');
    assert(pipes.flow(s).size>=s.path.length);}
  const s=pipes.make(rng(11));
  const before=s.tiles[12].rot;pipes.rotate(s,2,2);
  assert.strictEqual(s.tiles[12].rot,(before+1)%4);
  assert.strictEqual(s.moves,1);assert(pipes.rating(s).length>0);});
t('golf shoot/roll/sink/bounce/verdict',()=>{
  const s=golf.make(0);s.x=s.hx;s.y=s.hy+120;
  assert(golf.shoot(s,-Math.PI/2,200));assert(!golf.shoot(s,0,200));
  let guard=0;while(s.moving&&guard++<60*10)golf.step(s,1/60);
  assert(s.sunk);assert.strictEqual(s.strokes,1);
  assert.strictEqual(golf.verdict(1,3),'Hole in one!');
  assert.strictEqual(golf.verdict(2,3),'Birdie!');
  assert.strictEqual(golf.verdict(3,3),'Par. Clean.');
  const b=golf.make(0);b.x=20;b.y=240;
  golf.shoot(b,Math.PI,300);golf.step(b,1/30);
  assert(b.x>=golf.R); // bounced off the left rail
  guard=0;while(b.moving&&guard++<60*20)golf.step(b,1/60);
  assert(!b.moving);assert(b.x>=golf.R&&b.x<=golf.W-golf.R);
  assert.strictEqual(golf.HOLES.length,3);});
t('slots payout/spin/balance',()=>{
  assert.strictEqual(slots.payout(['7️⃣','7️⃣','7️⃣'],10),3000);
  assert.strictEqual(slots.payout(['👑','👑','👑'],10),1200);
  assert.strictEqual(slots.payout(['🍒','🍒','🍋'],10),30);
  assert.strictEqual(slots.payout(['🍒','🍋','🔔'],10),10);
  assert.strictEqual(slots.payout(['🍋','🍋','🔔'],10),10);
  assert.strictEqual(slots.payout(['🍋','🔔','⭐'],10),0);
  const seq=[0.99,0.99,0.99];let i=0;
  const s=slots.make(()=>seq[i++%3]);
  const r=slots.spin(s);
  assert.deepStrictEqual(r.reels,['7️⃣','7️⃣','7️⃣']);
  assert.strictEqual(r.win,3000);assert.strictEqual(s.balance,500-10+3000);
  assert.strictEqual(s.biggest,3000);
  const broke=slots.make(()=>0.3);broke.balance=10; // lemons, no pair of first two? all lemon
  slots.spin(broke);assert(broke.balance>0);
  const poor=slots.make(()=>0.3);poor.balance=5;
  assert.strictEqual(slots.spin(poor),null);
  assert(slots.rating(s).length>0);});
t('chess mate-in-one puzzles',()=>{
  const solutions=[[1,1],[6,6],[4,1],[3,1]];
  for(let i=0;i<4;i++){const s=chess.make(i);
    assert(!chess.isMate(s.board),'puzzle '+i+' not pre-mated');
    const r=chess.tryMove(s,solutions[i][0],solutions[i][1]);
    assert(r.ok&&r.mate,'puzzle '+i+' solution must mate');
    assert(s.solved);}
  const s=chess.make(0);
  assert.strictEqual(chess.tryMove(s,2,2).ok,false); // own king
  assert.strictEqual(chess.tryMove(s,4,3).ok,false); // not a queen line
  const r=chess.tryMove(s,0,2);
  assert(r.ok&&!r.mate);assert(!s.solved);
  assert(chess.rating(s).length>0);});
console.log('batch11: '+n+' tests total passed');

const nonogram=require('../opal-nonogram/logic.js');
const backgammon=require('../amber-backgammon/logic.js');
const billiards=require('../velvet-billiards/logic.js');
const pyramid=require('../golden-pyramid/logic.js');
const wordsearch=require('../sapphire-word-search/logic.js');
t('nonogram clues/toggle/solve all',()=>{
  assert.deepStrictEqual(nonogram.clues('X.XX.'),[1,2]);
  assert.deepStrictEqual(nonogram.clues('.....'),[0]);
  for(let i=0;i<3;i++){const s=nonogram.make(i);
    assert.strictEqual(s.rowClues.length,5);assert.strictEqual(s.colClues.length,5);
    assert(!s.solved);
    for(let y=0;y<5;y++)for(let x=0;x<5;x++)if(s.sol[y][x])nonogram.toggle(s,x,y);
    assert(s.solved,'puzzle '+i+' solution must solve');
    assert.strictEqual(s.mistakes,0);}
  const s=nonogram.make(0);
  const empty=s.sol.flatMap((r,y)=>r.map((v,x)=>[x,y,v])).find(c=>!c[2]);
  nonogram.toggle(s,empty[0],empty[1]);assert.strictEqual(s.mistakes,1);
  nonogram.toggle(s,empty[0],empty[1]);assert.strictEqual(nonogram.filled(s),0);
  assert.strictEqual(nonogram.toggle(s,9,9),false);
  assert(nonogram.rating(s).length>0);});
t('backgammon roll/move/hit/block/win/ai game',()=>{
  const seq=[0,0.99];let i=0;const s=backgammon.make(()=>seq[i++%2]);
  assert.strictEqual(backgammon.roll(s),1);
  assert(backgammon.moves(s,'you').length===4);
  assert(backgammon.apply(s,'you',{i:0}));
  assert.strictEqual(s.you[0],1);assert.strictEqual(s.turn,'house');
  // hit a lone checker
  const h=backgammon.make(()=>0.5);h.dice=3;h.you=[2,0,0,0];h.house=[5,0,0,0];
  const hm=backgammon.moves(h,'you').find(m=>m.i===0);assert(hm.hit);
  assert(backgammon.apply(h,'you',hm));assert.strictEqual(h.house[0],0);
  // blocked point (2 opponents)
  const b=backgammon.make(()=>0.5);b.dice=3;b.you=[2,17,17,17];b.house=[5,5,0,0];
  assert(!backgammon.moves(b,'you').some(m=>m.i===0));
  // win by bearing home
  const w=backgammon.make(()=>0.99);w.dice=6;w.you=[15,18,18,18];
  assert(backgammon.apply(w,'you',{i:0}));assert(w.over&&w.winner==='you');
  // full random-vs-AI games terminate
  for(let g=0;g<20;g++){const st=backgammon.make(rng(g+5));let guard=0;
    while(!st.over&&guard++<2000){
      if(st.turn==='you'){backgammon.roll(st);const ms=backgammon.moves(st,'you');
        if(ms.length)backgammon.apply(st,'you',ms[Math.floor(Math.random()*ms.length)]);
        else{st.dice=null;st.turn='house';}}
      else backgammon.aiTurn(st);}
    assert(st.over,'game '+g+' should finish');}
  assert(backgammon.rating(s).length>0);});
t('billiards shoot/collide/pocket/scratch/settle',()=>{
  const s=billiards.make();
  assert.strictEqual(s.balls.length,6);
  assert(billiards.shoot(s,0,500));assert(!billiards.shoot(s,0,500));
  let guard=0;while(s.moving&&guard++<60*30)billiards.step(s,1/60);
  assert(!s.moving);assert.strictEqual(s.shots,1);
  // ball placed at a pocket mouth with velocity sinks and scores
  const p=billiards.make();p.balls=[{x:40,y:24,vx:-260,vy:0,c:'#000',n:3}];
  p.cue={x:320,y:180,vx:1,vy:0};p.moving=true;
  guard=0;while(p.balls.length&&guard++<600)billiards.step(p,1/60);
  assert.strictEqual(p.balls.length,0);assert.strictEqual(p.score,30);
  // cue scratch costs 15 and respots
  const c=billiards.make();c.score=40;c.cue={x:40,y:24,vx:-300,vy:0};c.moving=true;
  guard=0;while(c.moving&&guard++<60*30)billiards.step(c,1/60);
  assert.strictEqual(c.score,25);assert.strictEqual(c.cue.x,150);
  // balls stay in bounds over a hard break
  const br=billiards.make();billiards.shoot(br,0.03,620);guard=0;
  while(br.moving&&guard++<60*60){billiards.step(br,1/60);
    for(const b of [br.cue,...br.balls])
      assert(b.x>=billiards.R-0.01&&b.x<=billiards.W-billiards.R+0.01&&
             b.y>=billiards.R-0.01&&b.y<=billiards.H-billiards.R+0.01);}
  assert(billiards.rating(br).length>0);});
t('pyramid deal/exposed/pairs/king/waste/over',()=>{
  for(let i=0;i<20;i++){const s=pyramid.make(rng(i+2));
    assert.strictEqual(pyramid.remaining(s),28);
    assert.strictEqual(s.stock.length,24);
    const ids=[...s.pyr.flat(),...s.stock].map(c=>c.id);
    assert.strictEqual(new Set(ids).size,52);
    // only bottom row exposed at start
    for(let r2=0;r2<6;r2++)for(let j=0;j<=r2;j++)assert(!pyramid.exposed(s,r2,j));
    for(let j=0;j<7;j++)assert(pyramid.exposed(s,6,j));}
  // crafted pairs
  const s=pyramid.make(rng(3));
  s.pyr[6][0]={r:5,s:'♠',id:'x5'};s.pyr[6][1]={r:8,s:'♥',id:'x8'};
  assert(pyramid.pairPyramid(s,[6,0],[6,1]));
  assert.strictEqual(pyramid.remaining(s),26);
  assert(!pyramid.pairPyramid(s,[6,0],[6,2])); // gone card
  s.pyr[6][2]={r:13,s:'♣',id:'xK'};
  assert(pyramid.removeKing(s,6,2));
  // waste pair + waste king
  const w=pyramid.make(rng(4));
  w.pyr[6][0]={r:4,s:'♦',id:'y4'};w.waste=[{r:9,s:'♠',id:'y9'}];
  assert(pyramid.pairWaste(w,6,0));assert.strictEqual(w.waste.length,0);
  w.waste=[{r:13,s:'♥',id:'yK'}];assert(pyramid.removeWasteKing(w));
  const d=pyramid.make(rng(5));const before=d.stock.length;
  assert(pyramid.draw(d));assert.strictEqual(d.stock.length,before-1);
  assert.strictEqual(pyramid.topWaste(d),d.waste[0]);
  // clearing the pyramid wins
  const win=pyramid.make(rng(6));
  win.pyr=win.pyr.map(line=>line.map(()=>null));win.pyr[6][0]={r:13,s:'♠',id:'zK'};
  pyramid.removeKing(win,6,0);assert(win.over&&win.won);
  assert(pyramid.rating(win).length>0);});
t('wordsearch placement/select/reverse/win',()=>{
  for(let i=0;i<40;i++){const s=wordsearch.make(rng(i+9));
    assert.strictEqual(s.placed.length,6);
    assert.strictEqual(s.grid.length,8);
    for(const p of s.placed){
      assert.strictEqual(p.cells.map(c=>s.grid[c[1]][c[0]]).join(''),p.word);
      const xs=p.cells.map(c=>c[0]),ys=p.cells.map(c=>c[1]);
      assert(new Set(xs).size===1||new Set(ys).size===1,'straight line');}
    assert(s.grid.flat().every(ch=>/^[A-Z]$/.test(ch)));}
  const s=wordsearch.make(rng(21));
  const p=s.placed[0];
  assert.strictEqual(wordsearch.trySelect(s,[0,0],[0,0]),null);
  assert.strictEqual(wordsearch.trySelect(s,p.cells[p.cells.length-1],p.cells[0]),p.word);
  assert.strictEqual(s.found,1);
  assert.strictEqual(wordsearch.trySelect(s,p.cells[0],p.cells[p.cells.length-1]),null); // already found
  for(const q of s.placed.slice(1))
    assert.strictEqual(wordsearch.trySelect(s,q.cells[0],q.cells[q.cells.length-1]),q.word);
  assert(s.over);assert.strictEqual(wordsearch.foundCells(s).size,
    s.placed.reduce((a,q)=>a+q.cells.length,0)-overlapCount(s));
  function overlapCount(st){const seen=new Set();let dup=0;
    st.placed.forEach(q=>q.cells.forEach(c=>{const k=c.join(',');
      if(seen.has(k))dup++;seen.add(k);}));return dup;}
  assert(wordsearch.rating(s).length>0);});
console.log('batch12: '+n+' tests total passed');

const mancala=require('../bronze-mancala/logic.js');
const typist=require('../quartz-typist/logic.js');
const poker=require('../emerald-poker/logic.js');
const claw=require('../golden-claw/logic.js');
const hockey=require('../platinum-air-hockey/logic.js');
t('mancala sow/store extra/capture/illegal/ai full game',()=>{
  let s=mancala.make();
  assert.strictEqual(s.pits.reduce((a,b)=>a+b,0),48);
  assert(!mancala.move(s,7).ok); // house pit on your turn
  const r=mancala.move(s,2); // 3,4,5,store
  assert(r.ok&&r.extra);assert.strictEqual(s.stores[0],1);assert.strictEqual(s.turn,0);
  // crafted capture: last seed into empty own pit 5, opposite pit 6 holds 5
  s=mancala.make();s.pits=[0,0,0,0,1,0,5,0,0,0,0,0];s.turn=0;
  const c=mancala.move(s,4);
  assert.strictEqual(c.captured,6);assert.strictEqual(s.stores[0],6);
  assert.strictEqual(s.pits[5],0);assert.strictEqual(s.pits[6],0);
  // house store is not skipped, player store is
  s=mancala.make();s.pits=Array(12).fill(0);s.pits[11]=2;s.pits[0]=3;s.pits[6]=1;s.turn=1;
  mancala.move(s,11);assert.strictEqual(s.stores[1],1);assert.strictEqual(s.pits[0],4);
  // full game vs AI terminates, seeds conserved
  let g=mancala.make(),guard=0;
  while(!g.over&&guard++<1000){
    if(g.turn===0){const pit=g.pits.findIndex((n,i)=>i<6&&n>0);assert(pit>=0);mancala.move(g,pit);}
    else{const pit=mancala.aiMove(g);assert(pit>=6&&pit<12);mancala.move(g,pit);}
    assert.strictEqual(g.pits.reduce((a,b)=>a+b,0)+g.stores[0]+g.stores[1],48);}
  assert(g.over);assert.strictEqual(g.stores[0]+g.stores[1],48);
  assert(mancala.rating(g).length>0);});
t('typist queue/submit/streak/wpm/accuracy/timer',()=>{
  const s=typist.make(()=>0.5);
  assert.strictEqual(s.queue.length,60);
  for(let i=1;i<s.queue.length;i++)assert(s.queue[i]!==s.queue[i-1]);
  const w=typist.current(s);
  const r=typist.submit(s,' '+w.toUpperCase()+' ');
  assert(r.correct);assert.strictEqual(r.points,w.length*10+5);
  assert.strictEqual(s.correct,1);assert.strictEqual(s.streak,1);
  const bad=typist.submit(s,'zzzzzz');
  assert(!bad.correct);assert.strictEqual(s.streak,0);assert.strictEqual(s.wrong,1);
  assert.strictEqual(typist.accuracy(s),50);
  s.chars=250;assert.strictEqual(typist.wpm(s,60),50);
  typist.tick(s,61);assert(s.over);assert.strictEqual(s.timeLeft,0);
  assert(!typist.submit(s,w).ok);assert(typist.rating(s).length>0);});
t('poker evaluate all categories + deal/hold/draw/bet',()=>{
  const C=(r,s)=>({r,s});
  assert.strictEqual(poker.evaluate([C(10,0),C(11,0),C(12,0),C(13,0),C(14,0)]).mult,250);
  assert.strictEqual(poker.evaluate([C(5,1),C(6,1),C(7,1),C(8,1),C(9,1)]).name,'Straight Flush');
  assert.strictEqual(poker.evaluate([C(9,0),C(9,1),C(9,2),C(9,3),C(2,0)]).mult,25);
  assert.strictEqual(poker.evaluate([C(9,0),C(9,1),C(9,2),C(2,3),C(2,0)]).name,'Full House');
  assert.strictEqual(poker.evaluate([C(2,2),C(5,2),C(7,2),C(9,2),C(13,2)]).name,'Flush');
  assert.strictEqual(poker.evaluate([C(14,0),C(2,1),C(3,2),C(4,3),C(5,0)]).name,'Straight'); // wheel
  assert.strictEqual(poker.evaluate([C(7,0),C(7,1),C(7,2),C(2,3),C(13,0)]).mult,3);
  assert.strictEqual(poker.evaluate([C(7,0),C(7,1),C(3,2),C(3,3),C(13,0)]).mult,2);
  assert.strictEqual(poker.evaluate([C(11,0),C(11,1),C(3,2),C(5,3),C(13,0)]).mult,1);
  assert.strictEqual(poker.evaluate([C(10,0),C(10,1),C(3,2),C(5,3),C(13,0)]).mult,0); // tens don't pay
  const s=poker.make();assert.strictEqual(s.balance,500);
  assert(poker.deal(s,()=>0.42));assert.strictEqual(s.hand.length,5);
  assert.strictEqual(new Set(s.hand.map(poker.label)).size,5);
  assert.strictEqual(s.balance,490);assert(!poker.deal(s));
  const kept=s.hand[0];poker.toggleHold(s,0);
  const res=poker.draw(s);assert(res);assert.strictEqual(s.hand[0],kept);
  assert.strictEqual(s.balance,490+res.mult*10);assert.strictEqual(s.hands,1);
  assert.strictEqual(poker.cycleBet(s),20);
  for(let i=0;i<200;i++){const g=poker.make();poker.deal(g,Math.random);
    for(let k=0;k<5;k++)if(g.hand[k].r>=11)poker.toggleHold(g,k);
    poker.draw(g);assert(g.balance>=490&&g.balance<=490+2500);}
  assert(poker.rating(s).length>0);});
t('claw make/move/grip/drop/slip/over',()=>{
  const s=claw.make(()=>0.5);
  assert.strictEqual(s.prizes.length,9);assert.strictEqual(s.attempts,10);
  assert(claw.gripChance(0,false)>claw.gripChance(5,false));
  assert(claw.gripChance(0,true)<claw.gripChance(0,false));
  assert.strictEqual(claw.gripChance(20,false),0);
  claw.move(s,1000);assert.strictEqual(s.clawX,96);
  claw.move(s,-1000);assert.strictEqual(s.clawX,4);
  // dead-centre drop with lucky grip catches
  const target=s.prizes[0];s.clawX=target.x;
  const r=claw.drop(s,()=>0);
  assert(r.caught);assert.strictEqual(s.score,target.value);assert(target.taken);
  // unlucky grip slips
  const s2=claw.make(()=>0.5);s2.clawX=s2.prizes[2].x;
  const slip=claw.drop(s2,()=>0.999);
  assert(!slip.caught);assert.strictEqual(slip.reason,'slipped');assert.strictEqual(s2.score,0);
  // far from everything = empty
  const s3=claw.make(()=>0.5);s3.prizes.forEach(p=>p.x=90);s3.clawX=4;
  assert.strictEqual(claw.drop(s3,()=>0).reason,'empty');
  // attempts run out
  const s4=claw.make(()=>0.5);
  for(let i=0;i<10;i++)claw.drop(s4,()=>0.999);
  assert(s4.over);assert(!claw.drop(s4,()=>0).ok);
  assert(claw.rating(s).length>0);});
t('air hockey move clamp/bounce/paddle/goal/win',()=>{
  const s=hockey.make();
  hockey.movePlayer(s,-100,0);
  assert.strictEqual(s.player.x,hockey.PAD_R);
  assert(s.player.y>=hockey.H/2+hockey.PAD_R); // stays in own half
  // side wall bounce
  s.puck={x:10,y:320,vx:-300,vy:0};hockey.step(s,1/60);
  assert(s.puck.vx>0);assert(s.puck.x>=hockey.PUCK_R);
  // paddle hit sends puck back up and speeds it up
  const s2=hockey.make();s2.player={x:210,y:560};
  s2.puck={x:210,y:520,vx:0,vy:300};
  assert(hockey.hitPad(s2,s2.player));assert(s2.puck.vy<0);
  assert(Math.hypot(s2.puck.vx,s2.puck.vy)>=340);
  // goal through the top mouth
  const s3=hockey.make();s3.puck={x:hockey.W/2,y:2,vx:0,vy:-400};
  s3.house={x:40,y:70};
  let goal=null;for(let i=0;i<30&&goal===null;i++)goal=hockey.step(s3,1/60).goal;
  assert.strictEqual(goal,0);assert.strictEqual(s3.score[0],1);
  // outside the mouth the end wall bounces
  const s4=hockey.make();s4.puck={x:30,y:16,vx:0,vy:-300};s4.house={x:300,y:70};
  hockey.step(s4,1/60);assert(s4.puck.vy>0);assert.strictEqual(s4.score[0],0);
  // win at 7
  const s5=hockey.make();s5.score=[6,3];s5.puck={x:hockey.W/2,y:2,vx:0,vy:-400};s5.house={x:40,y:70};
  for(let i=0;i<30&&!s5.over;i++)hockey.step(s5,1/60);
  assert(s5.over);assert.strictEqual(s5.winner,0);assert(hockey.rating(s5).length>0);
  // long rally stays in bounds
  const s6=hockey.make();
  for(let i=0;i<3600&&!s6.over;i++){hockey.movePlayer(s6,s6.puck.x,Math.max(s6.puck.y,hockey.H/2+60));
    hockey.step(s6,1/60);
    assert(s6.puck.x>=hockey.PUCK_R-0.01&&s6.puck.x<=hockey.W-hockey.PUCK_R+0.01);}
});
console.log('batch13: '+n+' tests total passed');
