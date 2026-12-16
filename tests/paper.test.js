const test=require('node:test'), assert=require('node:assert/strict');
const grade=require('../js/paper.js');
for(const code of ['ce', 'ch', 'cs', 'ec', 'ee', 'in', 'me']){
const paper=require('../data/gate-'+code+'-01.json');
test('paper allocations, all keys and exact fractional penalties',()=>{
  assert.equal(paper.length,65);
  const sum=rows=>rows.reduce((a,q)=>a+q.marks,0);
  assert.equal(sum(paper),100);
  assert.equal(sum(paper.filter(q=>q.math)),13);
  const ga=paper.filter(q=>q.section==='GA');
  assert.equal(ga.length,10);assert.equal(sum(ga),15);
  for(const q of paper){
    assert.equal(grade(q,''),0);
    assert.equal(grade(q,q.key),3*q.marks);
    assert.equal(grade(q,'999999'),q.type==='MCQ'?-q.marks:0);
    if(q.type==='MSQ')assert.equal(grade(q,q.key[0]),0);
    if(q.type!=='NAT')assert.equal(new Set(q.options).size,4);
  }
});
test('independent calculations for numerical questions',()=>{
 const {sqrt,PI,log}=Math;
 const values=code==='ch'?[36,2400/80,3,1680/1.12/.8,12-2,18*2/3,8+108/12,1,12-5+2,4*9,14/2,20/3,3-2,4,sqrt(5),6/10,2,0,3*3,2*6,80000/8,.15*200,9,25-8,.4*80,4,1.1**2,18/.3,500-380/.95,40/.25-40,2/.08,8.314*.3*log(3),45/60,900*.25*.02/.003,4*(2.5**2-1),2,240/80,1/.004,1200*2100/3600,2e-9*50/.0005*1e3,30/.75,12/3,25+20,3/4,1.5/.25,75,2+1,2*(3+30/5),-8*log(.05),240000/30,2*2**.6,60/80*100]:code==='in'?[80000*.00075,14*3-1,231/12,4*3,200*5,54/18,5/sqrt(2),1/2,.7+.6-.42,3**2,20+25,2*sqrt(16),1/3,Math.exp(-1),16/250,1/1.25,3e8/600e-9/1e12,2e6*.00025,12/8+12/24,-90,1200/4,40*75/1000,12,.02*.5*1e3,-2-4,.5,36/1.2,16*9,2.4/.4,10*Math.exp(-2),12*1.5,36/10,.12/800*1e6,200/2,5*.002*250,sqrt(2500-625),45*2,80,1/17,Math.floor(635.5),5*12/20,32*16,8/log(4),2,2.5-.5,5-6-2,30/.6,30/.6,100/1000,16/4]:code==='cs'?[
   3**6-2**6,28-(4*5+4*3)/2,2**3-2,0,32-8-10,32/2,Math.trunc(-17/5),2**5,
   Math.log2(64),Math.log2(128),[5,9,4,7][2],1+1+1+2,
   [10,6,3,1].reduce((x,y)=>x-y,15),4*(2+36-18)-72,1/3,4/27,
   (20+Math.max(90,130+80,110+70))*(48+2),
   2**Math.floor(Math.log2(34*1024*8/(512+17+2))),
   (new Set([0,1023,1024,3071,3072].map(x=>x>>10)).size+1)*4,
   3+2,(6+18+8+9+13-18)/5,
   Array.from({length:10},(_,i)=>1000>>i).reduce((a,b)=>a+b),16*5,6+1+2+2,
   (31%7+3)%7,Math.floor(100/2)-Math.floor(99/2),(2**9+1)/3-13,2*3,3,3*4,
   2*1001*(1+Math.ceil(Math.log(1001/11)/Math.log(10))),1+1,200/20,8/2,
   100-30-15-15-5,Math.ceil(Math.log2(120)),2+Math.ceil((521-8-256)/256),5
 ]:code==='ce'?[450/90*3.6,360/6,11+8-1,3150/45,600-26*16,9,1210/1.1+1210/1.21,4+3,1-.35-.4,27-1,8/32,20/3,1.5+.5*2,4*5*2,8/15,14-3,162/360,55-23,1,104.2+1.8,150/75,0,.017/850*1e6,285-180,2**3,100/2,2*36000,30*5/3,16*4,60000*.0015/2,1000-500,.003*330/120,9-7,2*4,7*4,18*36/6,27/1.54,Math.cbrt(6.4),2**5,2,.045*4e6*.6/3600,8+23,120*86400/1728e4,450/150,200*(1-Math.exp(-1)),8*2.5,40+50,80*40,400/2500,450*1.002,-.24/4,5*10,4*8/2]:code==='me'?[24/4,45/5-8,24*.35/.2-24,12*3,114/.19,25+16-16,1,10/32,12/6,3/2,2.75,80/8,9+4+2,7.75-2.25**2,270/30,16/.5,2**4,500/50,12*1.2,45*2,350*1.02,1/8,300/10,9-8,30/6,7,36-12,200000*.00048,50+50,80-40,sqrt(200/2),40/80,5*400/2,15/2,1.2**4,6/.75,80-35+10,.3*200,100*(1-8**(-.4)),30/log(2),20+80/4,600*3/1000,64/16,Math.atan(.5)*180/PI,2**2,sqrt(90000),2+5+12,.98*.95,180/2.25]:code==='ec'?[7,36,41,72/16,24/2,240-140,4/5,6-3,-4,sqrt(9),9+1,4*2,.5,-3,.98/.02,8/16,3/sqrt(9),14/2,4,16+4+2,5+7-1,3,3-1,1/4,26*log(100),-.05*2000,6/6,.8*PI,16/25,100*5/50,24,-2-1,.4*log(10),55-.2*180/PI,150-256,1000/10,65536/4096,3*15/10,80*.25/4,sqrt(2*10**.6),2*40*4,.027+.001,2+4/10,50**2/100,900/377,.3/.06,1/.2]:[1,3000/375,100*(1.12*1.15-1),360/5,35-4-1,(17**2-13**2)/2,8/4,2+3+4,2+1/4,3-2*.5,4.5*2,3+4,3-1,1,1/25*100,90,1/Math.hypot(6,8),1200*.25,3/6,1/20,9.6**2/6,.006931/10000/log(2)*1e6,2000/200,6/12,120*3/4,4+9/2+16/2,.25+.125+.0625,.8/.04-.8,900*180/190,399.6*sqrt(3),100*sqrt(180/500),121/550,4*.5*8760,3*2,4**2,.1/.1,4*sqrt(3),-20*(1/10-3/30),18/9,27*2.5/100,2500/90,4000/PI**2];
 const numbers=code==='cs' ? [11,12,14,15,16,18,20,23,26,27,30,33,34,36,37,38,40,41,42,43,44,46,47,48,49,50,51,52,55,56,57,58,59,60,62,63,64,65].map(n=>paper[n-1]) : paper.filter(q=>q.type==='NAT');
 assert.equal(numbers.length,values.length);
 numbers.forEach((q,i)=>{
   if(q.type==='NAT')assert.equal(grade(q,String(values[i])),3*q.marks,q.id);
   else if(q.type==='MCQ')assert.equal(Number(q.options['ABCD'.indexOf(q.key)]),values[i],q.id);
   else assert.ok([...q.key].some(k=>q.options['ABCD'.indexOf(k)].includes(String(values[i]))),q.id);
 });
});
}

test('EE 02 recomputes every numerical response and checks choice grading',()=>{
  const paper=require('../data/gate-ee-02.json');
  const {sqrt,PI}=Math;
  const x=4/3;
  const values={
    12:2**2+16/2,15:2+3*Math.exp(-2*Math.log(2)),16:(12/4)**2*2,
    20:120*(50-2)/8,21:1.5*150/75,24:18/48,25:12*.9**2,28:4*.015*400*1000/120,
    30:8/.04,31:200*.01*.6/.03,33:150*200/100,36:1+(3+sqrt(3))**2+(3-sqrt(3))**2,
    38:6/(6+4),39:x-(x**3-2)/(3*x*x),41:(2*4/6)*9**2/2,
    42:500*4*PI*1e-7/(.4/1000+.0006),44:16*[0,1,2,3,4].reduce((y,n)=>.5*y+1/2**n,0),
    45:100*sqrt(1.2/3),47:900*(220-.5*40/.8)/(220-.5*40)/.8,48:sqrt(2**2-1),
    49:10*(Math.tan(Math.acos(.8))-Math.tan(Math.acos(.96))),51:3/.9,52:5e6*(.4+.75*.6)/11000,
    53:180*50*.2*.1**2/10,55:6*8,57:4/Math.hypot(4,sqrt(3)*8),58:100*5/(40+5),
    59:1e6/(2*PI*1e5*10),61:2*40e-6*1e5/(1-1/3),63:6*sqrt(2)*400*Math.sin(PI/6)*20/PI/1000,
    64:100**2*10/(16**2+8**2),65:100+200*4/5
  };
  const choices='B C A D C B D A C B AC B C BD AB D AD B A ACD C B AC D BC AD ABD AC BC AC BD AD BC'.split(' ');
  assert.equal(Object.keys(values).length,32);
  for(const [index,q] of paper.entries()){
    const answer=q.type==='NAT'?String(values[index+1]):choices.shift();
    assert.equal(grade(q,answer),3*q.marks,q.id);
    assert.equal(grade(q,''),0);
    assert.equal(grade(q,'9999'),q.type==='MCQ'?-q.marks:0);
  }
  assert.equal(choices.length,0);
});

test('EE 03 numerical checks and grading',()=>{
 const paper=require('../data/gate-ee-03.json');
 const {sqrt,log,exp,PI}=Math;
 const answers={
   12:-1/(1+1)**2,13:1,15:6/sqrt(4),16:9*exp(-4*log(2)/2),18:1/4,19:(43-9-16)/(2*sqrt(9*16)),
   21:Array.from({length:24},(_,i)=>i+1).find(n=>n%6===0&&n%8===0),22:240*45/(2400*6),
   24:1920/(400*1.2),25:40*.6/50,26:1/(1+.09*100),28:360*1.25/5,29:73*1.018/50.9,
   30:Math.floor(2055*256/4096),32:2*(4-2),33:25*(1-.6)**2,35:200*.8,
   37:4/(20-4),39:(4*.5**4+2+4*1.5**4+16)/6-2**5/5,
   41:(2+6*exp(-log(2)))*exp(-log(2)),43:log(2)/log(4),46:Math.cos(Math.atan(.02/.08)),
   47:(250-245+160*.05)/.15,49:Math.hypot(1,.75*.8),52:100*(1-2/3),
   53:(12+.1*100)/(1-.002*100),55:2/Math.E,57:220*20.2*101/1000,58:100*(1.02/.99-1),
   59:1000*sqrt(sqrt(2)-1),62:(36**2/18)/24+36/18
 };
 assert.equal(paper.filter(q=>q.type==='NAT').length,Object.keys(answers).length);
 for(const [i,q] of paper.entries()){
   assert.equal(grade(q,q.type==='NAT'?String(answers[i+1]):q.key),3*q.marks,q.id);
   assert.ok(q.syllabus && q.review && q.difficulty);
 }
 assert.equal(new Set(paper.filter(q=>!q.math&&q.section==='EE').map(q=>q.syllabus)).size,9);
});
