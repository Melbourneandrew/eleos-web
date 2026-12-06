"""Generate a private, atomic D1 import from verified Atlas Extended JSON plus a URL→SHA map. Never emit document contents to the console."""
import argparse,hashlib,json,os,re,sqlite3
from datetime import datetime,timezone
from pathlib import Path
oid=lambda x:x['$oid']
def date(v):
 v=v['$date']
 return datetime.fromtimestamp(int(v['$numberLong'])/1000,timezone.utc).isoformat() if isinstance(v,dict) else v
def load(src,media,output):
 os.umask(0o077);m=json.loads((src/'manifest.json').read_text()); expected={'users','posts','comments','notifications'}
 if set(m)!=expected:raise ValueError('Unexpected source collections')
 if output.exists():raise ValueError('Refusing to replace an existing output')
 data={c:[json.loads(l) for l in (src/(c+'.jsonl')).read_text().splitlines()] for c in expected}
 number=lambda x:int(x.get('$numberInt',x.get('$numberLong',0))) if isinstance(x,dict) else int(x)
 for c in expected:
  if len(data[c])!=number(m[c]['count']):raise ValueError('Count mismatch for '+c)
 mp=json.loads(media.read_text()); db=sqlite3.connect(':memory:');db.executescript((Path(__file__).resolve().parents[1]/'migrations-social/0001_social.sql').read_text());db.execute('PRAGMA foreign_keys=ON')
 def asset(v):
  if not v:return None
  h=mp.get(v)
  if h is None:raise ValueError('Unknown media URL; account for missing media before import')
  if h=='unavailable':return None
  h=h.removeprefix('/media/')
  if not re.fullmatch(r'[a-f0-9]{64}',h):raise ValueError('Invalid media mapping')
  return '/media/'+h
 for c in sorted(data):
  for d in data[c]:db.execute('INSERT INTO originals VALUES(?,?,?)',(c,oid(d['_id']),json.dumps(d,separators=(',',':'),ensure_ascii=False)))
 users={oid(u['_id']) for u in data['users']};posts={oid(p['_id']) for p in data['posts']};refs={(oid(p['_id']),oid(c)) for p in data['posts'] for c in p.get('comments',[])}
 for u in data['users']:
  db.execute('INSERT INTO users VALUES(?,?,?,?,?,1)',(oid(u['_id']),u['handle'],u['name'],u['password'],asset(u.get('pfp'))))
 for u in data['users']:
  for f in u.get('following',[]):
   if oid(f) in users:db.execute('INSERT OR IGNORE INTO follows VALUES(?,?)',(oid(u['_id']),oid(f)))
 for p in data['posts']:
  vis=p.get('visibility','public');vis='private' if p.get('private') or p.get('deleted') or vis not in ('public','followers') else vis
  db.execute('INSERT INTO posts VALUES(?,?,?,?,?,?,NULL)',(oid(p['_id']),oid(p['poster']),p.get('content',''),json.dumps([v for i in p['images'] if (v:=asset(i))]),date(p['createdAt']),vis))
  for u in p.get('likers',[]):
   if oid(u) in users:db.execute('INSERT OR IGNORE INTO likes VALUES(?,?)',(oid(p['_id']),oid(u)))
 for c in data['comments']:
  if oid(c['user']) in users and (oid(c['post']),oid(c['_id'])) in refs:db.execute('INSERT INTO comments VALUES(?,?,?,?)',(oid(c['_id']),oid(c['post']),oid(c['user']),c['content']))
 for n in data['notifications']:
  if oid(n['notified']) in users: db.execute('INSERT INTO notifications VALUES(?,?,?,?,?,?)',(oid(n['_id']),oid(n['notified']),oid(n['notifier']),oid(n['relevantPost']) if n.get('relevantPost') else None,n['content'],date(n['createdAt'])))
 assert db.execute('PRAGMA integrity_check').fetchone()==('ok',) and not db.execute('PRAGMA foreign_key_check').fetchall()
 # Preserve collection payloads independently of any display restrictions or dangling legacy references.
 for c,original in data.items():assert {oid(x['_id']):x for x in original}=={k:json.loads(d) for k,d in db.execute('SELECT id,doc FROM originals WHERE collection=?',(c,))}
 with output.open('x') as out:
  # Write FK parents first. D1 imports are transactional; uniqueness prevents destructive repeat loads.
  for t in ['users','originals','posts','follows','likes','comments','notifications']:
   for row in db.execute('SELECT * FROM '+t):
    vals=','.join(db.execute('SELECT quote(?)',(x,)).fetchone()[0] for x in row)
    out.write('INSERT INTO '+t+' VALUES('+vals+');\n')
 print('Verified complete source documents and projection', {t:db.execute('SELECT COUNT(*) FROM '+t).fetchone()[0] for t in ['originals','users','posts','comments','notifications','likes','follows']})
if __name__=='__main__':
 p=argparse.ArgumentParser(description=__doc__);p.add_argument('source',type=Path);p.add_argument('media',type=Path);p.add_argument('out',type=Path);a=p.parse_args();load(a.source,a.media,a.out)
