const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),{test}=require('node:test'),path=require('node:path');
function game(){
 const els=new Map(),stored=new Map();
 let fail=false;
 function el(id){if(!els.has(id))els.set(id,{innerHTML:'',textContent:'',children:[],value:'Centroavante',hidden:false,disabled:false,add(){},append(b){this.children.push(b)},replaceChildren(){this.children=[]},focus(){},querySelectorAll(){return []},setAttribute(){}});return els.get(id)}
 const ctx=vm.createContext({console,document:{getElementById:el,createElement:()=>({}),querySelectorAll:()=>[]},localStorage:{setItem:(k,v)=>{if(fail)throw Error('storage full');stored.set(k,v)},getItem:k=>stored.get(k)??null,removeItem:k=>stored.delete(k)},Option:function(){},window:{scrollTo(){},addEventListener(){}},alert(){},confirm:()=>true});
 const run=js=>vm.runInContext(js,ctx);
 run(fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8').match(/<script>([\s\S]*?)<\/script>/)[1]);
 el('name').value='Lucas';el('new').onclick();
 return {run,el,stored,fail:v=>{fail=v}};
}
test('barbershop is cosmetic, previews changes, checks money, and persists only in the active career',()=>{
 const {run,el,stored}=game();
 run('for(let i=1;i<5;i++)localStorage.setItem(slotKey15(i),JSON.stringify({...s,name:"Carreira "+i,cash:500+i}));');
 const keys=Array.from(stored.keys()).filter(k=>k.includes('-slot-')),before=keys.map(k=>stored.get(k));
 run('barber24()');el('barber-cut').onchange({target:{value:'fade'}});
 assert.equal(el('barberBuy24').disabled,true);assert.equal(run('playerLook24().cut'),'classic');assert.equal(run('s.cash'),0);
 run('s.cash=100;save();barber24()');
 for(const [key,value] of Object.entries({cut:'fade',hair:'#e5e4df',face:'square',eyes:'#487eac'}))el('barber-'+key).onchange({target:{value}});
 assert.equal(el('barberTotal24').textContent,'R$ 60');
 const buy=el('barberBuy24').onclick,ov=run('s.ov');buy();buy();
 assert.equal(run('s.cash'),40);assert.equal(run('playerLook24().cut'),'fade');assert.equal(run('playerLook24().face'),'square');assert.equal(run('s.ov'),ov);
 assert.deepEqual(keys.map(k=>stored.get(k)),before);
 run('openSlot15(0)');assert.equal(run('s.cash'),40);assert.equal(run('playerLook24().hair'),'#e5e4df');
});
test('failed storage write rolls back money and appearance',()=>{
 const {run,el,fail}=game();run('s.cash=100;save();barber24()');el('barber-cut').onchange({target:{value:'curly'}});
 fail(true);el('barberBuy24').onclick();assert.equal(run('s.cash'),100);assert.equal(run('playerLook24().cut'),'classic');assert.match(el('barberBalance24').textContent,/Nenhum valor/);
});
test('only actual goals trigger celebration; it keeps the ball and the actual result in place',()=>{
 const {run}=game();
 assert.equal(run('visualDuration24({kind:"goal",action:"Chutar rasteiro"})-eventDuration18({kind:"goal",action:"Chutar rasteiro"})'),2200);
 for(const k of ['shot_wide','shot_saved','shot_blocked','pass_fail','tackle_ok','assist_miss'])assert.equal(run('visualDuration24({kind:'+JSON.stringify(k)+',action:"Chutar rasteiro"})-eventDuration18({kind:'+JSON.stringify(k)+',action:"Chutar rasteiro"})'),0);
 const r=JSON.parse(run(`JSON.stringify((()=>{const z=context18(attack[0],'attack',s.club),shot=actionMotion18(z,'goal',1,0,false,'Chutar rasteiro'),after=celebrationMotion24(shot,z,.65),rig=rig19(after.a,after.pose),view=cameraProjection18(celebrationCamera24(after.a,after.pose)),head=view(rig.head);return {ball:shot.ball,afterBall:after.ball,raised:rig.hand1.z>rig.head.z&&rig.hand2.z>rig.head.z,visible:head&&head.x>0&&head.x<960&&head.y>0&&head.y<530,g:s.goals}})())`));
 assert.deepEqual(r.ball,r.afterBall);assert.equal(r.raised,true);assert.equal(r.visible,true);assert.equal(r.g,0);
});
