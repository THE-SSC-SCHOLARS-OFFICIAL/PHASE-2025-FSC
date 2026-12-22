const I=HUB_INDEX, type=$('type'), sub=$('sub'), ch=$('ch');
const uniq=a=>[...new Set(a)];
const fill=(el,opts,v)=>{el.innerHTML=opts.map(([a,b])=>`<option value="${a}">${b}</option>`).join('');if(opts.some(o=>o[0]===v))el.value=v;el.hidden=!opts.length};
function options(){
  const t=type.value, s=sub.value, c=ch.value;
  if(t==='chap'){
    fill(sub,uniq(I.chap.map(e=>e.sub)).map(x=>[x,NAMES[x]||x]),s);
    const L=I.chap.filter(e=>e.sub===sub.value);
    fill(ch,uniq(L.map(e=>e.ch)).map(x=>{const a=L.filter(e=>e.ch===x);return[x,`${x} (${a.filter(e=>get('att_'+e.id)).length}/${a.length} done)`]}),c);
  }else{
    const lv=[['','All levels'],['matriculation','Matriculation'],['higher_secondary','Higher Secondary'],['graduation','Graduation']];
    if(t==='sec'){fill(sub,I.t1[0].k.map(x=>[x,NAMES[x]]),s);fill(ch,lv,c)}else{fill(sub,lv,s);ch.hidden=true}
  }
}
function rows(){
  const t=type.value;
  if(t==='chap')return I.chap.filter(e=>e.sub===sub.value&&e.ch===ch.value).map(e=>({e,key:e.id,title:(e.st?e.st+': ':'')+'Part '+e.part,n:e.n,s:e.s}));
  const k=t==='sec'?sub.value:'', lv=t==='sec'?ch.value:sub.value;
  return I.t1.filter(e=>!lv||e.lvl===lv).map(e=>k?{e,key:e.id+'_'+k,k,title:e.t+', '+NAMES[k],n:null,s:null}:{e,key:e.id,title:e.t,n:e.n,s:e.s});
}
function draw(list){
  set('sel',[type.value,sub.value,ch.value]);
  const f=$('show').value;
  $('list').innerHTML=(list||rows()).map(r=>{
    const run=get('run_'+r.key), att=get('att_'+r.key,[]), st=run?'run':att.length?'done':'new';
    if(f&&f!==st)return'';
    const url=`test.html?id=${r.e.id}${r.k?'&k='+r.k:''}`, last=att[att.length-1];
    return `<div class="row"><div><b>${r.title}</b><small>${r.n?r.n+' Q, '+mins(r.s)+'. ':''}${run?'In progress':last?`Scored ${last.score} / ${last.max}`:'Not attempted'}</small></div><span>${att.length?`<select onchange="if(this.value)open('${url}&attempt='+this.value);this.value=''"><option value="">Attempts (${att.length})</option>${att.map((a,i)=>`<option value="${i}">${i+1}: ${a.score}/${a.max}</option>`).join('')}</select>`:''}<a class="btn" target="_blank" href="${url}">${run?'Resume':att.length?'Start new':'Start'}</a></span></div>`}).join('')||'<p>No tests match this filter. Change the Show filter.</p>';
  $('sv').textContent=`Saved (${get('saved_v2',[]).length})`;
}
const refresh=()=>{options();draw()};
[type,sub,ch].forEach(x=>x.onchange=()=>{$('q').value='';refresh()});$('show').onchange=()=>draw();
$('q').oninput=()=>{const w=$('q').value.toLowerCase().split(/\s+/).filter(Boolean);if(!w.length)return draw();
  const all=[...I.t1,...I.chap].map(e=>({e,key:e.id,title:e.ch?`${e.ch}${e.st?', '+e.st:''}, Part ${e.part}`:e.t,n:e.n,s:e.s}));
  draw(all.filter(r=>w.every(x=>r.title.toLowerCase().includes(x))).slice(0,40))};
$('bk').onclick=()=>{const o={};Object.keys(localStorage).filter(k=>k.startsWith(P)).forEach(k=>o[k]=localStorage[k]);const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(o)]));a.download='phasehub-backup.json';a.click()};
$('rs').onclick=()=>{const i=document.createElement('input');i.type='file';i.onchange=async()=>{const o=JSON.parse(await i.files[0].text());for(const k in o)if(k.startsWith(P))localStorage[k]=o[k];location.reload()};i.click()};
$('stats').textContent=`${I.chap.length} chapter tests, ${I.t1.length} full mocks, ${I.t1.length*4} sectionals`;
const S=get('sel',[]);if(S[0])type.value=S[0];options();if(S[1])sub.value=S[1];options();if(S[2])ch.value=S[2];draw();
onfocus=onstorage=()=>{if(!$('q').value)refresh()};
