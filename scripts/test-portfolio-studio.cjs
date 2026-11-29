const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),ts=require('typescript');
function load(file,mocks={}){const code=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText;const exports={};vm.runInNewContext(code,{exports,require:n=>n in mocks?mocks[n]:require(n),URL,Date,console});return exports;}
const video=load('lib/portfolioVideo.ts');const studio=load('lib/portfolioStudio.ts',{'./portfolioVideo':video});
assert.equal(studio.instagramPost('https://www.instagram.com/reel/ABC_123/?utm_source=test'),'https://www.instagram.com/reel/ABC_123/');
for(const url of ['javascript:alert(1)','https://instagram.com.attacker.test/reel/abc/','https://instagram.com@attacker.test/p/abc/','https://instagram.com/stories/abc/'])assert.equal(studio.instagramPost(url),null);
for(const url of ['//evil.test','/\\evil.test','javascript:alert(1)','https://user:pass@example.com'])assert.equal(studio.safeLink(url),false);
assert.equal(studio.studioError({kind:'video',title:'Test',url:'https://youtu.be/dQw4w9WgXcQ'}),null);
assert.ok(studio.studioError({kind:'grid',title:'Grid',target_path:'/design',images:['/a.png','/b.png']}));
assert.ok(studio.studioError({kind:'comparison',title:'Compare',cover_url:'/after.png'}));
assert.ok(studio.studioError({kind:'video',title:'Test',url:123}));
const link=load('lib/checkPublicLink.ts',{'server-only':{}});for(const ip of ['127.0.0.1','10.0.0.1','169.254.169.254','172.16.0.1','192.168.0.1','::1','::ffff:127.0.0.1','fd00::1','100.64.0.1'])assert.equal(link.publicAddress(ip),false,ip);assert.equal(link.publicAddress('1.1.1.1'),true);
console.log('PASS video URLs, unsafe links, input validation and private-address protection');
