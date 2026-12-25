const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),{test}=require('node:test');
const els=new Map(),stored=new Map();
function el(id){if(!els.has(id))els.set(id,{innerHTML:'',textContent:'',children:[],value:'Centroavante',hidden:false,disabled:false,add(){},append(b){this.children.push(b)},replaceChildren(){this.children=[]},focus(){},querySelectorAll(){return []}});return els.get(id)}
const ctx=vm.createContext({console,document:{getElementById:el,createElement:()=>({}),querySelectorAll:()=>[]},localStorage:{setItem:(k,v)=>stored.set(k,v),getItem:k=>stored.get(k)??null,removeItem:k=>stored.delete(k)},Option:function(){},window:{scrollTo(){},addEventListener(){}},alert(){},confirm:()=>true});
const run=js=>vm.runInContext(js,ctx);run(fs.readFileSync(require('node:path').join(__dirname,'..','index.html'),'utf8').match(/<script>([\s\S]*?)<\/script>/)[1]);
function create(name){el('name').value=name;el('new').onclick()}
function click(label){const b=el('actions').children.find(b=>b.textContent===label);assert.ok(b,label);b.onclick()}
test('five saves, all packs, allocation, starter and European transfer',()=>{
 create('Lucas'); const initial=run('s.ov');
 assert.equal(run('SHOP16.length'),7);
 click('🛒 Loja (teste)');assert.match(el('event').innerHTML,/SEM COBRANÇA/);
 run("shopPrepare16('attr_30')");click('Cancelar');assert.equal(run('shopState16().points'),0);
 run("shopPrepare16('attr_30')");click('Confirmar simulação');assert.equal(run('shopState16().points'),30);
 for(const [id,n] of [['attr_1',1],['attr_3',3],['attr_5',5],['attr_10',10]]){const before=run('shopState16().points');run("shopGrant16('"+id+"')");assert.equal(run('shopState16().points'),before+n)}
 const a=run("attr('fin')");assert.equal(run("shopBoost16('fin')"),true);assert.equal(run("attr('fin')"),a+1);assert.ok(Math.abs(run('s.ov')-initial-.125)<1e-9);
 run("s.attrs.fin=99;syncAttrs()");assert.equal(run("shopBoost16('fin')"),false);
 run("shopGrant16('starter')");assert.equal(run('shopState16().boots'),true);const before=run('shopState16().points');run("shopGrant16('starter')");assert.equal(run('shopState16().points'),before);
 assert.match(run("shopTransfer16('Porttu')"),/indisponível/);run('s.m=72;ensureSeason17()');assert.match(run("shopTransfer16('Porttu')"),/concluída/);assert.equal(run('s.tier'),3);assert.equal(run('s.club'),'Porttu');
 run('exitToStart15()');for(let i=2;i<=5;i++){create('Carreira '+i);run('exitToStart15()')}
 assert.equal(run('readSlots15().filter(x=>!x.empty).length'),5);assert.equal(el('new').disabled,true);
 run('openSlot15(0)');assert.equal(run('s.name'),'Lucas');assert.equal(run('shopState16().points'),before);
 run('exitToStart15();openSlot15(1)');assert.equal(run('shopState16().points'),0);
});
test('coach starter and world star preserve roster and saved career',()=>{
 run('s.m=216;s.end=true;home()');click('🎓 Virar treinador');el('actions').children[0].onclick();
 const original=run('JSON.stringify(coachData14().xi)'),budget=run('s.coach13.budget'),rep=run('s.coach13.rep');
 run("const testStarter=makePlayer14(JSON.parse(JSON.stringify(s.coach13)),'MC',85);shopGrant16('starter',testStarter)");
 assert.equal(run('coachData14().roster.at(-1).ov'),85);assert.equal(run('s.coach13.budget'),Math.round(budget*1.1));assert.equal(run('s.coach13.rep'),rep+5);
 run("const testStar=makePlayer14(JSON.parse(JSON.stringify(s.coach13)),'ATA',85);shopGrant16('world_star',testStar)");
 assert.equal(run('coachData14().roster.at(-1).ov'),96);assert.equal(run('JSON.stringify(coachData14().xi)'),original);
 run('save();openSlot15(1)');assert.equal(run('coachData14().roster.at(-1).ov'),96);
 run('while(coachData14().roster.length<32)coachData14().roster.push(makePlayer14(s.coach13,"MC",55))');assert.match(run("shopGrant16('world_star',testStar)"),/indisponível/);assert.equal(run('coachData14().roster.length'),32);
});
test('attribute effects increase with skill, and cover distinct action types',()=>{
 for(const [label,kind,skill] of [['Finalizar colocado','g','fin'],['Passar','a','pas'],['Tocar rápido','n','pas'],['Forçar drible','n','dri'],['Fechar espaço','d','def'],['Proteger bola','n','str'],['Acelerar','n','spd']])assert.equal(run('actionSkill16('+JSON.stringify(label)+','+JSON.stringify(kind)+')'),skill);
 assert.ok(run('actionChance16(.7,0,90)>actionChance16(.7,0,30)'));assert.ok(run('goalChance16(.23,0,90,true,.85)>goalChance16(.23,0,30,true,.85)'));
});
