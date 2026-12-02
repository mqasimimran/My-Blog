const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const ts = require('typescript')
function load(file, deps = {}) {
  const exports = {}
  vm.runInNewContext(ts.transpileModule(fs.readFileSync(file,'utf8'), {compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,
    {exports, require:name=>{if(name in deps)return deps[name];throw Error(name)}, process:{env:{}}, Date, Map, Set, encodeURIComponent})
  return exports
}
const helpers = load('lib/sitemap.ts')
const origin = 'https://example.com'
const result = helpers.sitemapEntries(origin+'/', [
  {path:'/'}, {path:'/blog/english',urdu:false}, {path:'/blog/translated'},
  {path:'/courses'}, {path:'/courses/hidden/lesson'}, {path:'/blog/english',urdu:false},
], ['/courses'])
assert.equal(result.length,5)
assert.equal(new Set(result.map(x=>x.url)).size,5)
assert.ok(!result.some(x=>x.url.includes('/ur/blog/english') || x.url.includes('/courses')))
assert.equal(result.find(x=>x.url.endsWith('/ur/blog/translated')).alternates.languages.en,origin+'/blog/translated')
assert.equal(helpers.sitemapSegment('a?b#c'), 'a%3Fb%23c')
assert.equal(helpers.sitemapSegment(''), null)

const fixtures = {
  projects: Array.from({length:501},(_,i)=>({id:String(i),slug:'project-'+i})),
  articles:[{id:'a',slug:'english'}, {id:'b',slug:'translated',title_ur:'عنوان',content_ur:'متن'}],
  services:[], products:[], courses:[{id:'c',slug:'hidden'}],
  course_lessons:[{id:'l',course_id:'c',slug:'lesson'},{id:'orphan',course_id:'none',slug:'orphan'}],
  client_logos:[{id:'client',slug:'brand'}],
  design_campaigns:[{id:'campaign',client_id:'client'},{id:'orphan',client_id:'hidden'}],
}
const calls=[]
let failing=false
const db={from(table) {
  const q={
    select(){return q},
    eq(column,value){calls.push([table,column,value]);return q},
    or(filter){calls.push([table,'schedule',filter]);return q},
    order(){return q},
    range(a,b){return Promise.resolve(failing?{data:null,error:{message:'offline'}}:{data:fixtures[table].slice(a,b+1),error:null})}
  };return q
}}
const route=load('app/sitemap.ts',{
  '@supabase/supabase-js':{createClient:()=>db},
  '@/site.config':{SITE_URL:origin},
  '@/lib/sitePresentationServer':{getPresentation:async()=>({hidden_pages:['/courses']})},
  '@/lib/sitemap':helpers,
})
;(async()=>{
  const sitemap=await route.default()
  assert.ok(sitemap.some(x=>x.url.endsWith('/projects/project-500')))
  assert.ok(!sitemap.some(x=>x.url.includes('orphan')||x.url.includes('/courses')))
  assert.ok(sitemap.some(x=>x.url.endsWith('/design/clients/brand/campaigns/campaign')))
  assert.ok(!sitemap.some(x=>x.url.endsWith('/ur/blog/english')))
  for(const table of ['projects','articles']) {
    assert.ok(calls.some(x=>x[0]===table && x[1]==='published' && x[2]===true))
    assert.ok(calls.some(x=>x[0]===table && x[1]==='schedule' && x[2].includes('publish_at.lte.')))
  }
  assert.ok(sitemap.every(x=>!('lastModified' in x)))
  failing=true
  await assert.rejects(route.default(),/Could not build sitemap/)
  console.log('PASS sitemap pagination, visibility, publication filters, language pairs, encoding, deduplication, orphan exclusion and database-failure behavior')
})().catch(e=>{console.error(e);process.exitCode=1})
