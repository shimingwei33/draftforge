const test = require('node:test');
const assert = require('node:assert/strict');
const F = require('./core.js');
const {pool, demo, reserves} = require('./data.js');

function complete(draft) {
  for (const c of F.draftPool(draft)) {
    if (draft.moves.length === 20) break;
    if (!F.locked(draft).has(c.name) && !draft.moves.includes(c.name)) {
      assert.ok(F.assign(draft,c.name));
    }
  }
  assert.equal(new Set(draft.moves).size,20);
  assert.equal(F.picks(draft,'us').length,5);
  assert.equal(F.picks(draft,'them').length,5);
  assert.equal(F.assign(draft,'Jinx'),false);
}

test('two ban phases and two pick phases give each side five of each in draft order',()=>{
  assert.equal(F.sequence.map(s=>s.side+(s.kind==='ban'?'-':'+')).join(' '),
    'B- R- B- R- B- R- B+ R+ R+ B+ B+ R+ R- B- R- B- R+ B+ B+ R+');
  assert.deepEqual(F.sequence.map(s=>s.round),[...Array(12).fill(1),...Array(8).fill(2)]);
  const d=F.fresh();
  d.blue='them';
  complete(d);
  assert.deepEqual(F.picks(d,'them'),[6,9,10,17,18].map(i=>d.moves[i]));
});

test('invalid actions leave state intact, undo makes the champion available again',()=>{
  const d=F.fresh();
  assert.ok(!F.record(d,'us'));
  assert.ok(!F.assign(d,'Unknown'));
  assert.ok(!F.assign(d,reserves[0].name));
  assert.ok(F.assign(d,'Jinx'));
  assert.ok(!F.assign(d,'Jinx'));
  assert.equal(d.moves.pop(),'Jinx');
  assert.ok(F.assign(d,'Jinx'));
});

test('Fearless locks both sides’ prior picks, never prior bans, through a full 3–2 series',()=>{
  const d=F.fresh();
  for(let i=0;i<5;i++){
    assert.equal(F.draftPool(d).length,i===4?60:50);
    assert.equal(F.locked(d).size,i*10);
    for(const name of F.locked(d)) assert.ok(!F.assign(d,name));
    complete(d);
    const ban=d.moves[0];
    assert.ok(F.record(d,i%2?'them':'us'));
    assert.ok(!F.locked(d).has(ban));
    if(i<4)assert.ok(F.assign(d,ban));
  }
  assert.equal(F.score(d,'us'),3);
  assert.equal(F.score(d,'them'),2);
  assert.ok(F.finished(d));
  assert.ok(!F.record(d,'them'));
  assert.equal(new Set(d.history.flatMap(game=>F.picks(game))).size,50);
});
test('standard mode permits repeats and stops on a sweep',()=>{
  const d=F.fresh();d.fearless=false;
  for(let i=0;i<3;i++){
    complete(d);assert.ok(F.record(d,'them'));assert.equal(F.locked(d).size,0);
  }
  assert.ok(F.finished(d));
  assert.ok(!F.assign(d,'Jinx'));
  assert.deepEqual(d.history[0].moves,d.history[2].moves);
});
test('depth forecast replaces estimates with actual role counts from prior games',()=>{
  const d=F.fresh();
  assert.deepEqual(F.depth(d)[0],{role:'Top',g4:4,g5:2});
  complete(d);F.record(d,'us');
  assert.deepEqual(F.depth(d)[0],{role:'Top',g4:2,g5:0});
  assert.deepEqual(F.depth(d)[2],{role:'Mid',g4:6,g5:4});
});
test('every champion carries one damage type and a defined role',()=>{
  const all=pool.concat(reserves);
  assert.equal(new Set(all.map(c=>c.name)).size,60);
  for(const c of all){
    assert.ok(c.role);
    assert.equal(c.tags.filter(t=>['AP','AD'].includes(t)).length,1);
  }
});
test('composition counts coverage, balance and five strength samples',()=>{
  const c=F.composition(['Ornn','Vi','Orianna','Jinx','Rakan']);
  assert.equal(c.identity,'Teamfight');
  assert.deepEqual(c.metrics,{Engage:4,Disengage:1,Frontline:2,'CC chain':4});
  assert.equal(c.balance,.8);
  assert.deepEqual(c.curve,[50,64,76,82,83]);
  assert.equal(F.composition([]).balance,null);
  assert.equal(F.composition(['Vi','Jinx']).balance,0);
  assert.equal(F.composition(['Vi','Ornn']).balance,1);
});
test('advice and objective setup adapt to composition and scouting',()=>{
  const split=F.composition(['Jax','Gwen','Yone']), poke=F.composition(['Jayce','Ziggs']);
  assert.equal(split.identity,'Split-push');
  assert.equal(poke.identity,'Poke & siege');
  assert.match(F.checklist('dragon',split)[1],/Teleport/);
  assert.match(F.checklist('baron',poke)[0],/Baron pit over walls/);
  const stats=F.profile(demo);
  assert.match(F.advice(split,stats,'Nova'),/Nova takes first dragon 71%.*side lane/);
  stats.first.dragon.rate=0;
  assert.match(F.advice(poke,stats,'Unit'),/Unit takes first dragon 0%.*push bot/);
});
test('synthetic match rates, times, bans and lane priority',()=>{
  const p=F.profile(F.validate(demo));
  assert.equal(p.total,24);
  assert.equal(p.wins,15);
  assert.equal(p.rate,.625);
  assert.equal(F.clock(p.avg),'30:58');
  assert.equal(p.picks[0].name,'Azir');
  assert.equal(p.picks[0].rate,14/24);
  assert.equal(p.bans[0].name,'Camille');
  assert.equal(p.bans[0].rate,.75);
  assert.deepEqual(p.first.dragon,{count:17,total:24,rate:17/24,time:378});
  assert.equal(p.first.herald.rate,14/24);
  assert.equal(p.first.baron.rate,8/20);
  assert.equal(F.clock(p.first.baron.time),'23:01');
  assert.deepEqual(p.priority.map(x=>x.rate),[11/24,18/24,15/24]);
  assert.deepEqual(p.length.map(x=>[x.wins,x.total]),[[3,4],[6,14],[6,6]]);
});
test('bucket boundaries, missing takes and empty samples',()=>{
  const matches=[1499,1500,2100].map(duration=>({...demo.matches[0],duration,dragon:null,herald:null,baron:null}));
  const p=F.profile(F.validate({...demo,matches}));
  assert.deepEqual(p.length.map(x=>x.total),[1,1,1]);
  assert.equal(F.pct(p.first.dragon.rate),'—');
  assert.equal(F.clock(p.first.baron.time),'—');
  matches[0].dragon={team:'us',time:380};
  assert.equal(F.profile({matches}).first.dragon.rate,0);
});
test('malformed imports are rejected before profiling',()=>{
  for(const bad of [{winner:'blue'},{duration:-1},{priority:['Bot','Bot']},{dragon:{team:'us',time:9999}},
    {picks:[]},{ourPicks:demo.matches[0].picks},{bans:Array(5).fill('Unknown')}]){
    assert.throws(()=>F.validate({...demo,matches:[{...demo.matches[0],...bad}]}),/Match 1/);
  }
  assert.throws(()=>F.validate(null));
  assert.throws(()=>F.validate({...demo,matches:[]}));
});
test('dragon respawns five minutes after the last take',()=>{
  assert.equal(F.clock(F.nextDragon([])),'5:00');
  assert.equal(F.clock(F.nextDragon([{time:386},{time:724}])),'17:04');
});
