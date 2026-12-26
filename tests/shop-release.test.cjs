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
test('public release has no simulated shop entry points or grants in player careers',()=>{
 const {run,el,stored}=game();
 assert.equal(el('shopStart16').hidden,true);assert.equal(el('shopStart16').onclick,null);
 assert.equal(el('actions').children.some(b=>b.textContent.includes('Loja')),false);
 assert.equal(el('actions').children.some(b=>b.textContent.includes('Barbearia')),true);
 const before=run('JSON.stringify(s)');
 assert.equal(run('shopGrant16("starter")'),'Loja indisponível nesta versão.');
 assert.equal(run('shopGrant16("attr_30")'),'Loja indisponível nesta versão.');
 assert.equal(run('JSON.stringify(s)'),before);
 run('shopScreen16()');assert.equal(el('actions').children.some(b=>b.textContent.includes('Loja')),false);
});
test('previous simulated benefits remain accessible without the store; other slots untouched',()=>{
 const {run,el,stored}=game();
 run('s.shop16={points:5,starter:true,boots:true,europe:{status:"pending"},history:[{id:"starter",mode:"player",simulated:true,month:0}]};s.m=84;save();for(let i=1;i<5;i++)localStorage.setItem(slotKey15(i),JSON.stringify({...s,name:"Carreira "+i,cash:500+i}));home()');
 const keys=Array.from(stored.keys()).filter(k=>k.includes('-slot-')),before=keys.map(k=>stored.get(k));
 assert.equal(el('actions').children.some(b=>b.textContent.includes('Distribuir pontos')),true);
 assert.equal(el('actions').children.some(b=>b.textContent.includes('Proposta europeia')),true);
 assert.equal(run('shopBoost16("fin")'),true);assert.equal(run('s.shop16.points'),4);
 assert.equal(run('s.shop16.boots'),true);assert.equal(run('s.shop16.starter'),true);
 assert.deepEqual(keys.map(k=>stored.get(k)),before);
 run('openSlot15(0)');assert.equal(run('s.shop16.points'),4);assert.equal(run('s.shop16.europe.status'),'pending');
});
test('coach mode keeps transfers and cannot buy simulated players',()=>{
 const {run,el}=game();
 run('s.m=216;s.end=true;home()');
 el('actions').children.find(b=>b.textContent==='🎓 Virar treinador').onclick();
 el('actions').children[0].onclick();
 assert.equal(run('s.mode13'),'coach');
 assert.equal(el('actions').children.some(b=>b.textContent.includes('Loja')),false);
 assert.equal(el('actions').children.some(b=>b.textContent.includes('Mercado de transferências')),true);
 const before=run('JSON.stringify(s)');
 assert.equal(run('shopGrant16("world_star")'),'Loja indisponível nesta versão.');
 assert.equal(run('JSON.stringify(s)'),before);
});
