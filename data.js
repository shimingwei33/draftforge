// Shared by the browser and the Node test suite. No patch or API dependency.
const ForgeData = (() => {
  const roles = ['Top', 'Jungle', 'Mid', 'Bot', 'Support'];
  const groups = [
    [
      ['K’Sante','AD frontline engage CC disengage late'],
      ['Renekton','AD frontline engage CC early split'],
      ['Ornn','AP frontline engage CC scaling late'],
      ['Gnar','AD engage CC poke split'],
      ['Jax','AD CC scaling split late'],
      ['Rumble','AP poke engage early'],
      ['Camille','AD engage split scaling'],
      ['Gwen','AP split scaling late'],
      ['Aatrox','AD frontline CC split'],
      ['Jayce','AD poke early split']
    ], [
      ['Vi','AD engage frontline CC early'],
      ['Lee Sin','AD engage disengage early'],
      ['Sejuani','AP engage frontline CC'],
      ['Viego','AD scaling CC late'],
      ['Maokai','AP frontline engage disengage CC'],
      ['Xin Zhao','AD engage frontline early disengage'],
      ['Wukong','AD engage frontline CC'],
      ['Nidalee','AP poke early'],
      ['Jarvan IV','AD engage CC frontline early'],
      ['Nocturne','AD engage split CC']
    ], [
      ['Azir','AP scaling disengage late poke'],
      ['Ahri','AP engage CC early'],
      ['Orianna','AP engage CC scaling late'],
      ['Taliyah','AP disengage CC early'],
      ['Sylas','AP engage CC scaling'],
      ['Syndra','AP poke disengage CC scaling'],
      ['Zoe','AP poke CC early'],
      ['Akali','AP split scaling'],
      ['Yone','AD split engage scaling late'],
      ['LeBlanc','AP poke early split']
    ], [
      ['Kai’Sa','AD scaling late'],
      ['Varus','AD engage poke CC early'],
      ['Ezreal','AD poke scaling'],
      ['Jinx','AD scaling late'],
      ['Xayah','AD disengage CC late'],
      ['Kalista','AD early engage'],
      ['Ashe','AD engage poke CC'],
      ['Aphelios','AD scaling late'],
      ['Miss Fortune','AD poke early'],
      ['Ziggs','AP poke disengage split']
    ], [
      ['Rakan','AP engage disengage CC'],
      ['Nautilus','AP frontline engage CC early'],
      ['Leona','AP frontline engage CC'],
      ['Alistar','AP frontline engage disengage CC'],
      ['Lulu','AP disengage scaling late'],
      ['Braum','AP frontline disengage CC'],
      ['Renata Glasc','AP disengage CC scaling'],
      ['Poppy','AD disengage frontline CC'],
      ['Karma','AP poke early disengage'],
      ['Rell','AP engage frontline CC']
    ]
  ];
  const pool = groups.flatMap((group, i) => group.map(([name, tags]) =>
    ({name: name.replaceAll('’', "'"), role: roles[i], tags: tags.split(' ')})));
  // At 2–2, forty locked picks leave ten core champions for twenty slots.
  const reserves = [
    ['Shen','AD frontline CC split'], ['Malphite','AP frontline engage CC'],
    ['Elise','AP early CC'], ['Graves','AD scaling late'],
    ['Viktor','AP scaling late poke'], ['Galio','AP frontline engage CC'],
    ['Lucian','AD early'], ['Caitlyn','AD poke early'],
    ['Thresh','AP engage disengage CC'], ['Janna','AP disengage scaling']
  ].map(([name,tags],i)=>({name,tags:tags.split(' '),role:roles[Math.floor(i/2)],reserve:true}));
  function makeDemo() {
    let seed = 9347;
    function rand(n) {
      seed = seed * 16807 % 2147483647;
      return seed % n;
    }
    const durations = [31,24,28,37,34,25,23,32,39,27,35,30,28,24,41,33,26,38,22,29,36,27,32,31];
    const series = 'WWLWLWWLWLWWLWWLLWLWWLWW';
    const counts = [10,12,14,9,11];
    const matches = durations.map((minutes, i) => {
      const duration = minutes * 60 + rand(60);
      const used = new Set();
      function choose(role, index) {
        while (used.has(role*10 + index)) index = (index+1)%10;
        const id = role*10 + index;
        used.add(id);
        return pool[id].name;
      }
      const picks = roles.map((_,r) => choose(r, (i*7+r*5)%24 < counts[r] ? 0 : 1+rand(5)));
      const bans = roles.map((_,r) => choose(r, rand(10) < 7-r ? 6 : 1+rand(9)));
      const ourPicks = roles.map((_,r) => choose(r, 1+rand(8)));
      const ourBans = roles.map((_,r) => choose(r, rand(10)));
      const first = (wins, start, range) => ({
        team: (i*11+start)%24 < wins ? 'them' : 'us', time: start + rand(range)
      });
      return {
        duration, winner: series[i] === 'W' ? 'them' : 'us',
        picks, bans, ourPicks, ourBans,
        priority: ['Top','Mid','Bot'].filter((lane,j) => (i*5+j*7)%24 < [11,18,15][j]),
        dragon: first(17,315,122), herald: first(14,870,171),
        baron: minutes < 25 ? null : first(10,1215, Math.min(duration-1240,480))
      };
    });
    return {opponent:'Team Nova', team:'Our Team', matches};
  }
  return {pool, reserves, roles, demo:makeDemo()};
})();
if (typeof module !== 'undefined') module.exports = ForgeData;
