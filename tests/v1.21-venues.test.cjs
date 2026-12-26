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
test('venue changes with player progression and uses the professional venue for coach and national games',()=>{
 const {run}=game();
 for(const [stage,pro,expected] of [[0,false,'amateur'],[1,false,'academy'],[2,false,'academy'],[2,true,'professional']]){
  assert.equal(run(`s.stage=${stage};s.pro=${pro};stadiumVenue25({}).key`),expected);
 }
 assert.equal(run("s.stage=2;s.pro=false;stadiumVenue25({national:true}).key"),'professional');
 assert.equal(run("stadiumVenue25({world:true}).key"),'professional');
 assert.equal(run("s.mode13='coach';stadiumVenue25({}).key"),'professional');
});
test('venue spectators are deterministic, increase sharply with career stage, and do not modify saved careers',()=>{
 const {run,stored}=game();
 run('for(let i=1;i<5;i++)localStorage.setItem(slotKey15(i),JSON.stringify({...s,name:"Carreira "+i}));');
 const before=[...stored.entries()],state=run('JSON.stringify(s)');
 const counts=JSON.parse(run('JSON.stringify(Object.values(VENUES25).map(v=>venueCrowd25(v).length))'));
 assert.ok(counts[0]<60&&counts[1]>counts[0]&&counts[1]<300&&counts[2]>2000);
 assert.equal(run('JSON.stringify(venueCrowd25(VENUES25.professional))'),run('JSON.stringify(venueCrowd25(VENUES25.professional))'));
 assert.equal(run('JSON.stringify(s)'),state);
 assert.deepEqual([...stored.entries()],before);
});
