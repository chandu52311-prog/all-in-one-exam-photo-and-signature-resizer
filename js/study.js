(() => {
  const key = 'er.study.v1';
  const $ = id => document.getElementById(id);
  let state = {};
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved && typeof saved === 'object' && !Array.isArray(saved)) state = saved;
  } catch {}
  const recent = () => Object.keys(state).filter(id => state[id]?.time)
    .sort((a,b) => state[b].time - state[a].time);
  if ($('resume')) {
    const last = recent().find(id => !state[id].done) || recent()[0];
    if (last) {
      $('resume').href = '/library.html#' + encodeURIComponent(last);
      $('resume').textContent = 'Continue learning →';
      const link = $('studyAgain');
      if (link) {
        const completed=Object.values(state).filter(entry=>entry?.done).length;
        const revisit=Object.values(state).filter(entry=>entry?.revision).length;
        $('lastLesson').textContent = 'On this browser you have opened '+recent().length+
          ' lessons, completed '+completed+' and marked '+revisit+' for revision.';
        link.href=$('resume').href;
        link.textContent='Continue your lesson →';
      }
    }
    return;
  }

  const list = $('lessons');
  if (window.matchMedia('(max-width: 660px)').matches) {
    for (const group of document.querySelectorAll('.chapter-groups details')) group.open = false;
  }
  const bank = $('studyBank');
  // Chapter pages serve the complete static text. Keep the saved reader offline-capable.
  if (bank) bank.replaceWith(bank.content);
  $('study-tools').hidden = false;
  let view = 'All lessons';
  const views = {'All lessons':null,'Reading history':'time',Bookmarks:'saved','Revision tracker':'revision','Completed':'done'};
  const fields = ['Exam','Branch','Subject','Chapter','Topic'];
  const selects = fields.map(name => {
    const label = document.createElement('label');
    label.textContent = name;
    const select = document.createElement('select');
    label.append(select);
    $('filters').append(label);
    select.onchange = () => {page=0;render(selects.indexOf(select)+1);};
    return select;
  });
  const entries = [];
  function save() {
    try { localStorage.setItem(key,JSON.stringify(state)); }
    catch { $('storageStatus').textContent = 'Storage unavailable. Changes last only until you leave.'; }
  }
  function button(parent, text, action) {
    const b = document.createElement('button');
    b.textContent = text;
    b.onclick = action;
    parent.append(b);
    return b;
  }
  for (const name of Object.keys(views)) button($('views'),name,() => {
    page=0; view = name;
    $('search').value = '';
    render(0);
  });
  function register(el) {
    const id = el.id;
    const topic = el.querySelector('h2').textContent;
    const path = [...el.dataset.path.split('|'),topic];
    const pathLine = document.createElement('p');
    pathLine.textContent = path.slice(0,4).join(' / ');
    el.prepend(pathLine);
    const detail = el.querySelector('details');
    const text = el.textContent.toLowerCase();
    // Keep the searchable text but attach the worked steps only on first open.
    const range = document.createRange();
    range.selectNodeContents(detail);
    range.setStartAfter(detail.querySelector('summary'));
    const body = range.extractContents();
    const reveal = () => { if (body.firstChild) detail.append(body); };
    detail.ontoggle = () => {
      if (detail.open) {
        reveal();
        (state[id] ||= {}).time = Date.now();
        save();
        if (view === 'Reading history') render();
        else updateCounts();
      }
    };
    const controls = document.createElement('div');
    controls.className = 'filters';
    el.append(controls);
    const toggles = {};
    for (const [field,label] of Object.entries({saved:'Bookmark',done:'Completed',revision:'Revise later'})) {
      toggles[field] = button(controls,label,() => {
        const row = state[id] ||= {};
        row[field] = !row[field];
        save();
        render();
      });
    }
    const link = document.createElement('a');
    link.href = '#' + id;
    link.textContent = 'Topic link';
    link.addEventListener('click', () => { if (location.hash === link.hash) jump(); });
    controls.append(link);
    const closeLesson = button(controls,'← Back to lessons',() => {
      detail.open = false;
      if (location.hash === link.hash) history.replaceState(null,'',location.pathname+location.search);
      const summary = detail.querySelector('summary');
      summary.focus({preventScroll:true});
      el.scrollIntoView({block:'start'});
    });
    closeLesson.className = 'close-lesson';
    entries.push({el,id,path,detail,toggles,reveal,searchText:text});
  }
  const pager = document.createElement('div');
  pager.className='buttons';
  list.after(pager);
  let page=0;
  const size=24;
  function render(reset = fields.length, target=null) {
    let pool = entries;
    selects.forEach((select,i) => {
      if (i >= reset) {
        select.replaceChildren(new Option('All',''));
        for (const v of new Set(pool.map(e => e.path[i]))) select.add(new Option(v,v));
      }
      if (select.value) pool = pool.filter(e=>e.path[i]===select.value);
    });
    const term = $('search').value.trim().toLowerCase();
    const matches = pool.filter(e => (!term || e.searchText.includes(term))
      && (!views[view] || state[e.id]?.[views[view]]));
    const order = view==='Reading history' ? [...entries].sort((a,b)=>(state[b.id]?.time||0)-(state[a.id]?.time||0)) : entries;
    if (order !== entries) matches.sort((a,b)=>state[b.id].time-state[a.id].time);
    order.forEach(({el},i)=>{ if (list.children[i]!==el) list.insertBefore(el,list.children[i]); });
    if(target) page=Math.max(0,Math.floor(matches.indexOf(target)/size));
    page=Math.min(page,Math.max(0,Math.ceil(matches.length/size)-1));
    // Apply only the final page. Never reveal hundreds of off-page articles during navigation.
    const visible = new Set(matches.slice(page*size,(page+1)*size));
    for (const entry of entries) {
      const {el,id,toggles} = entry;
      const hidden = !visible.has(entry);
      if (el.hidden !== hidden) el.hidden = hidden;
      if (!hidden) for (const field in toggles) {
        const pressed = String(!!state[id]?.[field]);
        if (toggles[field].getAttribute('aria-pressed') !== pressed) toggles[field].setAttribute('aria-pressed',pressed);
      }
    }
    pager.replaceChildren();
    if(matches.length>size) {
      const move=delta=>{ page+=delta; render(); $('listTitle').tabIndex=-1; $('listTitle').focus(); };
      button(pager,'Previous',()=>move(-1)).disabled=!page;
      pager.append('Page '+(page+1)+' of '+Math.ceil(matches.length/size));
      button(pager,'Next',()=>move(1)).disabled=(page+1)*size>=matches.length;
    }
    updateCounts();
    $('listTitle').textContent = view;
    $('noResults').hidden = entries.some(e=>!e.el.hidden);
    for (const b of $('views').children) b.setAttribute('aria-pressed',String(b.textContent===view));
  }
  function updateCounts() {
    $('progress').textContent = 'Study progress · '+entries.filter(e=>state[e.id]?.done).length+' of '+entries.length+' completed';
    $('history').textContent = entries.filter(e=>state[e.id]?.time).length+' opened · '+entries.filter(e=>state[e.id]?.revision).length+' marked for revision';
  }
  function jump() {
    const match = entries.find(e=>'#'+e.id===location.hash);
    if (!match) {
      if (location.hash==='#study-plan') $('study-plan').open=true;
      return;
    }
    view='All lessons';
    $('search').value='';
    render(selects.some(select => select.value) ? 0 : fields.length,match);
    match.reveal();
    match.detail.open=true;
    match.el.scrollIntoView();
  }
  $('search').oninput=()=>{page=0;render();};
  $('resetLessons').onclick=()=>{
    page=0;
    view='All lessons';
    $('search').value='';
    render(0);
    $('search').focus();
  };
  $('clearStudy').onclick=()=>{
    if (!confirm('Clear all library bookmarks, history and revision marks on this device?')) return;
    state={};
    for(const e of entries) e.detail.open=false;
    save();
    render();
  };
  for (const el of list.children) register(el);
  render(0);
  jump();
  addEventListener('hashchange',jump);
  // Back-forward cache can restore a page with a stale filtered view.
  addEventListener('pageshow',event=>{ if(event.persisted) jump(); });
})();
