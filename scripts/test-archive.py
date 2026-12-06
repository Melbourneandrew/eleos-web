import importlib.util,pathlib,tempfile,json,sqlite3
spec=importlib.util.spec_from_file_location('archive',pathlib.Path(__file__).with_name('prepare-archive.py'));m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
with tempfile.TemporaryDirectory() as tmp:
 r=pathlib.Path(tmp);a='a'*24;b='b'*24;c='c'*24;p='d'*24;q='e'*24
 def write(name,rows):(r/(name+'.jsonl')).write_text('\n'.join(json.dumps(row) for row in rows))
 write('users',[dict(_id={'$oid':a},handle='river',name='River',password='private-hash',phoneNumber='private-phone',verificationCode='private-code')])
 write('posts',[dict(_id={'$oid':b},poster={'$oid':a},content='example',createdAt={'$date':{'$numberLong':'1000'}},comments=[{'$oid':c}],images=['https://example.invalid/improper']),dict(_id={'$oid':p},poster={'$oid':a},content='private-content',private=True)])
 write('comments',[dict(_id={'$oid':c},post={'$oid':b},user={'$oid':a},content='reply'),dict(_id={'$oid':q},post={'$oid':b},user={'$oid':a},content='unreferenced')])
 allow=r/'allow';allow.write_text(b+'\n');db=r/'public.sqlite';m.prepare(r,allow,db)
 con=sqlite3.connect(db);dump='\n'.join(con.iterdump());assert 'private-' not in dump and 'unreferenced' not in dump and 'example.invalid' not in dump and 'reply' in dump;con.close()
