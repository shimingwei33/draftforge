// Original geometric interface glyphs and a seeded, layered alpine skyline.
const Art = (() => {
  const paths = {
    profiler:'M4 20V10M10 20V4M16 20v-7M22 20H2',
    draft:'M3 3l5 1 12 13-3 3L4 8zM14 21l7-7M18.5 18.5l3 3M14.5 7.5L17 4l4-1-1 5-3.5 3.5M9 15l-4 5M3 14l7 7M5 19l-3 3',
    macro:'M2 12h5l3-9 4 18 3-9h5',
    plan:'M9 5H5v16h14V5h-4M9 3h6v4H9zM8 11h8M8 15h6',
    keyboard:'M2 5h20v14H2zM6 9h.1m3.9 0h.1m3.9 0h.1m3.9 0h.1M6 12h.1m3.9 0h.1m3.9 0h.1m3.9 0h.1M8 15.5h8',
    export:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
    import:'M12 16V3m-5 5 5-5 5 5M4 15v5h16v-5',
    database:'M4 6a8 3 0 1 0 16 0 8 3 0 1 0-16 0v12a8 3 0 1 0 16 0V6M4 12a8 3 0 1 0 16 0',
    stack:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
    clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l4 2',
    target:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M12 1v5m0 12v5M1 12h5m12 0h5',
    lane:'M3 20l17-17m-7 0h7v7M4 13V4h9m-2 16h9v-9',
    trend:'M2 17l6-6 4 4 9-10m-7 0h7v7',
    ban:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M6 6l12 12',
    close:'M6 6l12 12M6 18 18 6',prev:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',
    info:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 16v-5m0-4v.2',
    Top:'M3 21V3h18l-4 4H7v10zM10 11h3v3h-3zM10 20h10V10',
    Jungle:'M12 21Q12 11 5 2l3 11-6-5 4 9zM14 16l2-9 4-5-2 10 4-3-3 8-5 4z',
    Mid:'M3 18L18 3h3v3L6 21H3zM3 11V3h8M13 21h8v-8',
    Bot:'M21 3v18H3l4-4h10V7zM10 10h3v3h-3zM14 4H4v10',
    Support:'M9 3h6l-3 5zM3 7l6 3-2 5-2-4-4-2M21 7l-6 3 2 5 2-4 4-2M12 11l-2 8 2 2 2-2z',
    dragon:'M21 2l-4 7 4 3-6 1-3 6-3-4-6-1 2-4 6-4-2-4 6 4zM9 10h1M6 18l6 4 6-5',
    herald:'M2 12Q12-1 22 12 12 25 2 12zM9 12l3-4 3 4-3 4zM4 6l2 1m14-1-2 1',
    baron:'M3 5l5 5 4-8 4 8 5-5-2 12H5zM6 21h12M10 13h4',
    grubs:'M5 10h14v5a7 7 0 0 1-14 0zM8 10V7a4 4 0 0 1 8 0v3M12 11v10M2 8l3 4m17-4-3 4M2 17l3-2m17 2-3-2',
    undo:'M9 5L3 11l6 6M3 11h11q6 0 6 7',
    reset:'M4 10a8 8 0 1 1 1 7M4 4v6h6',
    search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
    print:'M6 8V3h12v5M6 17H2V8h20v9h-4M6 14h12v7H6zM18 11h.2',
    bolt:'M14 2L4 14h7l-1 8 10-12h-7z',
    lock:'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3',
    check:'M4 13l5 5L20 6',swap:'M3 7h18l-4-4M21 17H3l4 4',
    shield:'M12 2l9 4v6q0 6-9 10-9-4-9-10V6z'
  };
  const icon = (name,size=18) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
  const brand = `<svg aria-hidden="true" viewBox="0 0 42 40" width="40" height="40">
    <path fill="#00caff" d="M4 3h27l10 11-12 22H3l5-8h16l7-13-4-4H9z"/>
    <path fill="#008fff" d="M3 36l12-21h12l-4 7h-4l-8 14z"/></svg>`;
  const crest = `<svg viewBox="0 0 100 100" class="crest" aria-hidden="true">
    <path fill="#1abaff" d="M50 0l9 32 27-18-18 28 32 8-32 8 18 28-27-18-9 32-9-32-27 18 18-28L0 50l32-8-18-28 27 18z"/>
    <path fill="#074583" d="M50 12l8 27 18-15-15 18 27 8-27 8 15 18-18-15-8 27-8-27-18 15 15-18-27-8 27-8-15-18 18 15z"/>
    <path fill="#edfdff" d="M50 4l7 39 39 7-39 7-7 39-7-39-39-7 39-7z"/>
    <path fill="#69dcff" d="M50 50V4l7 39zm0 0 46 0-39 7zm0 0 0 46-7-39zm0 0H4l39-7z"/></svg>`;
  function landscape() {
    let seed=194;
    const rand=()=> (seed=seed*16807%2147483647)/2147483647;
    let stars='', mountains='';
    for(let i=0;i<210;i++) stars+=`<circle cx="${rand()*900}" cy="${rand()*110}" r="${rand()*.95}" opacity="${rand()}" fill="#ddfaff"/>`;
    for(let i=0;i<14;i++) stars+=`<path stroke="url(#trail)" d="M${rand()*680} ${rand()*112}l${60+rand()*100} -42" opacity="${rand()*.8}"/>`;
    function ridge(nodes,dark,lit) {
      const points=[];
      function split(x,y,a,b,d) {
        if (!d) {points.push([x,y]);return;}
        const mid=(x+a)/2, h=(y+b)/2+(rand()-.5)*(a-x)*.42;
        split(x,y,mid,h,d-1);split(mid,h,a,b,d-1);
      }
      for(let i=1;i<nodes.length;i++) split(...nodes[i-1],...nodes[i],5);
      mountains+=`<path fill="${dark}" d="M${points.join(' ')}V160H0Z"/>`;
      points.slice(1).forEach(([x,y],i)=>{
        const [a,b]=points[i];
        if(b<y) mountains+=`<path fill="${lit}" opacity="${.1+rand()*.65}" d="M${a} ${b}L${x} ${y}l${-10+rand()*50} ${rand()*35}z"/>`;
      });
    }
    ridge([[0,80],[140,45],[260,98],[353,62],[394,82],[515,39],[570,79],[710,40],[900,81]],'#2465aa','#78dfff');
    ridge([[0,40],[160,104],[250,65],[320,105],[445,31],[480,63],[522,77],[563,61],[636,100],[760,45],[900,95]],'#103876','#37b9ff');
    ridge([[0,60],[80,104],[180,77],[310,133],[375,89],[470,128],[610,63],[702,115],[900,53]],'#09214a','#145eaa');
    ridge([[0,80],[141,115],[235,98],[405,145],[551,110],[610,123],[740,85],[900,110]],'#071631','#0d3974');
    return `<svg class="mountains" aria-hidden="true" viewBox="0 0 900 150" preserveAspectRatio="none"><defs>
      <radialGradient id="sky" cx=".5" cy=".63" r=".53" gradientTransform="translate(0 -.64) scale(1 2)">
      <stop stop-color="#60e2ff"/><stop offset=".22" stop-color="#0877d6"/><stop offset=".58" stop-color="#06346e"/><stop offset="1" stop-color="#0d1b33"/></radialGradient>
      <linearGradient id="trail"><stop stop-color="#eaffff"/><stop offset="1" stop-color="#00afff" stop-opacity="0"/></linearGradient>
      </defs><path fill="url(#sky)" d="M0 0h900v150H0z"/>${stars}${mountains}</svg>`;
  }
  return {icon,brand,crest,sky:landscape()};
})();
