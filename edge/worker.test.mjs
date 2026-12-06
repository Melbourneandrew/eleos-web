import test from 'node:test'
import assert from 'node:assert/strict'
import worker,{post} from './worker.mjs'
test('only public properties leave the projection',()=>{
 const p=post({_id:'p',authorId:'a',name:'A',handle:'a',images:'[]',phoneNumber:'private',password:'secret',verificationCode:'code',pfp:null})
 assert.deepEqual(Object.keys(p.poster).sort(),['_id','handle','name','pfp'])
 assert(!/private|secret|code/.test(JSON.stringify(p)))
})
test('staging requires its key and refuses signup and posting',async()=>{
 for(const env of [{},{ENVIRONMENT:'staging',STAGING_KEY:'x'}]) assert.equal((await worker.fetch(new Request('https://unit/'),env)).status,401)
 for(const p of ['/api/user/signup','/api/post/new'])assert.equal((await worker.fetch(new Request('https://unit'+p,{method:'POST',headers:{authorization:'Bearer x'}}),{ENVIRONMENT:'staging',STAGING_KEY:'x'})).status,405)
})
