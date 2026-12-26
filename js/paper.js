// Independent practice. Scale scores by three until display. Quarter penalties are exact binary fractions.
function paperGrade(q, value) {
  if (!value) return 0;
  const right = q.type === 'NAT'
    ? /^-?(?:\d+\.?\d*|\.\d+)$/.test(value) && Math.abs(Number(value)-Number(q.key)) <= q.tolerance + 1e-10
    : value === q.key;
  return right ? 3*q.marks : q.type === 'MCQ' && q.penalty!==0 ? -3*(q.penalty ?? q.marks/(q.divisor || 3)) : 0;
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
  function showContext(parent,q){
    if(!q.context)return;
    const context=el(parent,'div');
    context.className='paper-context';
    for(const line of q.context.split('\n')){
      if(!line.includes('|')){
        if(line.trim())el(context,'p',line);
        continue;
      }
      const table=context.querySelector('table') || el(context,'table');
      const header=table.rows.length===0;
      const row=table.insertRow();
      line.split('|').forEach((v,i)=>{
        const cell=el(row,header||!i?'th':'td',v.trim());
        if(header||!i)cell.scope=header?'col':'row';
      });
    }
  }
  function leavePaper(){
    if (ended) return;
    if (!confirm(state.waiting ? 'Return to tests? Reopen this paper in the same tab to start Paper II.' :
        'Save and return to tests? The timer keeps running. Reopen this paper in this tab to resume.')) return;
    if (!state.waiting) {
      if (Date.now() >= state.end) return finish();
      account();
    }
    if (!persist()) return;
    clearInterval(timer);
    ended=true;
    room.close();
  }
  function persist(){
    try { sessionStorage.setItem(key,JSON.stringify(state)); return true; }
    catch { room.querySelector('[role=status]').textContent='Storage unavailable. Keep this page open.'; }
  }
  function account(){
    const now=Math.min(Date.now(),state.end,windowAt(last).until);
    state.time[state.at]+=Math.max(0,now-last);
    last=Date.now();
  }
  function windowAt(now){
    if(pattern.paperBreak){
      const first=state.paper===2?pattern.paperBreak:0;
      return {first,limit:first+pattern.paperBreak,until:state.end};
    }
    if(pattern.sessions){
      let until=state.end-pattern.minutes*60000, first=0;
      for(const session of pattern.sessions){
        const minutes=pattern.minutes===pattern.scribeMinutes?session.scribeMinutes:session.minutes;
        until+=minutes*60000;
        const limit=first+session.questions;
        if(now<until || limit===rows.length)return {first,limit,until,session};
        first=limit;
      }
    }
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
    if(ended || state?.waiting)return;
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
  // A detached panel survives question changes, never submission or a new attempt.
  let calculator;
  function makeCalculator(){
    const panel=document.createElement('details');
    panel.className='practice-calc';
    el(panel,'summary','Practice calculator');
    el(panel,'small','Operations run left to right. Trigonometry uses degrees. C clears all.');
    const display=el(panel,'div','0');
    display.setAttribute('role','region');
    display.setAttribute('aria-label','Calculator result');
    display.setAttribute('aria-live','polite');
    const grid=el(panel,'div');
    let entry='0', left=null, op='', fresh=true;
    const unary={
      '√':Math.sqrt,'x²':x=>x*x,'1/x':x=>1/x,'±':x=>-x,
      sin:x=>Math.sin(x*Math.PI/180),cos:x=>Math.cos(x*Math.PI/180),
      ln:Math.log,log:Math.log10
    };
    const binary={'+':(a,b)=>a+b,'−':(a,b)=>a-b,'×':(a,b)=>a*b,'÷':(a,b)=>a/b,'xʸ':Math.pow};
    function press(k){
      if(k==='C'){
        entry='0';left=null;op='';fresh=true;
      }else if(entry==='Error')return;
      else if('0123456789.'.includes(k)){
        if(fresh)entry='0';
        fresh=false;
        if(k==='.'&&!entry.includes('.'))entry+='.';
        else if(k!=='.'&&entry.length<16)entry=entry==='0'?k:entry+k;
      }else if(k==='π'||unary[k]){
        entry=String(k==='π'?Math.PI:unary[k](Number(entry)));
        fresh=true;
        if(op)pending=false;
      }else{
        if(op&&!pending)entry=String(binary[op](left,Number(entry)));
        op=k==='='?'':k;
        left=op?Number(entry):null;
        fresh=true;
        pending=!!op;
      }
      if(!fresh)pending=false;
      if(!Number.isFinite(Number(entry))){entry='Error';op='';left=null;}
      const formatted=fresh&&entry!=='Error'?String(Number(Number(entry).toPrecision(13))):entry;
      display.textContent=op?left+' '+op+(pending?'':' '+formatted):formatted;
    }
    let pending=false;
    for(const key of ['C','π','√','x²','xʸ','sin','cos','ln','log','1/x','7','8','9','÷','±','4','5','6','×','−','1','2','3','+','=','0','.']){
      el(grid,'button',key,()=>press(key)).type='button';
    }
    return panel;
  }
  function show(i){
    if(ended || state?.waiting)return;
    if(Date.now()>=state.end)return finish();
    const {first,limit,session}=windowAt(Date.now());
    if(i<first || i>=limit)i=first;
    account();
    state.at=i;
    persist();
    const q=rows[i];
    room.replaceChildren();
    el(room,'button','← Save & return to tests',leavePaper);
    el(room,'time');
    el(room,'strong',(title)+(session?' · '+session.name:pattern.sectionMinutes?' · section clock':'')+' · '+q.section+' · '+(i+1)+' / '+rows.length);
    el(room,'p','').setAttribute('role','status');
    if(calculator)room.append(calculator);
    const tabs=el(room,'div');
    for(const name of new Set(rows.map(x=>x.section))){
      const index=rows.findIndex(x=>x.section===name);
      el(tabs,'button',name,()=>show(index)).disabled=index<first || index>=limit;
    }
    const penalty=q.penalty ?? (q.divisor && q.divisor!==3?(q.marks/q.divisor).toFixed(2):q.marks+'/3');
    el(room,'p',q.type+' · +'+q.marks+(q.type==='MCQ' && penalty!==0?' · −'+penalty+' for an error':' · no penalty')+
       (q.type==='MSQ'?' · select all correct choices, no partial credit':''));
    showContext(room,q);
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
    if(pattern.paperBreak && state.paper===1){
      el(tools,'button','Submit Paper I',()=>{
        if(confirm('Lock Paper I and proceed to the break?'))finish();
      });
    }else if(session && limit<rows.length)el(tools,'p','Both sessions are mandatory. Session II opens automatically when this clock expires. Session I then locks.');
    else if(limit<rows.length)el(tools,'p','Next section opens automatically when this timer expires. Submit ends the entire paper.');
    if((!session && !pattern.paperBreak) || limit===rows.length)el(tools,'button','Submit',()=>{
      if(confirm('Submit '+state.answers.filter(Boolean).length+' answers and end this paper?'))finish();
    });
    el(room,'output');
    el(room,'nav').setAttribute('aria-label','Question palette');
    palette();tick();room.scrollTop=0;prompt.focus({preventScroll:true});
  }
  function intermission(){
    clearInterval(timer);
    state.waiting=true;
    room.replaceChildren();
    el(room,'button','← Save & return to tests',leavePaper);
    el(room,'h2','Paper I locked');
    el(room,'p','Paper II is mandatory. Its '+pattern.minutes/2+' minutes begin when you start. Keep this tab open.');
    el(room,'p','').setAttribute('role','status');
    el(room,'button','Start Paper II',()=>{
      last=Date.now();
      Object.assign(state,{paper:2,waiting:false,at:pattern.paperBreak,end:last+pattern.minutes*30000});
      timer=setInterval(tick,250);
      show(state.at);
    }).focus();
    persist();
  }
  function finish(){
    if(ended || state?.waiting)return;
    if(pattern.paperBreak && state.paper===1){
      account();
      return intermission();
    }
    ended=true;
    clearInterval(timer);
    account();
    try{sessionStorage.removeItem(key);}catch{}
    const scores=rows.map((q,i)=>paperGrade(q,state.answers[i]));
    const total=items=>items.reduce((a,b)=>a+b,0);
    room.replaceChildren();
    el(room,'h2',(title)+' practice · '+(total(scores)/3).toFixed(2)+' / '+pattern.marks);
    if(pattern.paperBreak){
      for(const [name,start] of [['I',0],['II',pattern.paperBreak]])
        el(room,'p','Paper '+name+' · '+(total(scores.slice(start,start+pattern.paperBreak))/3).toFixed(2)+' / 120');
    }
    el(room,'button','Return to tests',()=>room.close());
    for(const group of isGate?['GA','Engineering mathematics',code]:pattern.sections.map(x=>x.name)){
      const ids=rows.map((q,i)=>(!isGate?q.section:q.math?'Engineering mathematics':q.section==='GA'?'GA':code)===group?i:-1).filter(i=>i>=0);
      el(room,'p',group+' · '+(total(ids.map(i=>scores[i]))/3).toFixed(2)+' / '+total(ids.map(i=>rows[i].marks))+
        ' · '+Math.round(total(ids.map(i=>state.time[i]))/1000)+' s on page');
    }
    if(code==='SSC_MTS'){
      const first=total(scores.slice(0,40))/3, second=total(scores.slice(40))/3;
      el(room,'p','Session I · '+first+' / 120 · qualifying. Session II · '+second+' / 150 · raw practice only.');
      el(room,'p','Minimum marks in each session · UR 30%, OBC/EWS 25%, others 20%. SSC evaluates Session II only after qualification in Session I. Merit uses normalised Session II scores alone. The combined practice total is for feedback only.');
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
      showContext(d,q);
      el(d,'p',q.en);
      q.options.forEach((v,j)=>el(d,'p','ABCDE'[j]+' · '+v));
      el(d,'p','Your response · '+(state.answers[i]||'Blank')+' / Key · '+q.key);
      if(q.difficulty)el(d,'p',q.difficulty+' · '+q.review);
      el(d,'p',q.explanation);
    });
    room.scrollTop=0;
  }
  room.oncancel=e=>{if(!ended){e.preventDefault();leavePaper();}};
  addEventListener('pagehide',()=>{if(!ended){account();persist();}});
  for(const start of document.querySelectorAll('#fullPaper button[id^=begin]')){
  const subject=start.dataset.exam || start.dataset.stream || start.id.slice(5);
  const number=start.dataset.paper || '01';
  start.onclick=async()=>{
    if(!ended || document.querySelector("#fullPaper button:disabled"))return;
    code=subject;
    isGate=!start.dataset.exam;
    const version=isGate && code==='CS' ? (Number(number)>=7 ? 'v10' : 'v4') : ['RRB_NTPC','KERALA_AE'].includes(code)?'v2':'v1';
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
      if(p.sectionMinutes && p.scribeMinutes &&
         (!Number.isFinite(p.scribeSectionMinutes) || p.scribeSectionMinutes<=0 ||
          p.scribeSectionMinutes*p.sections.length!==p.scribeMinutes))throw Error('Invalid extended section schedule');
      if(code==='SSC_MTS'){
        if(p.sectionMinutes || p.minutes!==90 || p.scribeMinutes!==120 ||
           p.sessions?.length!==2 || p.sessions.some((s,i)=>s.questions!==[40,50][i] ||
           s.minutes!==45 || s.scribeMinutes!==60 || s.penalty!==i) ||
           p.sections.map(x=>x.questions).join(',')!=='20,20,25,25' || p.value!==3)
          throw Error('Invalid MTS sessions');
      }else if(p.sessions)throw Error('Unexpected sessions');
      if(code==='APPSC_GROUP_1' && (p.paperBreak!==120 || p.minutes!==240 ||
        p.scribeMinutes!==320 || p.questions!==240 || p.divisor!==3 ||
        p.sections.map(x=>x.questions).join(',')!=='30,30,30,30,60,30,30'))throw Error('Invalid screening rules');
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
        rows.forEach((q,i)=>{
          q.divisor=p.divisor;
          if(p.sessions){
            if(q.penalty!==p.sessions[i<40?0:1].penalty)throw Error('Invalid session penalty');
          }else delete q.penalty;
        });
      }
      let saved;
      try{saved=JSON.parse(sessionStorage.getItem(key));}catch{}
      last=Date.now();
      // An incompatible attempt must not silently award a penalty or extend the clock.
      const validAnswer=(a,i)=>{
        if(typeof a!=='string')return false;
        if(!a)return true;
        const q=rows[i];
        if(q.type==='NAT')return a.length<=30 && /^-?(?:\d+\.?\d*|\.\d+)$/.test(a);
        if(q.type==='MCQ' && a.length!==1)return false;
        return [...a].every((c,j)=>'ABCDE'.slice(0,q.options.length).includes(c) && (!j || a[j-1]<c));
      };
      const timing=start.previousElementSibling?.querySelector('select');
      const duration=p.scribeMinutes && timing?.value===String(p.scribeMinutes) ? p.scribeMinutes : p.minutes;
      const valid=saved && Number.isInteger(saved.at) && rows[saved.at] && Number.isFinite(saved.end) && saved.end>0 && saved.end<=last+(saved.duration===p.scribeMinutes && p.scribeMinutes || p.minutes)*60000
        && ['answers','flags','time'].every(k=>Array.isArray(saved[k]) && saved[k].length===rows.length)
        && saved.answers.every(validAnswer) && saved.flags.every(f=>typeof f==='boolean')
        && saved.time.every(t=>Number.isFinite(t) && t>=0);
      const validPaper=!p.paperBreak || (valid && [1,2].includes(saved.paper)
        && [p.minutes,p.scribeMinutes].includes(saved.duration)
        && saved.end<=last+saved.duration*30000
        && (saved.paper===1 ? saved.at<120 && !saved.answers.slice(120).some(Boolean)
          : saved.at>=120 && !saved.waiting));
      state=valid && validPaper
        ?saved:{duration,paper:1,end:last+duration*(p.paperBreak?30000:60000),at:0,answers:rows.map(()=>''),flags:rows.map(()=>false),time:rows.map(()=>0)};
      // Reconcile only revised questions. Retain the original deadline and all other responses.
      const revisedCS=isGate && code==='CS' && Number(number)>=8;
      const updated=rows.flatMap((q,i)=>q.revision===2?[i]:[]);
      if(revisedCS || updated.length || Array.isArray(state.revisedSlots)){
        const revisions=revisedCS
          ? [16,60].filter(i=>!['Bit operations','SQL joins'].includes(rows[i].topic))
          : updated;
        const previous=Array.isArray(state.revisedSlots)?state.revisedSlots:[];
        const changed=rows.map((_,i)=>i).filter(i=>previous.includes(i)!==revisions.includes(i));
        const affected=changed.filter(i=>state.answers[i] || state.flags[i] || state.time[i]);
        if(affected.length){
          const ids=affected.map(i=>i+1).join(', ');
          if(!confirm('Questions '+ids+' changed since this session was saved. Continue with these questions unanswered and marked for review? Other answers and the original deadline will stay unchanged. Cancel to keep the saved session as it is.'))return;
          try{
            sessionStorage.setItem(key+'.before-revision',JSON.stringify(state));
          }catch{
            document.querySelector('#paperNotice').textContent='Unable to back up this attempt. Free browser storage before resuming.';
            return;
          }
          for(const i of affected){
            state.answers[i]='';
            state.flags[i]=true;
            state.time[i]=0;
          }
        }
        state.revisedSlots=revisions;
        last=Date.now();
      }
      if(p.scribeMinutes && state.duration===p.scribeMinutes){
        pattern={...p,minutes:p.scribeMinutes,sectionMinutes:p.scribeSectionMinutes ?? p.sectionMinutes};
        title+=' · Extended time';
      }
      if(timing)timing.value=String(pattern.minutes);
      calculator=isGate||pattern.calculator==="Virtual calculator"?makeCalculator():null;
      ended=false;
      room.showModal();
      if(pattern.paperBreak && state.waiting)return intermission();
      timer=setInterval(tick,250);
      show(state.at);
    }catch{
      clearInterval(timer);ended=true;room.close();
      document.querySelector('#paperNotice').textContent='Paper unavailable. Check the connection and try again.';
    }finally{start.disabled=false;}
  };
  }
})();
