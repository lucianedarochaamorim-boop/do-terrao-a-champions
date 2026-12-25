const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),{test}=require('node:test');
const path=require('node:path'),root=path.join(__dirname,'..');
const els=new Map(),stored=new Map(),classes=new Set(),frames=new Map(),audioCalls=[];
let serial=0,paint=0;
const ctx2d=new Proxy({}, {get:(o,k)=>o[k]??(()=>{paint++}),set:(o,k,v)=>(o[k]=v,true)});
function el(id){if(!els.has(id))els.set(id,{innerHTML:'',textContent:'',children:[],value:'Centroavante',hidden:false,disabled:false,add(){},append(b){this.children.push(b)},replaceChildren(){this.children=[]},focus(){},querySelectorAll(){return []},setAttribute(){},...(id==='pitch17'?{getContext:()=>ctx2d}:{})});return els.get(id)}
const listener={};
class AudioMock{constructor(src){this.src=src;this.paused=true}play(){this.paused=false;audioCalls.push('play');return Promise.resolve()}pause(){this.paused=true;audioCalls.push('pause')}}
const ctx=vm.createContext({console,document:{getElementById:el,createElement:()=>({}),querySelectorAll:()=>[],body:{classList:{toggle(k,on){on?classes.add(k):classes.delete(k)}}},addEventListener(n,fn){listener[n]=fn},hidden:false},localStorage:{setItem:(k,v)=>stored.set(k,v),getItem:k=>stored.get(k)??null,removeItem:k=>stored.delete(k)},Option:function(){},window:{scrollTo(){},addEventListener(){},matchMedia(){return {matches:false}}},Audio:AudioMock,alert(){},confirm:()=>true,requestAnimationFrame(fn){const id=++serial;frames.set(id,fn);return id},cancelAnimationFrame(id){frames.delete(id)},setTimeout(fn){fn();return 1}});
const run=js=>vm.runInContext(js,ctx);run(fs.readFileSync(path.join(root,'index.html'),'utf8').match(/<script>([\s\S]*?)<\/script>/)[1]);
function frame(t){const set=[...frames];frames.clear();set.forEach(([,fn])=>fn(t))}
function click(label){const b=el('actions').children.find(b=>b.textContent===label);assert.ok(b,label);b.onclick()}
test('music toggle, original asset and offline cache',()=>{
 assert.equal(run('music17.src'),'./estadio-tema.mp3');assert.equal(run('music17.paused'),true);listener.click();assert.equal(run('music17.paused'),false);
 run('toggleMusic17()');assert.equal(run('music17.paused'),true);assert.equal(stored.get('terrao-music-v17'),'off');run('toggleMusic17()');assert.equal(run('music17.paused'),false);
 assert.ok(fs.statSync(path.join(root,'estadio-tema.mp3')).size>10000);assert.match(fs.readFileSync(path.join(root,'sw.js'),'utf8'),/estadio-tema.mp3/);
});
test('live field, saved pass error, goal, next action, exit and reload',()=>{
 el('name').value='Lucas';el('new').onclick();click('⚽ Jogar partida');
 assert.ok(classes.has('match-view17'));assert.match(el('event').innerHTML,/pitch17/);frame(100);assert.ok(paint>100);frame(500);
 run("s.activeMatch.teamGoals=[];s.activeMatch.opponentGoals=[];s.activeMatch.qs[0]=['Companheiro livre na área',['Passar','Chutar','Driblar','Proteger'],[.8,.5,.5,.5],['a','g','n','n']];resumeMatch();globalThis.rnd17=Math.random;Math.random=()=>.99");
 const k=run('s.activeMatch.k');click('Passar');assert.match(el('decision17').innerHTML,/passe|dominar/i);assert.equal(run('s.activeMatch.k'),k+1);assert.equal(JSON.parse(stored.get('terrao-career-v14')).activeMatch.k,k+1);
 frame(1000);frame(3000);assert.ok(paint>200);click('Próximo lance →');
 run("Math.random=rnd17;s.activeMatch.qs[s.activeMatch.k]=['Cara a cara com o goleiro',['Finalizar colocado','Cavadinha','Esperar','Chutar forte'],[.85,.48,.1,.7],['g','g','n','g']];s.attrs.fin=99;resumeMatch();Math.random=()=>.02");
 const g=run('s.activeMatch.g');click('Finalizar colocado');assert.equal(run('s.activeMatch.g'),g+1);assert.match(el('decision17').innerHTML,/GOL!/);assert.match(el('playBadge17').textContent,/GOL/);frame(3500);frame(5500);
 run('Math.random=rnd17;exitToStart15()');assert.ok(!classes.has('match-view17'));assert.equal(frames.size,0);run('openSlot15(0)');assert.equal(run('s.activeMatch.g'),g+1);assert.ok(classes.has('match-view17'));run('exitToStart15()');
});
test('visual outcomes are determined by actual action, not a second random roll',()=>{
 const cases=[['g','fin',true,'GOL!',true,false,'goal'],['a','pas',true,'Assistência!',false,true,'assist'],['a','pas',false,'Passe interceptado.',false,false,'pass_fail'],['a','pas',false,'O passe saiu forte demais.',false,false,'pass_wide'],['a','pas',false,'O companheiro não conseguiu dominar.',false,false,'pass_miscontrol'],['g','fin',true,'O goleiro defende sua finalização.',false,false,'shot_saved'],['n','dri',false,'O marcador roubou a bola durante o drible.',false,false,'dribble_fail']];
 for(const args of cases){const expected=args.pop();assert.equal(run('stadiumKind17('+args.map(x=>JSON.stringify(x)).join(',')+')'),expected);}
});
