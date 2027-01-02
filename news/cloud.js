(() => {
  'use strict';
  const dialog = document.querySelector('#cloud');
  if (!dialog || !dialog.showModal) return;
  const issues = JSON.parse(dialog.dataset.issues);
  const field = dialog.querySelector('.cloud-field'), tip = dialog.querySelector('#cloud-tip');
  const open = document.querySelector('#cloud-open'), close = dialog.querySelector('#cloud-close');
  const names = {world:'國際',money:'金融',tech:'科技',taiwan:'台灣'};
  const make = (tag,text,cls) => {
    const el = document.createElement(tag);
    el.textContent = text;
    if (cls) el.className=cls;
    return el;
  };
  // Keep compound names intact when the browser's word dictionary splits them.
  const phrases = ('人工智慧 AI晶片 半導體 台積電 輝達 聯準會 新台幣 殖利率 台股 美股 油價 關稅 央行 比特幣 加密貨幣 新台幣 美元 金價 資安 駭客 個資外洩 核融合 網攻 '+
    '加薩 以軍 美軍 伊朗 巴勒斯坦 無人機 電子設備 二手交易 玫瑰碗 龍捲風 智慧服飾 輪椅 芭蕾舞 飛鏢 錦標賽 漢弗萊斯 利特勒 生技 氣候變遷 太空站 地震 停火 川普 歐盟 '+
    '元旦 跨年夜 機車事故 台北小巨蛋 交通事故 健保費 演唱會 補助 大聯盟 職棒 世界盃 奧運 烏克蘭 俄羅斯 北韓 南韓 日本 美國 中國 英國 印度').split(' ');
  const discard = new Set(('今天 今年 明年 昨天 最新 目前 未來 昨日 近日 近期 今日 首度 宣布 表態 目擊者 提供 關注 回應 提醒 可能 發生 仍然 指出 將於 進行 升高 進入 受到 威脅 面臨 過去 再度 首次 引發 認為 結果 更新 公布 一名 二十 台灣熱搜 再次 正式 傳出 影響 遭到 成為 出現 有望 其中 以及 強調 相關 一起 多起 只能 之前 暫時 上路 今年 飆升 涉及 甚至 史上 多名 預計 全球 世界 來到 美國時間 報導 傳聞 說明 原因 熱絡 僅供 多國 目前 之後 這次 可能 計畫').split(' '));
  const segmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter('zh-TW',{granularity:'word'}) : null;
  const records=[], freq = new Map();
  const cats = new Set();
  for (const {key,cat,date,time,items} of issues) {
    cats.add(cat);
    items.forEach(([title,summary],i) => {
      const terms = new Set();
      for (const word of phrases) if (title.includes(word)) terms.add(word);
      for (const word of title.match(/[a-zA-Z][\w.+-]{1,14}/g)||[]) terms.add(word);
      if (segmenter) for (const {segment:w,isWordLike} of segmenter.segment(title)) {
        if (isWordLike && /^[\p{Script=Han}]{2,7}$/u.test(w) && !discard.has(w) &&
            ![...terms].some(t=>t.includes(w))) terms.add(w);
      }
      if (!terms.size) terms.add(title.split(/[｜：，。\s]/)[0].slice(0,8)||title.slice(0,6));
      for (const word of terms) freq.set(word,1+(freq.get(word)||0));
      records.push({href:key+'.html#n'+(i+1),title,summary,cat,date,time,terms:[...terms]});
    });
  }
  dialog.querySelector('.cloud-date span').textContent=records.length+' 則新聞';
  const legend=dialog.querySelector('.key-colors');
  for(const c of cats) legend.append(make('span',names[c],c));
  // Give each story a turn before adding more words from one headline.
  const score = w=> Math.min(w.length,5) + (phrases.includes(w)?3:0) + (freq.get(w)-1)*3;
  for(const r of records) r.terms.sort((a,b)=>score(b)-score(a));
  const words=[],used=new Set();
  for(let pass=0;pass<4;pass++) for(const r of records) {
    const word=r.terms.find(w=>!used.has(w.toLowerCase()));
    if(!word) continue;
    used.add(word.toLowerCase());
    words.push({word,r,pass});
  }
  let active;
  function hide(){
    if(active)active.removeAttribute('aria-describedby');
    tip.hidden=true;active=null;
  }
  function show(a,r){
    hide();active=a;
    tip.replaceChildren(make('small',names[r.cat]+'　'+r.date+'　'+r.time,r.cat),make('strong',r.title),make('p',r.summary));
    tip.hidden=false;
    a.setAttribute('aria-describedby',tip.id);
    const rect=a.getBoundingClientRect(), w=tip.offsetWidth, h=tip.offsetHeight;
    tip.style.left=Math.max(10,Math.min(innerWidth-w-10,rect.left+(rect.width-w)/2))+'px';
    tip.style.top=(rect.bottom+12+h<innerHeight?rect.bottom+10:Math.max(8,rect.top-h-10))+'px';
  }
  let previous='';
  function layout(){
    if (!dialog.open) return;
    const w=field.clientWidth,h=field.clientHeight;
    if(!w || !h || previous===w+'x'+h)return;
    previous=w+'x'+h;hide();field.replaceChildren();
    const boxes=[], narrow=w<620, gap=narrow?6:10;
    const base=Math.min(narrow?44:88,Math.sqrt(w*h/Math.max(16,words.length))*.59);
    const fragment=document.createDocumentFragment();
    for(const [i,{word,r,pass}] of words.entries()){
      const a=make('a',word,'cloud-term '+r.cat);
      a.href=r.href;
      a.setAttribute('aria-label',word+'，'+r.title);
      a.style.setProperty('--order',Math.min(i,18));
      const size=Math.max(narrow?16:19,Math.round(Math.min(w*.82/word.length,
        base*(i===0?1.18:i<4?.94:pass===0?.61+(i%4)*.092:.46+(i%5)*.065))));
      a.style.fontSize=size+'px';
      if(i===0)a.classList.add('lead');
      field.append(a);
      const width=a.offsetWidth,height=a.offsetHeight;
      let fit=false;
      for(let k=0;k<1800;k++){
        const theta=k*2.39996323+i*.73,rad=Math.sqrt(k/1800)*.685;
        const x=Math.round(w*(.5+Math.cos(theta)*rad)-width/2);
        const y=Math.round(h*(.5+Math.sin(theta)*rad)-height/2);
        if(x<0||y<0||x+width>w||y+height>h)continue;
        if(boxes.some(b=>x<b.right+gap&&x+width>b.x-gap&&y<b.bottom+gap&&y+height>b.y-gap))continue;
        boxes.push({x,y,right:x+width,bottom:y+height});
        a.style.left=x+'px';a.style.top=y+'px';fit=true;break;
      }
      if(!fit){a.remove();continue}
      a.onpointerenter=e=>{if(e.pointerType==='mouse')show(a,r)};
      a.onpointerleave=hide;
      a.onfocus=()=>{if(a.matches(':focus-visible'))show(a,r)};
      a.onblur=hide;
      fragment.append(a);
    }
    field.append(fragment);
  }
  const expand=()=>{
    dialog.showModal();document.documentElement.classList.add('cloud-up');
    open.hidden=true;previous='';layout();
  };
  open.onclick=expand;
  close.onclick=()=>dialog.close();
  dialog.onclose=()=>{
    document.documentElement.classList.remove('cloud-up');hide();open.hidden=false;open.focus({preventScroll:true});
  };
  new ResizeObserver(layout).observe(field);
  document.fonts.ready.then(()=>{previous='';layout()});
  const params=new URLSearchParams(location.search);
  if(!location.hash && !['q','d','c','n'].some(key=>params.get(key))) expand();
  else open.hidden=false;
})();
