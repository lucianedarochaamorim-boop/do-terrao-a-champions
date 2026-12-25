const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),{test}=require('node:test'),path=require('node:path');
const els=new Map();function el(id){if(!els.has(id))els.set(id,{value:'Centroavante',innerHTML:'',textContent:'',children:[],add(){},append(b){this.children.push(b)},replaceChildren(){this.children=[]},querySelectorAll(){return []},setAttribute(){}});return els.get(id)}
const ctx=vm.createContext({console,document:{getElementById:el,querySelectorAll:()=>[],createElement:()=>({})},localStorage:{getItem(){return null},setItem(){}},Option:function(){},window:{scrollTo(){},addEventListener(){}}});
const run=s=>vm.runInContext(s,ctx);run(fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8').match(/<script>([\s\S]*?)<\/script>/)[1]);
test('actual decision labels map to distinctive techniques',()=>{
 const actions=[['Chutar rasteiro','ground'],['Arriscar uma bicicleta','bicycle'],['Cavadinha','chip'],['Tentar encobrir o goleiro','chip'],['Tentar voleio','volley'],['Cabecear para o gol','header'],['Chutar forte','power'],['Finalizar colocado','placed'],['Finalizar cruzado','crossShot'],['Chutar no alto','high'],['Chutar de primeira','firstTime'],['Dominar antes de chutar','control'],['Girar e finalizar','turn'],['Chutar de muito longe','long'],['Driblar dois','dribbleShot']];
 for(const [a,key] of actions)assert.equal(run('shotStyle19('+JSON.stringify(a)+')'),key);
});
test('ground shot stays on the grass for success, saves, wide shots and blocks',()=>{
 const result=run(`(()=>{const zone=context18(['O goleiro saiu mal, mas dois defensores fecham o gol.'],'attack'),out=[];for(const type of ['goal','shot_wide','shot_saved','shot_blocked'])for(let i=0;i<=100;i++)out.push(actionMotion18(zone,type,i/100,0,false,'Chutar rasteiro').ball.z);return {min:Math.min(...out),max:Math.max(...out)}})()`);
 assert.ok(result.min>=.11&&result.max<=.13);
 const low=run("actionMotion18(context18(['Linha de fundo'],'attack'),'pass_ok',.5,0,false,'Cruzar rasteiro').ball.z");assert.equal(low,.12);
});
test('bicycle flips torso and strikes airborne ball with the shooting foot, then lands',()=>{
 const data=run(`(()=>{const z=context18(['Você recebe de costas, vigiado por um zagueiro.'],'attack'),p=SHOT_STYLES19.bicycle.contact,state=actionMotion18(z,'goal',p,0,false,'Arriscar uma bicicleta'),rig=rig19(state.a,state.pose);return {tilt:state.pose.tilt,hip:state.pose.hip,headX:rig.head.x,hipX:rig.hip.x,footZ:rig.foot1.z,ballZ:state.ball.z,ballFootDistance:Math.hypot(state.ball.x-rig.foot1.x,state.ball.y-rig.foot1.y,state.ball.z-rig.foot1.z),land:actionMotion18(z,'goal',.58,0,false,'Arriscar uma bicicleta').pose.hip,recover:actionMotion18(z,'goal',1,0,false,'Arriscar uma bicicleta').pose.hip,camera:cameraForFrame18('auto',z,state,'goal',p).name}})()`);
 assert.ok(data.tilt< -1.5&&data.hip>1.3&&data.headX<data.hipX&&data.footZ>1.6&&data.ballZ>1.6&&data.ballFootDistance<.2);
 assert.ok(data.land<.6&&data.recover>.85);assert.equal(data.camera,'detail');
});
test('chip arcs high, header contacts head, volley hits above ground; actual results preserved',()=>{
 const r=run(`(()=>{const z=context18(['Cara a cara com o goleiro'],'attack'),peak=a=>Math.max(...Array.from({length:101},(_,i)=>actionMotion18(z,'goal',i/100,0,false,a).ball.z)),header=shotContact19(z,'header'),volley=shotContact19(z,'volley'),head=rig19(shooterPosition19(z,'header',SHOT_STYLES19.header.contact),shotPose19('header',SHOT_STYLES19.header.contact)).head;return {chip:peak('Cavadinha'),low:peak('Chutar rasteiro'),header:header.z,volley:volley.z,headDistance:Math.hypot(header.x-head.x,header.y-head.y,header.z-head.z)}})()`);
 assert.ok(r.chip>3&&r.low<.14&&r.header>1.8&&r.volley>.85&&r.headDistance<.2);
 const net=run("actionMotion18(context18(['Cara a cara com o goleiro'],'attack'),'goal',1,0,false,'Chutar no alto').ball");
 const miss=run("actionMotion18(context18(['Cara a cara com o goleiro'],'attack'),'shot_wide',1,0,false,'Arriscar uma bicicleta').ball");
 assert.ok(net.x>105&&Math.abs(net.y)<3.66&&net.z<2.44);assert.ok(Math.abs(miss.y)>3.66);
});
test('all distinct techniques and outcomes remain inside every camera view',()=>{
 const r=run(`(()=>{let n=0,fails=[];const zones=[context18(['Você recebe de costas, vigiado por um zagueiro.'],'attack'),context18(['Linha de fundo'],'attack'),context18(['Contra-ataque'],'attack'),context18(['Atacante avança'],'defense')],actions=['Chutar rasteiro','Arriscar uma bicicleta','Cavadinha','Tentar voleio','Cabecear para o gol','Chutar forte','Finalizar colocado','Finalizar cruzado','Chutar no alto','Chutar de primeira','Dominar antes de chutar','Girar e finalizar','Chutar de muito longe','Driblar dois'];
 for(const z of zones)for(const a of actions)for(const type of ['goal','shot_wide','shot_saved','shot_blocked'])for(const mode of CAMERAS18)for(let i=0;i<=10;i++){const p=i/10,state=actionMotion18(z,type,p,0,false,a),view=cameraForFrame18(mode,z,state,type,p),v=cameraProjection18(view.cam)(state.ball);n++;if(!v||v.x<0||v.x>960||v.y<0||v.y>530)fails.push([z.zone,a,type,mode,p])}return {n,fails}})()`);
 assert.ok(r.n>=12000);assert.equal(r.fails.length,0,JSON.stringify(r.fails.slice(0,4)));
});
