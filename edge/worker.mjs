const json=(d,status=200)=>Response.json(d,{status,headers:{'cache-control':'no-store','x-content-type-options':'nosniff'}})
const projection=`SELECT p.id AS _id,p.content,p.created AS createdAt,p.likes AS likeCount,p.images,a.id AS authorId,a.handle,a.name,a.pfp,(SELECT COUNT(*) FROM archive_comments c WHERE c.post=p.id) AS commentCount FROM archive_posts p JOIN archive_authors a ON a.id=p.author`
const author=r=>({_id:r.authorId,handle:r.handle,name:r.name,pfp:r.pfp||'/lotus.svg'})
export const post=r=>({_id:r._id,content:r.content,createdAt:r.createdAt,likeCount:r.likeCount,commentCount:r.commentCount,images:JSON.parse(r.images),poster:author(r)})
export default {async fetch(req,env){
 if(env.ENVIRONMENT!=='staging'||!env.STAGING_KEY||req.headers.get('authorization')!=='Bearer '+env.STAGING_KEY)return json({error:'Private staging'},401)
 const u=new URL(req.url),p=u.pathname
 if(p.startsWith('/api/')){
  let m
  try{
   if(req.method==='POST'&&(m=p.match(/^\/api\/post\/timeline\/(\d{1,4})$/))){const n=Number(m[1]);if(n<1)return json({error:'Bad page'},400);const rows=await env.DB.prepare(projection+' ORDER BY p.created DESC,p.id DESC LIMIT 35 OFFSET ?').bind((n-1)*35).all();return json({timeline:rows.results.map(post)})}
   if(req.method==='GET'&&(m=p.match(/^\/api\/post\/one\/([0-9a-f]{24})$/))){
    const row=await env.DB.prepare(projection+' WHERE p.id=?').bind(m[1]).first();if(!row)return json({error:'Post not found'},404)
    const comments=(await env.DB.prepare('SELECT c.id,c.content,a.id AS authorId,a.name,a.handle,a.pfp FROM archive_comments c JOIN archive_authors a ON a.id=c.author WHERE c.post=? ORDER BY c.id').bind(m[1]).all()).results.map(r=>({_id:r.id,content:r.content,user:author(r)}));return json({post:post(row),comments})
   }
   if(req.method==='GET'&&(m=p.match(/^\/api\/user\/profile\/([^/]+)\/(\d{1,4})$/))){
    const n=Number(m[2]),handle=decodeURIComponent(m[1]);if(n<1||handle.length>160)return json({error:'Bad profile'},400)
    const a=await env.DB.prepare('SELECT id AS authorId,handle,name,pfp FROM archive_authors WHERE handle=?').bind(handle).first();if(!a)return json({error:'Profile not found'},404)
    const rows=await env.DB.prepare(projection+' WHERE a.id=? ORDER BY p.created DESC,p.id DESC LIMIT 35 OFFSET ?').bind(a.authorId,(n-1)*35).all()
    return json({profile:{...author(a),userID:a.authorId,posts:rows.results.map(post),clientIsUser:false,clientIsFollowing:false}})
   }
   return json({error:'Archive is read-only'},405)
  }catch{return json({error:'Archive unavailable'},503)}
 }
 if(!['GET','HEAD'].includes(req.method))return json({error:'Method not allowed'},405)
 if(/^\/(?:timeline\/?|post\/[a-f0-9]{24}\/?|u\/[^/]+\/?)?$/.test(p))u.pathname='/index.html'
 else if(!p.startsWith('/assets/')&&!['/lotus.svg','/index.html'].includes(p))return json({error:'Read-only archive'},404)
 const r=await env.ASSETS.fetch(new Request(u,req)),h=new Headers(r.headers);h.set('cache-control','private, no-store');h.set('referrer-policy','no-referrer');h.set('content-security-policy',"default-src 'self'; img-src 'self' https://imagedelivery.net data:; style-src 'self' 'unsafe-inline'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'");return new Response(r.body,{status:r.status,headers:h})
}}
