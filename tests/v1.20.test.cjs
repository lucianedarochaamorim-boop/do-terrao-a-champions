const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),{test}=require('node:test'),path=require('node:path');
const els=new Map();function el(id){if(!els.has(id))els.set(id,{value:'Centroavante',innerHTML:'',textContent:'',children:[],add(){},append(b){this.children.push(b)},replaceChildren(){this.children=[]},querySelectorAll(){return []},setAttribute(){}});return els.get(id)}
const ctx=vm.createContext({console,document:{getElementById:el,querySelectorAll:()=>[],createElement:()=>({})},localStorage:{getItem(){return null},setItem(){}},Option:function(){},window:{scrollTo(){},addEventListener(){}}});
const run=s=>vm.runInContext(s,ctx);run(fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8').match(/<script>([\s\S]*?)<\/script>/)[1]);
run("s={club:'Flammengu',energy:100,attrs:{fin:80,fk:80},penalties:{attempts:0,goals:0},freekicks:{attempts:0,goals:0}};globalThis.m20={team:'Flammengu',opponent:'Palmeirazz',free:{stage:'aim',distance:24,wall:0,keeper:1},penStage:'aim',note:6,g:0,ours:0,theirs:0};globalThis.pen20=spScene20(m20,false);globalThis.fk20=spScene20(m20,true)");
test('penalty meter and aimed goal position are consistent',()=>{
 assert.equal(run('spPower20(0)'),0);assert.equal(run('spPower20(1150)'),100);assert.equal(run('spPower20(2300)'),0);
 const r=run(`(()=>{let errors=[];for(const scene of [pen20,fk20])for(const aim of [0,18,50,82,100])for(const height of [0,36,72,100]){const v=cameraProjection18(spCamera20(scene))(point18(105,spAimY20(aim),spAimZ20(height)));const a=spPointerAim20(scene,v.x,v.y);errors.push(Math.abs(a.aim-aim),Math.abs(a.height-height))}return Math.max(...errors)})()`);assert.equal(r,0);
});
test('penalty outcomes actually match goal, wide, post, save and weak shots',()=>{
 const plan=(a,h,p,r)=>run(`spPlan20(pen20,{aim:${a},height:${h},power:${p}},90,100,0,()=>${r})`);
 const goal=plan(82,36,56,.99),save=plan(50,36,56,.1),miss=plan(100,36,56,.5),post=plan(94,36,56,.5),weak=plan(50,36,5,.5);
 assert.equal(goal.outcome,'goal');assert.equal(save.outcome,'saved');assert.equal(miss.outcome,'wide');assert.equal(post.outcome,'post');assert.equal(weak.outcome,'short');
 assert.ok(goal.target.x>105&&Math.abs(goal.target.y)<3.66);assert.ok(save.hitT<save.goalT);assert.ok(weak.target.x<105);
});
test('free kick curvature, force and height affect actual physical wall collision',()=>{
 const res=run(`(()=>{const base={aim:25,height:0,power:spRequired20(24),curve:0};const blocked=spPlan20(fk20,base,80,100,0,()=>.5);const high=spPlan20(fk20,{...base,height:85,curve:3},80,100,0,()=>.5);const a=spRaw20(fk20,{...base,curve:3},80,100,()=>.5,true),b=spRaw20(fk20,{...base,curve:-3},80,100,()=>.5,true);return {blocked,high,bend:Math.abs(spPath20(a,.5).y-spPath20(b,.5).y)}})()`);
 assert.equal(res.blocked.outcome,'wall');assert.notEqual(res.high.outcome,'wall');assert.ok(res.bend>4);assert.ok(res.blocked.hitT<res.blocked.goalT);
});
test('greater attributes and energy improve aim precision',()=>{
 const deviations=run(`(()=>{let i={aim:75,height:35,power:56};let a=spRaw20(pen20,i,30,40,()=>.99),b=spRaw20(pen20,i,95,100,()=>.99),ideal=spRaw20(pen20,i,95,100,()=>.5,true);return [Math.abs(a.target.y-ideal.target.y),Math.abs(b.target.y-ideal.target.y)]})()`);assert.ok(deviations[1]<deviations[0]);
});
test('penalties and free kicks are recorded once and reload safely',()=>{
 const r=run(`(()=>{let p=resolvePenalty20(m20,{aim:82,height:36,power:56},0,()=>.99);let p2=resolvePenalty20(m20,{aim:50,height:0,power:0},0,()=>.1);let f=resolveFree(m20,82,spRequired20(24),-2,72,()=>.99);let f2=resolveFree(m20,0,0,0,0,()=>.1);return {p:p.outcome,p2:p2.outcome,f:f.outcome,f2:f2.outcome,pen:s.penalties.attempts,fk:s.freekicks.attempts,goals:m20.g,expected:Number(p.scored)+Number(f.scored),ours:m20.ours,serialized:JSON.parse(JSON.stringify(m20)).free.plan20.outcome}})()`);
 assert.equal(r.p,r.p2);assert.equal(r.f,r.f2);assert.equal(r.pen,1);assert.equal(r.fk,1);assert.equal(r.goals,r.expected);assert.equal(r.ours,r.expected);assert.equal(r.serialized,r.f);
});
test('camera includes stationary ball, kicker, goal and animated shot path',()=>{
 const result=run(`(()=>{let errors=[];for(const distance of [11,20,24,29,32]){let scene=distance===11?pen20:spScene20({team:'Flammengu',free:{distance,wall:0,keeper:1}},true),project=cameraProjection18(spCamera20(scene));for(const pt of [scene.ball,point18(scene.ball.x-2.6,.13,0),point18(105,-3.66,2.44),point18(105,3.66,0)]){let x=project(pt);if(!x||x.x<0||x.x>960||x.y<0||x.y>530)errors.push([distance,pt,x])}for(const aim of [0,50,100])for(const height of [0,50,100]){let plan=spPlan20(scene,{aim,height,power:scene.free?spRequired20(distance):56,curve:3},80,100,0,()=>.5);for(let j=0;j<=50;j++){let x=project(spBallFrame20(plan,j/50));if(!x||x.x<0||x.x>960||x.y<0||x.y>530)errors.push([distance,aim,height,j,x])}}}return errors})()`);assert.equal(result.length,0,JSON.stringify(result.slice(0,3)));
});
