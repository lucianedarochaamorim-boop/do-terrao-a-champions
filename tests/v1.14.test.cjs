const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const els=new Map();function el(id){if(!els.has(id))els.set(id,{innerHTML:'',textContent:'',children:[],value:'Centroavante',hidden:false,disabled:false,add(){},append(b){this.children.push(b)},replaceChildren(){this.children=[]},focus(){},querySelector(){return null}});return els.get(id)}
let stored={};const ctx=vm.createContext({console,document:{getElementById:el,createElement:()=>({textContent:'',className:'',onclick:null}),querySelectorAll:()=>[]},localStorage:{setItem:(k,v)=>stored[k]=v,getItem:k=>stored[k]||null},Option:function(){},window:{addEventListener(){},scrollTo(){}},alert:()=>{},confirm:()=>true,Math,Date,Intl,JSON,Number,Array,Object,String,RegExp,setTimeout,clearTimeout});
let js=fs.readFileSync(require('node:path').join(__dirname,'..','index.html'),'utf8').match(/<script>([\s\S]*?)<\/script>/)[1];vm.runInContext(js,ctx);
const run=js=>vm.runInContext(js,ctx);
function click(t){const b=el('actions').children.find(b=>b.textContent===t);assert.ok(b,'Missing action '+t+'; available: '+el('actions').children.map(b=>b.textContent));b.onclick()}
function title(t){assert.ok(el('event').innerHTML.includes(t),el('event').innerHTML.slice(0,200))}
el('name').value='Lucas Teste';el('new').onclick();title('Olheiro');assert.equal(run('s.version'),'1.20');const original=run('JSON.stringify(s)');
run(`s=JSON.parse(${JSON.stringify(original)});delete s.mode13;delete s.names13;delete s.worldHistory13;s.version='1.12';s.games=80;s.goals=31;s.assists=18;s.cash=125000;save();s=readSlots15()[activeSlot15].data;openGame()`);assert.equal(run('s.games'),80);assert.equal(run('s.goals'),31);assert.equal(run('s.cash'),125000);
click('⚽ Jogar partida');title('min');run('s.activeMatch.pen=false;s.activeMatch.free=null;s.activeMatch.sim=true;resumeMatch()');title('Fim de jogo');
run('s.activeMatch=null;s.afterMatch=false;s.m=17;s.pro=false;s.world13=null;s.event16=null;s.legacyEvent=null;s.pending=[];home()');title('não foi convocado');assert.equal(run('s.world13.fixtures.filter(f=>f.ga!==null).length'),31);click('Retomar carreira');assert.equal(run('s.worldHistory13[0].year'),2028);
run('s.m=65;s.stage=2;s.pro=true;s.tier=2;s.club=clubs[2][0];s.rep=75;s.trust=85;s.injury=0;Object.keys(s.attrs).forEach(k=>s.attrs[k]=87);syncAttrs();s.selectionPending=false;s.event16=null;s.legacyEvent=null;home()');title('Convocação para a Copa Mundial');click('Aceitar convocação');let m=run('s.m'),g=run('s.games');click('⚽ Jogar partida');assert.equal(run('s.activeMatch.world'),true);
run('const mtest=s.activeMatch;mtest.ours=3;mtest.theirs=0;mtest.g=1;mtest.a=1;finishMatch(mtest)');title('Resultado');run('s=readSlots15()[activeSlot15].data;openGame()');title('Resultado');click('Continuar Mundial');
for(let i=0;i<5;i++){run('match(false,true);{const m=s.activeMatch;m.ours=3;m.theirs=0;m.g=1;m.a=1;finishMatch(m)}');click('Continuar Mundial')}
assert.equal(run('s.world13.champion'),'Seleção Verde-Dourada');assert.equal(run('s.world13.stats.games'),6);assert.equal(run('s.m'),m);assert.equal(run('s.games'),g+6);assert.equal(run('s.pending.filter(t=>t.name===WORLD_NAME13).length'),1);
click('Retomar carreira');title('CAMPEÕES');click('🏆 Levantar a taça');click('Continuar carreira');
run('s.m=216;s.end=true;home()');title('O fim de uma era');click('🎓 Virar treinador');assert.ok(run('s.coach13.offers.every(o=>o.tier===0)'));el('actions').children[0].onclick();title('Temporada 1 de 20');assert.equal(run('s.coach13.tier'),0);
assert.equal(run('coachData14().roster.length'),23);
assert.equal(run('coachData14().youth.length'),10);
const firstClub=run('s.coach13.club'), startId=run('coachData14().roster[0].id');
click('👥 Ver elenco');title('Ver elenco');click('📋 Editar formação e titulares');title('Formação e titulares');
run("changeFormation14('4-2-3-1')");assert.equal(run('coachData14().xi.length'),11);
const reserve=run('coachData14().roster.find(p=>!coachData14().xi.includes(p.id)).id');
assert.equal(run('setCoachSlot14(0,"'+reserve+'")'),true);
assert.equal(run('coachData14().xi[0]'),reserve);
assert.equal(run('new Set(coachData14().xi).size'),11);
const starter=run('coachData14().xi[2]');run('setCoachSlot14(0,"'+starter+'")');
assert.equal(run('new Set(coachData14().xi).size'),11);
assert.equal(run('coachData14().xi[2]'),reserve);
const youth=run('coachData14().youth[0].id');assert.equal(run('promoteYouth14("'+youth+'")'),true);
assert.equal(run('coachData14().roster.length'),24);assert.equal(run('coachData14().youth.length'),9);
assert.equal(run('coachData14().roster.some(p=>p.id==="'+youth+'")'),true);
run('save();s=readSlots15()[activeSlot15].data;openGame()');title('Temporada 1 de 20');assert.equal(run('coachData14().xi[0]'),starter);
assert.equal(run('coachData14().roster.some(p=>p.id==="'+youth+'")'),true);
// Inject old v1.13 coach save without new fields; original stats / club / finances persist.
run("delete s.coach13.divisions14;delete s.coach13.clubData14;delete s.coach13.nextPlayer14;delete s.coach13.namesUsed14;s.version='1.13';save();s=readSlots15()[activeSlot15].data;openGame()");
assert.equal(run('s.coach13.club'),firstClub);assert.equal(run('s.version'),'1.20');assert.equal(run('coachData14().roster.length'),23);
click('📋 Tática e escalação');el('formation13').value='4-4-2';el('tactic13').value='Defensivo';el('lineup13').value='Melhores disponíveis';click('Salvar estratégia');title('4-4-2 · Defensivo');click('⚽ Preparar partida');click('Iniciar partida');title('Intervalo');run('s=readSlots15()[activeSlot15].data;openGame()');title('Intervalo');click('Reforçar defesa');title('Fim de jogo');click('Avançar um mês');
let res=run(`(()=>{
 let c=s.coach13,guard=0,highest=0,worlds=0,oldPlayerGames=s.games,initialClub=c.club,initialPlayer=coachData14().roster[0].id,gotSameClubNational=false;
 while(s.mode13==='coach'&&guard++<800){
  if(c.summary){coachNextSeason13();continue}
  if(c.offers){
    if(c.club===initialClub&&c.completed<=3){c.offers=null;coachHome13();if(c.tier===2){gotSameClubNational=true;if(!coachData14().roster.some(p=>p.id===initialPlayer))throw Error('Promotion lost the squad')}}else{chooseCoachClub13(c.offers.find(o=>o.tier===3)||c.offers[0])}
    highest=Math.max(highest,c.tier);continue;
  }
  if(s.world13){
   let w=s.world13;if(w.result){w.result=null;worldHome13();continue}
   if(w.finished){s.worldHistory13.push({year:w.year,role:w.role,champion:w.champion,participation:w.participation,stats:w.stats});s.world13=null;coachHome13();worlds++;continue}
   if(w.status==='invite'){w.status='playing';w.participation='treinador'}
   worldAuto13(w);
   const f=worldOwnFixture13(w);if(f){coachKickoff13(true,f);c.match.ours=6;c.match.theirs=0;c.match.att=.1;c.match.def=.1;coachEndMatch13('maintain')}continue;
  }
  if(c.result){c.result=null;coachAdvance13();continue}
  const f=currentFixture17(coachSeason13().leagues[c.tier+1],c.tier+1,s.m%12,c.club);
  if(f){coachKickoff13(false,f);c.match.ours=6;c.match.theirs=0;c.match.att=.1;c.match.def=.1;coachEndMatch13('maintain')}else coachAdvance13();
 }
 return {mode:s.mode13,seasons:c.completed,highest,worlds,history:c.history.length,titles:c.titles.length,playerGames:s.games,oldPlayerGames,guard,international:c.international.games,clubs:c.clubs.length,year:year(),gotSameClubNational,promotions:c.promotions14,uniqueLeagueClubs:new Set(c.divisions14.flat()).size};
})()`);
console.log(res);assert.equal(res.mode,'finished');assert.equal(res.seasons,20);assert.equal(res.history,20);assert.equal(res.highest,3);assert.equal(res.gotSameClubNational,true);assert.ok(res.promotions>=2);assert.equal(res.uniqueLeagueClubs,40);assert.ok(res.worlds>=4);assert.ok(res.international>0);assert.equal(res.playerGames,res.oldPlayerGames);title('JOGO ZERADO');run('s=readSlots15()[activeSlot15].data;openGame()');title('JOGO ZERADO');
// A bottom-two Regional club is relegated, while Europe remains unchanged.
assert.equal(run(`(()=>{const c=s.coach13,old=c.divisions14.map(a=>a.slice()),season=coachSeasonNew14(year());season.done=11;for(let li=1;li<=4;li++){Object.keys(season.leagues[li].rows).forEach((n,i)=>{season.leagues[li].rows[n].w=9-i})}const temp={season,club:old[1][9]},moves=coachMoves14(temp);return moves.direction===-1&&moves.to===0&&moves.next[0].includes(temp.club)&&moves.next[3].every(n=>old[3].includes(n))&&new Set(moves.next.flat()).size===40})()`),true);
run(`s=JSON.parse(${JSON.stringify(original)});s.m=216;s.end=true;migrate();home()`);click('Aposentar definitivamente');click('Confirmar aposentadoria');assert.equal(run('s.mode13'),'retired');title('Aposentadoria definitiva');console.log('ALL TESTS PASSED')
