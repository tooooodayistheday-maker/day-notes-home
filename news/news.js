(()=>{
'use strict';
const $=s=>document.querySelector(s), tabs=[...document.querySelectorAll('[data-cat]')];
const active=c=>tabs.forEach(t=>t.dataset.cat===c?t.setAttribute('aria-current','page'):t.removeAttribute('aria-current'));
const form=$('form'), input=form.elements.q;
// Each issue has an independent clock. Only boards in the viewport run.
const beats = {taiwan:'台灣熱搜',world:'國際大小事',tech:'科技熱搜',money:'金融熱搜'};
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const pad = n => String(n).padStart(2,'0');
const clocks = new Map();
const visibility = new IntersectionObserver(entries => {
 for(const entry of entries) clocks.get(entry.target)?.visible(entry.isIntersecting);
});
function retime(){ for(const clock of clocks.values()) clock.schedule() }
document.addEventListener('visibilitychange',retime);
motion.addEventListener('change',retime);
window.addEventListener('pageshow',retime);
function release(container){
 for(const [board,clock] of clocks) if(container.contains(board)){
   visibility.unobserve(board);clock.stop();clocks.delete(board);
 }
 container.replaceChildren();
}
// Measure all leaves in the same grid cell. A long headline cannot move the next board.
function plate(kind,lines){
 const slot=el('span',null,'plate '+kind);
 for(const line of lines){
   const sizer=el('span',line,'leaf size');
   sizer.setAttribute('aria-hidden','true');slot.append(sizer);
 }
 const face=el('span',null,'leaf face');
 slot.append(face);
 let clear;
 const update=(value,animate)=>{
   clearTimeout(clear);
   slot.querySelectorAll('.overlay').forEach(n=>n.remove());
   const old=face.textContent;
   face.textContent=value;
   if(!animate||value===old)return;
   for(const [text,name] of [[old,'under'],[old,'fold'],[value,'unfold']]){
     const overlay=el('span',text,'leaf overlay '+name);
     overlay.setAttribute('aria-hidden','true');slot.append(overlay);
   }
   clear=setTimeout(()=>slot.querySelectorAll('.overlay').forEach(n=>n.remove()),920);
 };
 update.slot=slot;return update;
}
function makeBoard(r,{large=false,detail=false,match=null,order=0}={}){
 const host=el('article',null,'item '+r.cat+(large?' feature':''));
 const total=r.items.length, fixed=match!==null||total===1;
 host.setAttribute('aria-label',beats[r.cat]+' '+r.date+' '+r.time);
 const head=el('div',null,'rail');
 const badge=el('strong',beats[r.cat],'badge');
 const stamp=el('time',r.date+'　'+r.time);
 stamp.dateTime=r.date+'T'+r.time+':00+08:00';
 const meter=el('span',null,'meter');
 const controls=el('div',null,'switches');
 controls.append(meter);
 function button(symbol,desc,step){
   const b=el('button',symbol);
   b.type='button';b.setAttribute('aria-label',desc);b.title=desc;
   b.onclick=()=>move(cursor+step,true);controls.append(b);
 }
 if(!fixed){button('‹','上一則',-1);button('›','下一則',1)}
 head.append(badge,stamp,controls);
 const link=el(detail?'div':'a',null,'display');
 const text=el('div',null,'plates');
 const slides=fixed?[r.items[match??0]]:r.items;
 const title=plate('headline',slides.map(v=>v[0]));
 const copy=plate('summary',slides.map(v=>v[1]));
 text.append(title.slot,copy.slot);
 link.append(text);
 if(large){
   const art=el('span',null,'art');
   const img=el('img');img.alt='';img.src=r.cat+'.svg';
   art.append(img);link.append(art);
 }
 const foot=el('div',null,'rail-foot');
 const stops=el('span',null,'segments');
 stops.setAttribute('aria-hidden','true');
 for(let i=0;i<total;i++)stops.append(el('i'));
 foot.append(stops);
 const status=el('span',null,'sr');
 status.setAttribute('role','status');
 host.append(head,link,foot,status);
 const interval=(large?16000:11000)+(order%4)*1300;
 let cursor=match??0,hover=false,visible=false,timer;
 const stop=()=>clearTimeout(timer);
 function schedule(){
   stop();
   if(!fixed&&visible&&!motion.matches&&!document.hidden&&!hover&&!host.matches(':focus-within'))
     timer=setTimeout(()=>move(cursor+1,false),interval);
 }
 function move(n,manual=false,animate=true){
   cursor=(n+total)%total;
   const [label,body]=r.items[cursor];
   const flip=animate&&!motion.matches;
   title(label,flip);copy(body,flip);
   meter.textContent=pad(cursor+1)+' / '+pad(total);
   Array.from(stops.children).forEach((s,i)=>s.classList.toggle('current',i===cursor));
   const hash='#n'+(cursor+1);
   if(detail){
     if(manual)history.replaceState(null,'',hash);
     for(const row of document.querySelectorAll('.stories section'))
       row.classList.toggle('selected',row.id===hash.slice(1));
   }else{
     link.href=r.key+'.html'+hash;
     link.setAttribute('aria-label','閱讀第 '+(cursor+1)+' 則，'+label);
   }
   if(manual)status.textContent=meter.textContent+'，'+label;
   schedule();
 }
 if(detail){
   const all=el('a','整期閱讀 ↓');
   all.href='#stories';foot.append(all);
   function locate(){
     const n=Number(location.hash.match(/^#n(\d+)$/)?.[1]);
     if(n>0&&n<=total)move(n-1,false,false);
   }
   locate();window.addEventListener('hashchange',locate);
 }else{
   const read=el('span','閱讀這則 ↗');
   foot.append(read);
   link.append(foot);
 }
 if(!fixed){
   clocks.set(host,{stop,schedule,visible(v){visible=v;if(!v)hover=false;schedule()}});
   visibility.observe(host);
   host.onpointermove=e=>{if(e.pointerType==='mouse'&&!hover){hover=true;schedule()}};
   host.onpointerleave=()=>{hover=false;schedule()};
   host.onfocusin=stop;host.onfocusout=()=>queueMicrotask(schedule);
   host.onkeydown=e=>{
     if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
       e.preventDefault();move(cursor+(e.key==='ArrowRight'?1:-1),true);
     }
   };
 }
 move(cursor,false,false);
 return host;
}
function issueBoard(cat){
 const stories=document.querySelector('.stories');
 if(!stories)return;
 const items=Array.from(stories.querySelectorAll('section'),row=>
   [row.querySelector('h2').textContent,row.querySelector('p').textContent]);
 const {date,time}=document.querySelector('.issue').dataset;
 const reader=document.querySelector('#reader');
 reader.append(makeBoard({cat,date,time,items},{large:true,detail:true}));
 document.querySelector('.issue').classList.add('ready');
}

if(document.body.dataset.section){active(document.body.dataset.section);issueBoard(document.body.dataset.section);return;}
if(!$('#feed'))return;
const feed=$('#feed'),heading=$('#heading'),more=$('#more'),reset=$('#reset'),date=$('#day');
const cats=Object.fromEntries(tabs.map(t=>[t.dataset.cat,t.textContent]));
const normalize=s=>s.normalize('NFKC').toLowerCase().replaceAll('臺','台').replace(/\s/g,'');
let library,selection,limit=8,query,seq=0,delay;
function load(){
  if(!library)library=fetch('archive.json?v='+document.body.dataset.version).then(r=>{
    if(!r.ok)throw Error('archive');return r.json()
  }).then(rows=>{
    date.min=rows.at(-1).date;date.max=rows[0].date;
    for(const r of rows)r.search=r.items.map(([title,body])=>normalize(title+' '+body));
    return rows;
  }).catch(e=>{library=null;throw e});
  return library
}
function el(tag,text,cls){
 const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e
}
function card([r,i],order){
 return makeBoard(r,{match:i,order});
}
function show(start){
 if(!start)release(feed);
 feed.append(...selection.slice(start,limit).map(card));
 more.hidden=selection.length<=limit;
 if(start)feed.children[start]?.querySelector("a")?.focus({preventScroll:true});
 if(!selection.length){
   const empty=el('div',null,'empty');
   empty.append(el('h3','找不到符合的內容'),el('p','試試其他關鍵字、換個日期，或清除篩選查看全部。'));
   feed.append(empty)
 }
}
async function refresh(){
 clearTimeout(delay);
 const n=++seq,p=new URLSearchParams(location.search);
 const c=tabs.some(t=>t.dataset.cat===p.get('c'))?p.get('c'):'';
 input.value=(p.get('q')||'').trim().slice(0,80);date.value=p.get('d')||'';
 query=input.value;const d=date.value;
 const filtered=!!(c||d||query);
 active(c);reset.hidden=!filtered;$('#top').hidden=filtered;
 limit=Math.min(20000,Math.max(8,Number(p.get('n'))||8));
 release($('#reader'));
 selection=null;
 if(filtered){heading.textContent='查找中…';release(feed);more.hidden=true;}
 try{
   const rows=await load();if(n!==seq)return;
   const terms=query.split(/\s+/).map(normalize).filter(Boolean);
   selection=[];
   for(const r of rows){
    if((c&&c!==r.cat)||(d&&d!==r.date))continue;
    if(terms.length)r.search.forEach((txt,i)=>{if(terms.every(t=>txt.includes(t)))selection.push([r,i])});
    else selection.push([r,null]);
   }
   heading.textContent=filtered?[d,cats[c],query?'「'+query+'」':'',selection.length+(terms.length?' 則':' 期')].filter(Boolean).join(' · '):'最新各期';
   if(c&&!terms.length&&selection.length){
     const [latest]=selection.shift();
     $('#reader').append(makeBoard(latest,{large:true}));
     heading.textContent=selection.length?'更多'+cats[c]+'專題':'本期專題';
     if(!selection.length){
       const a=el('a','閱讀本期全部 '+latest.items.length+' 則 →','more');
       a.href=latest.key+'.html';feed.append(a);return;
     }
   }
   show(0);
 }catch(e){
   if(n!==seq)return;
   heading.textContent='暫時無法讀取索引';
   const a=el('a','開啟歷期目錄 →','more');a.href='archive.html';feed.prepend(a);
   more.hidden=true;
 }
}
function update(c,replace=false){
 const p=new URLSearchParams(location.search);
 for(const [k,v] of Object.entries({d:date.value,q:input.value.trim(),c:c??p.get('c'),n:''}))v?p.set(k,v):p.delete(k);
 const target=location.pathname+(p.size?'?'+p:'');
 if(target!==location.pathname+location.search)history[replace?'replaceState':'pushState']({},'',target);
 refresh()
}
for(const tab of tabs)tab.onclick=e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();update(tab.dataset.cat)};
form.onsubmit=e=>{e.preventDefault();update()};
input.oninput=()=>{clearTimeout(delay);delay=setTimeout(()=>{if(!input.matches(':focus')||!/\s$/.test(input.value))update(undefined,true)},300)};
date.onchange=()=>update();
reset.onclick=()=>{date.value='';input.value='';update('');input.focus()};
more.onclick=async()=>{
 if(!selection)await refresh();if(!selection)return;
 const start=limit;limit+=12;
 const p=new URLSearchParams(location.search);p.set('n',limit);history.replaceState({},'','?'+p);
 show(start)
};
addEventListener('popstate',refresh);
if(location.search)refresh();
else{
 active('');
 [...feed.querySelectorAll('[data-items]')].forEach((node,order)=>{
   const [date,time]=node.querySelector('time').textContent.split('　');
   const key=node.querySelector('a').getAttribute('href').split('.')[0];
   node.replaceWith(makeBoard({cat:node.dataset.catKey,date,time,key,items:JSON.parse(node.dataset.items)},{order}));
 });
 date.onfocus=()=>load().catch(()=>{});
 input.onfocus=()=>load().catch(()=>{});
}
})();
