const test=require('node:test');
const assert=require('node:assert/strict');
const grade=require('../js/paper.js');

const reviewed=[
 'B C C B C A C B C C C AC AC A D B B C ACD B C B A D A D B B AB 4 ABD B D A AC C 0.333 0.148 ABC 11500 B BC 5 7.2 BC 1994 80 A 6 1 158 D ABD BC 3 12 6006 2 10 B B 35 C 4 5',
 'C A D B C D B A C D B B BC C A D D B C A BC AC C ABD B D B BD 12 2 BC 1110 A B 512 60 A D 30 AC 7 6 200 B 63 184 C 7 440 AC A 73 AB 14 AC BC AD 10 8 BC AC D D 370 41',
 'B D C A C C A D B C C AC B AC A C AC D B ACD C B ABC D B AC A 26 D AC C 4 17 AC B C A D 3.5 ABC 6 10 B 3 40 A 16 C 27 21 A 4 ACD BC D 3 AC 95 20 AC AC 13 C 1 7',
 'A C B D C D B B C B ACD C B ACD B B AC C C AC 5 C 7 ACD A A ABC ACD D 28 B AB ABD 6 D B 1 0.0496 48 ABD AB 96 C 6 B ABD 21 4 AC C 5 ACD ABD ABD AD 4 2 A 128 A ABD 103 1 B 6',
 'B C A D B C A A B C ACD ABC B C D AB A B A BCD ACD D AB C B 4 A ABD A ABC C 1 BC 6 C 12 0.857 15 ABD 10 6 B 7 C 30 18 ABD ABC ACD 94 ABD B AD 8 AB 10 ACD D 124 ACD 30 AC A 24 B'
];
const batches=require('./cs-batch-keys.json');
reviewed.push(...Object.values(batches));
test('Every playable GATE CS paper has a complete review fixture',()=>{
 const {exams}=require('../data/exam-patterns.json');
 assert.deepEqual(exams.GATE_CS.fullPapers, reviewed.map((_,i)=>'gate-cs-'+String(i+1).padStart(2,'0')));
});
reviewed.forEach((line,i)=>test('CS '+String(i+1).padStart(2,'0')+' reviewed keys, order and grading',()=>{
 const number=String(i+1).padStart(2,'0');
 const rows=require('../data/gate-cs-'+number+'.json');
 const keys=line.split(' ');
 assert.equal(rows.length,65);
 assert.equal(keys.length,65);
 const mix=['MCQ','MSQ','NAT'].map(t=>rows.filter(q=>q.type===t).length);
 assert.deepEqual(mix,i>=5?[33,17,15]:[[35,11,19],[32,14,19],[33,14,18],[29,18,18],[29,19,17]][i]);
 rows.forEach((q,j)=>{
   assert.equal(q.id,'CS'+number+'-'+(j+1));
   assert.equal(q.section,j<10?'GA':'CS');
   assert.equal(q.marks,j<5||j>=10&&j<35?1:2);
   if(j<10)assert.equal(q.type,'MCQ');
   assert.equal(grade(q,''),0);
   assert.equal(grade(q,keys[j]),q.marks*3,q.id);
   if(q.type==='NAT'){
     assert.equal(grade(q,String(Number(keys[j])+1)),0);
   }else{
     for(let mask=1;mask<16;mask++){
       const value=[...'ABCD'].filter((_,k)=>mask&(1<<k)).join('');
       if(value!==keys[j] && (q.type==='MSQ'||value.length===1))
         assert.equal(grade(q,value),q.type==='MCQ'?-q.marks:0,q.id);
     }
   }
 });
}));

test('CS 03 recalculate every numerical response',()=>{
 const paper=require('../data/gate-cs-03.json');
 let remainder=0b1101000;
 for(let i=3;i>=0;i--)if(remainder&(8<<i))remainder^=0b1011<<i;
 const heap=[];
 for(let n of [8,3,10,1,6,14,4,7]){
   let j=heap.push(n)-1;
   while(j>0 && heap[(j-1)>>1]>n){
     heap[j]=heap[(j-1)>>1];
     j=(j-1)>>1;
   }
   heap[j]=n;
 }
 for(let k=0;k<2;k++){
   heap[0]=heap.pop();
   for(let j=0;2*j+1<heap.length;){
     let child=2*j+1;
     if(heap[child+1]<heap[child])child++;
     if(heap[j]<=heap[child])break;
     [heap[j],heap[child]]=[heap[child],heap[j]];
     j=child;
   }
 }
 let best=0;
 for(let mask=0;mask<128;mask++){
   if(mask&(mask>>1))continue;
   const chosen=[6,10,4,7,8,5,9].filter((_,i)=>mask&(1<<i));
   if(chosen.length===3)best=Math.max(best,chosen.reduce((a,b)=>a+b));
 }
 let s=0;
 function g(n){if(!n)return s;s+=n;const a=g(n-1);return a+(--s);}
 let sent=0,round=0;
 for(let cwnd=2;sent<50;cwnd=cwnd<8?cwnd*2:cwnd+1){sent+=cwnd;round++;}
 const values={28:Math.floor((512+12)/20),32:1+3,33:Math.ceil(1040/64),
   39:1.5/3+(1.5+4.5)/2,41:2*3,42:Math.max(1+3,2+3)+1+2+2,
   44:1+0.08*(5+80/4),45:g(4),47:heap[1]+heap[2],49:best,50:6*7/2,
   52:2**2,56:3,58:100*(280-109)/180,59:3+3+3+2+3+1+5,
   62:1+4+3+5,64:remainder,65:round};
 assert.equal(Object.keys(values).length,paper.filter(q=>q.type==='NAT').length);
 for(const [n,v] of Object.entries(values))assert.equal(grade(paper[n-1],String(v)),3*paper[n-1].marks,n);
});

test('CS 04 numerical responses including branch trace, elimination and decoding',()=>{
 const paper=require('../data/gate-cs-04.json');
 let counter=1,errors=0;
 for(const outcome of 'TTNNNTTTN'){
   if((counter>=2)!==(outcome==='T'))errors++;
   counter=Math.min(3,Math.max(0,counter+(outcome==='T'?1:-1)));
 }
 function decode(s){
   if(!s)return 1;
   if(s[0]==='0')return 0;
   return decode(s.slice(1))+(s.length>1 && Number(s.slice(0,2))<=26?decode(s.slice(2)):0);
 }
 const paths={s:[0,1]};
 for(const [v,edges] of Object.entries({a:{s:1},b:{s:2,a:1},c:{a:3,b:2},t:{c:2,b:4}})){
   const lengths=Object.entries(edges).map(([from,cost])=>[paths[from][0]+cost,paths[from][1]]);
   const best=Math.min(...lengths.map(([cost])=>cost));
   paths[v]=[best,lengths.reduce((sum,[cost,n])=>sum+(cost===best?n:0),0)];
 }
 const values={21:Math.ceil(3/5)*5,23:4+4-1,30:4*7,34:3+3,
   37:12-2-(7-4)*(7-4)/(9-8),38:0.4*(0.03*0.9+0.97*0.1),39:3**1*4**2,
   42:(65536-250*256)/16,44:errors,47:8*2+5,48:decode('121021'),51:paths.t[1],
   56:(15+5)/5,57:Math.floor((5-1)/(3-1)),59:16*2**30/4096/8/4096,
   62:5000/50+100/50+1,63:Math.min(8,16,10)-Math.min(8,7,10),65:1+1+4};
 assert.equal(Object.keys(values).length,paper.filter(q=>q.type==='NAT').length);
 for(const [n,v] of Object.entries(values))assert.equal(grade(paper[n-1],String(v)),3*paper[n-1].marks,n);
});

test('CS 05 numerical responses, including writeback policy and shift sequence',()=>{
 const paper=require('../data/gate-cs-05.json');
 let reg=8, sum=0;
 for(let i=0;i<5;i++)reg=(reg>>1)|(((reg^(reg>>1))&1)<<3);
 for(let i=0;i<6;i++)sum=i%3===2?sum*2:sum+(i%3===0?3:2);
 const cache=new Map();
 let io=0;
 for(const [op,block] of ['WA','RB','WB','RC','WC','RA']){
   const dirty=cache.get(block);
   if(!cache.delete(block)){
     io++;
     if(cache.size===2){
       const victim=cache.keys().next().value;
       io+=Number(cache.get(victim));
       cache.delete(victim);
     }
   }
   cache.set(block,op==='W'||!!dirty);
 }
 io+=[...cache.values()].filter(Boolean).length;
 const candidates=Array.from({length:60},(_,i)=>i+1).filter(x=>!(x%3)||!(x%5));
 let ones=0;
 for(let i=0;i<16;i++){
   const c=(i>>1)&1,d=i&1;
   ones+=[c^d,c,d,1][i>>2];
 }
 const values={26:2**2,32:1,34:3+2+1,36:3*4,
   37:candidates.filter(x=>x%15).length/candidates.length,38:720/(8*6),
   40:ones,41:reg,43:io,45:sum,46:3*6,50:3*64/2-2,
   54:1+3+4,56:4-2+5-1+8-4,59:95-50+95-16,61:50+10*20-20-4*50,64:2+1+5*4+1};
 assert.equal(Object.keys(values).length,paper.filter(q=>q.type==='NAT').length);
 for(const [n,v] of Object.entries(values))assert.equal(grade(paper[n-1],String(v)),3*paper[n-1].marks,n);
});
