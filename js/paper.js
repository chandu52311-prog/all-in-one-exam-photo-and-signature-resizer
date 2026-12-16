// Independent practice. Scale scores by three until display. Quarter penalties are exact binary fractions.
function paperGrade(q, value) {
  if (!value) return 0;
  const right = q.type === 'NAT'
    ? /^-?(?:\d+\.?\d*|\.\d+)$/.test(value) && Math.abs(Number(value)-Number(q.key)) <= q.tolerance + 1e-10
    : value === q.key;
  return right ? 3*q.marks : q.type === 'MCQ' ? -3*q.marks/(q.divisor || 3) : 0;
}
if (typeof module !== 'undefined') module.exports = paperGrade;
else (() => {
  const room=document.querySelector('#paperRoom');
  let key,code,pattern,isGate,title;
  let rows, state, timer, last, ended=true;
  const el=(parent,tag,text,action)=>{
    const node=document.createElement(tag);
    if(text!==undefined) node.textContent=text;
    if(action) node.onclick=action;
    parent.append(node);
    return node;
  };
  function persist(){
    try { sessionStorage.setItem(key,JSON.stringify(state)); }
    catch { room.querySelector('[role=status]').textContent='Storage unavailable. Keep this page open.'; }
  }
  function account(){
    const now=Math.min(Date.now(),state.end,windowAt(last).until);
    state.time[state.at]+=Math.max(0,now-last);
    last=Date.now();
  }
  function windowAt(now){
    const durations=pattern.sectionMinutes;
    if(!durations)return {first:0,limit:rows.length,until:state.end};
    let until=state.end-pattern.minutes*60000, first=0;
    for(const [index,part] of pattern.sections.entries()){
      until+=(Array.isArray(durations)?durations[index]:durations)*60000;
      const limit=first+part.questions;
      if(now<until || limit===rows.length)return {first,limit,until};
      first=limit;
    }
  }
  function tick(){
    if(ended)return;
    const now=Date.now();
    if(now>=state.end)return finish();
    const {first,limit,until}=windowAt(now);
    if(state.at<first || state.at>=limit)return show(first);
    const left=Math.ceil((until-now)/1000);
    if(left<=0)return finish();
    room.querySelector('time').textContent=[Math.floor(left/3600),Math.floor(left/60)%60,left%60]
      .map(v=>String(v).padStart(2,'0')).join(':');
  }
  function palette(){
    const grid=room.querySelector('nav');
    grid.replaceChildren();
    const {first,limit}=windowAt(Date.now());
    rows.forEach((q,i)=>{
      const flag=state.flags[i], done=!!state.answers[i];
      const b=el(grid,'button',String(i+1)+(flag?' ★':done?' ✓':''),()=>show(i));
      b.setAttribute('aria-label','Question '+(i+1)+(done?', answered':', unanswered')+(flag?', marked':''));
      b.setAttribute('aria-current',String(i===state.at));
      b.disabled=i<first || i>=limit;
      if(done)b.className='answered';
    });
    room.querySelector('output').textContent=state.answers.filter(Boolean).length+' answered · '+state.flags.filter(Boolean).length+' marked';
  }
  function show(i){
    if(ended)return;
    if(Date.now()>=state.end)return finish();
    const {first,limit}=windowAt(Date.now());
    if(i<first || i>=limit)i=first;
    account();
    state.at=i;
    persist();
    const q=rows[i];
    room.replaceChildren();
    el(room,'time');
    el(room,'strong',(title)+(pattern.sectionMinutes?' · section clock':'')+' · '+q.section+' · '+(i+1)+' / '+rows.length);
    el(room,'p','').setAttribute('role','status');
    const tabs=el(room,'div');
    for(const name of new Set(rows.map(x=>x.section)))
      el(tabs,'button',name,()=>show(rows.findIndex(x=>x.section===name))).disabled=!!pattern.sectionMinutes && name!==q.section;
    const penalty=q.divisor && q.divisor!==3?(q.marks/q.divisor).toFixed(2):q.marks+'/3';
    el(room,'p',q.type+' · +'+q.marks+(q.type==='MCQ'?' · −'+penalty+' for an error':' · no penalty')+
       (q.type==='MSQ'?' · select all correct choices, no partial credit':''));
    const prompt=el(room,'h2',q.en);
    prompt.tabIndex=-1;
    function record(value){
      if(Date.now()>=state.end)return finish();
      if(windowAt(Date.now()).first!==first)return tick();
      state.answers[i]=value;
      account();persist();palette();
    }
    if(q.type==='NAT'){
      const label=el(room,'label','Numerical answer ');
      const input=el(label,'input');
      input.inputMode='text';
      input.value=state.answers[i];
      input.maxLength=30;
      input.oninput=()=>{
        const v=input.value.trim();
        const valid=!v || /^-?(?:\d+\.?\d*|\.\d+)$/.test(v);
        input.setAttribute('aria-invalid',String(!valid));
        room.querySelector('small').textContent=valid?'':'Invalid number. This response is blank until corrected.';
        record(valid?v:'');
      };
      el(label,'small');
    } else q.options.forEach((option,j)=>{
      const name='ABCDE'[j];
      const label=el(room,'label');
      const input=el(label,'input');
      input.type=q.type==='MCQ'?'radio':'checkbox';
      input.name='choice';
      input.value=name;
      input.checked=state.answers[i].includes(name);
      label.append(' '+name+' · '+option);
      input.onchange=()=>record([...room.querySelectorAll('input:checked')].map(x=>x.value).join(''));
    });
    const tools=el(room,'div');
    el(tools,'button','Previous',()=>show(i-1)).disabled=i===first;
    el(tools,'button','Clear',()=>{record('');show(i);});
    el(tools,'button',state.flags[i]?'Unmark':'Mark for review',()=>{
      state.flags[i]=!state.flags[i];show(i);
    });
    if(i<limit-1) el(tools,'button','Save and next',()=>show(i+1)).className='advance';
    if(limit<rows.length)el(tools,'p','Next section opens automatically when this timer expires. Submit ends the entire paper.');
    el(tools,'button','Submit',()=>{
      if(confirm('Submit '+state.answers.filter(Boolean).length+' answers and end this paper?'))finish();
    });
    el(room,'output');
    el(room,'nav').setAttribute('aria-label','Question palette');
    palette();tick();room.scrollTop=0;prompt.focus({preventScroll:true});
  }
  function finish(){
    if(ended)return;
    ended=true;
    clearInterval(timer);
    account();
    try{sessionStorage.removeItem(key);}catch{}
    const scores=rows.map((q,i)=>paperGrade(q,state.answers[i]));
    const total=items=>items.reduce((a,b)=>a+b,0);
    room.replaceChildren();
    el(room,'h2',(title)+' practice · '+(total(scores)/3).toFixed(2)+' / '+pattern.marks);
    el(room,'button','Return to tests',()=>room.close());
    for(const group of isGate?['GA','Engineering mathematics',code]:pattern.sections.map(x=>x.name)){
      const ids=rows.map((q,i)=>(!isGate?q.section:q.math?'Engineering mathematics':q.section==='GA'?'GA':code)===group?i:-1).filter(i=>i>=0);
      el(room,'p',group+' · '+(total(ids.map(i=>scores[i]))/3).toFixed(2)+' / '+total(ids.map(i=>rows[i].marks))+
        ' · '+Math.round(total(ids.map(i=>state.time[i]))/1000)+' s on page');
    }
    if(code==='UPSC')el(room,'p','GS II only · '+(total(scores)/3>=0.33*pattern.marks?'At or above':'Below')+' the 33% practice threshold. This does not predict selection.');
    const topics=new Map();
    rows.forEach((q,i)=>{
      const group=topics.get(q.topic) || {name:q.topic,correct:0,wrong:0,skipped:0,score:0,max:0,time:0};
      group[scores[i]>0?'correct':state.answers[i]?'wrong':'skipped']++;
      group.score+=scores[i]/3;
      group.max+=q.marks;
      group.time+=state.time[i];
      topics.set(q.topic,group);
    });
    const ranked=[...topics.values()].sort((a,b)=>b.wrong-a.wrong || b.skipped-a.skipped || a.name.localeCompare(b.name));
    const weak=new Set(ranked.filter(g=>g.wrong).map(g=>g.name));
    const correct=scores.filter(x=>x>0).length;
    const attempted=state.answers.filter(Boolean).length;
    const loss=-total(scores.filter(x=>x<0))/3;
    el(room,'p',window.recordResult(title,total(scores)/3,pattern.marks,
      correct,attempted-correct,rows.length,loss,[...weak]));
    if(weak.size)el(room,'p','Review incorrect answers first · '+[...weak].slice(0,4).join(', '));
    const skipped=ranked.filter(g=>g.skipped).sort((a,b)=>b.skipped-a.skipped);
    if(skipped.length)el(room,'p','Try unanswered questions in '+skipped.slice(0,4).map(g=>g.name).join(', ')+'.');
    const toggle=el(room,'button','Topic performance',()=>{
      breakdown.hidden=!breakdown.hidden;
      toggle.setAttribute('aria-expanded',String(!breakdown.hidden));
    });
    toggle.setAttribute('aria-expanded','false');
    toggle.setAttribute('aria-controls','topicStats');
    const breakdown=el(room,'section');
    breakdown.id='topicStats';
    breakdown.hidden=true;
    el(breakdown,'h3','Results by topic');
    const list=el(breakdown,'ul');
    for(const g of ranked){
      const n=g.correct+g.wrong;
      const accuracy=n?Math.round(100*g.correct/n)+'% on attempts':'No attempts';
      const item=el(list,'li');
      el(item,'strong',g.name);
      el(item,'p',g.score.toFixed(2)+' / '+g.max+' marks · '+g.correct+' correct · '+g.wrong+
        ' incorrect · '+g.skipped+' unanswered · '+accuracy+' · '+Math.round(g.time/1000)+' s on page');
    }
    rows.forEach((q,i)=>{
      const d=el(room,'details');
      el(d,'summary',(i+1)+' · '+q.topic+' · '+(scores[i]/3).toFixed(2)+' marks · '+Math.round(state.time[i]/1000)+' s');
      el(d,'p',q.en);
      q.options.forEach((v,j)=>el(d,'p','ABCDE'[j]+' · '+v));
      el(d,'p','Your response · '+(state.answers[i]||'Blank')+' / Key · '+q.key);
      if(q.difficulty)el(d,'p',q.difficulty+' · '+q.review);
      el(d,'p',q.explanation);
    });
    room.scrollTop=0;
  }
  room.oncancel=e=>{if(!ended)e.preventDefault();};
  addEventListener('pagehide',()=>{if(!ended){account();persist();}});
  for(const start of document.querySelectorAll('#fullPaper button[id^=begin]')){
  const subject=start.dataset.exam || start.dataset.stream || start.id.slice(5);
  const number=start.dataset.paper || '01';
  start.onclick=async()=>{
    if(!ended || document.querySelector("#fullPaper button:disabled"))return;
    code=subject;
    isGate=!start.dataset.exam;
    const version=isGate && code==='CS' ? (Number(number)>=7 ? 'v8' : 'v4') : ['RRB_NTPC','KERALA_AE'].includes(code)?'v2':'v1';
    key=(isGate?'er.gate.':'er.paper.')+code.toLowerCase()+'.'+number+'.'+version;
    start.disabled=true;
    try{
      const get=async url=>{const res=await fetch(url);if(!res.ok)throw Error();return res.json();};
      const reg=await get('/data/exam-patterns.json'), exam=reg.exams[start.dataset.exam || "GATE_"+code];
      const slug=(isGate?'gate-':'practice-')+code.toLowerCase()+'-'+number;
      const p=reg.patterns[exam.paperPatterns?.[slug] || exam.pattern];
      if(!p.enabled || !(exam.subjectPapers || exam.fullPapers).includes(slug))throw Error();
      if(p.sectionMinutes){
        const spans=Array.isArray(p.sectionMinutes)?p.sectionMinutes:p.sections.map(()=>p.sectionMinutes);
        if(spans.length!==p.sections.length || spans.some(t=>!Number.isFinite(t)||t<=0)
           || spans.reduce((a,b)=>a+b,0)!==p.minutes)throw Error('Invalid section schedule');
      }
      pattern=p;
      title=(isGate?'GATE '+code:pattern.stage)+(exam.subjectPapers?' · Set '+number:' · Paper '+number);
      rows=await get('/data/'+slug+'.json');
      if(rows.length!==p.questions || rows.reduce((a,q)=>a+q.marks,0)!==p.marks)throw Error();
      if(isGate){
        const totals=new Map();
        for(const [i,q] of rows.entries()){
          const section=i<10?'GA':code;
          if(q.section!==section || ![1,2].includes(q.marks) || !(q.type in p.types) ||
             !q.explanation || !q.key || (q.math && i<10))throw Error();
          totals.set(section,(totals.get(section)||0)+q.marks);
        }
        if(totals.get('GA')!==p.sections[0].marks ||
           rows.reduce((sum,q)=>sum+(q.math?q.marks:0),0)!==p.sections[1].mathMarksIncluded)throw Error();
      }else{
        const expected=p.sections.flatMap(s=>Array(s.questions).fill(s.name));
        if(rows.some((q,i)=>q.section!==expected[i] || q.marks!==p.value || q.type!=='MCQ'))throw Error();
        for(const q of rows)q.divisor=p.divisor;
      }
      let saved;
      try{saved=JSON.parse(sessionStorage.getItem(key));}catch{}
      last=Date.now();
      const valid=saved && Number.isInteger(saved.at) && rows[saved.at] && Number.isFinite(saved.end)
        && ['answers','flags','time'].every(k=>Array.isArray(saved[k]) && saved[k].length===rows.length)
        && saved.answers.every(a=>typeof a==='string') && saved.flags.every(f=>typeof f==='boolean')
        && saved.time.every(t=>Number.isFinite(t) && t>=0);
      state=valid
        ?saved:{end:last+p.minutes*60000,at:0,answers:rows.map(()=>''),flags:rows.map(()=>false),time:rows.map(()=>0)};
      ended=false;
      room.showModal();
      timer=setInterval(tick,250);
      show(state.at);
    }catch{
      clearInterval(timer);ended=true;room.close();
      document.querySelector('#paperNotice').textContent='Paper unavailable. Check the connection and try again.';
    }finally{start.disabled=false;}
  };
  }
})();
