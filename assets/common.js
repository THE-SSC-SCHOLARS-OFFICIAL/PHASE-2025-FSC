const P='phasehub_', VERSION=1;
const NAMES={MATH:'Maths',Math:'Maths',REASONING:'Reasoning',ENGLISH:'English',GK:'General Awareness',COMPUTER:'Computer'};
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(P+k))??d}catch(e){return d}};
const set=(k,v)=>{try{localStorage.setItem(P+k,JSON.stringify(v))}catch(e){}};
const $=id=>document.getElementById(id);
const mins=s=>Math.round(s/60)+' min';
