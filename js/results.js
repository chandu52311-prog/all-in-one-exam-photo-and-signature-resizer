(() => {
  const key = 'er.results.v1';
  const list = document.getElementById('attempts');
  const clear = document.getElementById('eraseAttempts');
  function read() {
    const items = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(items) ? items.filter(item => item && typeof item.title==='string').slice(0,30) : [];
  }
  function paint() {
    try {
      const items = read();
      list.replaceChildren();
      clear.disabled = !items.length;
      if (!items.length) list.textContent = 'No submitted attempts saved yet.';
      for (const item of items) {
        const li=document.createElement('li');
        li.textContent = [new Date(item.when).toLocaleString(),item.title,item.summary,item.review].filter(Boolean).join(' · ');
        list.append(li);
      }
    } catch { list.textContent='History unavailable in this browser.'; }
  }
  clear.onclick=()=>{
    if(!confirm('Clear submitted results on this device?')) return;
    try { localStorage.removeItem(key); paint(); }
    catch { list.textContent='Unable to clear history.'; }
  };
  window.recordResult = (title,score,max,correct,wrong,total,loss,topics=[])=>{
    const tried=correct+wrong;
    const accuracy=tried ? (100*correct/tried).toFixed(1)+'%' : 'No attempts';
    const summary=score.toFixed(2)+' / '+max+' · Correct '+correct+' · Incorrect '+wrong+
      ' · Unanswered '+(total-tried)+' · Penalty '+loss.toFixed(2)+' · Accuracy on attempts '+accuracy;
    const review=topics.length ? 'Revise '+topics.slice(0,4).join(', ') : '';
    try {
      localStorage.setItem(key,JSON.stringify([{when:Date.now(),title,summary,review},...read()].slice(0,30)));
      paint();
      return summary;
    } catch {return summary+' · Could not save history.';}
  };
  paint();
  const search=document.getElementById('paperSearch');
  const buttons=Array.from(document.querySelectorAll('#fullPaper button[id^=begin]'));
  const directory=document.getElementById('examDirectory');
  const reset=document.getElementById('resetPaperFilter');
  reset.onclick=()=>{
    directory.value='';
    search.value='';
    filterPapers();
    search.focus();
  };
  directory.onchange=()=>{search.value='';filterPapers();};
  search.oninput=()=>{directory.value='';filterPapers();};
  function filterPapers(){
    reset.hidden=!directory.value && !search.value;
    let count=0;
    const terms=search.value.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
    for(const button of buttons) {
      const stream=button.dataset.stream || button.id.slice(5);
      const name=button.dataset.exam || ('GATE '+stream+(stream==='CS'?' Computer Science Information Technology':''));
      const series=button.closest('.exam-series');
      const heading=series?.querySelector('h3')?.textContent || '';
      const label=[name.replaceAll('_',' '),heading,button.textContent,'paper',button.dataset.paper || '01'].join(' ');
      const words=label.toLowerCase().split(/[^a-z0-9]+/);
      button.hidden=(directory.value && directory.value!==(button.dataset.exam || 'GATE_'+stream)) || terms.some(term=>!words.some(word=>
        /^\d+$/.test(term) ? /^\d+$/.test(word) && Number(word)===Number(term) : word.startsWith(term)));
      if(button.dataset.exam && !series){
        button.previousElementSibling.hidden=button.hidden;
        button.previousElementSibling.previousElementSibling.hidden=button.hidden;
      }
      if(!button.hidden)count++;
    }
    for(const group of document.querySelectorAll('#fullPaper section')){
      group.hidden=!group.querySelector('button:not([hidden])');
    }
    const alternative=document.getElementById('examAlternative');
    const selected=directory.selectedOptions[0]?.dataset;
    alternative.hidden=count>0;
    if (!count) {
      const link=alternative.querySelector('a');
      link.href=selected?.lesson ? '/library.html#'+selected.lesson : '/library.html';
      link.textContent=selected?.lesson ? 'Study '+selected.topic+' in the library →' : 'Browse topics in the Study Library →';
    }
    document.getElementById('paperCount').textContent=!count && directory.value?'No full paper is available for this selection. Choose another exam or browse the separate short exercises below.':count===1?'1 timed paper found':count+' timed papers found';
  };
  search.oninput();
})();
