"""Recover immutable source files and a private review index outside the web root."""
import json
import sqlite3
import subprocess
import tempfile
from pathlib import Path
from validate_mocks import fingerprint

REF = 'rollback/pre-upgrade-20261213'
ROOT = Path(tempfile.gettempdir()) / 'ExamResizer-review-20261213'


def git(*args):
    return subprocess.check_output(['git','-c',f'safe.directory={Path.cwd().as_posix()}',*args])


def recover():
    if ROOT.resolve().is_relative_to(Path.cwd().resolve()):
        raise ValueError('Choose a private temporary directory outside the site')
    files = git('ls-tree','-r','--name-only',REF,'mocks').decode().splitlines()
    assert len(files)==40
    ROOT.mkdir(exist_ok=True)
    with sqlite3.connect(ROOT/'review-v2.sqlite') as db:
        db.execute('create table if not exists candidates (n integer primary key, signature text unique, payload text, decision text default "pending")')
        db.execute('create table if not exists origins (qid text primary key, candidate integer, source text, stage text)')
        for path in files:
            raw = git('show',REF+':'+path)
            dest=ROOT/path
            dest.parent.mkdir(exist_ok=True,parents=True)
            if not dest.exists():
                dest.write_bytes(raw)
            if dest.read_bytes()!=raw:
                raise RuntimeError('Backup mismatch')
            for t in json.loads(raw):
                for q in t['questions_json']:
                    sig=json.dumps(fingerprint(q),ensure_ascii=False)
                    q.pop('answer_verified',None)
                    db.execute('insert or ignore into candidates(signature,payload) values (?,?)',(sig,json.dumps(q,ensure_ascii=False)))
                    db.execute('insert or ignore into origins select ?,n,?,? from candidates where signature=?',(q['id'],path,t['slug'],sig))
        db.execute("update candidates set decision='pending' where decision='selected'")
        for p in Path('mocks').rglob('*.json'):
            for t in json.loads(p.read_text(encoding='utf-8-sig')):
                for q in t['questions_json']:
                    result=db.execute("update candidates set decision='selected' where n=(select candidate from origins where qid=?) and decision='pending'",(q['id'],))
                    if result.rowcount!=1:
                        raise ValueError('Unknown or repeated origin '+q['id'])
        for file in Path('data').glob('gate-*-??.json'):
            for question in json.loads(file.read_text(encoding='utf8')):
                if 'origin' not in question:
                    continue
                result=db.execute("update candidates set decision='selected' where n=(select candidate from origins where qid=?) and decision='pending'",(question['origin'],))
                if result.rowcount != 1:
                    raise ValueError('Repeated or missing full-paper origin '+question['origin'])
        print('Files',len(files),'questions', db.execute('select count(*) from origins').fetchone()[0])
        print(db.execute('select decision,count(*) from candidates group by decision').fetchall())


if __name__=='__main__':
    recover()
