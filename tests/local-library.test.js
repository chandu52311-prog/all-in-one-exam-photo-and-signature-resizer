// Ephemeral PostgreSQL and a loopback-only subset of the PostgREST read interface.
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync,existsSync} = require('node:fs');
const {tmpdir} = require('node:os');
const path = require('node:path');
const {createServer} = require('node:http');
const {promisify} = require('node:util');
const run = promisify(require('node:child_process').execFile);
const local = path.join(tmpdir(),'er-build','node_modules','@electric-sql','pglite');
const {PGlite} = require(existsSync(local) ? local : '@electric-sql/pglite');

test('Supabase library migration, RLS and paged snapshot import on isolated PostgreSQL', async t => {
  const db = new PGlite();
  t.after(()=>db.close());
  await db.exec('create role anon; create role authenticated;');
  await db.exec(readFileSync('study-library.sql','utf8'));
  const snapshot = JSON.parse((await run('python',['-B','catalog_snapshot.py'],{maxBuffer:4000000})).stdout);
  const stage = items => db.query('select public.stage_catalog($1::jsonb)', [JSON.stringify(items)]);
  await stage(snapshot);
  assert.deepEqual((await db.query('select kind,count(*)::int as n from editorial_catalog group by kind order by kind')).rows,
    [{kind:'assessment',n:74},{kind:'lesson',n:500},{kind:'pyq',n:118},{kind:'question',n:3313}]);
  const paper = snapshot.find(x=>x.kind==='pyq');
  await assert.rejects(stage([{...paper,payload:{source:'http://invalid',permission:'link only'}}]));
  assert.equal((await db.query("select key from editorial_catalog where kind='assessment' and exam='SSC_CGL'")).rows.length,1);
  assert.equal((await db.query("select key from editorial_catalog where kind='pyq' and exam='GATE' order by key offset 90 limit 5")).rows.length,2);
  await db.exec("update editorial_catalog set reviewed_at=now(),published_at=now() where key='turns'");
  await stage(snapshot);
  for (const role of ['anon','authenticated']){
    await db.exec('set role '+role);
    assert.deepEqual((await db.query('select key from editorial_catalog')).rows,[{key:'turns'}]);
    await assert.rejects(stage([]),e=>e.code==='42501');
    await assert.rejects(db.exec('delete from editorial_catalog'),e=>e.code==='42501');
    await db.exec('reset role');
  }
  await stage([{...snapshot.find(x=>x.key==='turns'),topic:'Changed fixture'}]);
  assert.equal((await db.query('select key from editorial_catalog where published_at is not null')).rows.length,0);
  const columns = 'slug,exam,branch,subject,chapter,topic,material_type,body';
  const table = 'public.study_materials';
  const values = "'exam','branch','subject','chapter','title','Formula','A < B'";
  await db.exec(`insert into ${table} (${columns}, reviewed_at,published_at)
    select 'fixture-'||n, ${values}, now()-interval '1 day', now()-interval '1 hour' from generate_series(1,101) n;
    insert into ${table} (${columns},reviewed_at,published_at) values
    ('draft',${values},null,null),('future',${values},now(),now()+interval '1 day');`);
  await db.exec(`insert into ${table} (${columns},reviewed_at,published_at,pdf_url,permission,attribution)
    values ('fixture-pdf',${values.replace('Formula','PDF')},now(),now(),'https://example.org/file.pdf','test only','fixture author')`);
  for (const invalid of [
    `update ${table} set permission=null where slug='fixture-pdf'`,
    `update ${table} set reviewed_at=null where slug='fixture-1'`,
    `update ${table} set topic='' where slug='fixture-1'`,
    `update ${table} set material_type='bad' where slug='fixture-1'`,
    `update ${table} set pdf_url='http://example.org' where slug='fixture-pdf'`
  ]) await assert.rejects(db.exec(invalid),e=>e.code==='23514');
  for(const role of ['authenticated','anon']){
    await db.exec('set role '+role);
    const visible = await db.query('select slug from '+table);
    assert.equal(visible.rows.length,102);
    assert.ok(visible.rows.every(r=>r.slug.startsWith('fixture-')));
    for(const sql of [`delete from ${table}`,`update ${table} set body='tamper'`,
      `insert into ${table} (${columns}) values ('newrow',${values})`])
      await assert.rejects(db.exec(sql),e=>e.code==='42501');
    await db.exec('reset role');
  }
  await db.exec('set role anon');
  const offsets=[];
  const api=createServer(async(req,res)=>{
    const u=new URL(req.url,'http://127.0.0.1');
    if(req.method!=='GET'||u.pathname!=='/rest/v1/study_materials'||req.headers.apikey!=='local-only'||
      u.searchParams.get('order')!=='published_at.desc,slug.asc'||u.searchParams.get('limit')!=='100'){
      res.writeHead(400).end();return;
    }
    const offset=Number(u.searchParams.get('offset'));
    offsets.push(offset);
    const page=await db.query('select * from '+table+' order by published_at desc, slug asc limit 100 offset $1',[offset]);
    res.setHeader('Content-Type','application/json');
    res.end(JSON.stringify(page.rows));
  });
  await new Promise(resolve=>api.listen(0,'127.0.0.1',resolve));
  t.after(()=>api.close());
  const script = `
from publish_library import publish
from tempfile import TemporaryDirectory
from pathlib import Path
with TemporaryDirectory() as tmp:
    page=Path(tmp)/'library.html'
    page.write_bytes(Path('library.html').read_bytes())
    assert publish('http://127.0.0.1:${api.address().port}', 'local-only', page, local_test=True)==102
    s=page.read_text(encoding='utf8')
    assert s.count('id="lesson-fixture-')==102
    assert 'A &lt; B' in s and 'fixture author' in s and 'lesson-draft' not in s and 'lesson-future' not in s
    assert 'id="rates"' in s
`;
  await run('python',['-B','-c',script],{env:{...process.env,NO_PROXY:'127.0.0.1',SUPABASE_URL:'',SUPABASE_PUBLISHABLE_KEY:''}});
  assert.deepEqual(offsets,[0,100,102]);
});
