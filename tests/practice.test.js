const test = require('node:test');
const assert = require('node:assert/strict');
const registry = require('../data/exam-patterns.json');
const grade = require('../js/paper.js');
const plans = {
  RRB_GROUP_D: [90,0,[25,25,30,20],1,3],
  RRB_TECHNICIAN: [90,0,[10,15,20,20,35],1,3],
  SSC_GD: [60,0,[20,20,20,20],2,8],
  BANKING_IBPS_RRB_PO: [45,[25,20],[40,40],1,4],
  SSC_CGL: [60,15,[25,25,25,25],2,4],
  BANKING_IBPS_CLERK: [60,20,[30,35,35],1,4],
  RRB_ALP: [60,0,[25,25,25],1,3],
  RRB_NTPC: [90,0,[40,30,30],1,3],
  UPSC: [120,0,[80],2.5,3],
  KERALA_AE: [90,0,[100],1,3],
  SUBJECT_APTITUDE:[45,0,[50],1,4],
  SUBJECT_ENGLISH:[40,0,[50],1,4],
  SUBJECT_GK:[35,0,[50],1,4],
  SUBJECT_MATHS:[60,0,[50],2,4],
  SUBJECT_REASONING:[45,0,[50],1,4]
};
for (const [code,[minutes,sectionMinutes,counts,value,divisor]] of Object.entries(plans)) {
  const exam = registry.exams[code];
  for(const slug of (exam.subjectPapers || exam.fullPapers))test(slug+' section order, keys, penalties and totals',()=>{
    const pattern = registry.patterns[exam.paperPatterns?.[slug] || exam.pattern];
    const rows = require('../data/'+slug+'.json');
    if(code.startsWith('SUBJECT_')){
      assert.deepEqual(exam.fullPapers,[]);
      assert.equal(pattern.kind,'Subject practice');
      assert.deepEqual(['Standard','Hard','Advanced'].map(level=>rows.filter(q=>q.difficulty===level).length),[10,25,15]);
      assert.ok(rows.every(q=>q.review.includes('pending')));
    }
    assert.equal(pattern.minutes,minutes);
    assert.deepEqual(pattern.sectionMinutes,sectionMinutes);
    assert.equal(pattern.divisor,divisor);
    assert.equal(pattern.value,value);
    assert.equal(rows.length,pattern.questions);
    assert.deepEqual(pattern.sections.map(s=>s.questions),counts);
    assert.deepEqual(rows.map(q=>q.section),pattern.sections.flatMap(s=>Array(s.questions).fill(s.name)));
    assert.equal(pattern.marks,value*rows.length);
    assert.equal(new Set(rows.map(q=>q.explanation)).size,rows.length);
    for(const q of rows){
      assert.equal(q.type,'MCQ');
      assert.equal(q.marks,value);
      assert.equal(q.options.length,code.startsWith('BANKING')?5:4);
      assert.equal(new Set(q.options).size,q.options.length);
      assert.ok(q.explanation.length>=30 && q.en && q.topic);
      assert.ok(q.options['ABCDE'.indexOf(q.key)]);
      assert.equal(grade(q,''),0);
      q.options.forEach((option,i)=>{
        const letter='ABCDE'[i];
        assert.ok(option.trim());
        assert.equal(grade({...q,divisor},letter)/3,letter===q.key?value:-value/divisor);
      });
    }
  });
}
test('CSA XVI separate 2026 notice, response review and numerical derivations',()=>{
  const slug='practice-banking_ibps_clerk-02';
  const p=registry.patterns[registry.exams.BANKING_IBPS_CLERK.paperPatterns[slug]];
  assert.equal(p.cycle,2026);
  assert.match(p.source,/CSA_XVI-Final.pdf#page=17/);
  const rows=require('../data/'+slug+'.json');
  assert.equal(rows.map(q=>q.key).join(''),'BECACDAAEAAEBAABCCAEDADBDCDBDABBECCAACDBCBEDCEADBBAEADACADADEECDBCEDCDCEAAEDAEABBECCCBCCDACBDADCCAAD');
  const answers=[936/18+14*6-37,.35*480-.18*350,'3/10',Math.sqrt(2025)+Math.cbrt(1728),
    Math.round(79.8*15.1/6.02/10)*10,111*2+1,59+25,((320/2-12)/2-12)/2,11+20+3,
    ((15+18)/3)**2,6-4,875/5*7,42+63/18,42/7*6+6,150*.9*.8-100,
    1260/(.08*2.5),Math.round((Math.sqrt(9680/8000)-1)*100),28/4*3-12,
    14700*24/168,15*12/10,20,210/(210/3.5+10),'42⅔ seconds',22*14*14/7,
    120*80*50*.75/1000,'33⅓%',150/120*100-100,480*.25*.6,(24+30+27)/3,
    140-(500*.74-252),'15/28',78*23-1789,Math.round(12600/.42),32500/(1.25*.8),'1:20 pm'];
  assert.equal(answers.length,35);
  answers.forEach((v,i)=>{
    const q=rows[30+i],opt=q.options['ABCDE'.indexOf(q.key)];
    if(typeof v==='number')assert.ok(Math.abs(parseFloat(opt.replace('₹',''))-v)<1e-8,q.id);
    else assert.equal(opt,v,q.id);
  });
});

test('ALP 01 computations match displayed choices',()=>{
 const rows=require('../data/practice-rrb_alp-01.json');
 const solve=(i)=>rows[i-1].options['ABCD'.indexOf(rows[i-1].key)];
 const {round,sqrt}=Math;
 const answers={
   1:Array.from({length:24},(_,i)=>5*(i+1)).find(n=>n%8===3&&n%12===3),
   2:(78-18)*2,3:round(60*(181+62/2)/(46+62)),4:20*8/2*.4*.75,
   5:(sqrt(9+8*779)-3)/4,6:100*(1-1.08/1.2),7:2/(1/10+1/15),8:8/(10/8-1),
   9:(12*26-81+18-34+43)/12,10:6*6*36-2*(18*12+18*6+12*6),11:2*5+5*6,12:88/5.5,
   15:4**3-3*4,16:9680/1.21*1.24,18:8*10/2,20:sqrt(169-25)+sqrt(169-144),
   24:12*15/(15-3),29:2*(90-12)-52-46,32:2+4+7+10+13,37:25-18+11-9+14-20+16,
   44:6*2,47:31-8-12,53:12**2*60/12,57:0,58:600/.5/240,59:90-25,73:50000*.01
 };
 for(const [i,value] of Object.entries(answers)){
   if(i==='57')assert.equal(solve(57),'It is unchanged.');
   else assert.ok(Math.abs(parseFloat(solve(i).replace(/[₹,]/g,''))-value)<1e-8,'ALP '+i);
 }
});

test('RRB Officer Scale I independent numerical checks',()=>{
  const rows=require('../data/practice-banking_ibps_rrb_po-01.json');
  const expected={
    3:2,9:Math.hypot(9+3,10-5),10:14+17-1+6,18:4*3*2/8,20:2,22:18-3*4-2,
    27:Array.from({length:36},(_,i)=>i+1).filter(n=>n%4)[19],35:[5,0,-4,5,0,-4,5].reduce((x,k)=>k?x+k:x*2,7),
    36:2**4-2**2,41:12*(1-3/12-3/36),42:1260/(1.5*.08)*.21,43:900/(4/9-5/12),
    44:8000*(1-.85*1.05),45:30*45-25*42-4*54,47:22000*540/(480+540+300),
    48:(24/2+12)/3*1.5,49:100*(1-.95/1.25),50:320*.15-180*.10,52:150/15,
    53:[1,2,3].reduce(x=>.75*x+12,160),56:600-18*28,57:3*6,58:54000/.72-54000,
    59:Math.sqrt(4320+36)-6,60:1+(1-1/6-1/8-1/12)/(1/8+1/12),
    61:600*.35-450*.28,62:(60*40000-50*43000)/10,63:320*14,
    64:(1620-22000*.06)/.03,65:3*900/15*6%900,
    66:Array.from({length:360},(_,i)=>i+1).filter(n=>360%n===0&&n%6===0&&n%12).length,
    67:6*5-3*2,68:Math.round(.498*602+Math.sqrt(1599)),70:3**2,
    72:2*720,73:(29**2+41**2)/2,74:20*12/10-15,75:(1980/1.1-30*48)/18,
    76:Array.from({length:6},(_,n)=>1000-n*120).reduce((a,b)=>a+b),77:100*(80/64-1)-16,
    79:15+4*Math.max(15,10)+10
  };
  for(const [i,x] of Object.entries(expected)){
    const q=rows[i-1],a=q.options['ABCDE'.indexOf(q.key)];
    assert.ok(Math.abs(parseFloat(a.replace(/[₹,]/g,''))-x)<1e-7,q.id);
  }
});

test('SSC GD 2026 raw marks, visual pattern and arithmetic cross-checks',()=>{
  const qs=require('../data/practice-ssc_gd-01.json');
  const response=i=>qs[i-1].options['ABCD'.indexOf(qs[i-1].key)];
  const word='GARDEN', chars=[...word].sort(), seq='ABBAABABBABA';
  const expected={
    12:[...seq].filter((x,i)=>x===seq[i+1]).length,
    14:8*6-6*4,18:Math.floor(50/12),19:chars.filter((x,i)=>x===word[i]).length,
    28:100*(126/120-1),
    41:Array.from({length:125},(_,i)=>String(i+1)).join('').length,42:7/(1-.5-1/3),
    43:50*(12/20+6/15),44:75*.4,45:8*(1-6*(1/8-1/12)),46:60*5/(24+6+30),
    47:35*16-32*15,48:7200-3*(8000-7200)/2,49:100*(15/12-1),50:1800/4,
    51:840/35-3,52:25*(28*22/7-4),53:720*480/3600,
    54:Array.from({length:9},(_,i)=>16+10*i).find(n=>n===4*(Math.floor(n/10)+6)),
    55:400-2*900/5,56:15000/(40*25),57:String(600**2).match(/0+$/)[0].length,
    58:2*(35+4*12)-(35+9*12),59:600*(1-360/400),60:25+3*(31-28)
  };
  for(const [i,x] of Object.entries(expected)){
    assert.ok(Math.abs(parseFloat(response(i).replace(/[₹,]/g,''))-x)<1e-8,'SSC GD '+i);
  }
});

test('Technician Grade I Signal calculation checks',()=>{
  const qs=require('../data/practice-rrb_technician-01.json');
  const expected={
    26:1.5*1024,42:12*8/8,45:1024*512/8192,47:4+6,48:13*54/2,49:42/Math.sqrt(.36),
    50:Math.hypot(6+2,-2-4),54:[2,4,9,5].reduce((s,x)=>s+(x-5)**2,0)/4,
    55:(2*2+2*2)/8,57:32/4,59:6+8+10,60:12*.6/.4,61:1+((9-5)/2)**2,
    63:3**2*8*3/4,65:Array.from({length:24},(_,i)=>3*(i+1)).find(n=>Number.isInteger(Math.sqrt(72/n))),
    66:.0036*1e6,67:540/(135-75),68:120*10*5/10/.75,71:100*(85-5)/(205-5),
    72:(6+2)*12/2,74:3/.25,75:18/(4+2)*2/3,79:40*3/2,80:2*300*.5*.5,
    81:.2*.4*Math.cos(Math.PI/3),83:4300/430,86:Math.ceil(Math.log2(25)),
    87:6*2000/4000,90:(10/.001-100)/1000,91:1000-5,92:.5*6*10/2,
    94:.24/.004,95:.001/2*1e6,97:(9-3*2)*15,98:1000/100,100:24*2*.25*.8
  };
  for(const [i,x] of Object.entries(expected)){
    const q=qs[i-1],a=q.options['ABCD'.indexOf(q.key)];
    assert.ok(Math.abs(parseFloat(a.replace(/,/g,''))-x)<1e-7,q.id+' '+a);
  }
});

test('Level 1 quantitative answers and reasoning constraints',()=>{
  const rows=require('../data/practice-rrb_group_d-01.json');
  const answer=i=>rows[i-1].options['ABCD'.indexOf(rows[i-1].key)];
  const nums=Array.from({length:1000},(_,i)=>i+1);
  const angles=[...Array(12).keys()].map(m=>new Date(Date.UTC(2021,m,13)).getUTCDay());
  let water=0,hours=0;
  while(water<18){water+=hours%2===0?3:-2;hours++;}
  const result={1:1/(1/60+1/30),4:.5,7:4*3+3*3+20,8:340*(1.8-1.3)/2,
    15:1e-3/1e-5,16:3+4+1+4,22:80000*(.01-.001),
    26:nums.filter(x=>x>400&&x<950&&[12,15,18].every(n=>x%n===5)).length,
    27:nums.find(x=>((x/3-12)+x)/2===x*5/8),28:(3600*1.25-50*48)/50,
    29:100*((900-240)/8/60-1),30:nums.find(x=>x/9-x/12===6),31:(10000*1.1-4000)*1.1,
    32:100*(15-10)/(15+10),34:(44**2*22)/(22**2*44),
    35:nums.find(n=>64*n+76*(n+14)===71*(2*n+14))*2+14,
    36:angles.filter(x=>x===5).length,37:240-(720-515),38:8*(9/6)**2,
    39:nums.filter(k=>k>3&&12%(k-3)===0).length,40:hours,
    42:nums.filter(n=>n<=500&&n%10===6&&Number.isInteger(Math.sqrt(n))).length,
    44:nums.map(n=>n*100).find(x=>16*(20000-x)+22*x===392000),
    45:2+2*2,46:Math.sqrt(.0081/.0009)+Math.sqrt(.0049),47:4*(4-3)/2,
    48:nums.find(d=>d-(66-2*d)===6),49:225/Math.max(...nums.filter(x=>[60,150,225].every(d=>d%x===0)))-3,
    50:48/(6-2*1.5)+9,52:64+6**2+1,57:2*(80-12)-48-35,63:17+8-5,68:48/6*3/4,
    71:2*((32-4)/7+1),73:['PANEL','PANIC','PANSY','PAPER','PANE'].sort().indexOf('PAPER')-1};
  for(const [i,v] of Object.entries(result)){
    const a=answer(i);
    const value=a==='R/2'?1/2:parseFloat(a.replace(/[₹,]/g,''));
    assert.ok(Math.abs(v-value)<1e-7,'Level 1 '+i+' '+a+' expected '+v);
  }
  function permutations(xs){
    return xs.length?[...xs].flatMap(c=>permutations(xs.replace(c,'')).map(p=>c+p)):[''];
  }
  assert.deepEqual(permutations('JKLMN').filter(p=>p.includes('KN')&&p.indexOf('M')-p.indexOf('J')===3&&![0,4].includes(p.indexOf('L'))),[]);
  assert.match(answer(51),/^No arrangement/);
  assert.deepEqual(permutations('1234').filter(([a,b,c,d])=>+a + +b===5 && +d===2*a && +c>+a),[answer(75)]);
  assert.deepEqual(permutations('ABC').filter(p=>p[0]==='C'&&p[1]!=='C'&&p[2]!=='B'),[answer(80).replaceAll(',','')]);
});

test('Railway draft rules stay separate from playable papers',()=>{
  for (const [code,group] of Object.entries({
    RRB_JE_CE:'Civil',RRB_JE_EE:'Electrical',RRB_JE_EC:'Electronics',RRB_JE_ME:'Mechanical',
    RRB_RPF_SI:'Graduation',RRB_RPF_CONSTABLE:'Matriculation'
  })){
    const exam=registry.exams[code], p=exam.draftPattern, je=code.startsWith('RRB_JE');
    assert.equal(p.enabled,false);
    assert.notEqual(p,registry.patterns[exam.pattern]);
    assert.equal(p.minutes,je?120:90);
    assert.equal(p.divisor,3);
    assert.equal(p.value,1);
    assert.deepEqual(p.sections.map(s=>s.questions),je?[15,15,10,10,100]:[35,35,50]);
    assert.equal(p.sections.reduce((sum,s)=>sum+s.marks,0),p.marks);
    assert.equal(p.questions,p.marks);
    if(je)assert.equal(p.sections.at(-1).name,group+' and Allied Engineering');
    else assert.equal(p.level,group);
  }
});
