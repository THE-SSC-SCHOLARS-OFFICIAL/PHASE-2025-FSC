const U=new URLSearchParams(location.search), id=U.get('id'), sk=U.get('k'), saved=U.get('m')==='saved';
let T,Q=[],S,key,review=false,timer;
const load=c=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=`data/${c[0]==='c'?'chap':'mocks'}/${c}.js?v=${VERSION}`;s.onload=()=>ok(HUB_DATA[c]);s.onerror=no;document.head.append(s)});
const L=o=>{if(!o)return'';const l=$('lang').value,en=o.en||o.hi||'',hi=o.hi||o.en||'';return l==='both'&&en!==hi?en+'<br>'+hi:l==='hi'?hi:en};
const imgs=a=>[].concat(a||[]).flat().filter(x=>typeof x==='string').map(u=>`<img src="${u}">`).join('');
document.addEventListener('error',e=>{const i=e.target;if(i.tagName==='IMG'&&!i.dataset.r){i.dataset.r=1;i.src='https://wsrv.nl/?url='+encodeURIComponent(i.src)}},true);
const fmt=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
const save=()=>{if(!review)set('run_'+key,S)};
async function start(){
  $('lang').value=get('lang','en');$('lang').onchange=()=>{set('lang',$('lang').value);S&&show()};
  if(saved){
    const list=get('saved_v2',[]).map(x=>x.split('|'));
    for(const [c,qid,opt] of list){const d=await load(c);for(const s of d.s){const q=s.q.find(q=>q.quid===qid);if(q)Q.push({...q,code:c,sec:0,mine:opt})}}
    $('title').textContent='Saved questions';
    if(!Q.length)return $('app').innerHTML='<p>No saved questions yet. Use “Save question” during a test or in solutions.</p>';
    T={s:[{k:'Saved'}]};review=true;S={i:0,si:0,a:Q.map(q=>q.mine||null),r:[],v:[]};return show();
  }
  const d=await load(id);T={...d,s:sk?d.s.filter(s=>s.k===sk):d.s};key=sk?id+'_'+sk:id;
  T.s.forEach((s,n)=>s.q.forEach(q=>Q.push({...q,code:id,sec:n})));
  $('title').textContent=T.title+(sk?', '+NAMES[sk]:'');
  const at=U.get('attempt');
  if(at!==null){review=true;const a=get('att_'+key,[])[at];S={i:0,si:0,a:a.a,r:[],v:[]};return result(a)}
  S=get('run_'+key);if(S)return go();
  $('app').innerHTML=`<h2>Before you begin</h2><ul><li>${Q.length} questions, ${mins(T.s.reduce((n,s)=>n+s.sec,0))}.</li><li>+${T.m.correct} for a correct answer, −${T.m.negative} for a wrong one.</li><li>${T.s.length>1?'Each section has its own timer. Once submitted, a section stays locked.':'The timer pauses when you close this tab.'}</li>${T.qual.length&&!sk?'<li>Computer is qualifying and is not added to your score.</li>':''}</ul><button class="btn" id="go">Start test</button>`;
  $('go').onclick=()=>{S={i:0,si:0,a:Q.map(()=>null),r:[],v:[],left:T.s.map(s=>s.sec)};go()};
}
function go(){save();show();timer=setInterval(()=>{S.left[S.si]--;save();$('time').textContent=fmt(S.left[S.si]);if(S.left[S.si]<=0)next()},1000)}
const ids=()=>Q.map((q,i)=>i).filter(i=>review||Q[i].sec===S.si);
function show(){
  const list=ids();if(!list.includes(S.i))S.i=list[0];
  const q=Q[S.i],mine=S.a[S.i],n=list.indexOf(S.i);S.v[S.i]=1;
  if(!review)$('time').textContent=fmt(S.left[S.si]);
  const sid=q.code+'|'+q.quid,isSaved=get('saved_v2',[]).some(x=>x.startsWith(sid+'|'));
  $('app').innerHTML=`<p>${saved?'':(NAMES[T.s[q.sec].k]||T.s[q.sec].k)+', '}question ${n+1} of ${list.length} (${q.topic||''})</p><div class="q">${L(q.question)}${imgs(q.images?.question)}</div>
  ${Object.entries(q.options).map(([k,o])=>`<button class="opt ${review?(k===q.answer?'good':k===mine?'bad':''):k===mine?'sel':''}" data-o="${k}">${k}. ${L(o)}${imgs(q.images?.options?.[k])}</button>`).join('')}
  ${review?`<div class="sol"><b>Solution</b><br>${L(q.solution)}${imgs(q.images?.solution)}</div>`:''}
  <div class="bar"><button id="prev">Previous</button>${review?'':'<button id="mark">Mark for review and next</button><button id="clr">Clear</button>'}<button class="btn" id="nx">${review?'Next':'Save and next'}</button><button id="sq">${isSaved?'Remove from saved':'Save question'}</button></div>
  <div class="pal">${list.map((i,j)=>`<button data-i="${i}" class="${i===S.i?'cur ':''}${review?(!S.a[i]?'':S.a[i]===Q[i].answer?'good':'bad'):S.r[i]?'rev':S.a[i]?'good':S.v[i]?'bad':''}">${j+1}</button>`).join('')}</div>
  ${review?'<p><a href="index.html">Back to all tests</a></p>':`<button id="sub">${S.si<T.s.length-1?'Submit section':'Submit test'}</button>`}`;
  const step=d=>{S.i=list[(n+d+list.length)%list.length];save();show()};
  $('app').querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{if(review)return;S.a[S.i]=b.dataset.o;save();show()});
  $('app').querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{S.i=+b.dataset.i;save();show()});
  $('prev').onclick=()=>step(-1);$('nx').onclick=()=>{if(!review)S.r[S.i]=0;step(1)};
  if(!review){$('mark').onclick=()=>{S.r[S.i]=1;step(1)};$('clr').onclick=()=>{S.a[S.i]=null;S.r[S.i]=0;save();show()};
    $('sub').onclick=e=>{const b=e.target;if(b.dataset.ok)return next();b.dataset.ok=1;b.textContent='Click again to confirm'}}
  $('sq').onclick=()=>{const l=get('saved_v2',[]).filter(x=>!x.startsWith(sid+'|'));if(!isSaved)l.push(`${sid}|${mine||''}|${Date.now()/1000|0}`);set('saved_v2',l);show()};
  renderMathInElement($('app'),{delimiters:[{left:'$$',right:'$$',display:true},{left:'\\(',right:'\\)',display:false},{left:'\\[',right:'\\]',display:true}],throwOnError:false});
}
function next(){
  if(S.si<T.s.length-1){S.si++;S.i=ids()[0];save();return show()}
  clearInterval(timer);$('time').textContent='';
  let score=0,max=0,c=0,w=0;
  Q.forEach((q,i)=>{if(!sk&&T.qual.includes(T.s[q.sec].k))return;max+=T.m.correct;if(!S.a[i])return;if(S.a[i]===q.answer){c++;score+=T.m.correct}else{w++;score-=T.m.negative}});
  const r={score,max,c,w,a:S.a,t:Date.now()};set('att_'+key,[...get('att_'+key,[]),r]);try{localStorage.removeItem(P+'run_'+key)}catch(e){}
  review=true;result(r);
}
function result(r){
  $('app').innerHTML=`<h1>${r.score} / ${r.max}</h1><p>${r.c} correct, ${r.w} wrong, accuracy ${r.c+r.w?Math.round(100*r.c/(r.c+r.w)):0}%.</p>`+
  T.s.map((s,n)=>{const a=Q.map((q,i)=>[q,S.a[i]]).filter(x=>x[0].sec===n);return`<div class="row"><b>${NAMES[s.k]||s.k}</b><span>${a.filter(([q,x])=>x===q.answer).length} correct, ${a.filter(([q,x])=>x&&x!==q.answer).length} wrong, ${a.filter(x=>!x[1]).length} skipped</span></div>`}).join('')+
  '<div class="bar"><button class="btn" id="see">View solutions</button><a href="index.html">Back to all tests</a></div>';
  $('see').onclick=()=>{S.i=0;show()};
}
start().catch(e=>{console.error(e);$('app').innerHTML='<p>This test could not be loaded. Check that the data folder is fully uploaded, then refresh.</p>'});
