'use strict';
(() => {
  const F=Forge, {roles,pool,demo}=ForgeData, {icon}=Art, {clock,pct}=F;
  const $=selector=>document.querySelector(selector);
  const main=$('#main'), dialog=$('#modal');
  const pages={profiler:'Opponent Profiler',draft:'Draft Board',macro:'Macro Timeline',plan:'Series Plan'};
  const shot=new URLSearchParams(location.search).get('shot');
  const capture=Object.hasOwn(pages,shot);
  const key='draftforge.v1';
  const phases=['Laning · 0–14 min','Mid game · 14–25 min','Late game · 25+ min'];
  const objectives={dragon:'Dragon',grubs:'Voidgrubs',herald:'Herald',baron:'Baron'};
  const esc=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const defaultMacro=()=>({notes:['','',''],checks:{},kills:[]});
  let state={draft:F.fresh(),data:null,macro:defaultMacro()};
  let canSave=true;
  let page=capture?shot:'profiler', role='All', type='picks', offset=0;
  let poolRole='All', query='', tag='All', hideUsed=false, toastTimer;
  if(capture && page!=='profiler') {
    const example=['Camille','Zoe','Azir','Ashe','Vi','Karma','Ornn','Renekton','Lee Sin','Jinx','Rakan','Ahri','Gwen','Xayah','Sylas','Braum','Varus','Sejuani','Orianna','Nautilus'];
    state.draft.moves=example.slice(0,page==='draft'?16:20);
    state.macro.notes=['Push bot before first dragon. Watch the mid reset.','Play through mid priority and stack dragons.','Group on vision. Save engage for their backline.'];
    state.macro.checks={'dragon0':true,'dragon1':true,grubs0:true};
  } else if(!capture) {
    try {
      const stored=JSON.parse(localStorage.getItem(key));
      if(stored){
        if(stored.data) F.validate(stored.data);
        if(stored.draft?.history && stored.macro?.kills) state=stored;
      }
    } catch {canSave=false;}
  }
  let data=state.data||demo, stats=F.profile(data);
  const name=team=>esc(team==='us'?data.team:data.opponent);
  const draft=()=>state.draft;
  const comp=team=>F.composition(F.picks(draft(),team));
  const gameNumber=()=>draft().history.length+(F.finished(draft())?0:1);
  const subtitle=()=>state.data?esc(data.opponent)+' · Imported scrims':'Demo data — import your own scrims';
  function toast(message) {
    $('#status').textContent=message;
    clearTimeout(toastTimer);
    toastTimer=setTimeout(()=>$('#status').textContent='',3000);
  }
  function save() {
    if(capture) return;
    try {localStorage.setItem(key,JSON.stringify(state));canSave=true;}
    catch {canSave=false;toast('Storage unavailable. Changes are temporary.');}
    $('#saved').textContent=canSave?'Saved locally':'Session only';
    $('#saved').classList.toggle('temporary',!canSave);
  }
  const btn=(id,label,glyph='',cls='',disabled=false,attrs='')=>
    `<button type="button" class="${cls}" data-act="${id}" ${disabled?'disabled':''} ${attrs}>${glyph?icon(glyph,17):''}${label}</button>`;
  const glyphBtn=(act,label,glyph,disabled=false)=>btn(act,'',glyph,'square',disabled,`aria-label="${label}" title="${label}"`);
  function header() {
    $('#header').innerHTML=`<div class="wrap top">
      <div class="brand">${Art.brand}Draft<span>Forge</span></div>
      <nav aria-label="Workspace">${Object.entries(pages).map(([id,title])=>btn(id,title,id,'',false,id===page?'aria-current="page"':'')).join('')}</nav>
      <div class="tools"><span id="saved" class="${!canSave||capture?'temporary':''}">${capture?'Preview':canSave?'Saved locally':'Session only'}</span>${glyphBtn('help','Keyboard shortcuts (?)','keyboard')}</div>
    </div>`;
    document.title=pages[page]+' · DraftForge';
  }
  const intro=(actions='')=>`<div class="intro"><div><h1>${pages[page]}</h1><div class="subtitle">${icon('database',15)}${subtitle()}</div></div><div class="actions">${actions}</div></div>`;
  const title=(label,glyph,extra='')=>`<div class="title"><h2>${icon(glyph,20)}${label}</h2>${extra}</div>`;
  function bar(rate,color='var(--blue)') {
    return `<svg aria-hidden="true" class="bar" viewBox="0 0 200 8" preserveAspectRatio="none"><rect width="200" height="8" rx="4" fill="var(--track)"/><rect width="${200*rate}" height="8" rx="4" fill="${color}"/></svg>`;
  }
  const rolesList=(active,act)=>`<div class="roles">${['All',...roles].map(r=>btn(act,r,r==='All'?'':r,'',false,`data-role="${r}" aria-pressed="${active===r}"`)).join('')}</div>`;
  const segment=(entries,active,act)=>`<div class="segment">${Object.entries(entries).map(([value,label])=>btn(act,label,'','',false,`data-value="${value}" aria-pressed="${active===value}"`)).join('')}</div>`;
  function banner() {
    return `<section class="banner">${Art.sky}
      <div class="team">${Art.crest}<div><h2>${name('them')}</h2><div>${icon('stack',16)} ${stats.total} match${stats.total===1?'':'es'} analyzed</div></div></div>
      <div class="summary">
        <div><small>Win rate</small><strong class="green">${+(100*stats.rate).toFixed(1)}%</strong></div>
        <div><small>Record</small><strong>${stats.wins}W <b>/</b> ${stats.total-stats.wins}L</strong></div>
        <div><small>Avg. game</small><strong>${clock(stats.avg)}</strong></div>
        <div><small>Recent form</small><div class="form" aria-label="Recent results, oldest first">${stats.form.map(result=>`<span class="${result}">${result}</span>`).join('')}</div></div>
      </div>
    </section>`;
  }
  function tendencies() {
    const items=stats[type].filter(c=>role==='All'||role===c.role);
    const rows=items.slice(offset,offset+6);
    return `<section class="card tendencies">
      ${title('Champion tendencies','draft',segment({picks:'Picks',bans:'Bans'},type,'type'))}
      ${rolesList(role,'role')}
      <table><thead><tr><th>#</th><th>Champion</th><th>Role</th><th>${type==='picks'?'Pick':'Ban'} rate</th><th>Games</th></tr></thead>
      <tbody>${rows.map((c,i)=>`<tr><td>${offset+i+1}</td><td>${esc(c.name)}</td>
        <td><span class="role">${icon(c.role,16)}${c.role}</span></td>
        <td><div class="frequency">${bar(c.rate,type==='picks'?'url(#bluebar)':'var(--red)')}<strong>${pct(c.rate)}</strong></div></td><td>${c.count}</td></tr>`).join('')}</tbody></table>
      ${items.length?'':'<p class="empty">No matches for this role.</p>'}
      <div class="pager"><span>${items.length?offset+1+'–'+(offset+rows.length)+' of ':''}${items.length} champions</span><div class="actions">
      ${glyphBtn('back','Previous champions','prev',!offset)}${glyphBtn('forward','Next champions','next',offset+6>=items.length)}</div></div>
    </section>`;
  }
  function firstObjectives() {
    return `<section class="card first">${title('First objectives','target',glyphBtn('math','About objective rates','info'))}
      <div class="rings">${F.objectives.map(k=>{
        const event=stats.first[k];
        return `<div class="${k}"><div class="ring">
          <svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44" stroke="var(--track)"/>
          <circle cx="50" cy="50" r="44" stroke="var(--color)" stroke-linecap="round" pathLength="100" stroke-dasharray="${100*event.rate} 100" opacity="${event.rate?1:0}"/></svg>
          <strong>${pct(event.rate)}</strong></div>
          <h3>${icon(k,20)}${objectives[k]}</h3><span>${icon('clock',14)}${clock(event.time)} avg</span></div>`;
      }).join('')}</div></section>`;
  }
  const line=(text,rate,color)=>`<div class="line"><span>${text}</span>${bar(rate,color)}<strong>${pct(rate)}</strong></div>`;
  function profiler() {
    return intro(btn('export','Export JSON','export')+btn('import','Import JSON','import','primary'))+
      `<svg class="defs" aria-hidden="true"><defs><linearGradient id="bluebar"><stop stop-color="#107cf5"/><stop offset="1" stop-color="#14c9ff"/></linearGradient></defs></svg>`+
      banner()+`<div class="report">
        ${tendencies()}
        <div class="side">${firstObjectives()}
        <section class="card lanes">${title('Early lane priority','lane','<small>First 10 min</small>')}
          ${stats.priority.map(l=>line(icon(l.role,17)+l.role,l.rate,'url(#bluebar)')).join('')}</section></div>
        <section class="card lengths">${title('Win rate by game length','clock')}
          ${stats.length.map(l=>line(l.label+` <small>${l.wins}/${l.total}</small>`,l.rate,'var(--green)')).join('')}</section>
        <section class="card against">${title('Most banned against us','ban')}
          ${stats.bans.slice(0,3).map(c=>line(c.name,c.rate,'var(--red)')).join('')}</section></div>`;
  }

  function seriesControls() {
    const d=draft();
    return `<section class="card series"><div class="score"><small>BO5 · Game ${gameNumber()}</small>
      <strong>${name('us')} <b class="blue">${F.score(d,'us')}</b> – <b class="red">${F.score(d,'them')}</b> ${name('them')}</strong></div>
      <div class="actions"><label class="toggle" title="Choose before the first ban. Prior picks are locked for both teams."><input type="checkbox" id="fearless" ${d.fearless?'checked':''} ${d.history.length||d.moves.length?'disabled':''}>Fearless draft</label>
      ${btn('swap','Swap sides','swap','',!!d.moves.length)}${btn('restart','New series','reset')}</div></section>
      ${d.history.length?`<details class="card history"><summary>Series history · ${F.locked(d).size} locked champions</summary>${d.history.map((g,i)=>`<p>Game ${i+1} · ${name(g.winner)} won · Picks: ${F.picks(g).map(esc).join(', ')}</p>`).join('')}</details>`:''}`;
  }
  function roster(side) {
    const d=draft(), team=F.owner(d,{side});
    const slots=kind=>F.sequence.map((step,i)=>{
      if(step.kind!==kind||step.side!==side) return '';
      const active=d.moves.length===i;
      return `<div class="slot ${active?'active':''}"><small>${String(i+1).padStart(2,'0')}</small>
        ${i<d.moves.length?esc(d.moves[i]):active?'Selecting…':'—'}
        ${kind==='pick'&&d.moves[i]?icon(F.champions.get(d.moves[i]).role,16):''}</div>`;
    }).join('');
    return `<section class="card roster ${side}"><h2>${icon('shield')} ${name(team)}</h2><small>${side==='B'?'Blue':'Red'} side</small>
      <h3>Picks</h3>${slots('pick')}<h3>Bans</h3>${slots('ban')}</section>`;
  }
  const tags=[...new Set(pool.flatMap(c=>c.tags))].sort();
  function poolCards() {
    const d=draft(), locked=F.locked(d);
    const normalize=s=>s.toLowerCase().replace(/['’ ]/g,'');
    const items=F.draftPool(d).filter(c=>(poolRole==='All'||poolRole===c.role)&&(tag==='All'||c.tags.includes(tag))
      && normalize(c.name).includes(normalize(query)));
    return items.map(c=>{
      const idx=d.moves.indexOf(c.name);
      const reason=idx>=0?(F.sequence[idx].kind==='ban'?'Banned':'Picked'):locked.has(c.name)?'Fearless lock':'';
      if(reason&&hideUsed)return '';
      return btn('champion',`<b>${icon(c.role,15)}${esc(c.name)}</b><span>${reason||((c.reserve?'Reserve · ':'')+c.tags.join(' · '))}</span>`,'','champion',!!reason||d.moves.length===20,
        `data-name="${esc(c.name)}" title="${c.name} · ${c.role} · ${reason||c.tags.join(', ')}"`);
    }).join('')||'<p class="empty">No champions match these filters.</p>';
  }
  function poolSection() {
    return `<section class="card pool"><div class="actions"><label class="search">${icon('search')}<input type="search" placeholder="Search champions" id="search" aria-label="Search champions" value="${esc(query)}"></label>
      <select id="tag" aria-label="Filter by tag">${['All',...tags].map(t=>`<option value="${t}" ${tag===t?'selected':''}>${t==='All'?'All tags':t}</option>`).join('')}</select></div>
      ${rolesList(poolRole,'poolRole')}<div class="poolCards">${poolCards()}</div>
      <label class="toggle"><input id="hide" type="checkbox" ${hideUsed?'checked':''}>Hide unavailable</label></section>`;
  }
  function analysis(team) {
    const c=comp(team), color=draft().blue===team?'B':'R';
    const points=c.curve.map((v,i)=>`${i*50},${100-v}`).join(' ');
    return `<section class="card analysis ${color}">${title(name(team),'shield',`<span class="badge">${c.identity}</span>`)}
      <div class="metrics"><div>${Object.entries(c.metrics).map(([label,v])=>`<div class="line"><span>${label}</span>${bar(v/5,'var(--color)')}<strong>${v}/5</strong></div>`).join('')}</div>
      <div><small>Power curve</small><svg class="curve" viewBox="0 0 200 100" preserveAspectRatio="none" role="img" aria-label="Strength from early to late: ${c.curve.join(', ')}">
        <path d="M0 25h200M0 50h200M0 75h200" stroke="var(--track)"/>
        <polygon points="0,100 ${points} 200,100" fill="var(--color)" opacity=".12"/>
        <polyline points="${points}" fill="none" stroke="var(--color)" stroke-width="3"/></svg>
        <div class="spread"><small>Early</small><small>Late</small></div></div></div>
      <div class="spread mix"><span>Damage mix · ${c.ad} AD / ${c.ap} AP</span><span>${pct(c.balance)} balance</span></div></section>`;
  }
  function callout() {
    return `<div class="callout">${icon('bolt',21)}<div><b>Win condition</b> ${esc(F.advice(comp('us'),stats,data.opponent))}</div></div>`;
  }
  function draftBoard() {
    const d=draft(), i=d.moves.length, current=F.sequence[i], ended=F.finished(d);
    const prompt=ended?`Series complete · ${name(d.history.at(-1).winner)} won`:
      current?`<span class="badge">Step ${i+1}/20</span> ${name(F.owner(d,current))} · ${current.kind==='ban'?'Ban':'Pick'} phase ${current.round}`:'Draft complete · Record winner';
    return intro(btn('undo','Undo','undo','',!i||ended)+btn('reset','Reset draft','reset','',!i||ended))+
      seriesControls()+`<div class="turn ${current?.side||''}"><strong>${prompt}</strong>
      ${d.fearless&&gameNumber()===5?'<small>10 reserves added</small>':''}
      ${!current&&!ended?`<div class="actions">${F.teams.map(t=>btn('winner',name(t)+' won','check','',false,`data-team="${t}"`)).join('')}</div>`:''}
      ${current?`<div class="steps" aria-hidden="true">${F.sequence.map((s,j)=>`<i class="${s.side} ${i===j?'current':j>i?'future':''}"></i>`).join('')}</div>`:''}</div>
      <div class="board">${roster('B')}${poolSection()}${roster('R')}</div>${callout()}
      <div class="two">${F.teams.map(analysis).join('')}</div>`;
  }
  function dragonState(){
    const {kills}=state.macro;
    const count=t=>kills.filter(k=>k.team===t).length;
    return {count,soul:F.teams.find(t=>count(t)===4),next:F.nextDragon(kills)};
  }
  function timers() {
    const {next,soul}=dragonState();
    return {dragon:soul?null:next,grubs:360,herald:840,baron:1200};
  }
  function soulTracker() {
    const {count,soul,next}=dragonState(), {kills}=state.macro;
    return `<section class="card tracker">${title('Dragon tracker','dragon',btn('undoKill','Undo take','undo','',!kills.length))}
      <div class="trackerBody"><div>${F.teams.map(t=>`<div class="soulRow"><b>${name(t)}</b>
        <div class="${t===draft().blue?'B':'R'}">${[0,1,2,3].map(i=>`<i class="${i<count(t)?'filled':''}"></i>`).join('')}</div>
        <span>${count(t)===4?'Soul':count(t)===3?'Soul point':count(t)+'/4'}</span></div>`).join('')}</div>
        <div>${soul?`<b>${name(soul)} secured dragon soul</b>`:`
        <label for="takeTime">Dragon taken at (m:ss)</label>
        <div class="actions"><input id="takeTime" value="${clock(next)}" maxlength="6">
        ${F.teams.map(t=>btn('take',name(t),'','',false,`data-team="${t}"`)).join('')}</div>`}</div></div>
        <p>${kills.map(k=>clock(k.time)+' '+name(k.team)).join(' · ')||'First spawn at 5:00. Record a take to schedule the next spawn five minutes later.'}</p></section>`;
  }
  function macro() {
    const c=comp('us');
    return intro(btn('clearMacro','Reset timeline','reset')+btn('plan','Series plan','plan','primary'))+
      `<div class="macroHead">${name('us')} · Game ${gameNumber()} <span class="badge">${c.identity}</span></div>
      <div class="objectives">${Object.entries(timers()).map(([k,time])=>`
        <section class="card objective ${k}"><h2>${icon(k,22)}${objectives[k]}</h2>
        <div class="time">${time?clock(time):'Soul taken'}</div>
        <small>${time?'Setup by '+clock(time-45):'Dragon cycle complete'}</small>
        ${time?F.checklist(k,c).map((text,i)=>`<label><input type="checkbox" data-check="${k+i}" ${state.macro.checks[k+i]?'checked':''}>${text}</label>`).join(''):''}</section>`).join('')}</div>
        ${soulTracker()}
        <section class="card phases">${title('Game plan','plan','<small>Phase notes</small>')}
        <div>${phases.map((p,i)=>`<label>${p}<textarea maxlength="200" rows="4" data-note="${i}" placeholder="Add a coaching note…">${esc(state.macro.notes[i])}</textarea></label>`).join('')}</div></section>`;
  }

  function plan() {
    const d=draft(), c=comp('us'), locked=F.locked(d);
    const eligible=new Set(F.draftPool(d).map(champ=>champ.name));
    const available=item=>eligible.has(item.name)&&!locked.has(item.name)&&!d.moves.includes(item.name);
    const targets=stats.picks.filter(available).slice(0,3);
    const priorities=stats.ourPicks.filter(available).slice(0,3);
    const depth=F.depth(d);
    const thin=depth.filter(r=>r.g5<=2);
    const {count,soul}=dragonState();
    const dragonStatus=soul?name(soul)+' secured soul':F.teams.map(t=>name(t)+' '+count(t)+(count(t)===3?' (soul point)':'')).join(' · ');
    const list=items=>items.map(x=>esc(x.name)+' ('+pct(x.rate)+')').join(', ')||'No available sample';
    const picked=F.picks(d,'us');
    const bans=d.moves.filter((n,i)=>n&&F.sequence[i].kind==='ban'&&F.owner(d,F.sequence[i])==='us');
    return intro(btn('exportPlan','Export plan','export')+btn('print','Print / PDF','print','primary'))+
      `<article id="sheet"><div class="planHead"><div><small>DraftForge · Best of five · Game ${gameNumber()}</small>
        <h2>${name('us')} ${F.score(d,'us')} – ${F.score(d,'them')} ${name('them')}</h2></div>
        <span class="badge">${d.fearless?'Fearless':'Standard'} · ${c.identity}</span></div>
        ${callout()}
        <div class="two"><section class="card">${title('Opponent snapshot','profiler')}
        <p>${stats.total} games · ${+(100*stats.rate).toFixed(1)}% wins · ${clock(stats.avg)} average length</p>
        ${F.objectives.map(k=>`<div class="spread"><span>First ${k}</span><b>${pct(stats.first[k].rate)} · ${clock(stats.first[k].time)} avg</b></div>`).join('')}
        <p>Priority · ${stats.priority.map(l=>l.role+' '+pct(l.rate)).join(' / ')}</p>
        <p>Most banned against us · ${list(stats.bans.slice(0,3))}</p></section>
        <section class="card">${title('Draft priorities','draft')}
        <p><b>Target bans</b> · ${list(targets)}</p>
        <p><b>Our priority picks</b> · ${list(priorities)}</p>
        <p><b>Our bans</b> · ${bans.map(esc).join(', ')||'Pending'}</p>
        <p><b>Our picks</b> · ${picked.map(esc).join(', ')||'Pending'}</p>
        <p><b>Their picks</b> · ${F.picks(d,'them').map(esc).join(', ')||'Pending'}</p>
        </section></div>
        <section class="card depth">${title('Fearless pool depth','lock')}
        ${d.fearless?`<p>${thin.length?'Thin by Game 5 · '+thin.map(r=>r.role).join(', ')+'. Prepare flex options.':'No projected shortages.'} Core pool before bans. Forecast assumes two picks per role per game. Game 5 adds two reserves per role.</p>
        <div class="depthGrid">${depth.map(r=>`<div><b>${r.role}</b><span>G4 · ${r.g4} &nbsp; G5 · ${r.g5}</span></div>`).join('')}</div>`:'<p>Standard draft · picks reset between games.</p>'}</section>
        <section class="card planChecks">${title('Macro checklist','macro')}<p>Dragons · ${dragonStatus}</p>
        ${Object.entries(timers()).map(([k,time])=>`<div><b>${objectives[k]} · ${time?clock(time):'Soul'}</b>
          <span>${time?F.checklist(k,c).map((s,i)=>(state.macro.checks[k+i]?'☑ ':'☐ ')+s).join(' &nbsp; '):'Dragon cycle complete'}</span></div>`).join('')}</section>
        <section class="card planNotes">${phases.map((phase,i)=>`<div><b>${phase}</b><p>${esc(state.macro.notes[i])||'—'}</p></div>`).join('')}</section>
      </article>`;
  }
  function render() {
    const scroll=$('.poolCards')?.scrollTop||0;
    const focus=document.activeElement;
    header();
    main.innerHTML=({profiler,draft:draftBoard,macro,plan})[page]();
    if($('.poolCards')) $('.poolCards').scrollTop=scroll;
    if(focus?.dataset.act) {
      const same=[...document.querySelectorAll('header button,main button')].find(b=>b.dataset.act===focus.dataset.act&&
        ['role','value','name','team'].every(k=>b.dataset[k]===focus.dataset[k]));
      if(focus.classList.contains('champion')&&(!same||same.disabled)) {
        const options=[...$('.poolCards').children];
        (options.slice(options.indexOf(same)+1).find(b=>!b.disabled)||$('.champion:enabled')||$('#search'))?.focus({preventScroll:true});
      } else same?.focus({preventScroll:true});
    }
  }
  function navigate(id) {
    page=id; render();window.scrollTo(0,0);
    main.focus({preventScroll:true});
  }
  function download(filename,content,mime) {
    const link=document.createElement('a');
    link.href=URL.createObjectURL(new Blob([content],{type:mime}));
    link.download=filename;link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),1000);
  }
  function modal(title,body) {
    dialog.innerHTML=`<div class="title"><h2 id="dialogTitle">${title}</h2>${glyphBtn('close','Close','close')}</div>${body}`;
    dialog.showModal();
  }
  function confirmChange(title,message,action) {
    modal(title,`<p>${message}</p><div class="actions">${btn('close','Cancel')}${btn('confirm','Confirm','','primary')}</div>`);
    $('[data-act="confirm"]').onclick=()=>{dialog.close();action();save();render();};
  }
  function upload() {
    modal('Import scrims',`<p>Choose a JSON file or paste a dataset. Export the demo for a template. Replacing the dataset clears this series and timeline.</p>
      <input id="file" type="file" accept=".json,application/json" aria-label="Choose JSON file">
      <textarea id="json" aria-label="Paste JSON" rows="7" placeholder="Paste JSON here"></textarea>
      <div id="error" role="alert"></div><div class="actions">${state.data?btn('demo','Restore demo'):''}${btn('apply','Import JSON','import','primary')}</div>`);
    $('#file').onchange=async e=>{
      const file=e.target.files[0];
      if(!file)return;
      try {
        if(file.size>2000000)throw Error();
        $('#json').value=await file.text();
        $('#error').textContent='';
      } catch {$('#error').textContent='Cannot read file. Select a JSON file under 2 MB.';}
    };
  }
  function replaceData(value) {
    state={data:value,draft:F.fresh(),macro:defaultMacro()};
    data=value||demo; stats=F.profile(data);
    offset=0;role=poolRole=tag='All';type='picks';query='';
    dialog.close();save();render();toast(value?'Scrims imported':'Demo restored');
  }
  function help() {
    modal('Keyboard shortcuts',Object.values(pages).map((label,i)=>`<p><kbd>${i+1}</kbd> ${label}</p>`).join('')+
      '<p><kbd>/</kbd> Search champions on Draft Board</p><p><kbd>U</kbd> Undo draft action</p><p><kbd>?</kbd> Show shortcuts</p><p><kbd>Esc</kbd> Close dialog</p>');
  }
  function take(team) {
    const {next,soul}=dragonState(), input=$('#takeTime');
    const parts=/^(\d{1,3}):([0-5]\d)$/.exec(input.value.trim());
    const time=parts&&Number(parts[1])*60+Number(parts[2]);
    if(soul||!parts||time<next){toast('Enter m:ss at or after '+clock(next));input.focus();return false;}
    state.macro.kills.push({team,time,checks:[0,1,2].map(i=>!!state.macro.checks['dragon'+i])});
    for(let i=0;i<3;i++) delete state.macro.checks['dragon'+i];
    return true;
  }
  function handle(act,params={}) {
    if(Object.hasOwn(pages,act)) return navigate(act);
    const d=draft();
    switch(act){
      case 'help':return help();
      case 'close':return dialog.close();
      case 'math':return modal('First objectives','<p>Each ring shows the opponent’s share of first takes, excluding games with no take. Average time includes only their first takes.</p>'+
        F.objectives.map(k=>`<p>${objectives[k]} · ${stats.first[k].count} of ${stats.first[k].total} games</p>`).join(''));
      case 'role':role=params.role;offset=0;break;
      case 'type':type=params.value;offset=0;break;
      case 'back':offset-=6;break;
      case 'forward':offset+=6;break;
      case 'export':return download('draftforge-scrims.json',JSON.stringify(data,null,2),'application/json');
      case 'import':return upload();
      case 'demo':return replaceData(null);
      case 'apply':
        try {
          const raw=$('#json').value;
          if(new Blob([raw]).size>2000000)throw Error('Dataset must be under 2 MB.');
          return replaceData(F.validate(JSON.parse(raw)));
        } catch(error){$('#error').textContent=error.message;return;}
      case 'poolRole': poolRole=params.role; break;
      case 'champion':
        if(!F.assign(d,params.name))return;
        if(query)query='';
        if(d.moves.length===20)toast('Draft complete. Record the game winner.');
        else {
          const next=F.sequence[d.moves.length];
          const team=F.owner(d,next)==='us'?data.team:data.opponent;
          $('#announcement').textContent=params.name+' selected. '+team+' to '+next.kind+'. Step '+(d.moves.length+1)+'.';
        }
        break;
      case 'swap': if(!d.moves.length)d.blue=d.blue==='us'?'them':'us';break;
      case 'undo': if(!F.finished(d))d.moves.pop();break;
      case 'reset':return confirmChange('Reset current draft?','Remove this game’s picks and bans. Completed games and notes stay in place.',()=>{d.moves=[];});
      case 'restart':return confirmChange('Start a new series?','Clear the series score, drafts, timeline and notes. Keep the scouting dataset.',()=>{
        state.draft=F.fresh();state.macro=defaultMacro();query='';poolRole=tag='All';
      });
      case 'winner':
        return confirmChange('Record win for '+name(params.team)+'?', 'This finalizes the game. Phase notes carry over. Objective checks and dragon takes reset for the next game.',()=>{
          if(F.record(d,params.team)&&!F.finished(d)){
            state.macro={...defaultMacro(),notes:state.macro.notes};
            poolRole=tag='All';query='';
          }
        });
      case 'take': if(!take(params.team))return;break;
      case 'undoKill':{
        const last=state.macro.kills.pop();
        for(let i=0;i<3;i++) state.macro.checks['dragon'+i]=last.checks?.[i]||false;
        break;
      }
      case 'clearMacro':return confirmChange('Reset timeline?','Clear dragon takes, objective checks and all three phase notes.',()=>{state.macro=defaultMacro();});
      case 'print':return window.print();
      case 'exportPlan':return download('draftforge-plan.txt',$('.subtitle').innerText+'\n'+$('#sheet').innerText+'\n\n'+$('footer').innerText,'text/plain');
      default:return;
    }
    save();render();
    if(act==='poolRole')$('.poolCards').scrollTop=0;
  }
  document.addEventListener('click',e=>{
    const button=e.target.closest('button[data-act]');
    if(button&&!button.disabled)handle(button.dataset.act,button.dataset);
  });
  document.addEventListener('input',e=>{
    const el=e.target;
    if(el.id==='search'){
      query=el.value;
      $('.poolCards').innerHTML=poolCards();$('.poolCards').scrollTop=0;
    }
    if(el.dataset.note!==undefined){state.macro.notes[el.dataset.note]=el.value;save();}
  });
  document.addEventListener('change',e=>{
    const el=e.target;
    if(el.id==='tag'||el.id==='hide'){
      tag=$('#tag').value;hideUsed=$('#hide').checked;
      $('.poolCards').innerHTML=poolCards();$('.poolCards').scrollTop=0;
    }
    if(el.id==='fearless'){draft().fearless=el.checked;save();}
    if(el.dataset.check){state.macro.checks[el.dataset.check]=el.checked;save();}
  });
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||dialog.open||e.target.matches('input,textarea,select'))return;
    const target=Object.keys(pages)[Number(e.key)-1];
    if(target)navigate(target);
    if(e.key==='?')help();
    if(page==='draft'&&e.key.toLowerCase()==='u')handle('undo');
    if(page==='draft'&&e.key==='/'){e.preventDefault();$('#search').focus();}
  });
  render();
})();
