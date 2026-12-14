export const answerKey=[1,1,3,4,3,4,2,1,2,4,2,3,2,4,3,1,2,4,1,3,2,3,1,4,2,3,1,2,4,3,3,4,1,2,3,4,1,2,3,4,2,4,1,3,2,4,1,3,2,4,3,1,4,2,1,3,4,2,1,4,3,1,4,2,3,1,4,2,3,1,2,4,1,3,2,4,1,3,2,4,4,1,3,2,4,1,3,2,1,4,3,1,4,2,3,1,4,2,3,1];
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const response=(body:unknown,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
export async function getStats(db:any){
 const results=await db.batch(['SELECT count(*) AS n FROM visitors','SELECT count(*) AS n FROM visits','SELECT count(DISTINCT visitor_id) AS n FROM reads','SELECT count(*) AS n FROM completions'].map(sql=>db.prepare(sql)));
 return {visitors:results[0].results[0].n,visits:results[1].results[0].n,learners:results[2].results[0].n,completions:results[3].results[0].n};
}
export async function learningApi(request:Request,env:any){
 const url=new URL(request.url);if(!env.DB)return response({error:'통계를 연결하는 중입니다.'},503);
 try{
  if(url.pathname==='/api/stats'&&request.method==='GET')return response(await getStats(env.DB));
  if(url.pathname!=='/api/events'||request.method!=='POST')return response({error:'Not found'},404);
  if(![url.origin,'https://simonbedro.github.io'].includes(request.headers.get('Origin')||''))return response({error:'Invalid origin'},403);
  if(!request.headers.get('Content-Type')?.includes('application/json'))return response({error:'JSON required'},415);
  const raw=await request.text();if(raw.length>14000)return response({error:'Request too large'},413);
  let data;try{data=JSON.parse(raw)}catch{return response({error:'Invalid JSON'},400)}
  if(!uuid.test(data.visitor||'')||!uuid.test(data.session||''))return response({error:'Invalid identifier'},400);
  if(!Array.isArray(data.reads)||!Array.isArray(data.answers))return response({error:'Invalid payload'},400);
  const reads=[...new Set(data.reads)];if(reads.length>100||reads.some(n=>!Number.isInteger(n)||Number(n)<1||Number(n)>100))return response({error:'Invalid lessons'},400);
  const attempts=data.answers;if(attempts.length>100||attempts.some(a=>!Number.isInteger(a.lesson)||a.lesson<1||a.lesson>100||!Number.isInteger(a.choice)||a.choice<1||a.choice>4))return response({error:'Invalid answers'},400);
  const id=data.visitor;const queries=[env.DB.prepare('INSERT OR IGNORE INTO visitors(id) VALUES (?)').bind(id),env.DB.prepare('INSERT OR IGNORE INTO visits(id,visitor_id) VALUES (?,?)').bind(data.session,id)];
  for(let i=0;i<reads.length;i+=40){const chunk=reads.slice(i,i+40);queries.push(env.DB.prepare('INSERT OR IGNORE INTO reads(visitor_id,lesson) VALUES '+chunk.map(()=>'(?,?)').join(',')).bind(...chunk.flatMap(lesson=>[id,lesson])))}
  for(let i=0;i<attempts.length;i+=20){const chunk=attempts.slice(i,i+20);queries.push(env.DB.prepare('INSERT INTO answers(visitor_id,lesson,choice,correct) VALUES '+chunk.map(()=>'(?,?,?,?)').join(',')+' ON CONFLICT(visitor_id,lesson) DO UPDATE SET choice=excluded.choice,correct=excluded.correct,updated_at=CURRENT_TIMESTAMP').bind(...chunk.flatMap(a=>[id,a.lesson,a.choice,Number(answerKey[a.lesson-1]===a.choice)])))}
  queries.push(env.DB.prepare('INSERT OR IGNORE INTO completions(visitor_id) SELECT ? WHERE (SELECT count(*) FROM reads WHERE visitor_id=?)=100').bind(id,id));
  await env.DB.batch(queries);return response({ok:true,stats:await getStats(env.DB)});
 }catch(err){console.error('Learning API failed',err instanceof Error?err.message:'Unknown');return response({error:'통계를 저장하지 못했습니다. 잠시 후 다시 시도합니다.'},503)}
}
