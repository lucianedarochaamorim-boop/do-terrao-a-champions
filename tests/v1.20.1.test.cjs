const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),{test}=require('node:test'),path=require('node:path');
const els=new Map(),stored=new Map();
function el(id){if(!els.has(id))els.set(id,{innerHTML:'',textContent:'',children:[],value:'Centroavante',hidden:false,disabled:false,add(){},append(b){this.children.push(b)},replaceChildren(){this.children=[]},focus(){},querySelectorAll(){return []},setAttribute(){}});return els.get(id)}
const ctx=vm.createContext({console,document:{getElementById:el,createElement:()=>({}),querySelectorAll:()=>[]},localStorage:{setItem:(k,v)=>stored.set(k,v),getItem:k=>stored.get(k)??null,removeItem:k=>stored.delete(k)},Option:function(){},window:{scrollTo(){},addEventListener(){}},alert(){},confirm:()=>true});
const run=js=>vm.runInContext(js,ctx);
run(fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8').match(/<script>([\s\S]*?)<\/script>/)[1]);
function click(label){const b=el('actions').children.find(b=>b.textContent===label);assert.ok(b,label);b.onclick()}
function create(name){el('name').value=name;el('new').onclick()}
create('Lucas');
run('globalThis.originalRandom21=Math.random');
test('actual prompts classify tackles, interception, and marking as defense, including attackers',()=>{
 const cases=[
  ['attack','Tentar roubar com carrinho','slide','opponent'],
  ['attack','Pressionar o portador da bola','mark','opponent'],
  ['attack','Recompor a defesa','mark','opponent'],
  ['defense','Tentar desarme imediato','tackle','opponent'],
  ['defense','Bloquear passe','intercept','opponent'],
  ['defense','Tentar antecipar o passe','intercept','opponent'],
  ['defense','Dar carrinho por trás','slide','opponent'],
  ['defense','Fazer falta','foul','opponent'],
  ['defense','Conduzir até o meio','normal','self'],
  ['defense','Driblar na defesa','normal','self'],
  ['keeper','Passar ao lateral','normal','self']
 ];
 for(const [role,action,intent,possession] of cases){
  const r=run(`(()=>{const qs=${role==='attack'?'[...attack,...extraAttack]':role==='defense'?'[...defense,...extraDefense]':'[...keeper,...extraKeeper]'},q=qs.find(q=>q[1].includes(${JSON.stringify(action)}));return decisionIntent21(q,q[1].indexOf(${JSON.stringify(action)}),${JSON.stringify(role)})})()`);
  assert.equal(r.intent,intent,action);assert.equal(r.possession,possession,action);
  if(intent!=='normal')assert.equal(r.skill,'def');
 }
});
test('decide returns the correct outcome and never awards a defensive action a goal or assist',()=>{
 const results=run(`(()=>{const out=[];for(const [pos,qs,action] of [['Centroavante',extraAttack,'Tentar roubar com carrinho'],['Zagueiro',extraDefense,'Tentar desarme imediato'],['Zagueiro',defense,'Bloquear passe'],['Zagueiro',defense,'Fazer falta'],['Zagueiro',extraDefense,'Dar carrinho por trás']]){
  const q=qs.find(q=>q[1].includes(action)),i=q[1].indexOf(action);s.pos=pos;
  for(const n of [0,.9999]){let m={note:6.2,modifier:0,g:0,a:0,ours:0,theirs:0,k:0,timeline:[]};Math.random=()=>n;const r=decide(m,q,i);out.push([action,n,r.kind,r.text,m.g,m.a,m.k,m.timeline.length]);}
 }Math.random=originalRandom21;s.pos='Centroavante';return out})()`);
 assert.deepEqual(Array.from(results,r=>r[2]),['slide_ok','slide_fail','tackle_ok','tackle_fail','intercept_ok','intercept_fail','foul','foul','slide_ok','slide_foul']);
 for(const r of results){assert.deepEqual(Array.from(r.slice(4)),[0,0,1,1]);assert.match(r[3],/bola|passe|Falta|posse/)}
});
test('same opening ball in idle, slide, tackle and interception; possession changes only after contact',()=>{
 const r=run(`(()=>{const z=context18(extraAttack.find(q=>q[1].includes('Tentar roubar com carrinho')),'attack'),distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),out=[];
 const idle=actionMotion18(z,'idle',0,1000);
 for(const type of ['slide_ok','slide_fail','slide_foul','tackle_ok','tackle_fail','intercept_ok','intercept_fail','mark_ok','mark_fail','foul']){
  const start=actionMotion18(z,type,0,0),early=actionMotion18(z,type,.25,0),contact=actionMotion18(z,type,.48,0),end=actionMotion18(z,type,1,0);
  out.push({type,startDistance:distance(start.ball,idle.ball),early:early.possession,end:end.possession,actorDistance:distance(end.ball,end.a),enemyDistance:distance(end.ball,end.enemyReceiver||end.d),slide:contact.pose?.hip,endSlide:end.pose?.hip});
 }return out})()`);
 for(const x of r){assert.equal(x.startDistance,0,x.type);assert.equal(x.early,'opponent',x.type);
  if(['slide_ok','tackle_ok','intercept_ok'].includes(x.type)){assert.equal(x.end,'self');assert.ok(x.actorDistance<.8)}
  else if(x.type.includes('foul'))assert.equal(x.end,'stopped');
  else {assert.equal(x.end,'opponent');assert.ok(x.enemyDistance<.8,x.type)}
  if(x.type.startsWith('slide')){assert.ok(x.slide<.3);assert.ok(x.endSlide>.8)}
 }
});
test('completed, intercepted, wide and miscontrolled passes end at different physical destinations',()=>{
 const r=run(`(()=>{const z=context18(['Companheiro livre na área'],'attack'),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),out={};
 for(const kind of ['pass_ok','pass_fail','pass_wide','pass_miscontrol']){const a=actionMotion18(z,kind,1,0);out[kind]={end:a.ball,mate:dist(a.ball,a.b),opponent:dist(a.ball,a.d)}}
 return out})()`);
 assert.ok(r.pass_ok.mate<.8);assert.ok(r.pass_fail.opponent<.8);assert.ok(Math.abs(r.pass_wide.end.y)>34);assert.ok(r.pass_miscontrol.mate>3);
});
test('every real defensive decision is visible in all camera modes at success and failure',()=>{
 const r=run(`(()=>{let count=0,errors=[];for(const [role,qs] of [['attack',[...attack,...extraAttack]],['defense',[...defense,...extraDefense]],['keeper',[...keeper,...extraKeeper]]])for(const q of qs)for(let i=0;i<q[1].length;i++){
  const d=decisionIntent21(q,i,role);if(['normal','hold'].includes(d.intent))continue;
  const z=context18(q,role,'Flammengu');for(const good of [true,false]){const result=defensiveResult21(d.intent,good,q[1][i]);for(const cam of CAMERAS18)for(let f=0;f<=10;f++){
   const p=f/10,state=actionMotion18(z,result.kind,p,0,role==='keeper',q[1][i]),view=cameraProjection18(cameraForFrame18(cam,z,state,result.kind,p).cam)(state.ball);count++;
   if(!view||view.x<0||view.x>960||view.y<0||view.y>530)errors.push([q[0],q[1][i],cam,p]);}}
 }return {count,errors}})()`);
 assert.ok(r.count>5000);assert.equal(r.errors.length,0,JSON.stringify(r.errors.slice(0,3)));
});
test('coach retirement cancels safely, saves legacy, reloads, and preserves all five slots',()=>{
 run('exitToStart15()');for(let i=2;i<=5;i++){create('Carreira '+i);run('exitToStart15()')}
 run('openSlot15(0);s.m=216;s.end=true;home()');click('🎓 Virar treinador');
 assert.ok(el('actions').children.some(b=>b.textContent==='🏁 Aposentar-se como treinador'));
 el('actions').children[0].onclick();run("s.coach13.completed=3;s.coach13.games=25;s.coach13.w=12;s.coach13.titles.push({name:'Taça Fictícia',club:s.coach13.club,year:year()});save();coachHome13()");
 const before=run('JSON.stringify(s.coach13)'),others=run('JSON.stringify(readSlots15().slice(1))');
 click('🏁 Aposentar-se como treinador');click('Cancelar');assert.equal(run('s.mode13'),'coach');assert.equal(run('JSON.stringify(s.coach13)'),before);
 click('🏁 Aposentar-se como treinador');click('Confirmar aposentadoria');
 assert.equal(run('s.mode13'),'retired');assert.match(el('event').innerHTML,/Carreira de treinador encerrada voluntariamente/);assert.doesNotMatch(el('event').innerHTML,/JOGO ZERADO/);
 assert.equal(run('JSON.stringify(s.coach13)'),before);assert.equal(run('JSON.stringify(readSlots15().slice(1))'),others);
 run('exitToStart15()');assert.match(el('savedList15').innerHTML,/Treinador aposentado/);run('openSlot15(0)');assert.equal(run('s.mode13'),'retired');assert.equal(run('s.coach13.games'),25);assert.equal(run('readSlots15().filter(x=>!x.empty).length'),5);
 click('Museu do treinador');assert.match(el('event').innerHTML,/Taça Fictícia/);
});
