const assert = require('node:assert/strict'), fs=require('fs'), vm=require('vm'), ts=require('typescript');
function load(file,mocks={}) {const exports={};vm.runInNewContext(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{exports,require:n=>mocks[n]||require(n),URL,process:{env:{}}});return exports}
const video=load('lib/portfolioVideo.ts'), studio=load('lib/portfolioStudio.ts',{'./portfolioVideo':video});
const timeline=load('lib/projectTimeline.ts',{'./portfolioStudio':studio});
const reviews=load('lib/clientReview.ts',{'./portfolioStudio':studio,'./projectTimeline':timeline});
assert.equal(timeline.timelineError([{title:'Brief',text:'The brief',image_url:'https://example.com/a.png'}]),null);
assert.ok(timeline.timelineError([{title:'Brief',text:'',image_url:'javascript:alert(1)'}]));
assert.ok(timeline.timelineError(Array(21).fill({title:'Stage',text:'',image_url:''})));
assert.equal(reviews.clientReviewError('client_projects',{files:[{label:'Final',url:'',path:'12345678-1234-1234-1234-123456789abc.pdf',category:'Final files'}]}),null);
assert.ok(reviews.clientReviewError('client_projects',{files:[{label:'Final',url:'javascript:alert(1)'}]}));
assert.ok(reviews.clientReviewError('feedback_boards',{image_path:'../other-client/image.png'}));
assert.ok(reviews.clientReviewError('feedback_boards',{public_token:'guessable'}));
assert.ok(reviews.clientReviewError('feedback_boards',{version_label:''}));
assert.ok(reviews.clientReviewError('client_projects',{revoked:'false'}));
async function run() {
 let row=null,room=null,signs=0;
 const db={from(table){return{select(){return this},eq(){return this},async maybeSingle(){return{data:table==='feedback_boards'?row:room}}}},storage:{from(){return{async createSignedUrl(){signs++;return{data:{signedUrl:'https://private.example/signed'}}}}}}};
 const server=load('lib/feedbackServer.ts',{'@/lib/supabaseAdmin':{supabaseAdmin:db}});
 const token='a'.repeat(32);
 assert.equal(await server.getBoard('invalid'),null);
 assert.equal(await server.getBoard(token),null);
 row={id:'board',revoked:true,image_path:'file.png'};
 assert.equal(await server.getBoard(token),null);assert.equal(signs,0);
 row={id:'board',revoked:false,client_project_id:'room',image_path:'file.png'};
 room={revoked:true};assert.equal(await server.getBoard(token),null);assert.equal(signs,0);
 room=null;assert.equal(await server.getBoard(token),null);
 room={revoked:false};assert.equal((await server.getBoard(token)).image_url,'https://private.example/signed');assert.equal(signs,1);
 let approvalResult={data:null,error:null},emails=0;
 const approvalDb={from(){return{update(){return this},eq(){return this},select(){return this},async maybeSingle(){return approvalResult}}}};
 const NextResponse={json:(body,options={})=>({body,status:options.status||200})};
 const approve=load('app/api/feedback/[token]/approve/route.ts',{'next/server':{NextResponse},'@/lib/supabaseAdmin':{supabaseAdmin:approvalDb},'@/lib/rateLimit':{getClientIp:()=>'',isRateLimited:async()=>false},'@/lib/feedbackServer':{getBoard:async()=>({id:'board',title:'Design'})},'@/lib/escapeHtml':{escapeHtml:x=>x},'@/lib/mail':{sendEmail:async()=>emails++},'@/site.config':{siteConfig:{mail:{contactFormFrom:'owner@example.com'}}}});
 const req={json:async()=>({name:'Client'})},params={params:Promise.resolve({token})};
 assert.equal((await approve.POST(req,params)).status,409);
 approvalResult={data:null,error:{message:'Database failure'}};assert.equal((await approve.POST(req,params)).status,500);assert.equal(emails,0);
 approvalResult={data:{id:'board'},error:null};assert.equal((await approve.POST(req,params)).status,200);
 let portal={revoked:false,files:[{path:'client-a.pdf'}]},signedPath=null;
 class FileResponse {constructor(body,options){this.body=body;Object.assign(this,options)}static json(body,options={}){return new FileResponse(body,{status:options.status||200})}}
 const fileDb={from(){return{select(){return this},eq(){return this},async maybeSingle(){return{data:portal}}}},storage:{from(){return{async createSignedUrl(path){signedPath=path;return{data:{signedUrl:'https://private.example/file'}}}}}}};
 const files=load('app/api/client/[token]/files/[index]/route.ts',{'next/server':{NextResponse:FileResponse},'@/lib/supabaseAdmin':{supabaseAdmin:fileDb}});
 const download=index=>files.GET({}, {params:Promise.resolve({token,index})});
 assert.equal((await download('../other')).status,404);assert.equal(signedPath,null);
 assert.equal((await download('1')).status,404);assert.equal(signedPath,null);
 portal.revoked=true;assert.equal((await download('0')).status,404);assert.equal(signedPath,null);
 portal.revoked=false;assert.equal((await download('0')).status,302);assert.equal(signedPath,'client-a.pdf');
 console.log('PASS: validation, missing and revoked links, parent-room authorization, private signing only after access checks, approval failures, file-index scope');
}
run().catch(e=>{console.error(e);process.exitCode=1});
