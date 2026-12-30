let S,db,today=key(new Date()),sel=today,view='home',month=today.slice(0,7),edit='push1',unlocked='',hist='';
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const save=()=>{const t=db.transaction('kv','readwrite');t.objectStore('kv').put(S,'state');t.onabort=()=>alert('Could not save. Free some phone storage.')};
const nice=(k,o={weekday:'long',day:'numeric',month:'long',year:'numeric'})=>date(k).toLocaleDateString('en-GB',o);
const label={done:'Completed',skip:'Skipped',rest:'Rest day',prog:'In progress',plan:'Planned'};
const btn=(a,t,v='',c='',x='')=>`<button data-a="${a}" data-v="${v}" class="${c}" ${x}>${t}</button>`;
const inp=(f,v,i='',j='',x='inputmode="decimal"')=>`<input data-f="${f}" data-i="${i}" data-j="${j}" value="${esc(v)}" ${x}>`;
// Unfinished workouts follow plan edits; ticked sets are never removed.
function sync(l){
 const p=S.plans[l.plan];if(l.finished||!p)return;
 const used=e=>e.sets.some(s=>s.done||s.w||s.r)||e.note;
 const out=p.ex.map(x=>{const e=l.ex.find(e=>e.id===x.id)||{id:x.id,sets:[],note:''};Object.assign(e,{name:x.name,group:x.group,reps:x.reps});
  if(e.want!==x.sets){e.want=x.sets;while(e.sets.length<x.sets)e.sets.push({w:'',r:'',done:false});while(e.sets.length>x.sets&&!used({sets:[e.sets.at(-1)]}))e.sets.pop()}return e});
 l.ex=[...out,...l.ex.filter(e=>!p.ex.some(x=>x.id===e.id)&&used(e))];
}
const past=name=>Object.keys(S.logs).sort().reverse().flatMap(k=>S.logs[k].ex.filter(e=>e.name.toLowerCase()===name.toLowerCase()&&e.sets.some(s=>s.done)).map(e=>({k,sets:e.sets.filter(s=>s.done)})));
const show=a=>a.map(s=>`${s.w||'–'} kg × ${s.r||'–'}`).join(', ');
const best1=a=>Math.max(0,...a.map(s=>+s.w||0));
function week(){const mon=shift(sel,-((date(sel).getDay()+6)%7));return`<div class="grid">${[0,1,2,3,4,5,6].map(n=>{const k=shift(mon,n),s=status(S,k,today);return btn('day',`${DAYS[date(k).getDay()].slice(0,3)}<br>${date(k).getDate()}`,k,s+(k===sel?' sel':''),`aria-label="${nice(k)} ${label[s]}"`)}).join('')}</div>`}
const progress=l=>{const a=l?l.ex.flatMap(e=>e.sets):[],d=a.filter(s=>s.done).length;return{d,t:a.length,h:`<div class="bar"><i style="width:${a.length?100*d/a.length:0}%"></i></div><p class="m">${d} of ${a.length} sets done</p>`}};
const views={
home(){const p=S.plans[planFor(S,sel)],l=S.logs[sel],s=status(S,sel,today),r=report(S,today.slice(0,7),today);
 return`<div class="row">${btn('move','‹',-1,'','aria-label="Previous day"')}<input class="f" type="date" data-f="pick" value="${sel}">${btn('move','›',1,'','aria-label="Next day"')}</div>
 <p class="m">${sel===today?'Today, ':''}${nice(sel)}</p><h1>${esc(l?l.name:p?p.name:'Rest')}</h1><span class="tag ${s}">${label[s]}</span>
 <div class="c">${progress(l).h}${sel>today?'<p>Upcoming day. You can record it when it arrives.</p>':p||l?btn('start',l?'Open workout':sel===today?'Start workout':'Log this past workout','','p'):btn('view','Edit schedule','plan')}</div>
 ${sel!==today?btn('day','Back to today',today):''}<h2>Week</h2>${week()}
 <h2>This month</h2><div class="stats"><div><b>${r.sessions}</b>completed</div><div><b>${r.skip}</b>skipped</div><div><b>${streak(S,today)}</b>streak</div></div>`},
work(){const l=S.logs[sel];if(!l)return views.home();sync(l);const locked=!!l.finished||(sel<today&&unlocked!==sel),dis=locked?'disabled':'';
 return`<h1>${esc(l.name)}</h1><p class="m">${nice(sel)}</p>${progress(l).h}
 ${sel<today&&!l.finished&&locked?`<div class="c">This date is in the past. ${btn('unlock','Edit '+nice(sel,{day:'numeric',month:'short'}),'','p')}</div>`:''}
 ${l.ex.length?'':`<div class="c">No exercises yet. ${btn('editplan','Add exercises',l.plan,'p')}</div>`}
 ${l.ex.map((e,i)=>{const h=past(e.name).find(h=>h.k<sel),all=e.sets.length&&e.sets.every(s=>s.done);return`<div class="c"><h3>${all?'✅ ':''}${esc(e.name)}</h3><p class="m">${esc(e.group)}: ${e.sets.length} sets, target reps ${esc(e.reps)||'not set'}<br>${h?`Last (${nice(h.k,{day:'numeric',month:'short'})}): ${esc(show(h.sets))}`:'No earlier record'}</p>
 <div class="set m"><span>Done</span><span>Weight (kg)</span><span>Reps</span></div>
 ${e.sets.map((s,j)=>`<div class="set"><input type="checkbox" data-f="done" data-i="${i}" data-j="${j}" aria-label="Set ${j+1} done" ${s.done?'checked':''} ${dis}>${inp('w',s.w,i,j,'inputmode="decimal" aria-label="Weight" '+dis)}${inp('r',s.r,i,j,'inputmode="numeric" aria-label="Actual reps, or seconds for holds" '+dis)}<span class="m">${j+1}</span></div>`).join('')}
 <div class="row">${locked?'':btn('set','+ Set',i+',1')+btn('set','− Set',i+',-1')}${btn('hist','History',esc(e.name))}</div>${inp('note',e.note,i,'','placeholder="Notes" '+dis)}</div>`}).join('')}
 <div class="c">Duration (minutes)${inp('dur',l.dur,'','','inputmode="numeric" '+dis)}</div>
 ${l.finished?btn('reopen','Edit finished workout','','p'):locked?'':btn('finish','Finish workout','','p')}<div class="row">${btn('reset','Reset this workout')}${btn('editplan','Edit exercises',l.plan)}</div>`},
hist(){const h=past(hist),a=h.slice(0,12).reverse(),max=Math.max(1,...a.map(x=>best1(x.sets))),diff=h.length>1?best1(h[0].sets)-best1(h[1].sets):null;
 return`${btn('view','‹ Workout','work')}<h2>${esc(hist)}</h2>${h.length?`<div class="c">Best weight: <b>${Math.max(...h.map(x=>best1(x.sets)))} kg</b>${diff===null?'':`<br>Top weight vs previous session: ${diff>0?'+':''}${+diff.toFixed(2)} kg`}
 <svg viewBox="0 0 240 90" width="100%" role="img" aria-label="Top weight per session">${a.map((x,i)=>`<rect x="${i*20+2}" y="${90-80*best1(x.sets)/max}" width="16" height="${80*best1(x.sets)/max}" rx="3" fill="#b6ff3b"/>`).join('')}</svg></div>${h.map(x=>`<div class="c"><b>${nice(x.k)}</b><br>${esc(show(x.sets))}</div>`).join('')}`:'<p>Tick a set and it will appear here.</p>'}`},
month(){const r=report(S,month,today),pad=(date(month+'-01').getDay()+6)%7,worst=Math.max(...r.wd.map(w=>w.s));
 const rate=w=>w.d/(w.d+w.s),ran=r.wd.map((w,i)=>({...w,i})).filter(w=>w.d),best=Math.max(0,...ran.map(rate));
 return`<div class="row">${btn('month','‹',-1,'','aria-label="Previous month"')}<h2 class="f">${nice(month+'-01',{month:'long',year:'numeric'})}</h2>${btn('month','›',1,'','aria-label="Next month"')}</div>
 <p class="m">${month<today.slice(0,7)?'Final report':'Report so far'}. Tracking since ${nice(S.start)}.</p>
 <div class="stats">${[['Scheduled',r.scheduled],['Completed',r.done],['Skipped',r.skip],['Rest days',r.rest],['Completion',r.pct===null?'–':r.pct+'%'],['Sessions',r.sessions],['Exercises',r.ex],['Sets',r.sets]].map(([a,b])=>`<div><b>${b}</b>${a}</div>`).join('')}</div>
 <div class="c">Most consistent: <b>${ran.filter(w=>rate(w)===best).map(w=>DAYS[w.i]).join(', ')||'–'}</b><br>Most skipped: <b>${worst?DAYS.filter((_,i)=>r.wd[i].s===worst).join(', '):'–'}</b></div>
 <div class="grid m">${'Mon Tue Wed Thu Fri Sat Sun'.split(' ').map(d=>`<span>${d}</span>`).join('')}${'<span></span>'.repeat(pad)}${r.days.map(d=>btn('day',+d.k.slice(8),d.k,d.st,`aria-label="${label[d.st]}"`)).join('')}</div>
 <p><span class="tag done">Completed</span> <span class="tag skip">Skipped</span> <span class="tag prog">In progress</span> <span class="tag">Rest</span></p>
 <div class="c">${r.wd.map((w,i)=>w.d+w.s?`<p>${DAYS[i]}: ${w.d} of ${w.d+w.s}</p><div class="bar"><i style="width:${100*rate(w)}%"></i></div>`:'').join('')||'Completed and skipped days will be charted here.'}</div>`},
plan(){const days=S.schedule.at(-1).days,p=S.plans[edit];
 return`<h2>Weekly schedule</h2>${[1,2,3,4,5,6,0].map(i=>`<div class="row"><span class="f">${DAYS[i]}</span><select data-f="sched" data-i="${i}"><option value="">Rest</option>${Object.entries(S.plans).map(([id,q])=>`<option value="${id}" ${days[i]===id?'selected':''}>${esc(q.name)}</option>`).join('')}</select></div>`).join('')}
 <h2>Exercises</h2><div class="row"><select class="f" data-f="edit">${Object.entries(S.plans).map(([id,q])=>`<option value="${id}" ${id===edit?'selected':''}>${esc(q.name)}</option>`).join('')}</select>${btn('newplan','New day')}</div>Day name${inp('pname',p.name,'','','')}
 ${p.ex.map((e,i)=>`<div class="c">Exercise${inp('name',e.name,i,'','')}Muscle group${inp('group',e.group,i,'','')}<div class="row"><label class="f">Sets${inp('sets',e.sets,i,'','type="number" min="1" max="20"')}</label><label class="f">Target reps${inp('reps',e.reps,i,'','')}</label></div><div class="row">${btn('order','↑ Up',i+',-1')}${btn('order','↓ Down',i+',1')}${btn('remove','Remove',i)}</div></div>`).join('')}${btn('add','Add exercise','','p')}`},
data(){return`<h2>Backup and data</h2><div class="c">Your records are stored only on this phone. Clearing Chrome’s site data deletes them, so save a backup often.<p>${btn('backup','Save backup (JSON)','','p')}</p>${btn('csv','Export sets (CSV)')}<p>Restore a backup<input type="file" data-f="restore" accept=".json,application/json"></p></div>
 <div class="c">Count skipped days from${inp('start',S.start,'','','type="date" max="'+today+'"')}</div>`}};
function render(){$('#app').innerHTML=views[view]();$('#nav').innerHTML=[['home','Today'],['month','Report'],['plan','Plan'],['data','Backup']].map(([v,t])=>btn('view',t,v,view===v?'on':'')).join('')}
function download(name,text,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-a]');if(!b)return;const{a,v}=b.dataset,l=S.logs[sel],ex=S.plans[edit].ex,[i,n]=v.split(',').map(Number);
 if(a==='view')view=v;
 else if(a==='day'){sel=v;view='home'}
 else if(a==='move')sel=shift(sel,+v);
 else if(a==='month'){const d=date(month+'-01');d.setMonth(d.getMonth()+ +v);month=key(d).slice(0,7)}
 else if(a==='start'){if(!l){if(sel<today&&!confirm('Record a workout for '+nice(sel)+'?'))return;const id=planFor(S,sel);S.logs[sel]={plan:id,name:S.plans[id].name,ex:[],dur:'',started:sel===today?Date.now():0};unlocked=sel;sync(S.logs[sel])}view='work'}
 else if(a==='unlock')unlocked=sel;
 else if(a==='set'){const s=l.ex[i].sets;if(n>0)s.push({w:'',r:'',done:false});else if(s.length>1&&confirm('Remove the last set?'))s.pop()}
 else if(a==='finish'){const p=progress(l);if(!p.d)return alert('Tick at least one set first.');if(p.d<p.t&&!confirm(`${p.t-p.d} sets are unticked. Finish anyway?`))return;l.finished=Date.now();if(!l.dur&&l.started&&sel===today)l.dur=Math.max(1,Math.round((Date.now()-l.started)/60000));view='home'}
 else if(a==='reopen'){if(!confirm('Edit this finished workout? Tap Finish again when done.'))return;delete l.finished;l.started=0;unlocked=sel}
 else if(a==='reset'){if(!confirm('Delete the entries for '+nice(sel)+' only?'))return;delete S.logs[sel];view='home'}
 else if(a==='hist'){hist=b.dataset.v;view='hist'}
 else if(a==='editplan'){if(S.plans[v])edit=v;view='plan'}
 else if(a==='add')ex.push({id:uid(),name:'New exercise',group:'',sets:3,reps:''});
 else if(a==='remove'){if(!confirm('Remove this exercise from the plan?'))return;ex.splice(+v,1)}
 else if(a==='order'){if(ex[i+n])[ex[i],ex[i+n]]=[ex[i+n],ex[i]]}
 else if(a==='newplan'){edit=uid();S.plans[edit]={name:'New day',ex:[]}}
 else if(a==='backup')return download(`ironlog-${today}.json`,JSON.stringify(S),'application/json');
 else if(a==='csv')return download(`ironlog-${today}.csv`,'date,workout,exercise,set,weight_kg,reps,done,notes\n'+Object.keys(S.logs).sort().flatMap(k=>S.logs[k].ex.flatMap(e=>e.sets.map((s,j)=>[k,S.logs[k].name,e.name,j+1,s.w,s.r,s.done,e.note].map(x=>`"${String(x).replace(/^[=+@-]/,"'$&").replace(/"/g,'""')}"`).join(',')))).join('\n'),'text/csv');
 save();render();if(a==='view'||a==='start')scrollTo(0,0);
});
document.addEventListener('input',ev=>{const t=ev.target,{f,i,j}=t.dataset,l=S.logs[sel],v=t.value;if(!f||['pick','restore','sched','edit','start','done'].includes(f))return;
 if(f==='w'||f==='r')l.ex[i].sets[j][f]=v;else if(f==='note')l.ex[i].note=v;else if(f==='dur')l.dur=v;else if(f==='pname')S.plans[edit].name=v;else if(f==='sets'){if(v>=1)S.plans[edit].ex[i].sets=Math.min(20,Math.floor(v))}else S.plans[edit].ex[i][f]=v;
 save()});
document.addEventListener('change',async ev=>{const t=ev.target,{f,i,j}=t.dataset,v=t.value;
 if(f==='done'){S.logs[sel].ex[i].sets[j].done=t.checked;save();render()}
 else if(f==='pick'){if(v)sel=v;render()}
 else if(f==='edit'){edit=v;render()}
 else if(f==='start'){if(v&&v<=today)S.start=v;save();render()}
 else if(f==='sched'){let s=S.schedule.at(-1);if(s.from!==today){s={from:today,days:[...s.days]};S.schedule.push(s)}s.days[i]=v;save();render()}
 else if(f==='restore'){try{const d=JSON.parse(await t.files[0].text());if(d.v!==1||!d.plans||!d.logs||!d.schedule?.length||!d.start)throw 0;report(d,today.slice(0,7),today);if(!confirm('Replace everything on this phone with this backup?'))return;S=d;edit=Object.keys(S.plans)[0];save();render();alert('Backup restored.')}catch{alert('That file is not a valid IRON LOG backup.')}}
});
function tick(){const now=key(new Date());if(now!==today){if(sel===today&&view!=='work')sel=now;today=now;render()}}
setInterval(tick,30000);document.addEventListener('visibilitychange',tick);
const open=indexedDB.open('ironlog',1);
open.onupgradeneeded=()=>open.result.createObjectStore('kv');
open.onerror=()=>$('#app').textContent='Storage is unavailable. Do not use Incognito mode.';
open.onsuccess=()=>{db=open.result;const g=db.transaction('kv').objectStore('kv').get('state');g.onsuccess=()=>{S=g.result||fresh(today);save();render();navigator.storage?.persist?.()}};
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
