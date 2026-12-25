const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),{test}=require('node:test'),path=require('node:path');
const els=new Map();
function el(id){if(!els.has(id))els.set(id,{value:'Centroavante',innerHTML:'',textContent:'',children:[],add(){},append(b){this.children.push(b)},replaceChildren(){this.children=[]},querySelectorAll(){return []},setAttribute(){}});return els.get(id)}
const ctx=vm.createContext({console,document:{getElementById:el,querySelectorAll:()=>[],createElement:()=>({})},localStorage:{getItem(){return null},setItem(){}},Option:function(){},window:{scrollTo(){},addEventListener(){}}});
const run=s=>vm.runInContext(s,ctx);run(fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8').match(/<script>([\s\S]*?)<\/script>/)[1]);
test('scene context selects distinct pitch positions and appropriate viewing angle',()=>{
 const checks=[['Cara a cara com o goleiro','attack','Grande área','goal'],['Linha de fundo','attack','Corredor lateral','touchline'],['Contra-ataque','attack','Contra-ataque','tactical'],['Pressão de dois adversários','attack','Meio-campo','broadcast'],['Cruzamento','defense','Área defensiva · bola aérea','goal'],['Atacante sozinho','keeper','Área defensiva','goal']];
 for(const [q,r,zone,camera] of checks){const z=run('context18(['+JSON.stringify(q)+'],'+JSON.stringify(r)+')');assert.equal(z.zone,zone);assert.equal(z.camera,camera)}
 assert.ok(run("context18(['Linha de fundo'],'attack','Clube','Ponta direita').main.y")>0);
 assert.ok(run("context18(['Linha de fundo'],'attack','Clube','Ponta esquerda').main.y")<0);
 assert.ok(run("context18(['Atacante sozinho'],'keeper').main.x")<10);
});
test('all camera modes produce different projections, and changing mode is presentation-only',()=>{
 const x=run(`(()=>{const z=context18(['Cara a cara com o goleiro'],'attack'),state=actionMotion18(z,'idle',0,0),res=CAMERAS18.slice(1).map(mode=>{const c=cameraForFrame18(mode,z,state,'idle',0).cam;const p=cameraProjection18(c)(point18(105,0));return [Math.round(p.x),Math.round(p.y)].join(',')});return new Set(res).size})()`);
 assert.equal(x,4);assert.equal(run('cameraMode18'),'auto');run('toggleCamera18()');assert.equal(run('cameraMode18'),'broadcast');run('toggleCamera18()');assert.equal(run('cameraMode18'),'tactical');run('toggleCamera18();toggleCamera18();toggleCamera18()');assert.equal(run('cameraMode18'),'auto');
});
test('ball stays visible across thousands of scenario / action / viewpoint frames',()=>{
 const r=run(`(()=>{let fails=[],n=0;for(const [r,qs] of [['attack',[...attack,...extraAttack]],['defense',[...defense,...extraDefense]],['keeper',[...keeper,...extraKeeper]]])for(const q of qs){
 const z=context18(q,r,'Flammengu'),types=r==='keeper'?['idle','defense_ok','defense_fail','pass_ok','pass_fail']:r==='defense'?['idle','defense_ok','defense_fail','pass_ok','pass_fail','goal']:['idle','goal','shot_wide','shot_saved','shot_blocked','assist','assist_miss','pass_ok','pass_wide','pass_fail','run_ok','dribble_ok'];
 for(const mode of CAMERAS18)for(const type of types)for(const p of [0,.2,.5,.8,1]){
 const state=actionMotion18(z,type,p,1000,r==='keeper'),cam=cameraForFrame18(mode,z,state,type,p).cam,v=cameraProjection18(cam)(state.ball);n++;
 if(!v||v.x<15||v.x>945||v.y<15||v.y>515)fails.push([q[0],mode,type,p]);}}
 return {n,fails}})()`);
 assert.ok(r.n>=9000);assert.equal(r.fails.length,0,JSON.stringify(r.fails.slice(0,3)));
});
test('goals reach the actual net, missed shots never enter it, and misses remain distinct',()=>{
 const g=run("actionMotion18(context18(['Cara a cara com o goleiro'],'attack'),'goal',1,1).ball");
 const w=run("actionMotion18(context18(['Cara a cara com o goleiro'],'attack'),'shot_wide',1,1).ball");
 assert.ok(g.x>105&&Math.abs(g.y)<3.66&&g.z<2.44);
 assert.ok(Math.abs(w.y)>3.66);
 assert.equal(run("stadiumKind17('g','fin',false,'O defensor tomou a bola.',false,false)"),'shot_blocked');
 assert.equal(run("stadiumKind17('a','pas',true,'Bom passe, mas o companheiro desperdiçou.',false,false)"),'assist_miss');
});
