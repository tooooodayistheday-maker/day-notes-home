(() => {
  'use strict';
  const board = document.querySelector('.board');
  if (!board) return;
  const rows = Array.from(board.querySelectorAll('.train'),link => ({
    link, titles:JSON.parse(link.dataset.titles), href:link.getAttribute('href').split('#')[0],
    text:link.querySelector('.subject'), tiles:link.querySelector('.tiles')
  }));
  const pages = Math.max(...rows.map(row => row.titles.length));
  const controls = board.querySelector('.transport');
  const [previous,toggle,next] = controls.querySelectorAll('button');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const interval = 9000;
  let current = 0, paused = false, inView = false, columns = 0;
  let timer, cleanup, hovering = false;
  const pad = n => String(n).padStart(2,'0');
  const segmenter = typeof Intl.Segmenter === 'function'
    ? new Intl.Segmenter('zh-Hant',{granularity:'grapheme'}) : null;
  const chars = text => segmenter
    ? Array.from(segmenter.segment(text),x=>x.segment) : Array.from(text);

  function layout(text) {
    const cells = chars(text);
    // Avoid starting a new line with a punctuation mark.
    for (let i=columns;i<cells.length;i+=columns) {
      if (/^[，、。？！：；」）》…]/.test(cells[i])) cells.splice(i-1,0,'');
    }
    return cells;
  }
  function half(c,low,turning=false) {
    const part = document.createElement('span');
    part.className = 'half'+(low?' low':'')+(turning?' turn':'');
    part.dataset.char = c;
    return part;
  }
  function display(row,before,after,lag) {
    const cells = after.map((c,i) => {
      const cell = document.createElement('span');
      cell.className = 'flap';
      cell.append(half(c,false),half(c,true));
      if (lag!==null && before[i]!==c) {
        // Keep the old lower leaf in place until the reverse side lands on it.
        cell.style.setProperty('--lag',(lag+i*16)+'ms');
        cell.children[1].dataset.char = before[i];
        cell.append(half(before[i],false,true),half(c,true,true));
      }
      return cell;
    });
    row.tiles.replaceChildren(...cells);
  }
  function settle() {
    clearTimeout(cleanup);
    for (const leaf of board.querySelectorAll('.turn.low'))
      leaf.parentNode.children[1].dataset.char = leaf.dataset.char;
    board.querySelectorAll('.turn').forEach(el => el.remove());
  }
  function render(index,animate) {
    settle();
    rows.forEach((row,i) => {
      const item = index % row.titles.length;
      display(row,row.layouts[current%row.titles.length],row.layouts[item],animate?i*125:null);
      row.text.textContent = row.titles[item];
      row.link.setAttribute('href',row.href+'#n'+(item+1));
    });
    current = index;
    board.querySelector('.position').textContent = pad(index+1)+' / '+pad(pages);
    if (animate) cleanup = setTimeout(settle, 550+rows.length*125+16*Math.max(...rows.map(r=>r.layouts[0].length)));
  }
  function resize() {
    const width = rows[0].tiles.parentElement.getBoundingClientRect().width;
    if (!width) return;
    const count = Math.max(10,Math.min(26,Math.floor(width/(width<430?23:26))));
    if (count===columns) return;
    columns = count;
    for (const row of rows) {
      row.layouts = row.titles.map(layout);
      const size = Math.max(...row.layouts.map(line=>Math.ceil(line.length/columns))) * columns;
      for (const line of row.layouts) while (line.length<size) line.push('');
    }
    board.style.setProperty('--cols',columns);
    render(current,false);
    board.classList.add('enhanced');
  }
  function schedule() {
    clearTimeout(timer);
    if (inView && !document.hidden && !motion.matches && !paused && !hovering &&
        !document.activeElement?.closest('.train') && pages>1 && board.getClientRects().length)
      timer = setTimeout(()=>move(1,false),interval);
  }
  function move(delta,manual=true) {
    if (!columns || !board.getClientRects().length) return;
    render((current+delta+pages)%pages,!motion.matches);
    if (manual) board.querySelector('.board-status').textContent = '新聞時刻表，第 '+(current+1)+' 頁，共 '+pages+' 頁';
    schedule();
  }
  function syncControls() {
    controls.hidden = pages<2;
    toggle.hidden = motion.matches;
    toggle.title = paused?'繼續輪播':'暫停輪播';
    toggle.setAttribute('aria-label',toggle.title);
    toggle.classList.toggle('paused',paused);
    toggle.querySelector('path').setAttribute('d',paused?'M6 4v16l13-8Z':'M8 5v14m8-14v14');
    schedule();
  }
  previous.onclick = ()=>move(-1);
  next.onclick = ()=>move(1);
  toggle.onclick = ()=>{ paused=!paused;syncControls(); };
  board.addEventListener('keydown',e=>{
    if (e.key==='ArrowRight'||e.key==='ArrowLeft') {
      e.preventDefault();
      move(e.key==='ArrowRight'?1:-1);
    }
  });
  const tracks = board.querySelector('.timetable');
  tracks.onpointermove = e=>{
    if (e.pointerType==='mouse' && !hovering) {hovering=true;schedule();}
  };
  tracks.onpointerleave = ()=>{hovering=false;schedule();};
  tracks.onfocusin = schedule;
  tracks.onfocusout = schedule;
  motion.addEventListener('change',()=>{settle();syncControls();});
  document.addEventListener('visibilitychange',schedule);
  window.addEventListener('pageshow',schedule);
  resize();
  syncControls();
  new ResizeObserver(resize).observe(rows[0].tiles.parentElement);
  new IntersectionObserver(([entry])=>{
    inView=entry.isIntersecting;
    if (!inView) {hovering=false;settle();}
    schedule();
  }).observe(board);
})();
