const Forge = (({pool, reserves, roles}) => {
  const champions = new Map(pool.concat(reserves).map(c => [c.name,c]));
  const lanes = ['Top','Mid','Bot'];
  const objectives = ['dragon','herald','baron'];
  const teams = ['us','them'];
  const pct = ratio => ratio == null ? '—' : Math.round(100*ratio)+'%';
  const clock = seconds => seconds == null ? '—' :
    Math.floor(Math.round(seconds)/60)+':'+String(Math.round(seconds)%60).padStart(2,'0');
  const mean = items => items.length ? items.reduce((a,b)=>a+b,0)/items.length : null;
  function validate(data) {
    const validName = s => typeof s === 'string' && s.trim() && s.length<=32;
    if (!validName(data?.opponent) || !validName(data.team)) throw Error('Supply team and opponent names (1–32 characters).');
    if (!Array.isArray(data.matches) || !data.matches.length || data.matches.length>1000)
      throw Error('Provide 1–1,000 entries in matches.');
    data.matches.forEach((m,i) => {
      function fail(reason) {throw Error('Match '+(i+1)+' — '+reason);}
      if (!teams.includes(m?.winner) || !Number.isInteger(m.duration) || m.duration<=0 || m.duration>10800)
        fail('check winner and duration in seconds.');
      const seen = new Set();
      for (const key of ['picks','ourPicks','bans','ourBans']) {
        if (!Array.isArray(m[key]) || m[key].length!==5) fail(key+' must contain five names.');
        for (const name of m[key]) {
          if (!champions.has(name)) fail('unknown champion in '+key+'. Check spelling against the pool.');
          if (seen.has(name)) fail('duplicate champion '+name+'.');
          seen.add(name);
        }
      }
      if (!Array.isArray(m.priority) || m.priority.some(r=>!lanes.includes(r)) ||
          new Set(m.priority).size!==m.priority.length) fail('priority must be a subset of Top, Mid, Bot.');
      for (const key of objectives) {
        const o = m[key];
        if (o!==null && (!teams.includes(o?.team) || !Number.isInteger(o.time) || o.time<1 || o.time>m.duration))
          fail(key+' must be null or have a valid team and time.');
      }
    });
    return data;
  }
  function profile({matches}) {
    const total = matches.length;
    const wins = items => items.filter(m=>m.winner==='them').length;
    function rank(key) {
      const counts = new Map();
      matches.flatMap(m=>m[key]).forEach(name=>counts.set(name,(counts.get(name)||0)+1));
      return [...counts].map(([name,count])=>({...champions.get(name),count,rate:count/total}))
        .sort((a,b)=>b.count-a.count || a.name.localeCompare(b.name,'en'));
    }
    return {
      total, wins:wins(matches), rate:wins(matches)/total, avg:mean(matches.map(m=>m.duration)),
      form:matches.slice(-5).map(m=>m.winner==='them'?'W':'L'),
      picks:rank('picks'), bans:rank('bans'), ourPicks:rank('ourPicks'),
      first:Object.fromEntries(objectives.map(key=>{
        const events = matches.map(m=>m[key]).filter(Boolean);
        const takes = events.filter(e=>e.team==='them');
        return [key,{count:takes.length, total:events.length, rate:events.length?takes.length/events.length:null,
          time:mean(takes.map(e=>e.time))}];
      })),
      priority:lanes.map(role=>({role,rate:matches.filter(m=>m.priority.includes(role)).length/total})),
      length:['Under 25 min','25–34 min','35+ min'].map((label,i)=>{
        const games = matches.filter(m=>(m.duration<1500?0:m.duration<2100?1:2)===i);
        return {label,total:games.length,wins:wins(games),rate:games.length?wins(games)/games.length:null};
      })
    };
  }
  // Blue begins the first ban and pick phases. Red opens both second phases.
  const sequence = ['BRBRBR','BRRBBR','RBRB','RBBR'].flatMap((phase,i)=>
    [...phase].map(side=>({side,kind:i%2?'pick':'ban',round:1+Math.floor(i/2)})));
  const fresh = () => ({fearless:true,history:[],moves:[],blue:'us'});
  const owner = (draft,step) => step.side==='B' ? draft.blue : draft.blue==='us'?'them':'us';
  function picks(game,team) {
    return game.moves.filter((_,i)=>sequence[i].kind==='pick' && (!team||owner(game,sequence[i])===team));
  }
  function locked(draft) {
    return new Set(draft.fearless ? draft.history.flatMap(game=>picks(game)) : []);
  }
  function score(draft,team) {return draft.history.filter(g=>g.winner===team).length;}
  const finished = draft => teams.some(team=>score(draft,team)>=3) || draft.history.length>=5;
  function draftPool(draft) {
    const game = draft.history.length + (finished(draft) ? 0 : 1);
    return draft.fearless && game===5 ? pool.concat(reserves) : pool;
  }
  function assign(draft,name) {
    if (finished(draft) || !sequence[draft.moves.length]) return false;
    if (!draftPool(draft).includes(champions.get(name)) || locked(draft).has(name) || draft.moves.includes(name)) return false;
    draft.moves.push(name);
    return true;
  }
  function record(draft,winner) {
    if (finished(draft) || !teams.includes(winner) || draft.moves.length!==sequence.length) return false;
    draft.history.push({moves:[...draft.moves],blue:draft.blue,winner});
    if (!finished(draft)) draft.moves=[];
    return true;
  }
  function composition(names) {
    const list = names.map(name=>champions.get(name));
    const count = tag => list.filter(c=>c.tags.includes(tag)).length;
    const ap = count('AP'), ad = count('AD'), n = names.length;
    const identity = !n ? 'Open draft' : count('split')>=2 && count('split')>count('poke') && count('split')>=count('engage') ?
      'Split-push' : count('poke')>=2 && count('poke')>count('engage') ? 'Poke & siege' :
      count('engage')>=2 || count('CC')>=3 ? 'Teamfight' : 'Skirmish';
    const curve = [0,1,2,3,4].map(t => list.reduce((sum,c)=>{
      const early=c.tags.includes('early'), late=c.tags.includes('scaling') || c.tags.includes('late');
      return sum + (early?[18,20,16,12,9]:late?[7,10,14,18,20]:[11,14,18,16,14])[t];
    },0));
    return {identity,ap,ad,curve, metrics:{Engage:count('engage'),Disengage:count('disengage'),
      Frontline:count('frontline'),'CC chain':count('CC')}, balance:n?2*Math.min(ap,ad)/n:null};
  }
  function advice(comp,stats,opponent) {
    const first = stats.first.dragon.rate;
    const threat = first==null ? 'No first dragon sample. Scout river at 4:30.' :
      opponent+' takes first dragon '+pct(first)+(first>=.5?' — contest river vision at 4:30.':' — push bot and start dragon on spawn.');
    const play = {'Open draft':'Draft reliable engage or a safe side lane.',
      'Split-push':'Draw two to a side lane, then trade for the opposite objective.',
      'Poke & siege':'Set up early, chip from range and avoid a full engage.',
      Teamfight:'Group before spawn and layer crowd control at the choke.',
      Skirmish:'Move with jungle and fight in small numbers.'}[comp.identity];
    return threat+' '+play+(comp.curve[0]>comp.curve[4]?' Press the early lead.':
      comp.curve[4]>comp.curve[0]?' Protect scaling carries.':'');
  }
  function depth(draft) {
    // For completed games use actual picks, forecasting only the games still open.
    return roles.map(role=>{
      const core = pool.filter(c=>c.role===role).map(c=>c.name);
      const used = game=>picks(game).filter(n=>core.includes(n)).length;
      function project(game) {
        let left = core.length;
        for(let i=0;i<game-1;i++){
          if(draft.history[i]) left-=used(draft.history[i]);
          else if(i===draft.history.length) left-=Math.max(used(draft),2);
          else left-=2;
        }
        return Math.max(0,left);
      }
      return {role,g4:project(4),g5:project(5)};
    });
  }
  function checklist(key,comp) {
    const side = key==='dragon'?'bot':'top';
    const zone = {dragon:'bot river',grubs:'top river',herald:'the pit ramp',baron:'Baron pit'}[key];
    const vision = comp.identity==='Poke & siege'?'Ward '+zone+' over walls for poke':
      comp.metrics.Frontline?'Sweep '+zone+' behind the frontline':'Ward '+zone+' from range';
    const priority = comp.identity==='Split-push'?'Push opposite side, save Teleport':
      'Push mid and '+side+', '+(comp.identity==='Teamfight'?'group as five':'move together');
    return [vision,priority,'Recall 75s before spawn for '+(comp.curve[4]>comp.curve[0]?'carry items':'tempo and wards')];
  }
  const nextDragon = kills => kills.length?kills.at(-1).time+300:300;
  return {champions,lanes,objectives,teams,pct,clock,validate,profile,sequence,fresh,owner,picks,locked,score,
    finished,draftPool,assign,record,composition,advice,depth,checklist,nextDragon};
})(typeof module !== 'undefined'?require('./data.js'):ForgeData);
if (typeof module !== 'undefined') module.exports=Forge;
