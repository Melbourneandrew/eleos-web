"""Build a local SQLite projection from the validated Atlas backup and an approved public post ID list. No network access or original mutations."""
import argparse,gzip,json,re,sqlite3,os
from pathlib import Path
from urllib.parse import urlsplit
OID=re.compile(r'[0-9a-f]{24}')
def oid(v):
    value=v.get('$oid') if isinstance(v,dict) else v
    if not isinstance(value,str) or not OID.fullmatch(value): raise ValueError('Invalid source ID')
    return value
def image(v):
    if not isinstance(v,str): return None
    m=re.fullmatch(r'https://imagedelivery\.net/tQa_QONPmkASFny9ZSDT4A/[a-zA-Z0-9_-]+/[a-zA-Z0-9_-]+',v)
    return v if m else None
def integer(v):
    if isinstance(v,dict): v=v.get('$numberInt',v.get('$numberLong','0'))
    return max(0,int(v or 0))
def date(v):
    from datetime import datetime,timezone
    if isinstance(v,dict):v=v.get('$date')
    if isinstance(v,dict):return datetime.fromtimestamp(int(v['$numberLong'])/1000,timezone.utc).isoformat()
    return datetime.fromisoformat(v.replace('Z','+00:00')).isoformat()
def rows(root,name):
    matches=[p for p in root.glob(name+'.*') if p.name in {name+'.jsonl',name+'.jsonl.gz',name+'.json.gz',name+'.ejsonl.gz',name+'.ejson.gz'}]
    if len(matches)!=1:raise ValueError('Require exactly one canonical Extended JSONL export for '+name)
    f=matches[0];op=gzip.open if f.suffix=='.gz' else open
    with op(f,'rt') as s:return [json.loads(line) for line in s if line.strip()]
def prepare(root,approved,out):
    users={oid(row['_id']):row for row in rows(root,'users')}
    posts=rows(root,'posts');comments=rows(root,'comments')
    ids=set(oid(x.strip()) for x in approved.read_text().splitlines() if x.strip())
    os.umask(0o077)
    if out.exists():raise ValueError('Refusing to replace an archive')
    conn=sqlite3.connect(out);conn.execute('PRAGMA foreign_keys=ON');conn.executescript((Path(__file__).resolve().parents[1]/'migrations/0001_archive.sql').read_text())
    emitted=set(); retained=set()
    def author(k):
        if k not in emitted:
            u=users[k]
            conn.execute('INSERT INTO archive_authors VALUES (?,?,?,?)',(k,u['handle'],u['name'],image(u.get('pfp'))));emitted.add(k)
    with conn:
        for p in posts:
            k=oid(p['_id'])
            if k not in ids:continue
            if p.get('private') or p.get('deleted') or p.get('visibility','public')!='public':raise ValueError('Selected post not public')
            a=oid(p['poster']);author(a)
            conn.execute('INSERT INTO archive_posts VALUES (?,?,?,?,?,?)',(k,a,p.get('content',''),json.dumps([img for v in p.get('images',[]) if (img:=image(v))]),date(p['createdAt']),integer(p.get('likeCount'))));retained.add(k)
        if retained!=ids:raise ValueError('Expected post missing')
        # Only comments explicitly referenced by an approved public post can appear.
        ref={oid(p['_id']):{oid(v) for v in p.get('comments',[])} for p in posts if oid(p['_id']) in retained}
        for c in comments:
            k=oid(c['_id']);post=oid(c['post'])
            if k not in ref.get(post,set()) or c.get('deleted') or c.get('private') or c.get('visibility','public')!='public':continue
            a=oid(c['user']);author(a);conn.execute('INSERT INTO archive_comments VALUES (?,?,?,?)',(k,post,a,c.get('content','')))
    assert conn.execute('PRAGMA integrity_check').fetchone()==('ok',) and not conn.execute('PRAGMA foreign_key_check').fetchall()
    print('Public projection prepared:',len(retained),'posts;',len(emitted),'public author profiles')
    conn.close()
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('source',type=Path);p.add_argument('approved_ids',type=Path);p.add_argument('output',type=Path);args=p.parse_args();prepare(args.source,args.approved_ids,args.output)
