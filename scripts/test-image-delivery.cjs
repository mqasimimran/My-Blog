const assert=require('node:assert/strict'),ts=require('typescript'),fs=require('fs'),vm=require('vm');
function load(path){const exports={};vm.runInNewContext(ts.transpileModule(fs.readFileSync(path,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,{exports,URL,process:{env:{NEXT_PUBLIC_MEDIA_ORIGIN:'https://media.example.com'}}});return exports}
const {publicMediaUrl}=load('lib/publicMedia.ts');const base='https://media.example.com';
assert.ok(publicMediaUrl(base+'/blog-images/id/test.png',base));
for(const url of ['https://evil.com/blog-images/test.png',base+'/private/test.png',base+'/blog-images/file.svg',base+'/blog-images/file.png?secret=x','https://user@media.example.com/blog-images/test.png',base+'/blog-images/%2e%2e/private/test.png',base+'/blog-images/a%5cb.png'])assert.equal(publicMediaUrl(url,base),null);
assert.equal(publicMediaUrl(base+'/blog-images/file.png',undefined),null);
assert.ok(publicMediaUrl(base+'/prefix/blog-images/test.webp',base+'/prefix'));
assert.equal(publicMediaUrl(base+'/blog-images/test.webp',base+'/prefix'),null);
const {imageFallback}=load('lib/img.ts');assert.equal(imageFallback('/local.png'),null);assert.equal(imageFallback('https://external.com/a.png'),null);assert.ok(imageFallback(base+'/blog-images/test.png').startsWith('/api/media-image?'));
console.log('PASS public-media scope, traversal/credential/query rejection, direct image fallback');
