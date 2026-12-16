const test=require('node:test');
const assert=require('node:assert/strict');
const grade=require('../js/paper.js');
const paper=require('../data/gate-cs-02.json');

test('CS 02 numerical keys, including cache, FIFO, clock and matrix costs',()=>{
  let state=1, period=0;
  do {
    state=((state<<1)&7)|(((state>>2)^(state>>1))&1);
    period++;
  } while(state!==1 && period<9);
  function misses(refs,sets,capacity,lru){
    const bins=Array.from({length:sets},()=>[]);
    let faults=0;
    for(const b of refs){
      const bin=bins[b%sets], pos=bin.indexOf(b);
      if(pos<0){
        faults++;
        if(bin.length===capacity)bin.shift();
      }else if(lru)bin.splice(pos,1);
      else continue;
      bin.push(b);
    }
    return faults;
  }
  const dimensions=[10,4,20,5,2];
  function chain(i,j){
    if(i+1===j)return 0;
    let best=Infinity;
    for(let k=i+1;k<j;k++)best=Math.min(best,chain(i,k)+chain(k,j)+dimensions[i]*dimensions[k]*dimensions[j]);
    return best;
  }
  const calls=n=>n<2?1:1+2*calls(Math.floor(n/2));
  let colourings=0,onto=0;
  for(let n=0;n<3**5;n++){
    const v=[...n.toString(3).padStart(5,'0')];
    if(v.every((x,i)=>x!==v[(i+1)%5]))colourings++;
    if(new Set(v).size===3 && v.filter(x=>x==='0').length===2)onto++;
  }
  const values={
    12:19-14,14:1/2,15:4/2,17:0xd6-256,18:(928-1004)/4,19:5+13,20:15-((3-13+16)%16),
    21:12*3+1-12,26:36-14,27:5-3,29:12,30:new Set([4,4,9]).size,32:840+270,35:4096/8,
    36:onto,37:3/(3+1),38:(8+Math.sqrt(2*34-64))/2,39:colourings,41:period,
    42:misses([0,4,1,0,8,4,1,8,0],4,2,true),43:(120+4+12+8*3)/0.8,44:2**(-15+18)-1,
    45:calls(39),46:4*(5*9+11%9-1),47:4*3/2,48:[0,1,2,3,4,5,6].find(i=>(55+2*i)%11%2)+1,
    49:chain(0,4),51:2*2,52:4*(2+3)+3*7+2*9+14,53:2**3,54:70/5,
    58:misses([1,2,3,1,4,2,5,1,2,3,4,5],1,3,false),59:14+5+7-4-14,63:2*3+2,
    64:2*Math.floor((1500-20)/8),65:1+0.004*1e7/1000
  };
  assert.equal(Object.keys(values).length,36);
  for(const [n,v] of Object.entries(values)){
    const q=paper[n-1];
    if(q.type==='NAT')assert.equal(grade(q,String(v)),3*q.marks,n);
    else if(q.type==='MCQ')assert.equal(Number(q.options['ABCD'.indexOf(q.key)]),v,n);
    else assert.equal(v,n==='21'?25:8);
  }
});

test('CS 02 choice keys, exact MSQ grading and MCQ deductions',()=>{
  const choices='C A D B C D B A C D B B BC C A D D B C A BC AC C ABD B D B BD BC A B A D AC B C AC A AB AC BC AD BC AC D D'.split(' ');
  const items=paper.filter(q=>q.type!=='NAT');
  assert.equal(choices.length,items.length);
  items.forEach((q,i)=>{
    assert.equal(grade(q,choices[i]),3*q.marks,q.id);
    assert.equal(grade(q,''),0);
    for(const option of 'ABCD'){
      if(option!==choices[i])assert.equal(grade(q,option),q.type==='MCQ'?-q.marks:0);
    }
  });
});
