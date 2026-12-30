const DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const key=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const date=k=>{const[y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d,12)};
const shift=(k,n)=>{const d=date(k);d.setDate(d.getDate()+n);return key(d)};
const uid=()=>Math.random().toString(36).slice(2,9);
function fresh(today){
 const E=(group,names)=>names.split('|').map(name=>({id:uid(),name,group,sets:3,reps:''}));
 const P=(name,ex)=>({name,ex:ex.flat()});
 return{v:1,start:today,logs:{},plans:{
  push1:P('Push Day 1',[E('Chest','Incline Bench Press|Cable Chest Fly'),E('Triceps','Rope Tricep Pushdown|Overhead Cable Rope Tricep Extension'),E('Shoulders','Lateral Raises')]),
  pull1:P('Pull Day 1',[E('Back','Pull-ups|Lat Pulldown|Seated Rows'),E('Rear delts','Rope Face Pulls'),E('Biceps and forearms','Bench Bicep Curls|Reverse EZ-Bar Curls')]),
  legs:P('Legs + Forearms + Abs',[E('Legs','Leg Extensions|Romanian Deadlifts|Calf Raises|Hamstring Curls'),E('Forearms','Forward Forearm Curls (Forearm Machine)|Reverse Forearm Curls (Forearm Machine)'),E('Abs','L-Sit Hold or Hanging L-Sit|Weighted Crunches')]),
  push2:P('Push Day 2',[E('Chest','Flat Bench Press|Cable Chest Fly'),E('Shoulders','Seated Overhead Dumbbell Press'),E('Triceps','Rope Tricep Pushdown|Overhead Cable Rope Tricep Extension')]),
  pull2:P('Pull Day 2',[])},
 schedule:[{from:'0000-00-00',days:['','push1','pull1','legs','push2','pull2','']}]};
}
// Schedule changes apply from the day they are made, so past months never change.
const planFor=(S,k)=>[...S.schedule].reverse().find(s=>s.from<=k).days[date(k).getDay()];
function status(S,k,today){
 const l=S.logs[k];
 if(l&&l.finished)return'done';
 if(k===today&&l)return'prog';
 if(!planFor(S,k))return'rest';
 if(k<today&&k>=S.start)return'skip';
 return'plan';
}
function report(S,ym,today){
 const[y,m]=ym.split('-').map(Number),r={scheduled:0,done:0,skip:0,rest:0,sessions:0,ex:0,sets:0,days:[],wd:DAYS.map(()=>({d:0,s:0}))};
 for(let i=1;i<=new Date(y,m,0).getDate();i++){
  const k=`${ym}-${String(i).padStart(2,'0')}`,st=status(S,k,today),p=planFor(S,k),l=S.logs[k],w=date(k).getDay();
  r.days.push({k,st});
  if(k>=S.start||l){if(p)r.scheduled++;else r.rest++}
  if(st==='done'){r.sessions++;if(p){r.done++;r.wd[w].d++}}
  if(st==='skip'){r.skip++;r.wd[w].s++}
  if(l)for(const e of l.ex){r.sets+=e.sets.filter(s=>s.done).length;if(e.sets.length&&e.sets.every(s=>s.done))r.ex++}
 }
 r.pct=r.done+r.skip?Math.round(100*r.done/(r.done+r.skip)):null;
 return r;
}
function streak(S,today){
 let n=0;const first=[S.start,...Object.keys(S.logs)].sort()[0];
 for(let k=today;k>=first;k=shift(k,-1)){const s=status(S,k,today);if(s==='done')n++;else if(s==='skip')break}
 return n;
}
if(typeof module!=='undefined')module.exports={fresh,status,report,streak,planFor,shift,key};
