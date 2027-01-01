(()=>{
'use strict';
const $=s=>document.querySelector(s), tabs=[...document.querySelectorAll('[data-cat]')];
const active=c=>tabs.forEach(t=>t.dataset.cat===c?t.setAttribute('aria-current','page'):t.removeAttribute('aria-current'));
const form=$('form'), input=form.elements.q;
if(document.body.dataset.section){active(document.body.dataset.section);return;}
if(!$('#feed'))return;
const feed=$('#feed'),heading=$('#heading'),more=$('#more'),reset=$('#reset'),date=$('#day');
const cats=Object.fromEntries(tabs.map(t=>[t.dataset.cat,t.textContent]));
const normalize=s=>s.normalize('NFKC').toLowerCase().replaceAll('臺','台').replace(/\s/g,'');
let library,selection,limit=9,query,seq=0,delay;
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
function card([r,i]){
 const a=el('a',null,'item '+r.cat);
 a.href=r.key+'.html'+(i===null?'':'#n'+(i+1));
 const meta=el('div');meta.append(el('span',cats[r.cat],'tag'),el('time',r.date+'　'+r.time));
 const [title,body]=r.items[i??0];
 const summary=i===null?r.items.slice(1,4).map(t=>t[0]).join('、'):body;
 a.append(meta,el('h3',title),el('p',summary),el('b',i===null?'閱讀全期 '+r.items.length+' 則 →':'閱讀第 '+(i+1)+' 則 →'));
 return a;
}
function show(start){
 if(!start)feed.replaceChildren();
 feed.append(...selection.slice(start,limit).map(card));
 more.hidden=selection.length<=limit;
 if(start)feed.children[start]?.focus({preventScroll:true});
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
 limit=Math.min(20000,Math.max(9,Number(p.get('n'))||9));
 if(filtered){heading.textContent='查找中…';feed.replaceChildren();more.hidden=true;}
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
 date.onfocus=()=>load().catch(()=>{});
 input.onfocus=()=>load().catch(()=>{});
}
})();
