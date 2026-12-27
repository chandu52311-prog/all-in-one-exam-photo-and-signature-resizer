(() => {
  const pass = document.getElementById('studentPass');
  if (pass.hidden) return;
  const dismiss = () => {
    const restoreFocus = pass.contains(document.activeElement);
    pass.hidden = true;
    document.removeEventListener('keydown', onKey);
    if (restoreFocus) document.getElementById('resume').focus({ preventScroll: true });
  };
  function onKey(event) {
    if (event.key === 'Escape' && !document.querySelector('.navmenu[open]')) dismiss();
  }
  pass.querySelector('.pass-close').addEventListener('click', dismiss);
  pass.querySelector('.pass-start').addEventListener('click', dismiss);
  document.addEventListener('keydown', onKey);
})();

(() => {
  const answers = document.querySelector('.answers');
  const feedback = document.getElementById('feedback');
  const tips = [
    'Try again. Together they finish half the task in the first hour.',
    'Correct! Two hours at half a task per hour completes the job.',
    'Try again. Working together should take less than three hours.'
  ];
  [...answers.children].forEach((button, index) => {
    button.setAttribute('aria-pressed', 'false');
    button.addEventListener('click', () => {
      for (const choice of answers.children) choice.setAttribute('aria-pressed', String(choice === button));
      feedback.textContent = tips[index];
    });
  });
  answers.hidden = false;
})();

(() => {
  const flight = document.getElementById('flight');
  // Reveal the lower scene independently of the original work-rates question.
  const world = document.getElementById('challengeWorld');
  if ('IntersectionObserver' in window) {
    const entryObserver = new IntersectionObserver(([entry], observer) => {
      if (!entry.isIntersecting) return;
      world.classList.add('entered');
      observer.disconnect();
    }, {rootMargin:'0px 0px -6% 0px'});
    entryObserver.observe(world.querySelector('.world'));
    world.classList.add('reveal-ready');
  }
  const solved = new Set();
  // Each entry contains a prompt, the correct choice, distractors and a worked hint.
  const games = [
    ['Multiplication','tables',[
      ['17 × 14','238','228','248','Multiply 17 by 10 and by 4, then add 170 and 68.'],
      ['25 × 36','900','850','950','A quarter of 36 is 9. Multiply by 100 to get 900.'],
      ['19 × 21','399','401','419','Use (20 − 1)(20 + 1) = 400 − 1.']]],
    ['Squares','squares',[
      ['35²','1225','1255','1155','Multiply 3 by the next integer, 4, then append 25.'],
      ['49²','2401','2499','2301','Square 50 − 1 to get 2500 − 100 + 1.'],
      ['28² − 22²','300','36','250','Multiply the difference, 6, by the sum, 50.']]],
    ['Square & cube roots','roots',[
      ['√625 + ∛125','30','25','35','The square root is 25 and the cube root is 5.'],
      ['√(81 × 16)','36','48','18','Multiply the positive square roots 9 and 4.'],
      ['∛1728 − √49','5','7','9','Twelve cubed is 1728. Subtract 7 from 12.']]],
    ['Cubes','cubes',[
      ['12³','1728','1440','1331','Multiply 144 by 12 to get 1440 + 288.'],
      ['5³ + 4³','189','729','169','Cube separately and add 125 and 64.'],
      ['20³ ÷ 10³','8','2','4','Cube the ratio 20/10 to get 2³.']]],
    ['Mental maths','bodmas',[
      ['15% of 360','54','45','60','Add 10% (36) and 5% (18).'],
      ['72 ÷ (3 × 4) + 5','11','17','101','The bracket gives 12. Divide 72 by 12, then add 5.'],
      ['₹800 less 12.5%','₹700','₹720','₹680','12.5% is one eighth. Subtract ₹100 from ₹800.']]],
    ['English vocabulary','english',[
      ['Opposite of “scarce”','Abundant','Rare','Costly','Scarce means in short supply. Abundant means plentiful.'],
      ['Closest to “concise”','Brief','Vague','Complex','Concise writing conveys its point in few words.'],
      ['Choose the correct spelling','Separate','Seperate','Separete','Remember the middle letters of separate are p-a-r.']]]
  ];
  function stars(parent,count) {
    const layer=document.createElement('div');
    layer.className='night-sky';
    layer.setAttribute('aria-hidden','true');
    for(let i=0;i<count;i++){
      const star=document.createElement('i');
      star.style.cssText='left:'+((i*73+7)%99)+'%;top:'+((i*37+4)%97)+'%;animation-delay:-'+(i%11)*.6+'s';
      layer.append(star);
    }
    parent.prepend(layer);
  }
  stars(document.querySelector('.opening'), 35);
  stars(world,155);
  const cards=[];
  for(const [index,[name,id,questions]] of games.entries()){
    const card=document.createElement('article');
    card.className='station';
    card.innerHTML=`
      <div class="island" aria-hidden="true"></div>
      <div class="challenge-card">
        <div class="station-title"></div>
        <h3 tabindex="-1"></h3>
        <div class="picks"></div>
        <p role="status"></p>
        <div class="flight-links">
          <button type="button">New question ↻</button>
          <a>Play full round ↗</a>
        </div>
      </div>`;
    const island = card.querySelector('.island');
    island.style.backgroundPosition = (index % 3) * 50 + '% ' + Math.floor(index / 3) * 100 + '%';
    const title=card.querySelector('.station-title');
    const heading=card.querySelector('h3');
    const picks=card.querySelector('.picks');
    const note=card.querySelector('p');
    card.querySelector('a').href='/iq.html?game='+id;
    let step=0;
    function render(){
      const [question,right,b,c,hint]=questions[step];
      title.textContent='0'+(index+1)+' / '+name;
      heading.textContent=question;
      note.textContent='';
      picks.replaceChildren();
      const choices=[right,b,c];
      const offset=(index+step+1)%3;
      for(let i=0;i<3;i++){
        const button=document.createElement('button');
        button.type='button';
        button.textContent=choices[(i+offset)%3];
        button.onclick=()=>{
          if(button.textContent===right){
            solved.add(id);
            card.classList.add('solved');
            note.textContent='Correct. '+hint;
            button.dataset.result='right';
            document.getElementById('flightProgress').textContent=solved.size+' of '+games.length+' skills solved';
            if (solved.size === games.length) {
              const landing = world.querySelector('.landing');
              landing.classList.add('complete');
              landing.querySelector('h2').textContent = 'You lit up all six islands!';
            }
            for(const option of picks.children)option.disabled=true;
          }else{
            button.dataset.result='wrong';
            button.disabled=true;
            note.textContent='Try again. Choose one of the other answers.';
          }
        };
        picks.append(button);
      }
    }
    card.querySelector('.flight-links button').onclick=()=>{
      step=(step+1)%questions.length;
      render();
      heading.focus({preventScroll:true});
    };
    render();
    flight.append(card);
    cards.push(card);
  }
  // Native vertical scroll stays in control on phones and keyboards.
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries)entry.target.classList.toggle('in-view',entry.isIntersecting);
  });
  cards.forEach(card=>observer.observe(card));
})();
